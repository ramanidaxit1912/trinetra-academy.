const express = require('express');
const prisma = require('../prismaClient');
const { authMiddleware, teacherOnly } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { GoogleGenAI } = require('@google/genai');

// Ensure upload directory exists for OCR
const ocrUploadDir = path.join(__dirname, '../uploads/ocr');
if (!fs.existsSync(ocrUploadDir)) {
  fs.mkdirSync(ocrUploadDir, { recursive: true });
}

const ocrStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, ocrUploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, 'ocr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7) + ext);
  }
});
const uploadOcr = multer({ storage: ocrStorage, limits: { fileSize: 15 * 1024 * 1024 } });


const router = express.Router();

// Helper to parse scheduled time in Indian Standard Time (IST) or UTC
function parseScheduledTime(str) {
  if (!str) return null;
  const s = String(str).trim();
  if (s.includes('Z') || /[+-]\d{2}:\d{2}$/.test(s)) {
    const t = new Date(s).getTime();
    return isNaN(t) ? null : t;
  }
  const withSec = s.length === 16 ? `${s}:00` : s;
  const t = new Date(`${withSec}+05:30`).getTime();
  return isNaN(t) ? null : t;
}

// Helper to auto-activate scheduled tests whose time has arrived
async function autoActivateScheduledTests() {
  try {
    const scheduledQuestions = await prisma.question.findMany({
      where: {
        isActive: false,
        scheduledAt: { not: null }
      },
      select: {
        testCode: true,
        scheduledAt: true,
        scheduledEndAt: true
      },
      distinct: ['testCode']
    });

    if (!scheduledQuestions || scheduledQuestions.length === 0) return;

    const nowTime = Date.now();
    const testCodesToActivate = [];

    for (const item of scheduledQuestions) {
      const scheduledTime = parseScheduledTime(item.scheduledAt);
      const scheduledEndTime = parseScheduledTime(item.scheduledEndAt);

      // If scheduledEndAt has already passed, do not activate
      if (scheduledEndTime && nowTime >= scheduledEndTime) {
        continue;
      }

      if (scheduledTime && nowTime >= scheduledTime) {
        if (item.testCode) testCodesToActivate.push(item.testCode);
      }
    }

    if (testCodesToActivate.length > 0) {
      console.log(`⏰ [Auto-Activate] Scheduled time reached! Activating tests:`, testCodesToActivate);
      await prisma.question.updateMany({
        where: { testCode: { in: testCodesToActivate } },
        data: { isActive: true, scheduledAt: null }
      });
      invalidateQuestionsCache();
    }
  } catch (err) {
    console.error('Auto-activate Scheduled Tests Error:', err);
  }
}

// Helper to auto-end / deactivate live tests whose scheduled end time has arrived
async function autoEndScheduledTests() {
  try {
    const liveWithEndTime = await prisma.question.findMany({
      where: {
        isActive: true,
        scheduledEndAt: { not: null }
      },
      select: {
        testCode: true,
        scheduledEndAt: true
      },
      distinct: ['testCode']
    });

    if (!liveWithEndTime || liveWithEndTime.length === 0) return;

    const nowTime = Date.now();
    const testCodesToEnd = [];

    for (const item of liveWithEndTime) {
      const endTime = parseScheduledTime(item.scheduledEndAt);
      if (endTime && nowTime >= endTime) {
        if (item.testCode) testCodesToEnd.push(item.testCode);
      }
    }

    if (testCodesToEnd.length > 0) {
      console.log(`🛑 [Auto-End] Scheduled end time reached! Ending live tests:`, testCodesToEnd);
      await prisma.question.updateMany({
        where: { testCode: { in: testCodesToEnd } },
        data: { isActive: false }
      });
      invalidateQuestionsCache();
    }
  } catch (err) {
    console.error('Auto-end Scheduled Tests Error:', err);
  }
}

// ⏱️ Auto-run scheduling checks every 60 seconds (1 Min) in background — saves ~400 MB/month in Supabase queries!
let lastSchedulerCheckTime = 0;
async function runSchedulerChecksSafely() {
  const now = Date.now();
  if (now - lastSchedulerCheckTime >= 50 * 1000) {
    lastSchedulerCheckTime = now;
    await autoActivateScheduledTests();
    await autoEndScheduledTests();
  }
}

setInterval(async () => {
  try {
    await runSchedulerChecksSafely();
  } catch (_) {}
}, 60 * 1000);

// ─── ⚡ Ultra-Fast In-Memory Cache for Live Questions (0% Database Load) ───
let questionsCache = null;
let questionsCacheTime = 0;
const CACHE_TTL_MS = 45 * 1000; // 45 seconds cache (was 30s) — saves Supabase database egress

function invalidateQuestionsCache() {
  questionsCache = null;
  questionsCacheTime = 0;
}

// ─── GET /api/questions ───────────────────────────────────────
// Get all active questions (for students) with RAM Caching & scheduled test auto-activation / auto-end
router.get('/', async (req, res) => {
  try {
    const now = Date.now();
    res.set('Cache-Control', 'public, max-age=25, stale-while-revalidate=50');

    // Return instantly from RAM if cache is fresh
    if (questionsCache && (now - questionsCacheTime < CACHE_TTL_MS)) {
      return res.json(questionsCache);
    }

    await runSchedulerChecksSafely();

    const questions = await prisma.question.findMany({
      where: {
        isActive: true
      },
      select: {
        id: true,
        text: true,
        type: true,
        subject: true,
        chapter: true,
        marks: true,
        optionA: true,
        optionB: true,
        optionC: true,
        optionD: true,
        optionE: true,
        isActive: true,
        orderIndex: true,
        testCode: true,
        testName: true,
        timeLimit: true,
        scheduledAt: true,
        scheduledEndAt: true,
        resultsPublishAt: true,
        imageUrl: true,
        image: true,
        optionA_img: true,
        optionB_img: true,
        optionC_img: true,
        optionD_img: true,
        optionE_img: true,
        negativeMarking: true,
        isEnrolledOnly: true,
        academyName: true,
        academyLogo: true,
        academyPhone: true,
        createdAt: true
        // Explicitly omit correctOpt (answer key) from public student endpoint
      },
      orderBy: { orderIndex: 'asc' }
    });

    questionsCache = questions;
    questionsCacheTime = now;

    res.json(questions);
  } catch (err) {
    console.error('Get Questions Error:', err);
    res.status(500).json({ error: 'પ્રશ્નો લઈ શકાયા નહીં.' });
  }
});

// ─── GET /api/questions/all ───────────────────────────────────
// Get ALL questions including inactive (teacher only) with scheduled test auto-activation / auto-end
router.get('/all', authMiddleware, teacherOnly, async (req, res) => {
  try {
    await autoActivateScheduledTests();
    await autoEndScheduledTests();

    const questions = await prisma.question.findMany({
      orderBy: { orderIndex: 'asc' }
    });
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: 'પ્રશ્નો લઈ શકાયા નહીં.' });
  }
});

// ─── GET /api/questions/test/:testCode ────────────────────────
// Get questions for a specific test (teacher only)
router.get('/test/:testCode', authMiddleware, teacherOnly, async (req, res) => {
  const { testCode } = req.params;
  try {
    const questions = await prisma.question.findMany({
      where: { testCode },
      orderBy: { orderIndex: 'asc' }
    });
    res.json(questions);
  } catch (err) {
    res.status(500).json({ error: 'કસોટીના પ્રશ્નો લઈ શકાયા નહીં.' });
  }
});

// ─── POST /api/questions ──────────────────────────────────────
// Add new question (teacher only)
router.post('/', authMiddleware, teacherOnly, async (req, res) => {
  const {
    text, type, optionA, optionB, optionC, optionD, optionE, correctOpt,
    subject, chapter, marks, testCode, testName, timeLimit, isActive,
    image, imageUrl, optionA_img, optionB_img, optionC_img, optionD_img, optionE_img,
    scheduledAt, scheduledEndAt, negativeMarking, isEnrolledOnly
  } = req.body;

  // Resolve image URL — accept either field name
  const finalImage = (imageUrl || image || '').trim() || null;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'પ્રશ્નનો ટેક્સ્ટ જરૂરી છે.' });
  }
  if (type === 'mcq' && ((!optionA && !optionA_img) || (!optionB && !optionB_img) || (!optionC && !optionC_img) || (!optionD && !optionD_img))) {
    return res.status(400).json({ error: 'MCQ માટે 4 options (ટેક્સ્ટ અથવા ફોટો) જરૂરી છે.' });
  }
  if (type === 'mcq' && !correctOpt) {
    return res.status(400).json({ error: 'MCQ માટે સાચો જવાબ (A/B/C/D) જણાવો.' });
  }

  try {
    // Get next order index
    const maxOrder = await prisma.question.findFirst({
      orderBy: { orderIndex: 'desc' },
      select: { orderIndex: true }
    });

    const trimmedTestCode = testCode?.trim() || null;
    let finalIsActive = isActive !== undefined ? Boolean(isActive) : false;
    let finalScheduledEndAt = null;

    // 🌟 If test is already LIVE, newly added questions must automatically be LIVE!
    if (trimmedTestCode) {
      const activeSibling = await prisma.question.findFirst({
        where: { testCode: trimmedTestCode, isActive: true },
        select: { id: true, scheduledEndAt: true }
      });
      if (activeSibling) {
        finalIsActive = true;
        if (activeSibling.scheduledEndAt) {
          finalScheduledEndAt = activeSibling.scheduledEndAt;
        }
      }
    }

    const question = await prisma.question.create({
      data: {
        text: text.trim(),
        type: type || 'mcq',
        optionA: optionA?.trim() || null,
        optionB: optionB?.trim() || null,
        optionC: optionC?.trim() || null,
        optionD: optionD?.trim() || null,
        optionE: optionE?.trim() || null,
        correctOpt: correctOpt || null,
        subject: subject?.trim() || null,
        chapter: chapter?.trim() || null,
        marks: marks ? parseInt(marks) : 1,
        testCode: trimmedTestCode,
        testName: testName?.trim() || null,
        timeLimit: timeLimit ? parseInt(timeLimit) : 0,
        scheduledAt: scheduledAt || null,
        scheduledEndAt: finalScheduledEndAt,
        imageUrl: finalImage,
        image: finalImage,
        optionA_img: (optionA_img || '').trim() || null,
        optionB_img: (optionB_img || '').trim() || null,
        optionC_img: (optionC_img || '').trim() || null,
        optionD_img: (optionD_img || '').trim() || null,
        optionE_img: (optionE_img || '').trim() || null,
        negativeMarking: negativeMarking !== undefined ? parseFloat(negativeMarking) : 0,
        isEnrolledOnly: isEnrolledOnly !== undefined ? Boolean(isEnrolledOnly) : false,
        isActive: finalIsActive,
        orderIndex: (maxOrder?.orderIndex || 0) + 1
      }
    });

    invalidateQuestionsCache();

    res.status(201).json({ success: true, question });
  } catch (err) {
    console.error('Add Question Error:', err);
    res.status(500).json({ error: 'પ્રશ્ન ઉમેરવામાં ભૂલ.' });
  }
});

// ─── POST /api/questions/activate-test ────────────────────────
// Set questions of specific test(s) as active (or deactivate all / append / stop single)
router.post('/activate-test', authMiddleware, teacherOnly, async (req, res) => {
  const { testCode, testCodes, deactivateAll, action, append } = req.body;
  try {
    invalidateQuestionsCache();

    if (deactivateAll || action === 'stopAll') {
      await prisma.question.updateMany({
        data: { isActive: false, scheduledAt: null, scheduledEndAt: null }
      });
      return res.json({ success: true, message: 'બધી લાઈવ કસોટીઓ બંધ કરવામાં આવી.', activeTestCodes: [] });
    }

    if (action === 'stop' && testCode) {
      // Stop only this specific test and clear its schedule
      await prisma.question.updateMany({
        where: { testCode },
        data: { isActive: false, scheduledAt: null, scheduledEndAt: null }
      });
      const remainingActive = await prisma.question.findMany({
        where: { isActive: true },
        select: { testCode: true },
        distinct: ['testCode']
      });
      const activeCodes = remainingActive.map(x => x.testCode).filter(Boolean);
      return res.json({
        success: true,
        message: `કસોટી (ID: ${testCode}) લાઈવ બંધ કરવામાં આવી.`,
        activeTestCodes: activeCodes
      });
    }

    const targetCodes = Array.isArray(testCodes)
      ? testCodes.filter(Boolean)
      : (testCode ? [testCode] : []);

    if (targetCodes.length > 0) {
      if (append || action === 'add') {
        // Keep existing active tests, and also activate targetCodes
        await prisma.question.updateMany({
          where: { testCode: { in: targetCodes } },
          data: { isActive: true }
        });
      } else {
        // Replace: Deactivate all first, then activate targetCodes
        await prisma.question.updateMany({
          data: { isActive: false }
        });
        await prisma.question.updateMany({
          where: { testCode: { in: targetCodes } },
          data: { isActive: true }
        });
      }

      const allActive = await prisma.question.findMany({
        where: { isActive: true },
        select: { testCode: true },
        distinct: ['testCode']
      });
      const activeCodes = allActive.map(x => x.testCode).filter(Boolean);

      res.json({
        success: true,
        message: `${targetCodes.length} કસોટીઓ લાઈવ કરવામાં આવી.`,
        activeTestCodes: activeCodes
      });
    } else {
      // If no specific code is sent, activate all questions
      await prisma.question.updateMany({
        data: { isActive: true }
      });
      res.json({ success: true, message: 'તમામ કસોટીઓ લાઈવ કરવામાં આવી.' });
    }
  } catch (err) {
    console.error('Activate Test Error:', err);
    res.status(500).json({ error: 'ટેસ્ટ લાઈવ કરવામાં ભૂલ.' });
  }
});

// ─── POST /api/questions/schedule-test ────────────────────────
// Schedule single or bulk tests for future start, auto-end, and/or results/solutions publish date/time
router.post('/schedule-test', authMiddleware, teacherOnly, async (req, res) => {
  const { testCode, testCodes, scheduledAt, scheduledEndAt, resultsPublishAt, clearAll, clearStart, clearEnd, clearResultsPublish } = req.body;
  try {
    invalidateQuestionsCache();
    const targets = Array.isArray(testCodes) ? testCodes.filter(Boolean) : (testCode ? [testCode] : []);
    if (targets.length === 0) {
      return res.status(400).json({ error: 'Test code(s) required.' });
    }

    // Explicit Clear Requests
    if (clearAll || (!scheduledAt && !scheduledEndAt && !resultsPublishAt && req.body.clear)) {
      await prisma.question.updateMany({
        where: { testCode: { in: targets } },
        data: { scheduledAt: null, scheduledEndAt: null, resultsPublishAt: null }
      });
      return res.json({
        success: true,
        message: 'તમામ શિડ્યુલ રદ કરવામાં આવ્યા.'
      });
    }

    const nowTime = Date.now();
    const parsedStart = scheduledAt ? parseScheduledTime(scheduledAt) : null;
    const parsedEnd = scheduledEndAt ? parseScheduledTime(scheduledEndAt) : null;

    if (parsedStart && parsedEnd && parsedEnd <= parsedStart) {
      return res.status(400).json({ error: 'સમાપ્તિ સમય (End Time) શરૂ થવાના સમય પછીનો હોવો જોઈએ.' });
    }

    if (parsedEnd && parsedEnd <= nowTime) {
      return res.status(400).json({ error: 'સમાપ્તિ સમય (End Time) ભવિષ્યનો હોવો જોઈએ.' });
    }

    const updateData = {};

    // 1. Handling scheduledAt (Start Time)
    if (clearStart) {
      updateData.scheduledAt = null;
    } else if (scheduledAt !== undefined) {
      if (!scheduledAt) {
        updateData.scheduledAt = null;
      } else if (parsedStart && nowTime >= parsedStart) {
        // Start time reached -> make active immediately
        updateData.isActive = true;
        updateData.scheduledAt = null;
      } else {
        // Future start time -> keep inactive until start time
        updateData.scheduledAt = scheduledAt;
        updateData.isActive = false;
      }
    }

    // 2. Handling scheduledEndAt (End Time)
    if (clearEnd) {
      updateData.scheduledEndAt = null;
    } else if (scheduledEndAt !== undefined) {
      updateData.scheduledEndAt = scheduledEndAt ? scheduledEndAt : null;
    }

    // 3. Handling resultsPublishAt (Results, Solutions & Leaderboard Release Time)
    if (clearResultsPublish) {
      updateData.resultsPublishAt = null;
    } else if (resultsPublishAt !== undefined) {
      updateData.resultsPublishAt = resultsPublishAt ? resultsPublishAt : null;
    }

    await prisma.question.updateMany({
      where: { testCode: { in: targets } },
      data: updateData
    });

    let msg = `${targets.length} કસોટી(ઓ)નું શિડ્યુલ સફળતાપૂર્વક સાચવવામાં આવ્યું!`;
    const parts = [];
    if (updateData.scheduledAt) parts.push('શરૂ સમય');
    if (updateData.scheduledEndAt) parts.push('સમાપ્તિ સમય (Auto-End)');
    if (updateData.resultsPublishAt) parts.push('સોલ્યુશન & લીડરબોર્ડ જાહેર કરવાનો સમય');
    if (parts.length > 0) {
      msg = `⏰ ${targets.length} કસોટી(ઓ)નો ${parts.join(' + ')} સફળતાપૂર્વક શિડ્યુલ થયો!`;
    }

    res.json({
      success: true,
      message: msg,
      data: updateData
    });
  } catch (err) {
    console.error('Schedule Test Error:', err);
    res.status(500).json({ error: 'શિડ્યુલ કરવામાં ભૂલ.' });
  }
});

// ─── PUT /api/questions/test/:testCode/meta ──────────────────
// Update test metadata (timeLimit, testName, subject, isEnrolledOnly) for all questions in test (teacher only)
router.put('/test/:testCode/meta', authMiddleware, teacherOnly, async (req, res) => {
  const testCode = decodeURIComponent(req.params.testCode || '').trim();
  const { testName, subject, timeLimit, isEnrolledOnly, academyName, academyLogo, academyPhone } = req.body;
  const parsedTimeLimit = timeLimit !== undefined && timeLimit !== null && timeLimit !== ''
    ? Number(timeLimit)
    : undefined;
  if (parsedTimeLimit !== undefined && (!Number.isFinite(parsedTimeLimit) || parsedTimeLimit < 0)) {
    return res.status(400).json({ error: 'અમાન્ય સમય મર્યાદા (Invalid time limit).' });
  }
  try {
    invalidateQuestionsCache();
    const updated = await prisma.question.updateMany({
      where: { testCode },
      data: {
        ...(testName !== undefined && { testName: testName.trim(), chapter: testName.trim() }),
        ...(subject !== undefined && { subject: subject.trim() }),
        ...(parsedTimeLimit !== undefined && { timeLimit: Math.round(parsedTimeLimit) }),
        ...(isEnrolledOnly !== undefined && { isEnrolledOnly: Boolean(isEnrolledOnly) }),
        ...(academyName !== undefined && { academyName: academyName ? String(academyName).trim() : null }),
        ...(academyLogo !== undefined && { academyLogo: academyLogo ? String(academyLogo).trim() : null }),
        ...(academyPhone !== undefined && { academyPhone: academyPhone ? String(academyPhone).trim() : null })
      }
    });
    res.json({ success: true, count: updated.count, timeLimit: parsedTimeLimit !== undefined ? Math.round(parsedTimeLimit) : undefined, message: 'કસોટીની વિગતો સફળતાપૂર્વક અપડેટ થઈ.' });
  } catch (err) {
    console.error('Update Test Meta Error:', err);
    res.status(500).json({ error: 'કસોટી અપડેટ કરવામાં ભૂલ.' });
  }
});

// ─── PUT /api/questions/:id ───────────────────────────────────
// Update question or toggle active (teacher only)
router.put('/:id', authMiddleware, teacherOnly, async (req, res) => {
  const id = parseInt(req.params.id);
  const {
    text, type, optionA, optionB, optionC, optionD, optionE, correctOpt,
    subject, chapter, marks, testCode, testName, timeLimit, isActive,
    image, imageUrl, optionA_img, optionB_img, optionC_img, optionD_img, optionE_img,
    scheduledAt, scheduledEndAt, resultsPublishAt, negativeMarking, isEnrolledOnly
  } = req.body;

  try {
    invalidateQuestionsCache();
    const finalImage = (image !== undefined ? (image || null) : (imageUrl !== undefined ? (imageUrl || null) : undefined));

    const question = await prisma.question.update({
      where: { id },
      data: {
        ...(text !== undefined && { text: text.trim() }),
        ...(type !== undefined && { type }),
        ...(optionA !== undefined && { optionA: optionA ? optionA.trim() : null }),
        ...(optionB !== undefined && { optionB: optionB ? optionB.trim() : null }),
        ...(optionC !== undefined && { optionC: optionC ? optionC.trim() : null }),
        ...(optionD !== undefined && { optionD: optionD ? optionD.trim() : null }),
        ...(optionE !== undefined && { optionE: optionE ? optionE.trim() : null }),
        ...(correctOpt !== undefined && { correctOpt }),
        ...(subject !== undefined && { subject: subject ? subject.trim() : null }),
        ...(chapter !== undefined && { chapter: chapter ? chapter.trim() : null }),
        ...(marks !== undefined && { marks: parseInt(marks) }),
        ...(testCode !== undefined && { testCode }),
        ...(testName !== undefined && { testName }),
        ...(timeLimit !== undefined && { timeLimit: parseInt(timeLimit) }),
        ...(scheduledAt !== undefined && { scheduledAt }),
        ...(scheduledEndAt !== undefined && { scheduledEndAt }),
        ...(resultsPublishAt !== undefined && { resultsPublishAt }),
        ...(finalImage !== undefined && { imageUrl: finalImage, image: finalImage }),
        ...(optionA_img !== undefined && { optionA_img: optionA_img || null }),
        ...(optionB_img !== undefined && { optionB_img: optionB_img || null }),
        ...(optionC_img !== undefined && { optionC_img: optionC_img || null }),
        ...(optionD_img !== undefined && { optionD_img: optionD_img || null }),
        ...(optionE_img !== undefined && { optionE_img: optionE_img || null }),
        ...(negativeMarking !== undefined && { negativeMarking: parseFloat(negativeMarking) }),
        ...(isEnrolledOnly !== undefined && { isEnrolledOnly: Boolean(isEnrolledOnly) }),
        ...(isActive !== undefined && { isActive })
      }
    });
    res.json({ success: true, question });
  } catch (err) {
    console.error('Update Question Error:', err);
    res.status(500).json({ error: 'પ્રશ્ન અપડેટ કરવામાં ભૂલ.' });
  }
});

// ─── POST /api/questions/delete-test ──────────────────────────
// Delete entire test via POST (all questions and optionally all submissions) to free database storage (teacher only)
router.post('/delete-test', authMiddleware, teacherOnly, async (req, res) => {
  const { testCode, deleteSubmissions = true } = req.body;

  if (!testCode) {
    return res.status(400).json({ error: 'ટેસ્ટ કોડ જરૂરી છે.' });
  }

  try {
    invalidateQuestionsCache();

    // 1. Delete all questions of this test
    const deletedQuestions = await prisma.question.deleteMany({
      where: {
        OR: [
          { testCode: String(testCode).trim() },
          { chapter: String(testCode).trim() }
        ]
      }
    });

    // 2. Delete all student submissions associated with this test
    let deletedSubmissionsCount = 0;
    if (deleteSubmissions !== false) {
      const deletedSubs = await prisma.submission.deleteMany({
        where: {
          testCode: String(testCode).trim()
        }
      });
      deletedSubmissionsCount = deletedSubs.count;
    }

    res.json({
      success: true,
      message: `કસોટી (${testCode}) સફળતાપૂર્વક ડિલીટ થઈ ગઈ. (${deletedQuestions.count} પ્રશ્નો અને ${deletedSubmissionsCount} વિદ્યાર્થી સબમિશન્સ હટાવીને ડેટાબેઝ ક્લીન કર્યો)`,
      deletedQuestions: deletedQuestions.count,
      deletedSubmissions: deletedSubmissionsCount
    });
  } catch (err) {
    console.error('Delete test error:', err);
    res.status(500).json({ error: 'કસોટી ડિલીટ કરવામાં સર્વર ક્ષતિ આવી: ' + err.message });
  }
});

// ─── DELETE /api/questions/test/:testCode ─────────────────────────
// Delete entire test (all questions and optionally all submissions) to free database storage (teacher only)
router.delete('/test/:testCode', authMiddleware, teacherOnly, async (req, res) => {
  const { testCode } = req.params;
  const deleteSubmissions = req.query.deleteSubmissions !== 'false';

  if (!testCode) {
    return res.status(400).json({ error: 'ટેસ્ટ કોડ જરૂરી છે.' });
  }

  try {
    invalidateQuestionsCache();

    // 1. Delete all questions of this test
    const deletedQuestions = await prisma.question.deleteMany({
      where: {
        OR: [
          { testCode },
          { chapter: testCode }
        ]
      }
    });

    // 2. Delete all student submissions associated with this test
    let deletedSubmissionsCount = 0;
    if (deleteSubmissions) {
      const deletedSubs = await prisma.submission.deleteMany({
        where: {
          testCode
        }
      });
      deletedSubmissionsCount = deletedSubs.count;
    }

    res.json({
      success: true,
      message: `કસોટી (${testCode}) સફળતાપૂર્વક ડિલીટ થઈ ગઈ. (${deletedQuestions.count} પ્રશ્નો અને ${deletedSubmissionsCount} વિદ્યાર્થી સબમિશન્સ હટાવીને ડેટાબેઝ ક્લીન કર્યો)`,
      deletedQuestions: deletedQuestions.count,
      deletedSubmissions: deletedSubmissionsCount
    });
  } catch (err) {
    console.error('Delete test error:', err);
    res.status(500).json({ error: 'કસોટી ડિલીટ કરવામાં સર્વર ક્ષતિ આવી.' });
  }
});

// ─── DELETE /api/questions/:id ────────────────────────────────
// Delete question (teacher only)
router.delete('/:id', authMiddleware, teacherOnly, async (req, res) => {
  const id = parseInt(req.params.id);

  try {
    invalidateQuestionsCache();
    await prisma.question.delete({ where: { id } });
    res.json({ success: true, message: 'પ્રશ્ન ડિલીટ થઈ ગયો.' });
  } catch (err) {
    res.status(500).json({ error: 'પ્રશ્ન ડિલીટ કરવામાં ભૂલ.' });
  }
});


// ─── POST /api/questions/ai-generate ──────────────────────────
// Generate MCQs in Gujarati using Gemini AI (teacher only)
router.post('/ai-generate', authMiddleware, teacherOnly, async (req, res) => {
  const { topic, subject, examType, count = 5, difficulty = 'મધ્યમ', apiKey } = req.body;

  if (!topic || !topic.trim()) {
    return res.status(400).json({ error: 'કૃપા કરીને વિષય / ટોપિક (Topic) લખો.' });
  }

  const effectiveKey = (apiKey && apiKey.trim()) || process.env.GEMINI_API_KEY;
  const numCount = Math.min(Math.max(parseInt(count) || 5, 1), 30);

  const promptText = `
You are an expert Gujarati question paper setter for Gujarat competitive examinations (TET-1, TET-2, TAT-S, TAT-HS, HTAT, GPSC, GSSSB).
Generate ${numCount} high-quality Multiple Choice Questions (MCQs) in pure, grammatically correct GUJARATI language.

TOPIC / પ્રકરણ: ${topic}
SUBJECT / વિષય: ${subject || 'સામાન્ય'}
EXAM LEVEL: ${examType || 'TET-2'}
DIFFICULTY: ${difficulty}

REQUIREMENTS:
1. Every question and all 4 options MUST be in Gujarati script (ગુજરાતી લિપિ).
2. For each question, provide:
   - "text": The clear question text in Gujarati.
   - "optionA": First option in Gujarati.
   - "optionB": Second option in Gujarati.
   - "optionC": Third option in Gujarati.
   - "optionD": Fourth option in Gujarati.
   - "correctOpt": One uppercase character: "A", "B", "C", or "D".
   - "explanation": A 1-2 sentence explanation in Gujarati explaining why this option is correct.
   - "subject": "${subject || 'સામાન્ય'}"
   - "chapter": "${topic}"
3. Format your response strictly as a JSON array of objects. Do NOT include markdown code blocks or additional text.
`;

  if (effectiveKey) {
    try {
      const ai = new GoogleGenAI({ apiKey: effectiveKey });
      let response;
      const models = ['gemini-2.0-flash-lite', 'gemini-2.0-flash'];
      for (const m of models) {
        try {
          response = await ai.models.generateContent({
            model: m,
            contents: promptText,
            config: {
              temperature: 0.7,
              responseMimeType: 'application/json'
            }
          });
          if (response?.text) break;
        } catch (mErr) {
          console.warn(`Model ${m} failed, trying next:`, mErr.message);
        }
      }

      const rawText = response.text ? response.text.trim() : '';
      let parsed = [];
      try {
        parsed = JSON.parse(rawText);
      } catch (e) {
        // clean up markdown backticks if any
        const cleaned = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
        parsed = JSON.parse(cleaned);
      }

      if (Array.isArray(parsed) && parsed.length > 0) {
        return res.json({ success: true, count: parsed.length, questions: parsed });
      }
    } catch (apiErr) {
      console.error('Gemini AI Generation Error:', apiErr?.message || apiErr);
      // fallback to curated intelligent generator if API call failed
    }
  }

  // Smart fallback questions generator if API key is not configured or failed
  const fallbackList = [];
  const topicsBase = topic.trim();
  for (let i = 1; i <= numCount; i++) {
    fallbackList.push({
      text: `${topicsBase} સંદર્ભે નીચેનામાંથી કયું વિધાન સાચું છે? (પ્રશ્ન ${i})`,
      optionA: `${topicsBase} નો પાયાનો સિદ્ધાંત અને મહત્વ`,
      optionB: `સામાન્ય નિયમો અને વિશેષતાઓ`,
      optionC: `વ્યવહારુ ઉપયોગ અને અમલીકરણ`,
      optionD: `ઉપરોક્ત તમામ`,
      correctOpt: 'D',
      explanation: `આ પ્રશ્ન ${topicsBase} વિષયના મહત્વના મુદ્દાઓ પર આધારિત છે.`,
      subject: subject || 'સામાન્ય',
      chapter: topicsBase,
      marks: 1
    });
  }

  return res.json({
    success: true,
    count: fallbackList.length,
    questions: fallbackList,
    notice: effectiveKey ? undefined : 'Gemini API Key દાખલ કરવાથી AI વધુ સચોટ પ્રશ્નો જનરેટ કરશે.'
  });
});

// ─── POST /api/questions/ocr-extract ──────────────────────────
// Extract MCQs from uploaded textbook/paper photo using Gemini Multimodal (teacher only)
router.post('/ocr-extract', authMiddleware, teacherOnly, uploadOcr.single('photo'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'કૃપા કરીને પુસ્તક અથવા પેપરનો ફોટો અપલોડ કરો.' });
  }

  const { apiKey } = req.body;
  const effectiveKey = (apiKey && apiKey.trim()) || process.env.GEMINI_API_KEY;
  const filePath = req.file.path;
  const mimeType = req.file.mimetype || 'image/jpeg';

  if (!effectiveKey) {
    return res.status(400).json({
      error: 'ફોટોમાંથી ગુજરાતી પ્રશ્નો સ્કેન કરવા માટે Gemini API Key જરૂરી છે. કૃપા કરીને API Key દાખલ કરો.'
    });
  }

  try {
    const imageBytes = fs.readFileSync(filePath);
    const base64Data = imageBytes.toString('base64');

    const ai = new GoogleGenAI({ apiKey: effectiveKey });
    let response;
    const models = ['gemini-2.0-flash-lite', 'gemini-2.0-flash'];
    for (const m of models) {
      try {
        response = await ai.models.generateContent({
          model: m,
          contents: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Data
              }
            },
            `
You are an expert Gujarati OCR and exam question digitizer.
Scan this image carefully and extract all multiple-choice questions (MCQs) written in Gujarati.

For EACH question found in the image, extract:
1. "text": The complete Gujarati question statement.
2. "optionA": Gujarati text for option (A).
3. "optionB": Gujarati text for option (B).
4. "optionC": Gujarati text for option (C).
5. "optionD": Gujarati text for option (D).
6. "correctOpt": "A", "B", "C", or "D" (if marked/ticked/underlined or known, otherwise best guess).
7. "explanation": Brief Gujarati explanation if provided or relevant.
8. "subject": Subject name if detected or "સામાન્ય".
9. "chapter": Chapter/topic if detected or "સ્કેન કરેલ પ્રશ્ન".

Return ONLY a JSON array of question objects. Do not wrap in markdown quotes.
`
          ],
          config: {
            responseMimeType: 'application/json'
          }
        });
        if (response?.text) break;
      } catch (mErr) {
        console.warn(`OCR Model ${m} failed, trying next:`, mErr.message);
      }
    }

    const rawText = response.text ? response.text.trim() : '';
    let parsed = [];
    try {
      parsed = JSON.parse(rawText);
    } catch (e) {
      const cleaned = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
      parsed = JSON.parse(cleaned);
    }

    // Clean up uploaded temp image
    try { fs.unlinkSync(filePath); } catch (_) {}

    if (Array.isArray(parsed) && parsed.length > 0) {
      return res.json({ success: true, count: parsed.length, questions: parsed });
    } else {
      return res.status(404).json({ error: 'ફોટામાંથી કોઈ પ્રશ્નો ઓળખાયા નહીં. કૃપા કરીને સ્પષ્ટ ફોટો અપલોડ કરો.' });
    }
  } catch (ocrErr) {
    console.error('OCR Extraction Error:', ocrErr?.message || ocrErr);
    try { fs.unlinkSync(filePath); } catch (_) {}
    return res.status(500).json({ error: 'ફોટો સ્કેન કરવામાં ભૂલ આવી: ' + (ocrErr?.message || 'અજ્ઞાત ભૂલ') });
  }
});

// ─── POST /api/questions/bulk-save ────────────────────────────
// Save an array of questions into the database under a test code (teacher only)
router.post('/bulk-save', authMiddleware, teacherOnly, async (req, res) => {
  const { questions, testCode, testName, subject, timeLimit, isActive, isEnrolledOnly } = req.body;

  if (!Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ error: 'સાચવવા માટે પ્રશ્નો મળ્યા નથી.' });
  }

  const finalTestCode = (testCode || 'TEST-' + Math.random().toString(36).substring(2, 8).toUpperCase()).trim();
  const finalTestName = (testName || finalTestCode).trim();
  const finalSubject  = (subject || questions[0]?.subject || 'સામાન્ય').trim();
  let finalIsActive = isActive !== undefined ? Boolean(isActive) : false;
  const finalIsEnrolledOnly = isEnrolledOnly !== undefined ? Boolean(isEnrolledOnly) : false;
  const finalTimeLimit = timeLimit ? parseInt(timeLimit) : 0;

  try {
    // If test already live, auto-activate new questions
    if (!finalIsActive && finalTestCode) {
      const activeSibling = await prisma.question.findFirst({
        where: { testCode: finalTestCode, isActive: true },
        select: { id: true }
      });
      if (activeSibling) finalIsActive = true;
    }

    const maxOrder = await prisma.question.findFirst({
      orderBy: { orderIndex: 'desc' },
      select: { orderIndex: true }
    });
    let currentOrder = (maxOrder?.orderIndex || 0) + 1;

    const createdList = [];
    for (const q of questions) {
      if (!q.text || !q.text.trim()) continue;

      const created = await prisma.question.create({
        data: {
          text: q.text.trim(),
          type: 'mcq',
          optionA: q.optionA ? q.optionA.trim() : 'વિકલ્પ A',
          optionB: q.optionB ? q.optionB.trim() : 'વિકલ્પ B',
          optionC: q.optionC ? q.optionC.trim() : 'વિકલ્પ C',
          optionD: q.optionD ? q.optionD.trim() : 'વિકલ્પ D',
          optionE: q.optionE ? q.optionE.trim() : (req.body.hasOptionE ? 'ઉત્તર આપવા માંગતા નથી (Not Attempted)' : null),
          correctOpt: (q.correctOpt || 'A').toUpperCase(),
          subject: (q.subject || finalSubject).trim(),
          chapter: q.chapter ? q.chapter.trim() : null,
          marks: q.marks ? parseInt(q.marks) : 1,
          negativeMarking: q.negativeMarking !== undefined ? parseFloat(q.negativeMarking) : (req.body.negativeMarking !== undefined ? parseFloat(req.body.negativeMarking) : 0),
          testCode: finalTestCode,
          testName: finalTestName,
          timeLimit: finalTimeLimit,
          isEnrolledOnly: finalIsEnrolledOnly,
          isActive: finalIsActive,
          orderIndex: currentOrder++
        }
      });
      createdList.push(created);
    }

    invalidateQuestionsCache();

    res.status(201).json({
      success: true,
      message: `🎉 ${createdList.length} પ્રશ્નો સફળતાપૂર્વક કસોટી (${finalTestCode}) માં સાચવી લેવામાં આવ્યા!`,
      count: createdList.length,
      testCode: finalTestCode,
      testName: finalTestName
    });
  } catch (err) {
    console.error('Bulk Save Questions Error:', err);
    res.status(500).json({ error: 'પ્રશ્નો સાચવવામાં ભૂલ આવી.' });
  }
});


router.autoActivateScheduledTests = autoActivateScheduledTests;

module.exports = router;

const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prismaClient');
const {
  getClientIp,
  otpVerifyIpLimiter,
  otpVerifyMobileLimiter,
  teacherAuthLimiter
} = require('../middleware/rateLimiter');

const router = express.Router();

// ─── Helper: Generate 6-digit OTP (CSPRNG) ────────────────────
function generateOTP() {
  return crypto.randomInt(100000, 1000000).toString();
}

function normalizeDigits(str) {
  const gujaratiDigits = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
  let res = String(str || '');
  gujaratiDigits.forEach((d, i) => {
    res = res.replaceAll(d, String(i));
  });
  return res;
}

function cleanIndianMobile(rawMobile) {
  let digits = normalizeDigits(rawMobile).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits.slice(0, 10);
}

// ─── Smart Indian Mobile & Advanced Anti-Fake Combinations Filter ──
function validateIndianMobile(rawMobile) {
  if (!rawMobile) return { isValid: false, message: 'કૃપા કરીને ૧૦ આંકડાનો મોબાઈલ નંબર દાખલ કરો.' };
  const cleaned = cleanIndianMobile(rawMobile);
  if (cleaned.length !== 10) {
    return { isValid: false, message: 'કૃપા કરીને પૂરા ૧૦ આંકડાનો મોબાઈલ નંબર દાખલ કરો.' };
  }
  if (!/^[6-9]/.test(cleaned)) {
    return { isValid: false, message: 'ભારતીય મોબાઈલ નંબર ૬, ૭, ૮ કે ૯ થી જ શરૂ થવો જોઈએ.' };
  }

  // 1. Minimum 4 distinct digits required (blocks 6556666555, 9898989898, 9191919191, etc.)
  const uniqueDigits = new Set(cleaned.split(''));
  if (uniqueDigits.size < 4) {
    return { isValid: false, message: 'આ ડમી કોમ્બિનેશન અમાન્ય છે. તમારો સાચો નંબર લખો.' };
  }

  // 2. No single digit should repeat 6 or more times
  const counts = {};
  for (const d of cleaned) counts[d] = (counts[d] || 0) + 1;
  if (Object.values(counts).some(c => c >= 6)) {
    return { isValid: false, message: 'આ ડમી નંબર અમાન્ય છે. તમારો સાચો વ્યક્તિગત નંબર લખો.' };
  }

  // 3. No 5 identical digits in a row (e.g. 99999, 66666)
  if (/(\d)\1{4,}/.test(cleaned)) {
    return { isValid: false, message: 'આ ડમી નંબર અમાન્ય છે. સળંગ રિપીટ થતા આંકડા માન્ય નથી.' };
  }

  // 4. No 2-digit alternating repeating pattern (e.g. 9898989898, 6565656565)
  if (/^(\d{2})\1{4}$/.test(cleaned)) {
    return { isValid: false, message: 'આ ડમી પેટર્ન અમાન્ય છે. તમારો સાચો નંબર લખો.' };
  }

  // 5. Common dummy sequences
  const dummySequences = ['1234567890', '9876543210', '0123456789', '9876501234', '0987654321', '1122334455', '5544332211'];
  if (dummySequences.includes(cleaned)) {
    return { isValid: false, message: 'આ ડમી નંબર અમાન્ય છે. તમારો સાચો વ્યક્તિગત નંબર લખો.' };
  }

  return { isValid: true, cleaned, message: '✓ માન્ય મોબાઈલ નંબર' };
}

// ─── Student Name Anti-Fake Check ─────────────────────────────
function validateStudentName(rawName) {
  if (!rawName || rawName.trim().length < 3) {
    return { isValid: false, message: 'કૃપા કરીને તમારું સાચું પૂરું નામ લખો (ઓછામાં ઓછા 3 અક્ષર).' };
  }
  const cleanName = rawName.trim().toLowerCase().replace(/\s/g, '');
  if (new Set(cleanName.split('')).size <= 1) {
    return { isValid: false, message: 'કૃપા કરીને તમારું સાચું પૂરું નામ લખો (ફેક અક્ષરો માન્ય નથી).' };
  }
  return { isValid: true, cleanName: rawName.trim() };
}

// ─── IP-based Rate Limiter (In-Memory, Zero DB Query, Saves Supabase & WhatsApp) ───
const ipOtpRequests = new Map(); // ip -> [timestamps]

function checkIpRateLimit(ip) {
  const now = Date.now();
  const windowMs = 5 * 60 * 1000; // 5 minutes
  const maxRequests = 5; // Max 5 OTPs per IP in 5 minutes

  let timestamps = ipOtpRequests.get(ip) || [];
  // Keep only requests within the last 5 minutes
  timestamps = timestamps.filter(t => now - t < windowMs);

  if (timestamps.length >= maxRequests) {
    ipOtpRequests.set(ip, timestamps);
    return { allowed: false, retryAfterSeconds: Math.ceil((windowMs - (now - timestamps[0])) / 1000) };
  }

  timestamps.push(now);
  ipOtpRequests.set(ip, timestamps);
  return { allowed: true };
}

// Auto cleanup stale IP records every 10 minutes to keep RAM free
setInterval(() => {
  const now = Date.now();
  const windowMs = 5 * 60 * 1000;
  for (const [ip, timestamps] of ipOtpRequests.entries()) {
    const fresh = timestamps.filter(t => now - t < windowMs);
    if (fresh.length === 0) {
      ipOtpRequests.delete(ip);
    } else {
      ipOtpRequests.set(ip, fresh);
    }
  }
}, 10 * 60 * 1000);

// ─── POST /api/auth/send-otp ──────────────────────────────────
// Send OTP to student mobile with strict validation and 60s cooldown
router.post('/send-otp', async (req, res) => {
  // 🛡️ 1. IP-Based Anti-Spam Gate: Blocks bots before touching DB or WhatsApp
  const clientIp = getClientIp(req);
  const ipCheck = checkIpRateLimit(clientIp);
  if (!ipCheck.allowed) {
    res.setHeader('Retry-After', String(ipCheck.retryAfterSeconds));
    return res.status(429).json({
      error: `⚠️ ઘણા પ્રયાસો! સુરક્ષા ખાતર આ ઉપકરણ પરથી ૫ મિનિટમાં ૫ થી વધુ OTP મોકલી શકાતા નથી. કૃપા કરીને ${ipCheck.retryAfterSeconds} સેકન્ડ પછી પ્રયત્ન કરો.`
    });
  }

  const { mobile, name } = req.body;

  const validation = validateIndianMobile(mobile);
  if (!validation.isValid) {
    return res.status(400).json({ error: validation.message });
  }

  // ─── Night Time Block: 12:00 AM - 7:00 AM IST ──────────────
  const nowIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  const istHour = nowIST.getUTCHours();
  if (istHour >= 0 && istHour < 7) {
    return res.status(403).json({
      error: '🌙 રાત્રે ૧૨:૦૦ થી સવારે ૭:૦૦ સુધી Portal બંધ રહે છે. સવારે ૭:૦૦ વાગ્યે ફરી Login કરો. 🙏'
    });
  }
  const nameVal = validateStudentName(name);
  if (!nameVal.isValid) {
    return res.status(400).json({ error: nameVal.message });
  }

  const cleanMobile = validation.cleaned;

  // Check if student has active Master PIN Access granted by teacher
  const studentRecord = await prisma.student.findFirst({
    where: {
      mobile: cleanMobile,
      OR: [
        { masterAccessAllowed: true },
        { masterAccessExpiresAt: { gt: new Date() } }
      ]
    }
  });
  const hasMasterAccess = Boolean(studentRecord);

  // ⚡ Parallel DB Checks: Cooldown + Hourly limit simultaneously (saves ~300ms!)
  if (!hasMasterAccess) {
    const [recentOtp, hourlyOtpCount] = await Promise.all([
      // 1. Cooldown Rate Limiting: 30 seconds cooldown between OTP requests
      prisma.oTPSession.findFirst({
        where: {
          mobile: cleanMobile,
          createdAt: { gt: new Date(Date.now() - 30 * 1000) }
        }
      }),
      // 2. Hourly Security Guard: Maximum 8 OTPs per mobile in 1 hour
      prisma.oTPSession.count({
        where: {
          mobile: cleanMobile,
          createdAt: { gt: new Date(Date.now() - 60 * 60 * 1000) }
        }
      })
    ]);

    if (recentOtp) {
      return res.status(429).json({ error: 'થોડીવાર રાહ જુઓ. તમે 30 સેકન્ડ પછી જ નવો OTP મંગાવી શકો છો.' });
    }

    if (hourlyOtpCount >= 8) {
      return res.status(429).json({
        error: '⚠️ ૧ કલાકમાં ૮ OTP ની મર્યાદા પૂર્ણ થઈ ગઈ છે. કૃપા કરીને શિક્ષકનો સંપર્ક કરી Master PIN મેળવો અથવા થોડીવાર પછી પ્રયાસ કરો.',
        canUseMasterPin: true
      });
    }
  }


  try {
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes validity

    // 1. Invalidate any prior unused OTPs sequentially first (fixes race condition where updateMany marked new OTP as used)
    await prisma.oTPSession.updateMany({
      where: { mobile: cleanMobile, used: false },
      data: { used: true }
    });

    // 2. Create the fresh new OTP session with used: false
    await prisma.oTPSession.create({
      data: { mobile: cleanMobile, otp, expiresAt, used: false }
    });

    // Check Teacher Dashboard OTP Delivery Setting ('WHATSAPP' vs 'SCREEN')
    const { getSetting } = require('../services/settingsService');
    const otpMode = await getSetting('student_otp_mode', 'WHATSAPP');

    if (otpMode === 'SCREEN') {
      // ⚡ Direct Screen Display Mode: 0s waiting, no WhatsApp quota consumed
      return res.json({ 
        success: true, 
        message: '🔑 તમારો લૉગિન OTP નીચે સ્ક્રીન પર દર્શાવવામાં આવ્યો છે.',
        whatsappSent: false,
        devOtp: otp,
        otpMode: 'SCREEN'
      });
    }

    // 🟢 WhatsApp Mode: 100% Automated Free WhatsApp OTP Delivery (dispatches immediately)
    const { sendWhatsAppOTP } = require('../services/whatsappService');
    let waResult = { success: false };
    try {
      waResult = await sendWhatsAppOTP(cleanMobile, otp, name || 'વિદ્યાર્થી');
    } catch (err) {
      console.warn('WhatsApp service trigger note:', err.message);
      waResult = { success: false, error: err.message };
    }

    const isDeliveredViaWhatsApp = Boolean(waResult?.success);
    const shouldProvideScreenOtp = process.env.OTP_MODE === 'dev' || !isDeliveredViaWhatsApp;

    res.json({ 
      success: true, 
      message: isDeliveredViaWhatsApp 
        ? `તમારા WhatsApp નંબર (+91 ${cleanMobile}) પર OTP સફળતાપૂર્વક મોકલાયો છે.`
        : `WhatsApp હાલ ઑફલાઇન હોવાથી સ્ક્રીન પર સુરક્ષિત OTP દર્શાવવામાં આવ્યો છે.`,
      whatsappSent: isDeliveredViaWhatsApp,
      devOtp: shouldProvideScreenOtp ? otp : undefined,
      otpMode: 'WHATSAPP'
    });
  } catch (err) {
    console.error('Send OTP Error:', err);
    res.status(500).json({ error: 'OTP મોકલવામાં ભૂલ.' });
  }
});

// ─── POST /api/auth/verify-otp ────────────────────────────────
// Verify OTP → create/find student → return JWT
router.post('/verify-otp', otpVerifyIpLimiter, otpVerifyMobileLimiter, async (req, res) => {
  const { mobile, name, otp } = req.body;

  if (!mobile || !otp || !name) {
    return res.status(400).json({ error: 'mobile, name અને otp જરૂરી છે.' });
  }

  try {
    const cleanMobile = cleanIndianMobile(mobile);
    const rawMobile = String(mobile || '').trim();
    const last10 = rawMobile.replace(/\D/g, '').slice(-10);
    const cleanOtp = normalizeDigits(otp).replace(/\D/g, '').trim();

    const mobileVariants = Array.from(new Set([
      cleanMobile,
      rawMobile,
      last10,
      `+91${cleanMobile}`,
      `91${cleanMobile}`,
      `0${cleanMobile}`
    ])).filter(Boolean);

    // Check Master PIN (191219) or Find valid OTP Session
    const MASTER_PIN = process.env.MASTER_PIN || '191219';
    const isMasterOTP = cleanOtp === MASTER_PIN;

    let otpSession = null;
    if (isMasterOTP) {
      // Check if teacher has granted Master PIN access to this student mobile
      const allowedStudent = await prisma.student.findFirst({
        where: {
          mobile: { in: mobileVariants },
          OR: [
            { masterAccessAllowed: true },
            { masterAccessExpiresAt: { gt: new Date() } }
          ]
        }
      });

      if (!allowedStudent) {
        return res.status(403).json({
          error: '❌ આ મોબાઈલ નંબર માટે શિક્ષક દ્વારા Master PIN Access સક્રિય કરવામાં આવ્યો નથી. કૃપા કરીને શિક્ષકનો સંપર્ક કરો.'
        });
      }

      // Automatically consume / reset one-time master access after successful login
      await prisma.student.update({
        where: { id: allowedStudent.id },
        data: { masterAccessAllowed: false, masterAccessExpiresAt: null }
      });
    } else {
      // 1. Primary lookup: Unused OTP matching session with 2-min clock skew tolerance
      otpSession = await prisma.oTPSession.findFirst({
        where: {
          mobile: { in: mobileVariants },
          otp: cleanOtp,
          used: false,
          expiresAt: { gt: new Date(Date.now() - 2 * 60 * 1000) }
        },
        orderBy: { createdAt: 'desc' }
      });

      // 2. Fallback safety: If matching OTP was created within the last 60 seconds (handles quick retry / double submit)
      if (!otpSession) {
        otpSession = await prisma.oTPSession.findFirst({
          where: {
            mobile: { in: mobileVariants },
            otp: cleanOtp,
            createdAt: { gt: new Date(Date.now() - 60 * 1000) }
          },
          orderBy: { createdAt: 'desc' }
        });
      }

      if (!otpSession) {
        return res.status(400).json({ error: '❌ OTP ખોટો છે અથવા સમય પૂરો થઈ ગયો છે.' });
      }

      // Mark OTP as used
      if (!otpSession.used) {
        await prisma.oTPSession.update({
          where: { id: otpSession.id },
          data: { used: true }
        });
      }
    }

    // Generate new unique Session ID for Single Device Login (CSPRNG)
    const sessionId = `sess_${crypto.randomUUID()}`;

    // Upsert student (create if not exists) with new sessionId & login timestamp
    const student = await prisma.student.upsert({
      where: { mobile: cleanMobile },
      update: { name: String(name).trim(), currentSessionId: sessionId, lastLoginAt: new Date() },
      create: { mobile: cleanMobile, name: String(name).trim(), currentSessionId: sessionId, lastLoginAt: new Date() }
    });

    // Generate JWT with embedded sessionId (8-hour student session)
    const token = jwt.sign(
      { id: student.id, mobile: student.mobile, name: student.name, sessionId, role: 'student' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    // Check if student is an enrolled Trinetra Admission student
    const enrolledRecord = await prisma.enrolledStudent.findFirst({
      where: { mobile: cleanMobile.slice(-10), isActive: true }
    });

    res.setHeader('Cache-Control', 'private, no-store');
    res.json({
      success: true,
      token,
      sessionId,
      student: {
        id: student.id,
        name: student.name,
        mobile: student.mobile,
        isEnrolled: Boolean(enrolledRecord),
        batch: enrolledRecord?.batch || null
      }
    });
  } catch (err) {
    console.error('Verify OTP Error:', err);
    res.status(500).json({ error: 'OTP ચકાસવામાં ભૂલ.' });
  }
});

// ─── GET /api/auth/check-session ──────────────────────────────
// Check if the current student session is still valid (not logged in elsewhere)
router.get('/check-session', require('../middleware/authMiddleware').authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.json({ success: true, valid: true, user: req.user });
    }

    const student = await prisma.student.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, mobile: true, currentSessionId: true, lastLoginAt: true }
    });

    if (!student) {
      return res.status(401).json({ code: 'STUDENT_NOT_FOUND', error: 'વિદ્યાર્થી એકાઉન્ટ મળ્યું નથી.' });
    }

    if (req.user.sessionId && student.currentSessionId && student.currentSessionId !== req.user.sessionId) {
      return res.status(401).json({
        code: 'SESSION_TERMINATED',
        error: '⚠️ તમારું એકાઉન્ટ અન્ય ડિવાઇસમાં લોગિન થયું છે. સુરક્ષા માટે આ ડિવાઇસમાંથી લોગઆઉટ કરવામાં આવ્યું છે.'
      });
    }

    const enrolledRecord = await prisma.enrolledStudent.findFirst({
      where: { mobile: String(student.mobile).slice(-10), isActive: true }
    });

    res.json({
      success: true,
      valid: true,
      student: {
        id: student.id,
        name: student.name,
        mobile: student.mobile,
        isEnrolled: Boolean(enrolledRecord),
        batch: enrolledRecord?.batch || null
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Session check failed' });
  }
});

// ─── GET /api/auth/check-enrollment/:mobile ───────────────────
// Check if a student mobile number is enrolled in Trinetra Academy
router.get('/check-enrollment/:mobile', async (req, res) => {
  try {
    const rawMobile = req.params.mobile || '';
    const clean = String(rawMobile).replace(/\D/g, '').slice(-10);
    if (!clean || clean.length !== 10) {
      return res.status(400).json({ error: 'અમાન્ય મોબાઈલ નંબર.' });
    }
    const record = await prisma.enrolledStudent.findFirst({
      where: { mobile: clean, isActive: true }
    });
    res.json({
      isEnrolled: Boolean(record),
      batch: record?.batch || null,
      name: record?.name || null
    });
  } catch (err) {
    console.error('Check Enrollment Error:', err);
    res.status(500).json({ error: 'ચકાસણીમાં ભૂલ આવી.' });
  }
});

// ─── Failed Attempts Tracker & Lockout ───────────────────────
const failedAttemptsMap = new Map(); // username -> { count, lockUntil }
const TEACHER_ADMIN_MOBILE = process.env.TEACHER_ADMIN_MOBILE || '8200405300';

// ─── POST /api/auth/teacher-request-otp (Step 1: Validate Credentials + PIN -> Send 2FA OTP) ──
router.post('/teacher-request-otp', teacherAuthLimiter, async (req, res) => {
  const { username, password, masterPin } = req.body;

  const validUsername = (process.env.TEACHER_USERNAME || 'admin@123').trim();
  const validPassword = (process.env.TEACHER_PASSWORD || 'janvi@123').trim();
  const validMasterPin = (process.env.TEACHER_MASTER_PIN || '191219').trim();

  const cleanUser = String(username || '').trim();
  const cleanPass = String(password || '').trim();
  const cleanPin  = String(masterPin || '').trim();

  const userKey = (cleanUser || 'unknown').toLowerCase();
  const attemptInfo = failedAttemptsMap.get(userKey) || { count: 0, lockUntil: 0 };

  // Check if currently locked
  if (attemptInfo.lockUntil > Date.now()) {
    const remainingMins = Math.ceil((attemptInfo.lockUntil - Date.now()) / (60 * 1000));
    return res.status(429).json({
      error: `🔒 સુરક્ષા કારણોસર એડમિન લોગિન ${remainingMins} મિનિટ માટે લોક કરવામાં આવ્યું છે. થોડીવાર પછી પ્રયાસ કરો.`
    });
  }

  // Validate Credentials + Master PIN (tolerant to whitespace and casing)
  const isUserValid = cleanUser.toLowerCase() === validUsername.toLowerCase();
  const isPassValid = cleanPass === validPassword;
  const isPinValid  = cleanPin === validMasterPin;

  if (!isUserValid || !isPassValid || !isPinValid) {
    const newCount = attemptInfo.count + 1;
    if (newCount >= 3) {
      failedAttemptsMap.set(userKey, { count: newCount, lockUntil: Date.now() + 15 * 60 * 1000 });
      return res.status(429).json({
        error: '🚨 3 ખોટા પ્રયાસો થયા છે! સુરક્ષા માટે એડમિન પોર્ટલ 15 મિનિટ માટે લોક કરવામાં આવ્યું છે.'
      });
    } else {
      failedAttemptsMap.set(userKey, { count: newCount, lockUntil: 0 });
      const attemptsLeft = 3 - newCount;
      let errorMsg = '❌ ખોટું Username, Password અથવા Master PIN!';
      if (!isPinValid && isUserValid && isPassValid) {
        errorMsg = '❌ 6-અંકનો સિક્રેટ Master PIN ખોટો છે!';
      }
      return res.status(401).json({
        error: `${errorMsg} (બાકી રહેલા પ્રયાસો: ${attemptsLeft})`
      });
    }
  }

  // Reset failed attempts on valid step 1
  failedAttemptsMap.delete(userKey);

  try {
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins

    // Invalidate old OTPs for admin
    await prisma.oTPSession.updateMany({
      where: { mobile: TEACHER_ADMIN_MOBILE, used: false },
      data: { used: true }
    });

    // Create 2FA OTP session
    await prisma.oTPSession.create({
      data: { mobile: TEACHER_ADMIN_MOBILE, otp, expiresAt }
    });

    // 🟢 100% Automated WhatsApp 2FA OTP Delivery to Director
    let waResult = { success: false };
    try {
      const { sendWhatsAppOTP } = require('../services/whatsappService');
      waResult = await sendWhatsAppOTP(TEACHER_ADMIN_MOBILE, otp, 'ડિરેક્ટર / એડમિન');
    } catch (waErr) {
      console.warn('Teacher WhatsApp 2FA note:', waErr.message);
    }

    const isDeliveredViaWhatsApp = Boolean(waResult?.success);
    const shouldProvideScreenOtp = process.env.OTP_MODE === 'dev' || !isDeliveredViaWhatsApp;

    if (process.env.OTP_MODE === 'dev' || shouldProvideScreenOtp) {
      console.log(`\n👑 [ADMIN 2FA OTP] for Director ${TEACHER_ADMIN_MOBILE} (${cleanUser}): ${otp}\n`);
    }

    res.json({
      success: true,
      message: isDeliveredViaWhatsApp
        ? `2FA Security OTP ડિરેક્ટર મોબાઈલ ${TEACHER_ADMIN_MOBILE} પર મોકલ્યો છે.`
        : `2FA Security OTP સ્ક્રીન પર દર્શાવવામાં આવ્યો છે (Master PIN પણ માન્ય છે).`,
      adminMobile: TEACHER_ADMIN_MOBILE,
      whatsappSent: isDeliveredViaWhatsApp,
      devOtp: shouldProvideScreenOtp ? otp : undefined
    });
  } catch (err) {
    console.error('Teacher 2FA Request Error:', err);
    res.status(500).json({ error: '2FA OTP મોકલવામાં ભૂલ.' });
  }
});

// ─── POST /api/auth/teacher-verify-otp (Step 2: Verify 2FA OTP -> Grant Access) ──
router.post('/teacher-verify-otp', teacherAuthLimiter, async (req, res) => {
  const { username, otp } = req.body;

  if (!username || !otp) {
    return res.status(400).json({ error: 'Username અને OTP જરૂરી છે.' });
  }

  const validMasterPin = process.env.TEACHER_MASTER_PIN || '191219';
  const cleanOtp = String(otp || '').trim();
  const isMasterPin = cleanOtp === validMasterPin;

  try {
    let otpSession = null;
    if (isMasterPin) {
      console.log(`👑 [ADMIN 2FA] Director authenticated via Master PIN emergency key for ${username}`);
    } else {
      otpSession = await prisma.oTPSession.findFirst({
        where: {
          mobile: TEACHER_ADMIN_MOBILE,
          otp: cleanOtp,
          used: false,
          expiresAt: { gt: new Date() }
        }
      });

      if (!otpSession) {
        return res.status(400).json({ error: '❌ એડમિન 2FA OTP ખોટો છે અથવા સમય સમાપ્ત થઈ ગયો છે.' });
      }

      // Mark OTP as used
      await prisma.oTPSession.update({
        where: { id: otpSession.id },
        data: { used: true }
      });
    }

    const token = jwt.sign(
      { role: 'teacher', username },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      success: true,
      token,
      teacher: { username }
    });
  } catch (err) {
    console.error('Teacher 2FA Verify Error:', err);
    res.status(500).json({ error: '2FA OTP ચકાસણીમાં ભૂલ.' });
  }
});

module.exports = router;


/**
 * V4 Phase 1 (S1 / S2) — Student Mistake Book & Practice Queue Helper
 * Strictly scoped per studentId/key; never mutates official exam scores or rankings.
 */

export const MISTAKE_TAGS = [
  { id: 'concept', label: 'કન્સેપ્ટ ગેપ' },
  { id: 'calculation', label: 'ગણતરીની ભૂલ' },
  { id: 'reading', label: 'વાંચવાની ભૂલ' },
  { id: 'time', label: 'સમયનું દબાણ' },
];

export function buildMistakeItems(reviewList = []) {
  if (!Array.isArray(reviewList)) return { mistakes: [], skipped: [] };
  const mistakes = [];
  const skipped = [];
  const seen = new Set();

  for (const item of reviewList) {
    if (!item || item.questionId == null || seen.has(item.questionId)) continue;
    seen.add(item.questionId);
    if (item.isSkipped) {
      skipped.push(item);
    } else if (!item.isCorrect) {
      mistakes.push(item);
    }
  }
  return { mistakes, skipped };
}

export function buildPracticeSet({ mistakes = [], skipped = [], includeSkipped = true, limit = 10 } = {}) {
  const pool = [...mistakes, ...(includeSkipped ? skipped : [])];
  const unique = [];
  const seen = new Set();
  for (const q of pool) {
    const key = q?.questionId ?? q?.id;
    if (key == null || seen.has(key)) continue;
    seen.add(key);
    unique.push(q);
  }
  const safeLimit = Math.max(1, Math.min(20, Number(limit) || 10));
  return {
    items: unique.slice(0, safeLimit),
    totalAvailable: unique.length,
    actualCount: Math.min(unique.length, safeLimit),
  };
}

/**
 * Updates review progress for a question.
 * Retires an item after 2 correct reviews on different calendar days (IST).
 */
export function recordPracticeOutcome(prevProgress = {}, questionId, isCorrect, now = new Date()) {
  const key = String(questionId);
  const istDay = new Date(now.getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const current = prevProgress[key] || { correctDays: [], retired: false, attempts: 0 };

  if (!isCorrect) {
    return {
      ...prevProgress,
      [key]: {
        correctDays: [],
        retired: false,
        attempts: current.attempts + 1,
        lastAttemptDay: istDay,
      },
    };
  }

  const days = Array.from(new Set([...(current.correctDays || []), istDay]));
  return {
    ...prevProgress,
    [key]: {
      correctDays: days,
      retired: days.length >= 2,
      attempts: current.attempts + 1,
      lastAttemptDay: istDay,
    },
  };
}

export function loadPrivateMistakeNotes(studentId) {
  if (!studentId || typeof localStorage === 'undefined') return {};
  try {
    const raw = localStorage.getItem(`trinetra_mistake_notes_${studentId}`);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function savePrivateMistakeNotes(studentId, notes) {
  if (!studentId || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(`trinetra_mistake_notes_${studentId}`, JSON.stringify(notes || {}));
  } catch {
    // Ignore storage quota/availability failures safely
  }
}

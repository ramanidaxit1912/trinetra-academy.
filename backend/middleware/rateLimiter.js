/**
 * Memory-bounded, proxy-aware Express rate limiter middleware.
 * Relies on `app.set('trust proxy', 1)` in server.js so `req.ip`
 * resolves the true client IP rather than spoofable X-Forwarded-For headers.
 */

function getClientIp(req) {
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function createRateLimiter({
  windowMs = 60 * 1000,
  max = 100,
  message = '⚠️ ઘણી બધી વિનંતીઓ આવી છે. કૃપા કરીને થોડીવાર પછી ફરી પ્રયાસ કરો.',
  keyGenerator = (req) => getClientIp(req),
  skip = null,
  maxKeys = 10000
} = {}) {
  const store = new Map();

  // Periodic cleanup of expired entries (.unref() avoids blocking process exit)
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (now >= entry.resetAt) {
        store.delete(key);
      }
    }
  }, Math.max(windowMs, 60 * 1000));
  if (typeof cleanupInterval.unref === 'function') {
    cleanupInterval.unref();
  }

  return function rateLimitMiddleware(req, res, next) {
    if (skip && skip(req)) {
      return next();
    }

    const key = String(keyGenerator(req) || 'unknown');
    const now = Date.now();
    let entry = store.get(key);

    if (!entry || now >= entry.resetAt) {
      // Bound map size to protect 256MB container memory against IP-flood attacks
      if (!entry && store.size >= maxKeys) {
        const oldestKey = store.keys().next().value;
        if (oldestKey !== undefined) store.delete(oldestKey);
      }
      entry = { count: 0, resetAt: now + windowMs };
    }

    entry.count += 1;
    store.set(key, entry);

    const remaining = Math.max(0, max - entry.count);
    const resetEpochSeconds = Math.ceil(entry.resetAt / 1000);
    const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader('X-RateLimit-Reset', String(resetEpochSeconds));

    if (entry.count > max) {
      res.setHeader('Retry-After', String(retryAfterSeconds));
      const formattedMessage =
        typeof message === 'function' ? message(retryAfterSeconds, req) : message;
      return res.status(429).json({
        error: formattedMessage,
        retryAfterSeconds
      });
    }

    return next();
  };
}

// Global API protection (allows classroom/NAT bursts while blocking floods)
const globalApiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 300,
  skip: (req) => req.path === '/health' || req.path === '/api/health',
  message: (secs) =>
    `⚠️ સર્વર પર વધારે ટ્રાફિક હોવાથી વિનંતી અસ્થાયી રૂપે રોકવામાં આવી છે. કૃપા કરીને ${secs} સેકન્ડ પછી પ્રયાસ કરો.`
});

// Strict OTP verification brute-force protection (per IP)
const otpVerifyIpLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: (secs) =>
    `⚠️ OTP ચકાસણીના ઘણા ખોટા પ્રયાસો થયા છે. કૃપા કરીને ${Math.ceil(secs / 60)} મિનિટ પછી ફરી પ્રયાસ કરો.`
});

// Strict OTP verification protection (per target mobile number across distributed IPs)
const otpVerifyMobileLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyGenerator: (req) => {
    const digits = String(req.body?.mobile || '').replace(/\D/g, '').slice(-10);
    return digits ? `mobile:${digits}` : `ip:${getClientIp(req)}`;
  },
  message: (secs) =>
    `⚠️ આ મોબાઈલ નંબર માટે ઘણા OTP પ્રયાસો થયા છે. કૃપા કરીને ${Math.ceil(secs / 60)} મિનિટ પછી ફરી પ્રયાસ કરો.`
});

// Strict admin/teacher auth brute-force protection
const teacherAuthLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: (secs) =>
    `🔒 સુરક્ષા કારણોસર એડમિન લોગિન વિનંતીઓ અસ્થાયી રૂપે મર્યાદિત છે. ${Math.ceil(secs / 60)} મિનિટ પછી પ્રયાસ કરો.`
});

// File upload limiter
const uploadLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: '⚠️ ઘણી બધી ફાઇલ અપલોડ વિનંતીઓ થઈ છે. થોડીવાર પછી ફરી પ્રયાસ કરો.'
});

// Heavy submission / PDF generation limiter
const submissionLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: '⚠️ ઘણી બધી સબમિશન વિનંતીઓ થઈ છે. થોડી સેકન્ડ પછી ફરી પ્રયાસ કરો.'
});

// WhatsApp management endpoints limiter
const whatsappLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 30,
  message: '⚠️ WhatsApp API વિનંતીની મર્યાદા પૂર્ણ થઈ છે. ૧ મિનિટ પછી પ્રયાસ કરો.'
});

// Heavy diagnostic routes (/api/test-pdf, /api/disk-usage)
const diagnosticLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: '⚠️ ડાયગ્નોસ્ટિક વિનંતીની મર્યાદા પૂર્ણ થઈ છે. થોડીવાર પછી પ્રયાસ કરો.'
});

module.exports = {
  getClientIp,
  createRateLimiter,
  globalApiLimiter,
  otpVerifyIpLimiter,
  otpVerifyMobileLimiter,
  teacherAuthLimiter,
  uploadLimiter,
  submissionLimiter,
  whatsappLimiter,
  diagnosticLimiter
};

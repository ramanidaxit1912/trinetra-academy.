import axios from 'axios';

const RENDER_BACKEND_URL = 'https://trinetra-class.onrender.com';

// 🎯 Strictly use same-origin '/api' (proxied via Vercel rewrites to active Render service)
// NOTE: We intentionally ignore any obsolete Vercel environment variable (such as the dead trinetra-backend-4qni)
const API_BASE = RENDER_BACKEND_URL;

const api = axios.create({
  baseURL: '/api',
  timeout: 60000, // 60s
});

/**
 * Resolve image URL — handles both:
 *   - Cloudinary URLs: https://res.cloudinary.com/... → returned as-is ✅
 *   - Old local paths: /uploads/posters/... → prepended with backend URL ✅
 *   - Public images: /images/... → returned as-is ✅
 */
export function getImageSrc(url) {
  if (!url) return '';
  // Already absolute URL (Cloudinary, http/https) — use as-is
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  // Local /uploads/ path — prepend backend base URL
  if (url.startsWith('/uploads/')) {
    return `${API_BASE}${url}`;
  }
  // Public assets (/images/, etc.) — use as-is
  return url;
}

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global error handling
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const isSessionTerminated = err.response?.data?.code === 'SESSION_TERMINATED';
      const isTokenExpired = err.response?.data?.code === 'TOKEN_EXPIRED';
      const errMsg = err.response?.data?.error || (isTokenExpired
        ? '⚠️ તમારું ૮-કલાકનું લોગિન સત્ર પૂર્ણ થયું છે. સુરક્ષા માટે ફરીથી લોગિન કરો.'
        : '⚠️ તમારું એકાઉન્ટ અન્ય ડિવાઇસમાં લોગિન થયું છે.');
      
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('role');

      if (isSessionTerminated || isTokenExpired) {
        sessionStorage.setItem('session_terminated_msg', errMsg);
        window.dispatchEvent(new CustomEvent('session-terminated', { detail: errMsg }));
      }
      
      if (window.location.pathname.startsWith('/exam') || window.location.pathname.startsWith('/student')) {
        setTimeout(() => {
          if (!window.location.pathname.includes('/student')) {
            window.location.href = '/student';
          }
        }, 100);
      }
    }
    return Promise.reject(err);
  }
);

// ─── Auth ─────────────────────────────────────────────────────
export const sendOTP        = (mobile, name)          => api.post('/auth/send-otp', { mobile, name });
export const verifyOTP      = (mobile, name, otp)     => api.post('/auth/verify-otp', { mobile, name, otp });
export const checkSession   = ()                      => api.get('/auth/check-session');
export const teacherRequestOTP = (username, password, masterPin) => api.post('/auth/teacher-request-otp', { username, password, masterPin });
export const teacherVerifyOTP  = (username, otp) => api.post('/auth/teacher-verify-otp', { username, otp });

// ─── Questions ────────────────────────────────────────────────
export const getQuestions     = ()      => api.get('/questions');
export const getAllQuestions   = ()      => api.get('/questions/all');
export const getQuestionsByTest = (code) => api.get(`/questions/test/${code}`);
export const addQuestion      = (data)  => api.post('/questions', data);
export const createQuestion   = (data)  => api.post('/questions', data);
export const updateQuestion   = (id, d) => api.put(`/questions/${id}`, d);
export const deleteQuestion   = (id)    => api.delete(`/questions/${id}`);
export const deleteTest       = (code, deleteSubmissions = true) => api.post('/questions/delete-test', { testCode: code, deleteSubmissions }).catch(() => api.delete(`/questions/test/${code}`, { params: { deleteSubmissions } }));
export const updateTestMeta   = (code, data) => api.put(`/questions/test/${encodeURIComponent(code)}/meta`, data);
export const activateTest     = (payload) => api.post('/questions/activate-test', typeof payload === 'object' ? payload : { testCode: payload });
export const bulkSaveQuestions = (data) => api.post('/questions/bulk-save', data);
export const scheduleTest     = (payload, scheduledAt) => api.post('/questions/schedule-test', typeof payload === 'object' ? payload : { testCode: payload, scheduledAt });

// ─── Submissions ──────────────────────────────────────────────
export const submitTest       = (data)  => api.post('/submissions', data);
export const saveTestProgress = (data)  => api.post('/submissions/save-progress', data);
export const getActiveTestSession = (params) => api.get('/submissions/active-session', { params });
export const discardActiveTestSession = (data) => api.delete('/submissions/active-session', { data });
export const getMySubmissions = ()      => api.get('/submissions/my');
export const getStudentHistoryByMobile = (m) => api.get(`/submissions/by-mobile/${m}`);
export const getSubmissionReview = (id) => api.get(`/submissions/review/${id}`);
export const getAllSubmissions = ()      => api.get('/submissions');
export const getLeaderboard   = ()      => api.get('/submissions/leaderboard');
export const getTestWiseLeaderboard = () => api.get('/submissions/leaderboard/by-test');
export const overrideLeaderboard = (data) => api.post('/submissions/leaderboard/override', data);
export const getLeaderboardOverrides = () => api.get('/submissions/leaderboard/overrides');
export const updateStudentName = (data) => api.post('/submissions/student/update-name', data);

export const gradeSubmission  = (id, d) => api.put(`/submissions/${id}/grade`, d);
export const reEvaluateSubmissions = (data) => api.post('/submissions/re-evaluate', data);
export const grantReAccess    = (data) => api.post('/submissions/re-access', data);
export const sendWhatsAppScorecard = (id, data = {}) => api.post(`/submissions/${id}/send-whatsapp`, data, { timeout: 90000 });
export const sendPragatiWhatsApp   = (data = {})     => api.post('/submissions/send-pragati-whatsapp', data, { timeout: 90000 });

// ─── Upload ───────────────────────────────────────────────────
export const uploadPhoto = (formData) =>
  api.post('/upload/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

// ─── Teacher ──────────────────────────────────────────────────
export const getTeacherStats        = ()   => api.get('/teacher/stats');
export const getStudents            = ()   => api.get('/teacher/students');
export const resetStudentSession    = (id) => api.post(`/teacher/student/${id}/reset-session`);
export const resetStudentOtp        = (id) => api.post(`/teacher/student/${id}/reset-otp`);
export const resetOtpByMobile       = (data) => api.post('/teacher/reset-otp-by-mobile', data);
export const deleteStudent          = (id) => api.delete(`/teacher/student/${id}`);
export const grantMasterAccess      = (id, data) => api.post(`/teacher/student/${id}/grant-master-access`, data);
export const grantMasterByMobile    = (data) => api.post('/teacher/grant-master-by-mobile', data);
export const getLiveOTPs            = ()   => api.get('/teacher/live-otps');
export const getWhatsAppBridgeStatus = ()  => api.get('/whatsapp/status');
export const disconnectWhatsAppBridge = () => api.post('/whatsapp/disconnect');
export const toggleWhatsAppBridge     = (enable) => api.post('/whatsapp/toggle', { enable });
export const broadcastWhatsApp      = (data) => api.post('/teacher/broadcast-whatsapp', data);
export const exportCSV              = ()   => window.open('/api/teacher/export-csv', '_blank');
export const cleanTestData          = (data) => api.post('/teacher/clean-test-data', data);
export const sendDailyReport        = (data) => api.post('/teacher/send-daily-report', data);
export const getOtpMode             = ()   => api.get('/teacher/settings/otp-mode');
export const setOtpMode             = (data) => api.post('/teacher/settings/otp-mode', data);
export const getLiveMonitor         = (testCode = 'ALL') => api.get(`/teacher/live-monitor?testCode=${encodeURIComponent(testCode)}`);
export const forceSubmitSession     = (data) => api.post('/teacher/force-submit-session', data);

// ─── Materials ────────────────────────────────────────────────
export const getMaterials    = (params) => api.get('/materials', { params });
export const getSubmissionScorecardHtml = (id) => api.get(`/submissions/${id}/html`, { responseType: 'text' });
export const createMaterial  = (formDataOrData) => {
  const isFormData = formDataOrData instanceof FormData;
  return api.post('/materials', formDataOrData, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {});
};
export const updateMaterial  = (id, formDataOrData) => {
  const isFormData = formDataOrData instanceof FormData;
  return api.put(`/materials/${id}`, formDataOrData, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {});
};
export const deleteMaterial  = (id) => api.delete(`/materials/${id}`);

// ─── Marketing & Offers ───────────────────────────────────────
export const getMarketingItems   = (params) => api.get('/marketing', { params });
export const createMarketingItem = (formDataOrData) => {
  const isFormData = formDataOrData instanceof FormData;
  return api.post('/marketing', formDataOrData, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {});
};
export const updateMarketingItem = (id, formDataOrData) => {
  const isFormData = formDataOrData instanceof FormData;
  return api.put(`/marketing/${id}`, formDataOrData, isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {});
};
export const deleteMarketingItem = (id) => api.delete(`/marketing/${id}`);

// ─── Enrolled Students (Batch & Admission Control) ────────────
export const getEnrolledStudents        = (params) => api.get('/teacher/enrolled-students', { params });
export const getEnrolledStudentsOtps    = (params) => api.get('/teacher/enrolled-students-otps', { params });
export const bulkImportEnrolledStudents = (data)   => api.post('/teacher/enrolled-students/bulk', data);
export const addEnrolledStudent         = (data)   => api.post('/teacher/enrolled-students', data);
export const deleteEnrolledStudent      = (id)     => api.delete(`/teacher/enrolled-students/${id}`);
export const clearAllEnrolledStudents   = ()       => api.delete('/teacher/enrolled-students');
export const checkStudentEnrollment     = (mobile) => api.get(`/auth/check-enrollment/${mobile}`);

// ─── Cloudinary Bulk & Individual Scorecard Save ────────────
export const uploadScorecardPdfToCloudinary = (id, pdfBlob, filename) => {
  const formData = new FormData();
  formData.append('file', pdfBlob, filename || `Scorecard_${id}.pdf`);
  if (filename) formData.append('filename', filename);
  return api.post(`/submissions/${id}/upload-scorecard-pdf`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const saveScorecardToCloudinary = (id) =>
  api.post(`/submissions/${id}/save-to-cloudinary`);

export const bulkSaveScorecardsToCloudinary = (testCode) =>

  api.post('/submissions/bulk-save-cloudinary', { testCode }, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    timeout: 300000 // 5 min
  });

export default api;





import React, { Component } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { StoreProvider } from './store/useStore';
import HomePage from './pages/HomePage';
import ExamPage from './pages/ExamPage';
import ResultPage from './pages/ResultPage';
import TeacherPage from './pages/TeacherPage';
import StudentDashboard from './pages/StudentDashboard';
import ScorecardPage from './pages/ScorecardPage';
import PragatiPage from './pages/PragatiPage';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Captured React Error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    try {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      sessionStorage.clear();
    } catch (_) {}
    window.location.href = '/';
  };

  handleStudentLoginReset = () => {
    try {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      sessionStorage.clear();
    } catch (_) {}
    window.location.href = '/student';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', padding: 20, color: '#0f172a', fontFamily: 'Hind Vadodara, system-ui, sans-serif' }}>
          <div style={{ background: '#ffffff', border: '1.5px solid #fecaca', borderRadius: 16, padding: '32px 24px', maxWidth: 520, width: '100%', textAlign: 'center', boxShadow: '0 25px 50px rgba(0,0,0,0.45)' }}>
            <div style={{ fontSize: 44, marginBottom: 10 }}>⚠️</div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 8px 0', color: '#B42318' }}>
              માસ્તરનો મસાલો પોર્ટલ - પેજ લોડ ક્ષતિ
            </h2>
            <p style={{ color: '#334155', fontSize: '0.86rem', margin: '0 0 14px 0', lineHeight: 1.5 }}>
              બ્રાઉઝર કેશ અથવા અગાઉના સેશનની ક્ષતિ. નીચે આપેલા બટન પર ક્લિક કરીને ફરી લોગિન કરો.
            </p>
            {this.state.error?.message && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', padding: '8px 12px', borderRadius: 8, fontSize: '0.75rem', color: '#991b1b', fontFamily: 'monospace', marginBottom: 20, wordBreak: 'break-all' }}>
                Error: {this.state.error.message}
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={this.handleStudentLoginReset}
                style={{ background: '#2563eb', color: '#ffffff', border: 'none', padding: '10px 22px', borderRadius: 10, fontWeight: 800, cursor: 'pointer', fontSize: '0.88rem', boxShadow: '0 4px 14px rgba(37,99,235,0.35)' }}
              >
                🎓 કેશ ક્લિયર કરી Student Login ખોલો
              </button>
              <button
                onClick={() => window.location.reload()}
                style={{ background: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', padding: '10px 18px', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem' }}
              >
                🔄 રીલોડ (Reload)
              </button>
              <button
                onClick={this.handleReset}
                style={{ background: '#f1f5f9', color: '#0f172a', border: '1px solid #cbd5e1', padding: '10px 18px', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem' }}
              >
                🏠 હોમ પેજ
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function NotFoundPage() {
  return (
    <main
      id="main-content"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--canvas, #F7F9F8)',
        color: 'var(--text, #14271F)',
        padding: 20,
        fontFamily: 'Anek Gujarati, Hind Vadodara, sans-serif'
      }}
    >
      <div className="ta-enter" style={{ maxWidth: 460, width: '100%', background: 'var(--surface, #FFFFFF)', border: '1px solid rgba(20, 39, 31, 0.14)', borderRadius: 16, padding: '32px 24px', textAlign: 'center', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)' }}>
        <div className="tabular-nums" style={{ fontSize: '2.4rem', fontWeight: 800, color: '#2D493B', lineHeight: 1.1, marginBottom: 8 }}>404</div>
        <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#14271F', marginBottom: 8, lineHeight: 1.4 }}>આ પેજ મળ્યું નથી</h1>
        <p style={{ fontSize: '0.96rem', color: '#475C52', marginBottom: 22, lineHeight: 1.65 }}>
          તમે ખોલેલી લિંક ખોટી હોઈ શકે છે અથવા પેજ ખસેડવામાં આવ્યું છે. નીચેથી યોગ્ય વિભાગ પસંદ કરો.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/" className="ta-press" style={{ background: '#285340', color: '#FFFFFF', padding: '10px 18px', borderRadius: 10, fontWeight: 700, textDecoration: 'none', minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>
            હોમ પેજ
          </Link>
          <Link to="/student" className="ta-press" style={{ background: '#EDF4EF', color: '#14271F', border: '1px solid #667D72', padding: '10px 18px', borderRadius: 10, fontWeight: 700, textDecoration: 'none', minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>
            વિદ્યાર્થી પોર્ટલ
          </Link>
          <Link to="/teacher" className="ta-press" style={{ background: '#EDF4EF', color: '#14271F', border: '1px solid #667D72', padding: '10px 18px', borderRadius: 10, fontWeight: 700, textDecoration: 'none', minHeight: 44, display: 'inline-flex', alignItems: 'center' }}>
            શિક્ષક લોગિન
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <StoreProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/"        element={<HomePage />} />
              <Route path="/exam"    element={<ExamPage />} />
              <Route path="/exam/:testCode" element={<ExamPage />} />
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/result"  element={<ResultPage />} />
              <Route path="/scorecard/:id" element={<ScorecardPage />} />
              <Route path="/pragati/:mobile" element={<PragatiPage />} />
              <Route path="/pragati" element={<PragatiPage />} />
              <Route path="/teacher" element={<TeacherPage />} />
              <Route path="/trinetra-secure-desk" element={<TeacherPage />} />
              <Route path="*"        element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </StoreProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

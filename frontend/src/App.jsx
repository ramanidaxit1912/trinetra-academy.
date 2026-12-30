import React, { Component } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#2563eb', padding: 20, color: 'white', fontFamily: 'Hind Vadodara, system-ui, sans-serif' }}>
          <div style={{ background: '#2563eb', border: '1.5px solid rgba(239,68,68,0.4)', borderRadius: 16, padding: '32px 24px', maxWidth: 520, width: '100%', textAlign: 'center', boxShadow: '0 25px 50px rgba(0,0,0,0.6)' }}>
            <div style={{ fontSize: 44, marginBottom: 10 }}>⚠️</div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 8px 0', color: '#2563eb' }}>
              ત્રિનેત્ર એકેડેમી પોર્ટલ - પેજ લોડ ક્ષતિ
            </h2>
            <p style={{ color: '#171717', fontSize: '0.86rem', margin: '0 0 14px 0', lineHeight: 1.5 }}>
              બ્રાઉઝર કેશ અથવા અગાઉના સેશનની ક્ષતિ. નીચે આપેલા બટન પર ક્લિક કરીને ફરી લોગિન કરો.
            </p>
            {this.state.error?.message && (
              <div style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', padding: '8px 12px', borderRadius: 8, fontSize: '0.75rem', color: '#2563eb', fontFamily: 'monospace', marginBottom: 20, wordBreak: 'break-all' }}>
                Error: {this.state.error.message}
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={this.handleStudentLoginReset}
                style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 22px', borderRadius: 10, fontWeight: 800, cursor: 'pointer', fontSize: '0.88rem', boxShadow: '0 4px 14px rgba(37,99,235,0.4)' }}
              >
                🎓 કેશ ક્લિયર કરી Student Login ખોલો
              </button>
              <button
                onClick={() => window.location.reload()}
                style={{ background: 'rgba(255,255,255,0.08)', color: '#171717', border: '1px solid rgba(255,255,255,0.15)', padding: '10px 18px', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem' }}
              >
                🔄 રીલોડ (Reload)
              </button>
              <button
                onClick={this.handleReset}
                style={{ background: 'rgba(255,255,255,0.08)', color: '#171717', border: '1px solid rgba(255,255,255,0.15)', padding: '10px 18px', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem' }}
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

export default function App() {
  return (
    <ErrorBoundary>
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
            <Route path="*"        element={<HomePage />} />
          </Routes>
        </BrowserRouter>
      </StoreProvider>
    </ErrorBoundary>
  );
}

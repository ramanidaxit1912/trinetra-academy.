import { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { teacherRequestOTP, teacherVerifyOTP } from '../services/api';
import TeacherDashboard from '../components/TeacherDashboard';
import { ShieldCheck, Lock, Key, User, ArrowLeft, Smartphone, CheckCircle, Sparkles, Fingerprint, Award, Eye, EyeOff } from 'lucide-react';
import { usePageSEO } from '../utils/usePageSEO';

export default function TeacherPage() {
  usePageSEO({
    title: 'Teacher Desk | Trinetra Online Academy',
    description: 'Trinetra Online Academy Teacher Administration Desk.',
    canonicalPath: '/teacher',
    noIndex: true,
  });

  const { isTeacher, loginTeacher } = useStore();
  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp'
  const [form, setForm] = useState({ username: '', password: '', masterPin: '', otp: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [adminMobile, setAdminMobile] = useState('8200405300');
  const [otpCooldown, setOtpCooldown] = useState(0);

  // 3D Card Tilt Physics State
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef(null);

  // Mouse move handler for luxury 3D Gyro Tilt
  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setTilt({
      x: -(y / 25).toFixed(2),
      y: (x / 25).toFixed(2)
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  // OTP Cooldown Countdown Timer
  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = setInterval(() => {
      setOtpCooldown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCooldown]);

  const [isVaultOpening, setIsVaultOpening] = useState(false);
  const [showWarpDashboard, setShowWarpDashboard] = useState(false);

  // ─── Step 1: Validate Credentials + PIN -> Request 2FA OTP ──
  const handleRequestOTP = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setError('');

    if (form.masterPin.length !== 6) {
      setError('⚠️ કૃપા કરીને 6-અંકનો સિક્રેટ Master PIN દાખલ કરો.');
      return;
    }

    setLoading(true);
    setError('');

    const cleanUser = form.username.trim();
    const cleanPass = form.password.trim();
    const cleanPin  = form.masterPin.trim();

    try {
      const res = await teacherRequestOTP(cleanUser, cleanPass, cleanPin);
      if (res.data.devOtp) setDevOtp(res.data.devOtp);
      if (res.data.adminMobile) setAdminMobile(res.data.adminMobile);
      setStep('otp');
      setOtpCooldown(60);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      const serverErr = err.response?.data?.error;
      const status = err.response?.status;
      let displayError = serverErr;
      if (!displayError) {
        if (!err.response) {
          displayError = `🌐 સર્વર કનેક્શન એરર (${err.message || 'Network Error'}). પેજ Ctrl + F5 થી રિફ્રેશ કરો.`;
        } else {
          displayError = `⚠️ સર્વર ભૂલ (Status: ${status || 'Unknown'}). ફરી પ્રયાસ કરો.`;
        }
      }
      setError(displayError);
    }
  };

  // ─── Step 2: Verify 2FA OTP -> Trigger Vault Shatter & Dimensional Warp ───
  const handleVerify2FA = async (e) => {
    e.preventDefault();
    setError('');

    if (form.otp.length !== 6) {
      setError('⚠️ કૃપા કરીને 6-અંકનો 2FA OTP દાખલ કરો.');
      return;
    }

    setLoading(true);
    try {
      const res = await teacherVerifyOTP(form.username, form.otp);
      
      // 🌟 Trigger 3. "Shatter Vault Doors & Dimensional Warp" Sequence
      setIsVaultOpening(true);

      // Play high-tech audio effect via AudioContext
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.6);
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 1.2);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.2);
      } catch (err) {}

      setTimeout(() => {
        loginTeacher(res.data.token);
        setShowWarpDashboard(true);
      }, 1250);

    } catch (err) {
      setError(err.response?.data?.error || '❌ ખોટો 2FA OTP દાખલ કર્યો છે.');
      setLoading(false);
    }
  };

  if (isTeacher) {
    return (
      <div className={showWarpDashboard ? 'dimensional-warp-entry' : ''}>
        <TeacherDashboard />
      </div>
    );
  }

  return (
    <div
      className="teacher-login-bg"
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Clean Study Office Background — No distracting floating formula animations */}

      {/* 👑 3D TILT FROSTED GLASS VAULT CARD (SPLITTABLE DOORS) */}
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`animate-fade-in tilt-3d-card ${isVaultOpening ? 'vault-door-left-anim' : ''}`}
        style={{
          maxWidth: 480,
          width: '100%',
          padding: '28px 22px',
          background: 'transparent',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none',
          borderRadius: 24,
          border: 'none',
          boxShadow: isVaultOpening
            ? '0 0 80px rgba(255, 127, 80, 0.8), 0 0 120px rgba(234, 179, 8, 0.5)'
            : 'none',
          textShadow: '0 2px 10px rgba(0, 0, 0, 0.9)',
          position: 'relative',
          zIndex: 1,
          transform: isVaultOpening ? undefined : `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          overflow: 'hidden'
        }}
      >
        {/* Biometric Laser Scanner Line in Step 2 */}
        {step === 'otp' && <div className="biometric-scan-line" />}

        {/* 🌟 1. Cyber Golden Shield with Official Trinetra Academy Logo & Supernova on Unlock */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div
            className={`teacher-cyber-shield ${isVaultOpening ? 'vault-logo-supernova-anim' : ''}`}
            style={{
              background: '#ffffff',
              padding: 6,
              overflow: 'hidden',
              boxShadow: isVaultOpening ? '0 0 50px #FF7F50' : undefined
            }}
          >
            <div className="teacher-shield-ring" />
            <div className="teacher-shield-ring-reverse" />
            <img
              src="/trinetra-logo.png"
              alt="Trinetra Online Academy Logo"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                borderRadius: 16,
                filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.15))'
              }}
            />
          </div>

          <h2 style={{ fontSize: '1.55rem', fontWeight: 900, color: '#FFFFFF', margin: '6px 0 0 0', letterSpacing: '-0.02em', textShadow: '0 2px 12px rgba(0,0,0,0.95)' }}>
            {isVaultOpening ? '🔓 ACCESS GRANTED: વૉલ્ટ અનલોક થઈ રહ્યું છે...' : 'ત્રિનેત્ર સુરક્ષિત એડમિન પોર્ટલ'}
          </h2>
          
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: isVaultOpening ? '#FF7F50' : '#F3EADB', color: isVaultOpening ? '#000000' : '#2D493B', border: '1.5px solid #2D493B', padding: '4px 14px', borderRadius: 20, fontSize: '0.76rem', fontWeight: 800, marginTop: 8, textShadow: 'none' }}>
            <ShieldCheck size={14} color={isVaultOpening ? '#000000' : '#2D493B'} />
            {isVaultOpening ? '🌟 BIOMETRIC SUCCESSFUL' : step === 'credentials' ? 'સ્ટેપ ૧: Credentials & Master PIN' : 'સ્ટેપ ૨: 2FA એડમિન OTP ઓથેન્ટિકેશન'}
          </div>
        </div>

        {step === 'credentials' ? (
          /* ─── STEP 1: USERNAME + PASSWORD + 6-PIN PODS ─── */
          <form onSubmit={handleRequestOTP}>
            
            {/* 1. Username */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontWeight: 800, fontSize: '0.84rem', color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>
                <User size={14} color="#FF7F50" /> એડમિન યુઝરનેમ (Username) *
              </label>
              <input
                className="input-dark"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 12,
                  fontSize: '0.94rem',
                  background: '#FFFFFF',
                  border: '1.5px solid #2D493B',
                  color: '#000000'
                }}
                required
              />
            </div>

            {/* 2. Password */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ fontWeight: 800, fontSize: '0.84rem', color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>
                <Lock size={14} color="#FF7F50" /> ગુપ્ત પાસવર્ડ (Password) *
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  className="input-dark"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  style={{
                    width: '100%',
                    padding: '12px 42px 12px 16px',
                    borderRadius: 12,
                    fontSize: '0.94rem',
                    background: '#FFFFFF',
                    border: '1.5px solid #2D493B',
                    color: '#000000'
                  }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    background: 'none',
                    border: 'none',
                    color: '#2D493B',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 4
                  }}
                  title={showPassword ? "પાસવર્ડ છુપાવો" : "પાસવર્ડ જુઓ"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* 3. 6-Digit Master Security PIN Pods */}
            <div style={{ marginBottom: 22 }}>
              <label style={{ fontWeight: 800, fontSize: '0.84rem', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Key size={14} color="#FF7F50" /> ૬-અંકનો સિક્રેટ Master PIN *
                </span>
              </label>

              {/* Interactive Visual PIN Pods */}
              <div style={{ position: 'relative', marginBottom: 10 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 6
                  }}
                >
                  {[0, 1, 2, 3, 4, 5].map((idx) => {
                    const digit = form.masterPin[idx] || '';
                    const isActive = form.masterPin.length === idx;
                    const isFilled = Boolean(digit);
                    return (
                      <div
                        key={idx}
                        className={`pin-pod-box ${isActive ? 'active' : ''} ${isFilled ? 'filled' : ''}`}
                      >
                        {isFilled ? '●' : isActive ? '│' : ''}
                      </div>
                    );
                  })}
                </div>

                <input
                  id="master-pin-hidden-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={form.masterPin}
                  onChange={e => setForm(f => ({ ...f, masterPin: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    opacity: 0,
                    cursor: 'pointer',
                    zIndex: 10
                  }}
                  required
                />
              </div>
            </div>

            {error && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.15)',
                color: '#FF7F50',
                padding: '11px 14px',
                borderRadius: 12,
                fontSize: '0.86rem',
                fontWeight: 700,
                marginBottom: 18,
                border: '1px solid rgba(239, 68, 68, 0.4)',
                lineHeight: 1.4,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                {error}
              </div>
            )}

            {/* 🌟 Shimmer Action Button */}
            <button
              type="submit"
              className="admin-shimmer-btn"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '14px',
                fontSize: '1rem',
                fontWeight: 900,
                borderRadius: 14,
                color: 'white',
                background: 'linear-gradient(135deg, #2D493B 0%, #2D493B 50%, #2D493B 100%)',
                border: '1px solid rgba(255,255,255,0.2)',
                boxShadow: '0 8px 25px rgba(45, 73, 59,0.45)',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: 'Hind Vadodara, sans-serif'
              }}
              disabled={loading}
            >
              {loading ? (
                <>⏳ સુરક્ષા ચકાસણી...</>
              ) : (
                <>🔐 વિગતો ચકાસો અને 2FA OTP મેળવો ➔</>
              )}
            </button>
          </form>
        ) : (
          /* ─── STEP 2: 2FA SECURITY OTP WITH SCANNER ─── */
          <form onSubmit={handleVerify2FA}>
            
            <div style={{
              background: 'rgba(0, 0, 0, 0.35)',
              border: '1px solid rgba(255, 127, 80, 0.45)',
              borderRadius: 14,
              padding: '14px',
              marginBottom: 18,
              textAlign: 'center',
              color: '#FFFFFF'
            }}>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Fingerprint size={18} color="#FF7F50" /> 2FA બાયોમેટ્રિક ઓથેન્ટિકેશન
              </div>
              <div style={{ fontSize: '0.82rem', color: '#F3EADB', marginTop: 4 }}>
                ડિરેક્ટર મોબાઈલ <strong style={{ color: '#FF7F50' }}>{adminMobile}</strong> પર OTP મોકલાયો છે.
              </div>
            </div>

            {devOtp && (
              <div style={{
                background: '#F3EADB',
                border: '1.5px solid #2D493B',
                borderRadius: 12,
                padding: '10px 14px',
                marginBottom: 18,
                fontSize: '0.9rem',
                color: '#2D493B',
                fontWeight: 900,
                textAlign: 'center',
                textShadow: 'none'
              }}>
                🔧 Dev Mode Admin OTP: <span style={{ letterSpacing: '3px', color: '#000000' }}>{devOtp}</span>
              </div>
            )}

            {/* Visual OTP Input Pods */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontWeight: 800, fontSize: '0.84rem', color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>
                <Smartphone size={14} color="#FF7F50" /> ૬-અંકનો 2FA Security OTP દાખલ કરો *
              </label>

              <div style={{ position: 'relative', marginBottom: 10 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 6
                  }}
                >
                  {[0, 1, 2, 3, 4, 5].map((idx) => {
                    const digit = form.otp[idx] || '';
                    const isActive = form.otp.length === idx;
                    const isFilled = Boolean(digit);
                    return (
                      <div
                        key={idx}
                        className={`pin-pod-box ${isActive ? 'active' : ''} ${isFilled ? 'filled' : ''}`}
                        style={{
                          borderColor: isFilled ? '#FF7F50' : isActive ? '#2D493B' : 'rgba(0, 0, 0, 0.12)',
                          color: isFilled ? '#FF7F50' : 'white',
                          background: isFilled ? 'rgba(255, 127, 80, 0.15)' : undefined
                        }}
                      >
                        {isFilled ? digit : isActive ? '│' : ''}
                      </div>
                    );
                  })}
                </div>

                <input
                  id="admin-otp-hidden-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={form.otp}
                  onChange={e => setForm(f => ({ ...f, otp: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    opacity: 0,
                    cursor: 'pointer',
                    zIndex: 10
                  }}
                  autoFocus
                  required
                />
              </div>
            </div>

            {error && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.15)',
                color: '#FF7F50',
                padding: '11px 14px',
                borderRadius: 12,
                fontSize: '0.86rem',
                fontWeight: 700,
                marginBottom: 18,
                border: '1px solid rgba(239, 68, 68, 0.4)',
                lineHeight: 1.4
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="admin-shimmer-btn"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '14px',
                fontSize: '1rem',
                fontWeight: 900,
                borderRadius: 14,
                color: '#000000',
                background: '#FF7F50',
                border: '1.5px solid #2D493B',
                boxShadow: '0 8px 25px rgba(0, 0, 0, 0.35)',
                textShadow: 'none',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: 'Hind Vadodara, sans-serif'
              }}
              disabled={loading}
            >
              {loading ? '⏳ ઓથેન્ટિકેશન...' : '👑 સિક્યોર એડમિન પ્રવેશ કરો (Unlock Dashboard)'}
            </button>

            {/* Bottom Actions: Resend OTP & Back */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18, fontSize: '0.86rem' }}>
              <button
                type="button"
                onClick={() => setStep('credentials')}
                style={{ background: 'none', border: 'none', color: '#F3EADB', cursor: 'pointer', fontWeight: 800, textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}
              >
                ← Credentials બદલો
              </button>

              {otpCooldown > 0 ? (
                <span style={{ color: '#2D493B', fontWeight: 800, background: '#F3EADB', border: '1px solid #2D493B', padding: '4px 10px', borderRadius: 8, fontSize: '0.78rem', textShadow: 'none' }}>
                  ⏱️ {otpCooldown}s પછી Resend
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleRequestOTP}
                  style={{ background: 'none', border: 'none', color: '#FF7F50', cursor: 'pointer', fontWeight: 800, textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}
                >
                  🔄 ફરીથી 2FA OTP મોકલો
                </button>
              )}
            </div>

          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: 24, paddingTop: 18, borderTop: '1px solid rgba(243, 234, 219, 0.35)' }}>
          <a href="/" style={{ color: '#F3EADB', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 6, transition: 'color 0.2s', textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>
            <ArrowLeft size={14} /> હોમ પેજ પર પાછા જાઓ
          </a>
        </div>

      </div>
    </div>
  );
}

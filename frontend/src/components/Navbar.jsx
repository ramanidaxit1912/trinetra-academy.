import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { GraduationCap, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: '🏠 Home',               to: '/',         type: 'link' },
  { label: '🎓 Student Portal',     to: '/student',  type: 'link' },
  { label: '🔐 Teacher Login',      to: '/teacher',  type: 'link' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const hamburgerRef = useRef(null);

  const isActive = (to) => location.pathname === to;

  // V4: Close mobile menu on Escape and return focus to toggle button
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <div className="sticky-header-container" style={{ position: 'sticky', top: 0, zIndex: 1000, width: '100%' }}>
      <a href="#main-content" className="skip-to-main">મુખ્ય વિભાગ પર જાઓ</a>
      {/* 🌟 CENTERED BOLD RGB RAINBOW NEON MOTIVATION BAR (NO PHONE NUMBER) 🌟 */}
      <div className="announcement-bar">
        <span className="rgb-rainbow-text" style={{ fontSize: 'clamp(0.84rem, 2.6vw, 1rem)', fontWeight: 800, letterSpacing: '0.4px' }}>
          ✨ સફળતા એટલે વાર લાગવી પણ પરાજય નહી! 🏆
        </span>
      </div>

      {/* Main Transparent Glass Navbar */}
      <nav className="navbar" style={{
        position: 'relative',
        top: 0,
        zIndex: 1000,
        width: '100%',
        background: 'transparent',
        borderBottom: '1px solid rgba(243, 234, 219, 0.25)',
        boxShadow: 'none'
      }}>
        <div style={{
          maxWidth: 1200, margin: '0 auto',
          padding: '0 16px',
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', height: 60
        }}>

          {/* ── Brand Logo ── */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background: '#ffffff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              overflow: 'hidden',
              boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
              border: '1.5px solid rgba(37, 99, 235, 0.45)',
              padding: 2
            }}>
              <img src="/images/master_no_masalo_logo.png" alt="માસ્તરનો મસાલો" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
            <div>
              <div style={{ fontSize: 'clamp(0.85rem,2.5vw,1.02rem)', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.2, textShadow: '0 2px 8px rgba(0,0,0,0.85)' }}>
                માસ્તરનો મસાલો
              </div>
              <div style={{ fontSize: '0.68rem', color: '#e2e8f0', fontWeight: 700, textShadow: '0 1px 6px rgba(0,0,0,0.85)' }}>
                તૈયારીમાં તડકો, મેરિટમાં ભડકો!
              </div>
            </div>
          </Link>

          {/* ── Desktop Nav ── */}
          <div id="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {NAV_LINKS.map((nav) => {
              const active = isActive(nav.to);

              /* Student Portal → Capitalio Primary Blue button */
              if (nav.to === '/student') {
                return (
                  <motion.div key={nav.to} whileHover={{ y: -2, scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Link to={nav.to} style={{
                      background: '#2563eb',
                      color: '#ffffff',
                      border: '1px solid rgba(255,255,255,0.2)',
                      padding: '8px 16px', borderRadius: 8,
                      fontWeight: 800, textDecoration: 'none',
                      fontSize: '0.88rem', whiteSpace: 'nowrap',
                      display: 'flex', alignItems: 'center', gap: 6,
                      boxShadow: '0 3px 12px rgba(37, 99, 235, 0.35)'
                    }}>
                      {nav.label}
                    </Link>
                  </motion.div>
                );
              }

              /* Teacher Login → Capitalio Clean White/Dark pill button */
              if (nav.to === '/teacher') {
                return (
                  <motion.div key={nav.to} whileHover={{ y: -2, scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Link to={nav.to} style={{
                      background: '#ffffff',
                      color: '#171717',
                      padding: '8px 16px', borderRadius: 8,
                      fontWeight: 800, textDecoration: 'none',
                      fontSize: '0.88rem', whiteSpace: 'nowrap',
                      border: '1px solid #e5e5e5',
                      display: 'inline-block'
                    }}>
                      {nav.label}
                    </Link>
                  </motion.div>
                );
              }

              /* Regular nav link */
              return (
                <Link
                  key={nav.to}
                  to={nav.to}
                  className={active ? 'ta-mark ta-press' : 'ta-press'}
                  aria-current={active ? 'page' : undefined}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 8,
                    fontWeight: 800,
                    color: '#FFFFFF',
                    textDecoration: 'none',
                    fontSize: '0.88rem',
                    background: active ? 'rgba(37, 99, 235, 0.28)' : 'transparent',
                    textShadow: '0 2px 8px rgba(0,0,0,0.85)',
                    whiteSpace: 'nowrap',
                    minHeight: 44,
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                >
                  {nav.label}
                </Link>
              );
            })}


          </div>

          {/* ── Mobile Hamburger ── */}
          <button
            ref={hamburgerRef}
            id="hamburger-btn"
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="ta-press"
            style={{
              background: '#F3EADB',
              border: '1.5px solid #2D493B',
              borderRadius: 10, cursor: 'pointer',
              padding: '9px 10px',
              minWidth: 44,
              minHeight: 44,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}
          >
            {menuOpen ? <X size={22} color="#2D493B" aria-hidden="true" /> : <Menu size={22} color="#2D493B" aria-hidden="true" />}
          </button>
        </div>

        {/* ── Dark Luxury Glass Mobile Dropdown ── */}
        {menuOpen && (
          <div style={{
            background: '#F3EADB',
            padding: '14px 16px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            borderRadius: '0 0 20px 20px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
            border: '1px solid rgba(0, 0, 0, 0.12)',
            borderTop: 'none',
            animation: 'fade-in 0.16s ease-out'
          }}>

            {/* Row 1: Home & About Us side-by-side */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <Link to="/" onClick={() => setMenuOpen(false)} style={{
                padding: '10px 12px',
                borderRadius: 10,
                fontWeight: 800,
                color: location.pathname === '/' ? '#2D493B' : '#2D493B',
                textDecoration: 'none',
                textAlign: 'center',
                fontSize: '0.88rem',
                background: location.pathname === '/' ? 'rgba(45, 73, 59, 0.15)' : 'rgba(0, 0, 0, 0.06)',
                border: location.pathname === '/' ? '1.5px solid #2D493B' : '1px solid rgba(0, 0, 0, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6
              }}>
                🏠 Home
              </Link>
              <a href="/#about" onClick={() => setMenuOpen(false)} style={{
                padding: '10px 12px',
                borderRadius: 10,
                fontWeight: 800,
                color: '#2D493B',
                textDecoration: 'none',
                textAlign: 'center',
                fontSize: '0.88rem',
                background: 'rgba(0, 0, 0, 0.06)',
                border: '1px solid rgba(0, 0, 0, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6
              }}>
                📖 About Us
              </a>
            </div>

            {/* Row 2: Student Portal — Primary Gradient Action */}
            <Link to="/student" onClick={() => setMenuOpen(false)} style={{
              background: 'linear-gradient(135deg, #2D493B 0%, #2D493B 100%)',
              color: 'white',
              padding: '12px 16px',
              borderRadius: 12,
              fontWeight: 800,
              textDecoration: 'none',
              textAlign: 'center',
              fontSize: '0.94rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              boxShadow: '0 4px 16px rgba(45, 73, 59,0.4)',
              border: '1.5px solid rgba(255,255,255,0.2)'
            }}>
              🎓 Student Portal (વિદ્યાર્થી પોર્ટલ & રિઝલ્ટ) →
            </Link>

            {/* Row 3: Teacher Login */}
            <Link to="/teacher" onClick={() => setMenuOpen(false)} style={{
              background: 'rgba(0, 0, 0, 0.06)',
              color: '#2D493B',
              padding: '11px 16px',
              borderRadius: 12,
              fontWeight: 800,
              textDecoration: 'none',
              textAlign: 'center',
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              border: '1px solid rgba(0, 0, 0, 0.12)'
            }}>
              🔐 Teacher Login (શિક્ષક પ્રવેશ)
            </Link>


            {/* Row 5: Compact WhatsApp Helpline */}
            <a href="https://wa.me/918200405300" target="_blank" rel="noreferrer" style={{
              background: 'rgba(37, 99, 235, 0.12)',
              color: '#2563eb',
              border: '1.5px solid rgba(37, 99, 235, 0.35)',
              padding: '9px 12px',
              borderRadius: 10,
              fontWeight: 800,
              textDecoration: 'none',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              fontSize: '0.84rem'
            }}>
              💬 WhatsApp / Call: <strong>8200405300</strong>
            </a>
          </div>
        )}

      </nav>

      {/* Responsive CSS */}
      <style>{`
        @media (max-width: 768px) {
          #desktop-nav { display: none !important; }
        }
        @media (min-width: 769px) {
          #hamburger-btn { display: none !important; }
        }
      `}</style>
    </div>
  );
}

function MobileNavItem({ to, label, onClick, active }) {
  return (
    <Link to={to} onClick={onClick} style={{
      padding: '12px 14px', borderRadius: 10,
      fontWeight: 600,
      color: active ? '#2D493B' : '#2D493B',
      textDecoration: 'none', display: 'block',
      fontSize: '0.97rem',
      background: active ? '#F3EADB' : '#2D493B',
      border: `1px solid ${active ? '#2D493B' : '#2D493B'}`
    }}>
      {label}
    </Link>
  );
}

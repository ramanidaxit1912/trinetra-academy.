import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';

export const SEO_FAQS = [
  {
    q: 'Trinetra Online Academy પર કઈ પરીક્ષાઓના ઓનલાઇન મોક ટેસ્ટ ઉપલબ્ધ છે?',
    a: 'Trinetra Online Academy પર SEB (ગુજરાત રાજ્ય પરીક્ષા બોર્ડ) ની TET-1, TET-2 (સામાજિક વિજ્ઞાન, ગણિત-વિજ્ઞાન, ભાષા), TAT (માધ્યમિક / ઉચ્ચતર) અને HMAT પરીક્ષાઓ માટે GCERT / NCERT ધોરણ 6–12 આધારિત ચેપ્ટર-વાઇઝ MCQ ટેસ્ટ ઉપલબ્ધ છે.',
  },
  {
    q: 'શું Trinetra Academy ના ટેસ્ટમાં Option E અને નેગેટિવ માર્કિંગ છે?',
    a: 'હા — SEB ની 2024 પદ્ધતિ પ્રમાણે 5-ઓપ્શન (Option E: Attempted / Not Attempted) અને નેગેટિવ માર્કિંગ સાથે ટાઈમર, ઓલ-ગુજરાત લાઈવ રેન્ક અને સ્કોરકાર્ડ — ટેસ્ટ સબમિટ થતાં 10 સેકન્ડમાં.',
  },
  {
    q: 'વિદ્યાર્થી રિઝલ્ટ, સ્કોરકાર્ડ અને પ્રગતિ પત્રક (Pragati Card) ક્યાં જોઈ શકે?',
    a: 'ટેસ્ટ સબમિટ થાય ત્યારે WhatsApp પર scorecard link આવે છે. Student Portal → "મારા પરિણામ" ટૅબ, અથવા /pragati પર mobile number નાખીને PDF ડાઉનલોડ — વગર login.',
  },
  {
    q: 'Trinetra Online Academy ની Android App અને helpline number શું છે?',
    a: 'App: Google Play Store પર "Trinetra Online Academy" સર્ચ કરો (Package: co.bolton.unhnx). Helpline / WhatsApp: +91 8200405300. Web: www.trinetraonline.in — app વગર browser મારફત પણ ટેસ્ટ આપી શકાય.',
  },
];

export default function SeoFaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section
      aria-labelledby="seo-faq-heading"
      style={{
        padding: 'clamp(36px, 6vw, 60px) 16px',
        background: 'transparent',
        borderTop: 'none',
      }}
    >
      <div style={{ maxWidth: 960, margin: '0 auto' }}>

        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          style={{ textAlign: 'center', marginBottom: 28 }}
        >
          <span
            style={{
              display: 'inline-block',
              background: '#2563eb',
              color: '#ffffff',
              fontWeight: 800,
              fontSize: '0.76rem',
              letterSpacing: '0.4px',
              padding: '5px 14px',
              borderRadius: 999,
              marginBottom: 12,
              border: '1px solid rgba(255,255,255,0.2)',
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.35)'
            }}
          >
            વારંવાર પૂછાતા પ્રશ્નો
          </span>
          <h2
            id="seo-faq-heading"
            style={{
              fontSize: 'clamp(1.3rem, 3.6vw, 1.85rem)',
              fontWeight: 900,
              color: '#FFFFFF',
              margin: '0 0 10px',
              lineHeight: 1.3,
              textShadow: '0 2px 10px rgba(0,0,0,0.9)'
            }}
          >
            TET-1, TET-2 &amp; TAT ઓનલાઇન ટેસ્ટ — સામાન્ય પ્રશ્નો
          </h2>
          <p
            className="gu-text"
            style={{
              color: '#f5f5f5',
              fontSize: 'clamp(0.84rem, 2.4vw, 0.95rem)',
              fontWeight: 600,
              maxWidth: 680,
              margin: '0 auto',
              lineHeight: 1.65,
              textShadow: '0 2px 8px rgba(0,0,0,0.9)'
            }}
          >
            ગુજરાતી વ્યાકરણ, સામાજિક વિજ્ઞાન, ગણિત-વિજ્ઞાન અને શૈક્ષણિક મનોવિજ્ઞાન — 4 વિષય, 1 platform.
          </p>
        </motion.div>

        {/* FAQ accordion */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
          {SEO_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            const numLabel = String(idx + 1).padStart(2, '0');
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.3, delay: idx * 0.06 }}
                style={{
                  background: isOpen ? 'rgba(21, 21, 23, 0.88)' : 'rgba(21, 21, 23, 0.72)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: isOpen
                    ? '1.5px solid #2563eb'
                    : '1px solid rgba(255, 255, 255, 0.18)',
                  borderLeft: isOpen
                    ? '4px solid #2563eb'
                    : '4px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: 12,
                  overflow: 'hidden',
                  boxShadow: isOpen ? '0 8px 24px rgba(0, 0, 0, 0.45)' : '0 4px 14px rgba(0, 0, 0, 0.25)',
                  transition: 'all 0.2s ease',
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  style={{
                    width: '100%',
                    padding: '15px 18px',
                    background: 'transparent',
                    border: 'none',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontWeight: 800,
                    fontSize: 'clamp(0.92rem, 2.6vw, 1.02rem)',
                    lineHeight: 1.45,
                    textShadow: '0 2px 8px rgba(0, 0, 0, 0.85)',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span
                      style={{
                        background: '#2563eb',
                        color: '#ffffff',
                        fontWeight: 900,
                        fontSize: '0.78rem',
                        padding: '3px 9px',
                        borderRadius: 8,
                        flexShrink: 0,
                        textShadow: 'none',
                        letterSpacing: '0.5px',
                      }}
                    >
                      {numLabel}
                    </span>
                    <span>{item.q}</span>
                  </span>
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: isOpen ? '#2563eb' : '#ffffff',
                      color: isOpen ? '#ffffff' : '#171717',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <ChevronDown
                      size={16}
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                      }}
                    />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div
                        className="gu-text"
                        style={{
                          padding: '12px 18px 16px 56px',
                          color: '#e5e5e5',
                          fontSize: '0.9rem',
                          fontWeight: 500,
                          lineHeight: 1.75,
                          borderTop: '1px solid rgba(255, 255, 255, 0.14)',
                          textShadow: '0 1px 6px rgba(0, 0, 0, 0.85)',
                        }}
                      >
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Internal navigation — explicit labels, no leading emojis */}
        <nav
          aria-label="Trinetra quick links"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          {[
            { to: '/exam',    label: 'MCQ ટેસ્ટ આપો' },
            { to: '/student', label: 'Student Login' },
            { to: '/pragati', label: 'Pragati PDF' },
            { to: '/result',  label: 'પરિણામ જુઓ' },
          ].map((lnk) => (
            <Link
              key={lnk.to}
              to={lnk.to}
              style={{
                background: '#ffffff',
                border: '1px solid #e5e5e5',
                color: '#171717',
                padding: '7px 14px',
                borderRadius: 8,
                fontSize: '0.83rem',
                fontWeight: 800,
                textDecoration: 'none',
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
              }}
            >
              {lnk.label}
            </Link>
          ))}
        </nav>

      </div>
    </section>
  );
}

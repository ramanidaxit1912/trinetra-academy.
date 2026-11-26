import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

export const SEO_FAQS = [
  {
    q: 'Trinetra Online Academy પર કઈ પરીક્ષાઓના ઓનલાઇન મોક ટેસ્ટ ઉપલબ્ધ છે?',
    a: 'Trinetra Online Academy (ત્રિનેત્ર ઓનલાઇન એકેડેમી) પર ગુજરાત રાજ્ય પરીક્ષા બોર્ડ (SEB) દ્વારા લેવાતી TET-1, TET-2 (સામાજિક વિજ્ઞાન, ગણિત-વિજ્ઞાન અને ભાષા), TAT (માધ્યમિક અને ઉચ્ચતર માધ્યમિક) તેમજ HMAT પરીક્ષાઓ માટે GCERT અને NCERT ધોરણ 6 થી 12 આધારિત ચેપ્ટર-વાઇઝ MCQ મોક ટેસ્ટ સિરીઝ ઉપલબ્ધ છે.',
  },
  {
    q: 'શું Trinetra Academy ના મોક ટેસ્ટમાં Option E અને નેગેટિવ માર્કિંગ સિસ્ટમ છે?',
    a: 'હા, રાજ્ય પરીક્ષા બોર્ડ (SEB) ની નવી પરીક્ષા પદ્ધતિ મુજબ અહીં 5-ઓપ્શન (Option E - Attempted/Not Attempted) અને નેગેટિવ માર્કિંગ સાથે રિયલ એક્ઝામ જેવું ટાઈમર, લાઈવ ઓલ-ગુજરાત રેન્કિંગ અને તરત જ વિગતવાર સોલ્યુશન મળે છે.',
  },
  {
    q: 'વિદ્યાર્થી પોતાનું રિઝલ્ટ, સ્કોરકાર્ડ અને પ્રગતિ પત્રક (Pragati Card) કેવી રીતે જોઈ શકે?',
    a: 'ટેસ્ટ સબમિટ કર્યા પછી તરત જ WhatsApp અને Student Portal પર તમારું ઓફિશિયલ સ્કોરકાર્ડ, સાચા-ખોટા જવાબોનું સોલ્યુશન, PDF ડાઉનલોડ અને Pragati Report Card (/pragati) જોઈ શકાય છે.',
  },
  {
    q: 'Trinetra Online Academy ની મોબાઇલ એપ અને હેલ્પલાઇન નંબર શું છે?',
    a: 'તમે Google Play Store પરથી "Trinetra Online Academy" એન્ડ્રોઇડ એપ ડાઉનલોડ કરી શકો છો અથવા www.trinetraonline.in પરથી સીધી ટેસ્ટ આપી શકો છો. કોઈપણ સહાયતા માટે WhatsApp / હેલ્પલાઇન નંબર +91 8200405300 પર સંપર્ક કરી શકો છો.',
  },
];

export default function SeoFaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section
      aria-labelledby="seo-faq-heading"
      style={{
        padding: 'clamp(36px, 6vw, 60px) 16px',
        background: 'linear-gradient(180deg, #0a0f1e 0%, #0f172a 100%)',
        borderTop: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <div style={{ maxWidth: 960, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div
            style={{
              display: 'inline-block',
              background: 'rgba(16, 185, 129, 0.14)',
              color: '#34d399',
              fontWeight: 800,
              fontSize: '0.78rem',
              padding: '4px 14px',
              borderRadius: 20,
              marginBottom: 10,
              border: '1px solid rgba(16, 185, 129, 0.3)',
            }}
          >
            ❓ વિદ્યાર્થીઓ દ્વારા પૂછાતા પ્રશ્નો (FAQ)
          </div>
          <h2
            id="seo-faq-heading"
            style={{
              fontSize: 'clamp(1.35rem, 3.8vw, 1.9rem)',
              fontWeight: 900,
              color: '#ffffff',
              marginBottom: 8,
            }}
          >
            TET-1, TET-2 &amp; TAT ઓનલાઇન ટેસ્ટ વિશે સંપૂર્ણ માહિતી
          </h2>
          <p
            className="gu-text"
            style={{
              color: '#94a3b8',
              fontSize: 'clamp(0.84rem, 2.6vw, 0.96rem)',
              maxWidth: 740,
              margin: '0 auto',
              lineHeight: 1.7,
            }}
          >
            ગુજરાતી વ્યાકરણ, સામાજિક વિજ્ઞાન, ગણિત-વિજ્ઞાન અને શૈક્ષણિક મનોવિજ્ઞાનની શ્રેષ્ઠ ઓનલાઇન તૈયારી — Trinetra Online Academy સાથે.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
          {SEO_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                style={{
                  background: 'rgba(30, 41, 59, 0.72)',
                  border: isOpen
                    ? '1.5px solid rgba(56, 189, 248, 0.5)'
                    : '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: 14,
                  overflow: 'hidden',
                  transition: 'border-color 0.2s ease',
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
                    color: '#f8fafc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: 'Hind Vadodara, sans-serif',
                    fontWeight: 800,
                    fontSize: 'clamp(0.92rem, 2.8vw, 1.02rem)',
                    lineHeight: 1.45,
                  }}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    style={{
                      flexShrink: 0,
                      color: '#38bdf8',
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease',
                    }}
                  />
                </button>
                {isOpen && (
                  <div
                    className="gu-text"
                    style={{
                      padding: '0 18px 16px',
                      color: '#cbd5e1',
                      fontSize: '0.9rem',
                      lineHeight: 1.75,
                      borderTop: '1px solid rgba(255,255,255,0.06)',
                      paddingTop: 12,
                    }}
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Clean internal navigation links for users & crawlers */}
        <nav
          aria-label="Quick Exam Links"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 10,
          }}
        >
          {[
            { to: '/exam', label: '📝 ઓનલાઇન મોક ટેસ્ટ આપો' },
            { to: '/student', label: '🎓 વિદ્યાર્થી પોર્ટલ (Login)' },
            { to: '/pragati', label: '📊 પ્રગતિ રિપોર્ટ કાર્ડ' },
            { to: '/result', label: '🏆 પરીક્ષા પરિણામ (Results)' },
          ].map((lnk) => (
            <Link
              key={lnk.to}
              to={lnk.to}
              style={{
                background: 'rgba(30, 58, 138, 0.35)',
                border: '1px solid rgba(96, 165, 250, 0.35)',
                color: '#bfdbfe',
                padding: '8px 14px',
                borderRadius: 10,
                fontSize: '0.84rem',
                fontWeight: 700,
                textDecoration: 'none',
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

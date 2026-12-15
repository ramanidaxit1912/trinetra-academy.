import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { usePageSEO } from '../utils/usePageSEO';

export default function PragatiPage() {
  usePageSEO({
    title: 'પ્રગતિ રિપોર્ટ કાર્ડ (Pragati Scorecard) | Trinetra Online Academy',
    description:
      'Trinetra Online Academy પ્રગતિ પત્રક - વિદ્યાર્થીનું વિષયવાર પર્ફોર્મન્સ, તમામ ટેસ્ટના ગુણ અને પ્રગતિ એનાલિસિસ PDF ડાઉનલોડ કરો.',
    canonicalPath: '/pragati',
  });

  const params = useParams();
  const [mobile, setMobile] = useState('');
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let resolvedMobile = params.mobile || '';
    if (!resolvedMobile) {
      try {
        const u = JSON.parse(localStorage.getItem('user') || '{}');
        resolvedMobile = u.mobile || '';
      } catch (e) {}
    }
    let clean = String(resolvedMobile).replace(/\D/g, '');
    if (clean.length === 12 && clean.startsWith('91')) clean = clean.slice(2);
    else if (clean.length === 11 && clean.startsWith('0')) clean = clean.slice(1);
    clean = clean.slice(0, 10);
    setMobile(clean);
    setLoading(false);
  }, [params]);

  const handleDownloadPdf = () => {
    if (!mobile) return;
    setDownloadingPdf(true);
    window.open(`/api/submissions/pragati/${mobile}/pdf`, '_blank');
    setTimeout(() => setDownloadingPdf(false), 2000);
  };

  const handlePrint = () => {
    const iframe = document.getElementById('pragati-iframe');
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } else {
      window.print();
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#014751', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>📊</div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#014751' }}>પ્રગતિ રિપોર્ટ લોડ થઈ રહ્યો છે...</h3>
          </div>
        </div>
      </div>
    );
  }

  if (!mobile) {
    return (
      <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#014751' }}>
        <Navbar />
        <div style={{ maxWidth: 500, margin: '60px auto', padding: '0 20px', textAlign: 'center' }}>
          <div style={{ background: '#ffffff', border: '1px solid rgba(17, 24, 39, 0.12)', borderRadius: 20, padding: 32 }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>📋</div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#014751', marginBottom: 10 }}>
              પ્રગતિ રિપોર્ટ માટે મોબાઈલ નંબર જરૂરી છે
            </h2>
            <p style={{ color: '#445d65', fontSize: '0.88rem', marginBottom: 20 }}>
              કૃપા કરીને પહેલાં પોર્ટલ પર લોગિન કરો અથવા સાચો મોબાઈલ નંબર દાખલ કરો.
            </p>
            <Link to="/" style={{ display: 'inline-block', background: '#014751', color: '#ffffff', padding: '10px 24px', borderRadius: 12, fontWeight: 700, textDecoration: 'none' }}>
              🏠 હોમ પેજ પર જાઓ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', color: '#014751', paddingBottom: 60, fontFamily: 'Plus Jakarta Sans, Noto Sans Gujarati, sans-serif' }}>
      <Navbar />

      <div style={{ maxWidth: 940, margin: '20px auto', padding: '0 12px' }}>
        {/* Top Control Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#445d65', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 600 }}>
            ← હોમ પેજ
          </Link>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={handlePrint}
              style={{ background: 'rgba(17, 24, 39, 0.06)', border: '1px solid rgba(17, 24, 39, 0.12)', color: '#014751', padding: '8px 16px', borderRadius: 10, fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer' }}
            >
              🖨️ પ્રિન્ટ / સેવ
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={downloadingPdf}
              style={{ background: 'linear-gradient(135deg, #00d37f, #00a865)', border: 'none', color: '#ffffff', padding: '8px 20px', borderRadius: 10, fontSize: '0.88rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 14px rgba(0, 211, 127,0.35)' }}
            >
              {downloadingPdf ? '⏳ PDF તૈયાર થઈ રહી છે...' : '📥 Download Pragati PDF'}
            </button>
          </div>
        </div>

        {/* Official Pragati Report (Exact 100% PDF Formation View) */}
        <div style={{ background: '#ffffff', borderRadius: 16, overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.7)', border: '1px solid rgba(17, 24, 39, 0.12)' }}>
          <iframe
            id="pragati-iframe"
            title="Official Trinetra Pragati Report"
            src={`/api/submissions/pragati/${mobile}/html`}
            style={{
              width: '100%',
              height: '840px',
              border: 'none',
              display: 'block',
              background: '#ffffff'
            }}
          />
        </div>
      </div>
    </div>
  );
}

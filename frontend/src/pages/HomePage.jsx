import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import SeoFaqSection from '../components/SeoFaqSection';
import { getMarketingItems, getImageSrc } from '../services/api';
import { usePageSEO } from '../utils/usePageSEO';
import { ChevronLeft, ChevronRight, Sparkles, ExternalLink, Maximize2, X, Ticket, Copy, Check } from 'lucide-react';

const DEFAULT_CAROUSEL = [
  {
    id: 1,
    title: 'TET-2 ગણિત સ્પેશિયલ (ધોરણ ૬-૮)',
    subtitle: 'Chapter-wise MCQ ટેસ્ટ સિરીઝ + પ્રેક્ટીસ PDF',
    imageUrl: '/images/poster_maths.png',
    badge: 'BEST SELLER',
    price: '₹149',
    oldPrice: '₹299',
    tagColor: '#014751',
    waMessage: 'મને TET-2 ગણિત ટેસ્ટ સિરીઝ ₹149 માટે વિગત આપો.',
    linkUrl: '/exam'
  },
  {
    id: 2,
    title: 'TET-2 વિજ્ઞાન & ટેકનોલોજી',
    subtitle: 'કૂતૂહલ & પાઠ્યપુસ્તક આધારિત ઓનલાઇન ટેસ્ટ',
    imageUrl: '/images/poster_science.png',
    badge: '50% OFF',
    price: '₹149',
    oldPrice: '₹299',
    tagColor: '#00a865',
    waMessage: 'મને TET-2 વિજ્ઞાન ટેસ્ટ સિરીઝ ₹149 માટે વિગત આપો.',
    linkUrl: '/exam'
  },
  {
    id: 3,
    title: 'TET-2 સામાજિક વિજ્ઞાન',
    subtitle: 'સમાજ શોધયાત્રા - Chapter-wise MCQ',
    imageUrl: '/images/poster_social.png',
    badge: 'POPULAR',
    price: '₹149',
    oldPrice: '₹299',
    tagColor: '#014751',
    waMessage: 'મને TET-2 સામાજિક વિજ્ઞાન ટેસ્ટ સિરીઝ ₹149 માટે વિગત આપો.',
    linkUrl: '/exam'
  },
  {
    id: 4,
    title: 'ગુજરાતી વર્ણનાત્મક & વ્યાકરણ PDF',
    subtitle: 'ALL Lecture PDF + વ્યાકરણ + Mock Test',
    imageUrl: '/images/poster_gujarati.png',
    badge: 'SUPER SAVER',
    price: '₹99',
    oldPrice: '₹199',
    tagColor: '#014751',
    waMessage: 'મને ગુજરાતી વર્ણનાત્મક PDF ₹99 માટે વિગત આપો.',
    linkUrl: '/materials'
  },
];

const DEFAULT_OFFERS = [
  {
    id: 1,
    badge: '🔥 SUPER SAVER',
    tagColor: '#014751',
    couponCode: 'GUJ99',
    title: 'ગુજરાતી વર્ણનાત્મક PDF',
    description: 'ALL Lecture PDF, Grammar PDF, Reference + Full Mock Test',
    price: '₹99',
    oldPrice: '₹199',
    waMessage: 'નમસ્તે Trinetra Academy, મને ગુજરાતી વર્ણનાત્મક PDF ₹99 વાળી ધમાકા ઓફર [કૂપન: GUJ99] સાથે લેવી છે.',
    imageUrl: '/images/poster_gujarati.png'
  },
  {
    id: 2,
    badge: '💥 50% DISCOUNT',
    tagColor: '#014751',
    couponCode: 'TET50',
    title: 'TET-2 SPECIAL (ગણિત/વિજ્ઞાન/સામ.)',
    description: 'ધોરણ ૬,૭,૮ Chapter-wise MCQ Test + PDF (નવા Textbook)',
    price: '₹149',
    oldPrice: '₹299',
    waMessage: 'નમસ્તે Trinetra Academy, મને TET-2 સ્પેશિયલ ₹149 વાળી ધમાકા ઓફર [કૂપન: TET50] સાથે લેવી છે.',
    imageUrl: '/images/poster_maths.png'
  }
];

const getInitialCarousel = () => {
  try {
    const cached = localStorage.getItem('trinetra_cached_carousel');
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return DEFAULT_CAROUSEL;
};

const getInitialOffers = () => {
  try {
    const cached = localStorage.getItem('trinetra_cached_offers');
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return DEFAULT_OFFERS;
};

export default function HomePage() {
  usePageSEO({
    title: 'Trinetra Online Academy | TET-1, TET-2 & TAT ઓનલાઇન મોક ટેસ્ટ પોર્ટલ',
    description:
      'Trinetra Online Academy (ત્રિનેત્ર એકેડેમી) - ગુજરાતનું નં. 1 ઓનલાઇન મોક ટેસ્ટ પોર્ટલ. TET-1, TET-2 અને TAT માટે GCERT/NCERT ચેપ્ટર-વાઇઝ MCQ ટેસ્ટ સિરીઝ, લાઈવ રેન્કિંગ અને પ્રગતિ રિપોર્ટ.',
    canonicalPath: '/',
  });

  const [carouselList, setCarouselList] = useState(getInitialCarousel);
  const [offersList, setOffersList] = useState(getInitialOffers);
  const [heroIdx, setHeroIdx] = useState(0);
  const [fadeIn, setFadeIn] = useState(true);
  const [zoomPoster, setZoomPoster] = useState(null);

  // Background Preload carousel images for instantaneous rendering
  useEffect(() => {
    carouselList.forEach(item => {
      if (item?.imageUrl) {
        const img = new Image();
        img.src = getImageSrc(item.imageUrl);
      }
    });
  }, [carouselList]);

  // Fetch live marketing items from backend
  useEffect(() => {
    getMarketingItems()
      .then(res => {
        if (res.data?.data && res.data.data.length > 0) {
          const items = res.data.data;
          const carouselItems = items.filter(i => i.category === 'CAROUSEL' && i.isActive !== false && i.showInHome !== false);
          const offerItems = items.filter(i => i.category === 'DHAMAKA_OFFER' && i.isActive !== false && i.showInHome !== false);

          if (carouselItems.length > 0) {
            // Preload first poster so replacement is seamless without blank flicker
            const preloadImg = new Image();
            preloadImg.src = getImageSrc(carouselItems[0].imageUrl);
            const applyCarousel = () => {
              setCarouselList(carouselItems);
              try {
                localStorage.setItem('trinetra_cached_carousel', JSON.stringify(carouselItems));
              } catch (e) {}
            };
            preloadImg.onload = applyCarousel;
            preloadImg.onerror = applyCarousel;
          }
          if (offerItems.length > 0) {
            setOffersList(offerItems);
            try {
              localStorage.setItem('trinetra_cached_offers', JSON.stringify(offerItems));
            } catch (e) {}
          }
        }
      })
      .catch(err => {
        console.warn('Using default marketing items:', err.message);
      });
  }, []);

  // Auto slide carousel
  useEffect(() => {
    if (carouselList.length <= 1) return;
    const timer = setInterval(() => {
      setFadeIn(false);
      setTimeout(() => {
        setHeroIdx(i => (i + 1) % carouselList.length);
        setFadeIn(true);
      }, 200);
    }, 4500);
    return () => clearInterval(timer);
  }, [carouselList.length]);

  const currentPoster = carouselList[heroIdx] || carouselList[0] || {};

  const handlePrev = (e) => {
    e?.stopPropagation();
    setFadeIn(false);
    setTimeout(() => {
      setHeroIdx(i => (i - 1 + carouselList.length) % carouselList.length);
      setFadeIn(true);
    }, 120);
  };

  const handleNext = (e) => {
    e?.stopPropagation();
    setFadeIn(false);
    setTimeout(() => {
      setHeroIdx(i => (i + 1) % carouselList.length);
      setFadeIn(true);
    }, 120);
  };

  return (
    <div className="home-classroom-bg" style={{ minHeight: '100dvh', overflowX: 'clip' }}>
      <Navbar />

      {/* ── Hero Section with Dynamic Carousel ── */}
      <section className="hero-section" style={{ position: 'relative', padding: 'clamp(30px, 5vw, 60px) 16px', background: 'transparent' }}>
        <div style={{
          maxWidth: 1180, margin: '0 auto', width: '100%',
          display: 'flex', alignItems: 'center', gap: 32,
          flexDirection: 'row',
          flexWrap: 'wrap'
        }}>

          {/* Left Text / CTA Content */}
          <div style={{ flex: '1 1 420px', minWidth: 0, zIndex: 1, textAlign: 'left', background: 'rgba(255, 255, 255, 0.62)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', padding: '22px 24px', borderRadius: 18, border: '1px solid rgba(255, 255, 255, 0.75)' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: '#f8fafc',
              color: '#014751',
              fontWeight: 900, fontSize: '0.82rem',
              padding: '6px 14px', borderRadius: 20, marginBottom: 16,
              border: '1.5px solid #014751',
              boxShadow: '0 4px 14px rgba(0,0,0,0.4)'
            }}>
              <Sparkles size={14} /> Trinetra Online Academy — શિક્ષક ભરતી સ્પેશિયલ
            </div>

            <h1 style={{
              fontSize: 'clamp(1.42rem, 5.2vw, 2.4rem)',
              fontWeight: 900,
              color: '#014751',
              lineHeight: 1.35,
              marginBottom: 12,
              letterSpacing: '-0.2px'
            }}>
              <div>મહેનત તમારી, માર્ગદર્શન અમારું</div>
              <div style={{ color: '#014751', textShadow: '0 2px 14px rgba(251,191,36,0.4)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span>✨ સફળતા તમારી! 🏆</span>
              </div>
            </h1>

            <p className="gu-text" style={{
              color: '#014751', fontSize: 'clamp(0.88rem, 2.5vw, 1.02rem)',
              marginBottom: 18, lineHeight: 1.65, maxWidth: 540
            }}>
              TET-1, TET-2, TAT (માધ્યમિક & ઉચ્ચતર માધ્યમિક) અને તમામ શિક્ષક ભરતી પરીક્ષાઓ માટે વિષયવાર MCQ ટેસ્ટ, પાઠ્યપુસ્તક આધારિત PDF મટીરીયલ અને ઓનલાઇન મોક ટેસ્ટ પ્લેટફોર્મ.
            </p>

            {/* Micro Highlights Glass Badges */}
            <div style={{ display: 'flex', gap: 7, marginTop: 12, marginBottom: 18, flexWrap: 'wrap' }}>
              <span style={{ background: '#014751', border: '1.5px solid #00d37f', color: '#aff8c8', fontSize: '0.76rem', fontWeight: 800, padding: '4px 10px', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                ✓ TET & TAT ટેસ્ટ સિરીઝ
              </span>
              <span style={{ background: '#ffffff', border: '1.5px solid #014751', color: '#014751', fontSize: '0.76rem', fontWeight: 800, padding: '4px 10px', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                ✓ NCERT / GCERT મટીરીયલ
              </span>
              <span style={{ background: '#ffeeb4', border: '1.5px solid #014751', color: '#014751', fontSize: '0.76rem', fontWeight: 800, padding: '4px 10px', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                ✓ ઓલ ગુજરાત લાઈવ રેન્ક
              </span>
            </div>


          </div>

          {/* Right Marketing Carousel Container */}
          <div style={{ flex: '1 1 340px', maxWidth: 420, margin: '0 auto', width: '100%', zIndex: 1 }}>
            <div style={{
              background: 'linear-gradient(180deg, #131d31 0%, #0c1322 100%)',
              borderRadius: 22,
              padding: '13px 13px 15px',
              border: '1.5px solid rgba(17, 24, 39, 0.12)',
              boxShadow: '0 24px 60px -12px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(17, 24, 39, 0.06), 0 0 30px rgba(1, 71, 81, 0.15)',
              position: 'relative'
            }}>
              
              {/* Active Poster Image Frame */}
              <div
                onClick={() => setZoomPoster(currentPoster.imageUrl)}
                style={{
                  width: '100%',
                  height: 'clamp(260px, 44vw, 340px)',
                  borderRadius: 15,
                  overflow: 'hidden',
                  position: 'relative',
                  cursor: 'zoom-in',
                  background: '#070b14',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(17, 24, 39, 0.06)',
                  boxShadow: 'inset 0 0 20px rgba(0,0,0,0.6)'
                }}
                title="ક્લિક કરીને મોટું પોસ્ટર જુઓ (Zoom HD)"
              >
                {/* Poster Badge (e.g. BEST SELLER) */}
                {currentPoster.badge && (
                  <div style={{
                    position: 'absolute', top: 12, left: 12,
                    background: currentPoster.tagColor || (currentPoster.badge.toUpperCase().includes('BEST') ? '#ea580c' : '#00d37f'),
                    color: 'white', fontWeight: 900, fontSize: '0.74rem',
                    padding: '4px 11px', borderRadius: 20, zIndex: 3,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.5)',
                    border: '1px solid rgba(255,255,255,0.3)',
                    letterSpacing: '0.4px',
                    display: 'inline-flex', alignItems: 'center', gap: 4
                  }}>
                    {currentPoster.badge.toUpperCase().includes('BEST') ? '🔥 BEST SELLER' : currentPoster.badge}
                  </div>
                )}

                {/* Zoom Icon Hint (Bottom Right as in reference image) */}
                <div style={{
                  position: 'absolute', bottom: 10, right: 10,
                  background: 'rgba(255, 255, 255, 0.86)', color: '#014751',
                  fontSize: '0.74rem', fontWeight: 800,
                  padding: '4px 11px', borderRadius: 20,
                  display: 'flex', alignItems: 'center', gap: 5,
                  backdropFilter: 'blur(8px)', zIndex: 3,
                  border: '1px solid rgba(255,255,255,0.22)',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
                }}>
                  <Maximize2 size={13} /> Zoom
                </div>

                <img
                  key={currentPoster.id || currentPoster.imageUrl || heroIdx}
                  src={getImageSrc(currentPoster.imageUrl)}
                  alt={currentPoster.title || 'Marketing Poster'}
                  loading="eager"
                  style={{
                    width: '100%', height: '100%',
                    objectFit: 'contain',
                    opacity: fadeIn ? 1 : 0.4,
                    transition: 'opacity 0.22s ease-in-out',
                    display: 'block'
                  }}
                  onError={(e) => {
                    e.target.src = '/images/poster_maths.png';
                  }}
                />

                {/* Left/Right Navigation Arrows */}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                  style={{
                    position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)',
                    background: 'rgba(255, 255, 255, 0.86)', color: '#014751', border: '1px solid rgba(255,255,255,0.25)',
                    width: 33, height: 33, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', zIndex: 4, backdropFilter: 'blur(6px)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
                  }}
                  aria-label="Previous Poster"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handleNext(); }}
                  style={{
                    position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                    background: 'rgba(255, 255, 255, 0.86)', color: '#014751', border: '1px solid rgba(255,255,255,0.25)',
                    width: 33, height: 33, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', zIndex: 4, backdropFilter: 'blur(6px)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
                  }}
                  aria-label="Next Poster"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              {/* Test Details Below Poster Frame (Premium Redesigned) */}
              <div style={{
                padding: '14px 6px 6px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6
              }}>
                {/* Title */}
                <h3 style={{
                  color: '#014751',
                  fontWeight: 900,
                  fontSize: 'clamp(1.15rem, 3.4vw, 1.32rem)',
                  margin: 0,
                  lineHeight: 1.32,
                  letterSpacing: '-0.01em',
                  fontFamily: 'Hind Vadodara, sans-serif',
                  textShadow: '0 2px 8px rgba(0,0,0,0.5)'
                }}>
                  {currentPoster.title}
                </h3>

                {/* Subtitle (Golden Amber) */}
                {currentPoster.subtitle && (
                  <div style={{
                    color: '#00d37f',
                    fontSize: 'clamp(0.88rem, 2.5vw, 0.98rem)',
                    fontWeight: 700,
                    lineHeight: 1.45,
                    fontFamily: 'Hind Vadodara, sans-serif',
                    textShadow: '0 1px 3px rgba(0,0,0,0.4)'
                  }}>
                    {currentPoster.subtitle}
                  </div>
                )}

                {/* Price & Deal Container (High-Conversion Attractive Design) */}
                {(currentPoster.price || currentPoster.oldPrice) && (() => {
                  const cleanPriceNum = (str) => {
                    if (!str) return null;
                    const n = parseInt(String(str).replace(/[^\d]/g, ''), 10);
                    return isNaN(n) ? null : n;
                  };
                  const formatCurrency = (val) => {
                    if (!val) return '';
                    const s = String(val).trim();
                    return s.startsWith('₹') ? s : `₹${s}`;
                  };

                  const pOld = cleanPriceNum(currentPoster.oldPrice);
                  const pNew = cleanPriceNum(currentPoster.price);
                  const discountPercent = (pOld && pNew && pOld > pNew)
                    ? Math.round(((pOld - pNew) / pOld) * 100)
                    : null;
                  const savingsAmount = (pOld && pNew && pOld > pNew) ? (pOld - pNew) : null;

                  return (
                    <div style={{
                      background: 'linear-gradient(135deg, rgba(0, 211, 127, 0.08) 0%, rgba(255, 255, 255, 0.86) 100%)',
                      border: '1.5px solid rgba(0, 211, 127, 0.3)',
                      borderRadius: 14,
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      marginTop: 6,
                      boxShadow: '0 6px 20px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(17, 24, 39, 0.06)'
                    }}>
                      {/* Left Price Group */}
                      <div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                          {/* Discounted Offer Price */}
                          {currentPoster.price && (
                            <div style={{ display: 'flex', alignItems: 'flex-start', color: '#00d37f' }}>
                              <span style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: 1, marginRight: 2, color: '#4ade80' }}>₹</span>
                              <span style={{
                                fontSize: 'clamp(1.45rem, 4.2vw, 1.85rem)',
                                fontWeight: 900,
                                lineHeight: 1,
                                letterSpacing: '-0.02em',
                                textShadow: '0 0 16px rgba(0, 211, 127, 0.5)'
                              }}>
                                {pNew !== null ? pNew : currentPoster.price.replace(/[^\d]/g, '') || currentPoster.price}
                              </span>
                            </div>
                          )}

                          {/* Strikethrough Old Price */}
                          {currentPoster.oldPrice && (
                            <span style={{
                              color: '#445d65',
                              textDecoration: 'line-through',
                              fontSize: '1.02rem',
                              fontWeight: 700,
                              letterSpacing: '0.2px'
                            }}>
                              {formatCurrency(currentPoster.oldPrice)}
                            </span>
                          )}
                        </div>

                        {/* Savings Subtext */}
                        {savingsAmount ? (
                          <div style={{ color: '#86efac', fontSize: '0.74rem', fontWeight: 800, marginTop: 3 }}>
                            🎉 તમારી બચત: ₹{savingsAmount}
                          </div>
                        ) : (
                          <div style={{ color: '#445d65', fontSize: '0.72rem', fontWeight: 700, marginTop: 2 }}>
                            ⚡ સ્પેશિયલ ઓફર પ્રાઇસ
                          </div>
                        )}
                      </div>

                      {/* Right Flaming Discount Tag */}
                      <div style={{
                        background: 'linear-gradient(135deg, #ef4444 0%, #ea580c 50%, #00d37f 100%)',
                        color: '#ffffff',
                        padding: '6px 14px',
                        borderRadius: 20,
                        fontSize: '0.78rem',
                        fontWeight: 900,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        boxShadow: '0 4px 14px rgba(234, 88, 12, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.4)',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        letterSpacing: '0.4px',
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}>
                        <span style={{ fontSize: '0.9rem' }}>🔥</span>
                        <span>{discountPercent ? `${discountPercent}% OFF` : 'ઓફર પ્રાઇસ'}</span>
                      </div>
                    </div>
                  );
                })()}

                {/* Premium Feature Micro-Badges */}
                <div style={{
                  display: 'flex',
                  gap: 6,
                  flexWrap: 'wrap',
                  marginTop: 4
                }}>
                  <span style={{
                    background: 'rgba(1, 71, 81, 0.12)',
                    border: '1px solid rgba(1, 71, 81, 0.25)',
                    color: '#014751',
                    borderRadius: 6,
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '3px 8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4
                  }}>
                    ⚡ ઓનલાઈન મોક ટેસ્ટ
                  </span>
                  <span style={{
                    background: 'rgba(0, 211, 127, 0.12)',
                    border: '1px solid rgba(0, 211, 127, 0.25)',
                    color: '#014751',
                    borderRadius: 6,
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '3px 8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4
                  }}>
                    📄 પ્રેક્ટિસ PDF
                  </span>
                  <span style={{
                    background: 'rgba(245, 158, 11, 0.12)',
                    border: '1px solid rgba(245, 158, 11, 0.25)',
                    color: '#fcd34d',
                    borderRadius: 6,
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '3px 8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4
                  }}>
                    🏆 ઓલ ગુજરાત રેન્ક
                  </span>
                </div>
              </div>

              {/* Bottom Direct Action Bar on Carousel Card */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 8, padding: '0 4px' }}>
                <a
                  href="https://play.google.com/store/apps/details?id=co.bolton.unhnx"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    background: 'linear-gradient(135deg, #006b7b 0%, #014751 50%, #014751 100%)',
                    color: 'white',
                    padding: '10px 16px',
                    borderRadius: 10,
                    fontWeight: 900,
                    fontSize: '0.86rem',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    flex: 1,
                    justifyContent: 'center',
                    boxShadow: '0 6px 18px rgba(1, 71, 81,0.45)',
                    border: '1px solid rgba(255,255,255,0.22)',
                    letterSpacing: '0.2px'
                  }}
                >
                  📱 એપ્લિકેશન પર મેળવો
                </a>

                {currentPoster.linkUrl && (
                  <Link
                    to={currentPoster.linkUrl.startsWith('/') ? currentPoster.linkUrl : '/exam'}
                    style={{
                      background: 'rgba(17, 24, 39, 0.06)',
                      color: '#014751',
                      border: '1px solid rgba(255,255,255,0.18)',
                      padding: '10px 14px',
                      borderRadius: 10,
                      fontWeight: 800,
                      fontSize: '0.84rem',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      backdropFilter: 'blur(6px)'
                    }}
                  >
                    ટેસ્ટ <ExternalLink size={14} />
                  </Link>
                )}
              </div>

              {/* Dot Indicators */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 10 }}>
                {carouselList.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Slide ${i + 1}`}
                    aria-current={heroIdx === i ? 'true' : undefined}
                    onClick={() => {
                      setFadeIn(false);
                      setTimeout(() => {
                        setHeroIdx(i);
                        setFadeIn(true);
                      }, 150);
                    }}
                    style={{
                      width: heroIdx === i ? 22 : 6, height: 6,
                      borderRadius: 4, border: 'none', cursor: 'pointer',
                      background: heroIdx === i ? '#014751' : 'rgba(17, 24, 39, 0.22)',
                      transition: 'width 0.2s ease-out, background 0.2s ease-out', padding: 0
                    }}
                  />
                ))}
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ── Quick Stats Strip ── */}
      <div style={{
        background: '#014751', color: 'white',
        padding: '12px 16px',
        borderTop: '1px solid rgba(17, 24, 39, 0.12)',
        borderBottom: '1px solid rgba(17, 24, 39, 0.12)'
      }}>
        <div style={{
          maxWidth: 900, margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 8, textAlign: 'center'
        }}>
          {[
            { num: '500+', label: 'સક્રિય વિદ્યાર્થીઓ' },
            { num: '1000+', label: 'MCQ પ્રશ્નોત્તરી' },
            { num: '4+', label: 'મુખ્ય વિષયો (TET-2)' },
          ].map((s, i) => (
            <div key={i}>
              <div style={{ fontSize: 'clamp(1rem, 4vw, 1.5rem)', fontWeight: 900, color: '#014751' }}>{s.num}</div>
              <div style={{ fontSize: 'clamp(0.68rem, 2vw, 0.82rem)', color: '#014751', fontWeight: 700 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── About Us Section ── */}
      <section id="about" style={{ padding: 'clamp(36px,6vw,64px) 16px', background: 'rgba(255, 255, 255, 0.35)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>

          {/* Heading */}
          <div style={{ textAlign: 'center', marginBottom: 36 }}>
            <div style={{ display: 'inline-block', background: 'rgba(1, 71, 81,0.15)', color: '#014751', fontWeight: 800, fontSize: '0.8rem', padding: '5px 16px', borderRadius: 20, marginBottom: 12, border: '1.5px solid rgba(1, 71, 81,0.35)', boxShadow: '0 4px 14px rgba(1, 71, 81,0.2)' }}>
              🏛️ Trinetra Online Academy — શિક્ષક સજ્જતા મંચ
            </div>
            <h2 style={{ fontSize: 'clamp(1.4rem,4vw,2.1rem)', fontWeight: 900, color: '#ffffff', marginBottom: 12, letterSpacing: '-0.2px' }}>
              ત્રિનેત્ર ઓનલાઇન એકેડેમી વિશે
            </h2>
            <p className="gu-text" style={{ color: '#014751', fontSize: 'clamp(0.88rem,3vw,1.05rem)', maxWidth: 780, margin: '0 auto', lineHeight: 1.8 }}>
              TET-1, TET-2, TAT (માધ્યમિક & ઉચ્ચતર) અને HMAT પરીક્ષાઓ માટે ગુજરાતનું સર્વશ્રેષ્ઠ અને વિશ્વસનીય સ્માર્ટ ઓનલાઇન મોક ટેસ્ટ & પ્રિપેરેશન પ્લેટફોર્મ.
            </p>
          </div>

          {/* Info Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 18, marginBottom: 32 }}>
            {[
              { emoji: '🎯', title: 'અમારું લક્ષ્ય (Our Mission)', desc: 'ગુજરાતના ભાવિ સરકારી શિક્ષકોને આધુનિક સ્માર્ટ ટેકનોલોજી દ્વારા પ્રથમ પ્રયાસે સફળ બનાવવા.' },
              { emoji: '📚', title: 'GCERT / NCERT કવરેજ', desc: 'ધોરણ ૬ થી ૧૨ ના નવા પાઠ્યપુસ્તકો અને શૈક્ષણિક મનોવિજ્ઞાન આધારિત ચેપ્ટર-વાઇઝ MCQ ટેસ્ટ.' },
              { emoji: '🧠', title: 'SEB પરીક્ષા પદ્ધતિ & Opt-E', desc: 'રાજ્ય પરીક્ષા બોર્ડ (SEB) ના નવા નેગેટિવ માર્કિંગ અને ૫-ઓપ્શન (Option E) મુજબ સચોટ પ્રેક્ટિસ.' },
              { emoji: '📊', title: 'લાઈવ એનાલિટિક્સ & PDF', desc: 'ઓલ ગુજરાત લાઈવ રેન્ક, વિગતવાર પ્રશ્નવાર સોલ્યુશન અને સેકન્ડોમાં કલરફુલ PDF સ્કોરકાર્ડ.' },
            ].map((c, i) => (
              <div key={i} style={{
                background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                border: '1.5px solid rgba(17, 24, 39, 0.06)',
                padding: '24px 20px',
                borderRadius: 16,
                textAlign: 'center',
                boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                transition: 'transform 0.2s, border-color 0.2s'
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = 'rgba(1, 71, 81,0.5)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'rgba(17, 24, 39, 0.06)'; }}
              >
                <div style={{ fontSize: '2.2rem', marginBottom: 12 }}>{c.emoji}</div>
                <h3 className="gu-text" style={{ fontWeight: 900, fontSize: '1rem', color: '#014751', marginBottom: 8, lineHeight: 1.4 }}>{c.title}</h3>
                <p className="gu-text" style={{ color: '#445d65', fontSize: '0.86rem', lineHeight: 1.7, margin: 0 }}>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Dynamic Dhamaka Offers Section ── */}
      <section id="offers" style={{ padding: 'clamp(36px,6vw,64px) 16px', background: 'rgba(243, 247, 251, 0.32)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ display: 'inline-block', background: 'rgba(239,68,68,0.15)', color: '#f87171', fontWeight: 800, fontSize: '0.8rem', padding: '4px 14px', borderRadius: 20, marginBottom: 8, border: '1px solid rgba(239,68,68,0.3)' }}>
              🔥 ખાસ સમય મર્યાદિત ઑફર્સ
            </div>
            <h2 style={{ fontSize: 'clamp(1.4rem, 4vw, 2rem)', fontWeight: 900, color: '#014751', marginBottom: 6 }}>
              ધમાકા ઑફર્સ (Dhamaka Offers)
            </h2>
            <p className="gu-text" style={{ color: '#445d65', fontSize: 'clamp(0.85rem, 3vw, 0.98rem)' }}>
              TET-2 અને સ્પર્ધાત્મક પરીક્ષાની તૈયારી માટે ખાસ ડિસ્કાઉન્ટ પેકેજ & કૂપન કોડ્સ
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
            gap: 24
          }}>
            {offersList.map((offer, i) => (
              <OfferCard key={offer.id || i} offer={offer} onZoom={(url) => setZoomPoster(url)} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Fullscreen Zoom Poster Modal ── */}
      {zoomPoster && (
        <div
          onClick={() => setZoomPoster(null)}
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.88)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 9999, padding: 16, backdropFilter: 'blur(8px)'
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              position: 'relative', maxWidth: 500, width: '100%',
              background: '#ffffff', borderRadius: 16, overflow: 'hidden',
              boxShadow: '0 25px 60px rgba(0,0,0,0.8)',
              border: '1px solid rgba(255,255,255,0.2)'
            }}
          >
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setZoomPoster(null)}
              style={{
                position: 'absolute', top: 12, right: 12,
                background: 'rgba(17, 24, 39, 0.85)', color: '#ffffff',
                border: '1px solid rgba(255, 255, 255, 0.2)', borderRadius: '50%', width: 34, height: 34,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', zIndex: 10
              }}
            >
              <X size={20} aria-hidden="true" />
            </button>

            <img
              src={zoomPoster}
              alt="Full Preview"
              style={{ width: '100%', maxHeight: '75vh', objectFit: 'contain', display: 'block', background: '#000' }}
              onError={(e) => {
                e.target.src = '/images/poster_maths.png';
              }}
            />

            <div style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, background: '#f8fafc' }}>
              <span style={{ color: '#014751', fontSize: '0.85rem', fontWeight: 700 }}>
                🎓 Trinetra Online Academy
              </span>
              <a
                href="https://play.google.com/store/apps/details?id=co.bolton.unhnx"
                target="_blank"
                rel="noreferrer"
                style={{
                  background: 'linear-gradient(135deg, #014751 0%, #014751 100%)',
                  color: 'white', padding: '8px 16px',
                  borderRadius: 8, fontWeight: 900, fontSize: '0.82rem',
                  textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6,
                  boxShadow: '0 2px 10px rgba(1, 71, 81,0.4)',
                  border: '1px solid rgba(255,255,255,0.2)'
                }}
              >
                📱 એપ્લિકેશન પર મેળવો
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ── SEO FAQ & Quick Exam Guide Section ── */}
      <SeoFaqSection />

      {/* ── Footer ── */}
      <footer id="contact" style={{
        background: '#f8fafc', color: '#586e85',
        textAlign: 'center', padding: '28px 16px 36px',
        borderTop: '1px solid rgba(17, 24, 39, 0.06)'
      }}>
        <div style={{ marginBottom: 6, color: '#014751', fontWeight: 800, fontSize: 'clamp(0.95rem,3vw,1.15rem)' }}>
          🎓 Trinetra Online Academy
        </div>
        <div style={{ fontSize: 'clamp(0.85rem,3vw,0.95rem)', color: '#445d65', marginBottom: 12 }}>
          📞 WhatsApp / Helpline: <strong style={{ color: '#00d37f' }}>8200405300</strong>
        </div>

        {/* 🌐 Social Links Strip */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <a
            href="https://t.me/Trinetra_Online"
            target="_blank"
            rel="noreferrer"
            style={{
              background: '#014751', color: 'white', padding: '6px 14px', borderRadius: 20,
              fontSize: '0.8rem', fontWeight: 800, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6,
              boxShadow: '0 2px 8px rgba(2,132,199,0.3)'
            }}>
            ✈ Telegram
          </a>
          <a
            href="https://youtube.com/@trinetra_academy100?si=o40zQ7nNp8bMptcU"
            target="_blank"
            rel="noreferrer"
            style={{
              background: '#dc2626', color: 'white', padding: '6px 14px', borderRadius: 20,
              fontSize: '0.8rem', fontWeight: 800, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6,
              boxShadow: '0 2px 8px rgba(220,38,38,0.3)'
            }}>
            ▶ YouTube
          </a>
          <a
            href="https://www.instagram.com/trinetra_online_academy?igsh=d2JqYmE4eWNsNmts"
            target="_blank"
            rel="noreferrer"
            style={{
              background: 'linear-gradient(135deg, #014751, #014751)', color: 'white', padding: '6px 14px', borderRadius: 20,
              fontSize: '0.8rem', fontWeight: 800, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6,
              boxShadow: '0 2px 8px rgba(236,72,153,0.3)'
            }}>
            📷 Instagram
          </a>
        </div>

        <div style={{ fontSize: 'clamp(0.72rem,2.5vw,0.8rem)', color: '#425e6a' }}>
          © 2026 Trinetra Online Academy. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function OfferCard({ offer, onZoom }) {
  const {
    badge = '🔥 SPECIAL OFFER',
    tagColor = '#00d37f',
    title,
    subtitle,
    description,
    price,
    oldPrice,
    couponCode,
    imageUrl,
    waMessage,
    buttonText = '💬 WhatsApp કરો'
  } = offer;

  const [copied, setCopied] = useState(false);

  const handleCopyCode = (code) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const defaultWaText = couponCode
    ? `નમસ્તે Trinetra Academy, મને ${title} ઑફર [કૂપન કોડ: ${couponCode}] સાથે એડમિશન / મટીરીયલ આપો.`
    : `નમસ્તે Trinetra Academy, મને ${title} ઑફર માટે વિગત આપો.`;

  return (
    <div
      style={{
        background: '#131d31',
        border: '1.5px solid rgba(245,158,11,0.28)',
        borderRadius: 16,
        padding: '20px 20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
        transition: 'transform 0.2s, box-shadow 0.2s',
        maxWidth: 520,
        width: '100%',
        margin: '0 auto'
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 16px 36px rgba(245,158,11,0.18)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.35)'; }}
    >
      <div>
        {/* Badge & Poster Preview */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{
            background: tagColor || '#00d37f',
            color: 'white',
            fontWeight: 900,
            fontSize: '0.74rem',
            padding: '4px 12px',
            borderRadius: 20,
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
          }}>
            {badge}
          </span>

          {imageUrl && (
            <span style={{ color: '#014751', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
              🔍 ઝૂમ માટે ક્લિક કરો
            </span>
          )}
        </div>

        {/* 🌟 Direct Poster Image UI (Prominent Visual Showcase) 🌟 */}
        {imageUrl && (
          <div
            onClick={() => onZoom?.(imageUrl)}
            style={{
              width: '100%',
              height: 280,
              borderRadius: 14,
              overflow: 'hidden',
              marginBottom: 16,
              cursor: 'zoom-in',
              background: 'radial-gradient(circle at center, #ffffff 0%, #0b0f19 100%)',
              border: '1.5px solid rgba(17, 24, 39, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              boxShadow: 'inset 0 0 20px rgba(0,0,0,0.6), 0 6px 18px rgba(0,0,0,0.4)'
            }}
            title="ક્લિક કરીને ફુલ સાઈઝ મોટું પોસ્ટર જુઓ (Zoom HD)"
          >
            <img
              src={getImageSrc(imageUrl)}
              alt={title || 'Course Poster'}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                display: 'block',
                transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
              }}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <div style={{
              position: 'absolute',
              bottom: 10,
              right: 10,
              background: 'rgba(255, 255, 255, 0.86)',
              border: '1px solid rgba(1, 71, 81,0.4)',
              color: '#014751',
              padding: '4px 10px',
              borderRadius: 8,
              fontSize: '0.72rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              backdropFilter: 'blur(6px)',
              boxShadow: '0 4px 10px rgba(0,0,0,0.5)'
            }}>
              <Maximize2 size={12} /> Zoom HD
            </div>
          </div>
        )}

        {/* Title */}
        <h3 className="gu-text" style={{ fontWeight: 900, fontSize: '1.15rem', color: '#014751', marginBottom: 6, lineHeight: 1.35 }}>
          {title}
        </h3>

        {subtitle && (
          <div style={{ color: '#014751', fontSize: '0.84rem', fontWeight: 800, marginBottom: 8 }}>
            {subtitle}
          </div>
        )}

        <p className="gu-text" style={{ color: '#445d65', fontSize: '0.86rem', lineHeight: 1.6, marginBottom: 14 }}>
          {description}
        </p>
      </div>

      <div>
        {/* ── Coupon Code Voucher Box ── */}
        {couponCode && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(245,158,11,0.12), rgba(255, 255, 255, 0.86))',
            border: '1.5px dashed rgba(245,158,11,0.55)',
            borderRadius: 10,
            padding: '8px 12px',
            marginBottom: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            boxShadow: 'inset 0 0 12px rgba(245,158,11,0.05)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ background: 'rgba(245,158,11,0.25)', color: '#014751', width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Ticket size={16} />
              </div>
              <div>
                <div style={{ color: '#014751', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.5px' }}>
                  🎟️ કૂપન કોડ (COUPON):
                </div>
                <div style={{ color: '#fde047', fontWeight: 900, fontSize: '0.96rem', letterSpacing: '1px', fontFamily: 'monospace' }}>
                  {couponCode}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCopyCode(couponCode)}
              style={{
                background: copied ? 'linear-gradient(135deg,#00a865,#00d37f)' : 'rgba(17, 24, 39, 0.12)',
                color: copied ? 'white' : '#fde047',
                border: copied ? '1px solid #00d37f' : '1px solid rgba(245,158,11,0.4)',
                padding: '5px 11px',
                borderRadius: 6,
                fontSize: '0.74rem',
                fontWeight: 900,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontFamily: 'Hind Vadodara, sans-serif',
                transition: 'all 0.2s',
                boxShadow: copied ? '0 2px 8px rgba(0, 211, 127,0.4)' : 'none'
              }}
              title="કૂપન કોડ કૉપી કરો"
            >
              {copied ? (
                <>
                  <Check size={13} /> કૉપી થયું!
                </>
              ) : (
                <>
                  <Copy size={13} /> કૉપી કરો
                </>
              )}
            </button>
          </div>
        )}

        {/* Pricing */}
        {price && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, paddingTop: 10, borderTop: '1px dashed rgba(17, 24, 39, 0.12)' }}>
            {oldPrice && (
              <span style={{ textDecoration: 'line-through', color: '#586e85', fontSize: '1rem', fontWeight: 700 }}>
                {oldPrice}
              </span>
            )}
            <span style={{ fontSize: '1.55rem', fontWeight: 900, color: '#4ade80' }}>
              {price}
            </span>
          </div>
        )}

        {/* CTA WhatsApp Button */}
        <a
          href="https://play.google.com/store/apps/details?id=co.bolton.unhnx"
          target="_blank"
          rel="noreferrer"
          style={{
            background: 'linear-gradient(135deg, #014751 0%, #014751 50%, #014751 100%)',
            color: 'white',
            width: '100%',
            justifyContent: 'center',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 0',
            borderRadius: 10,
            fontWeight: 900,
            fontSize: '0.92rem',
            boxShadow: '0 4px 16px rgba(1, 71, 81,0.4)',
            border: '1px solid rgba(255,255,255,0.2)'
          }}
        >
          📱 એપ્લિકેશન પર મેળવો →
        </a>
      </div>
    </div>
  );
}


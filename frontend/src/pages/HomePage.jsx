import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useInView, useScroll, useSpring, useTransform } from 'motion/react';

function AnimatedCounter({ target, suffix = '+' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, amount: 0.3 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) {
      setVal(0);
      return;
    }
    let start = 0;
    const duration = 700;
    const startTime = performance.now();
    let raf;
    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(start + (target - start) * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return <span ref={ref}>{val}{suffix}</span>;
}

function ScrollDeckCard({ progress, startX, startY, startRot, startScale, index, accent, emoji, title, desc, aboutSpread }) {
  const x = useTransform(progress, [0, 1], [startX, 0]);
  const y = useTransform(progress, [0, 1], [startY, 0]);
  const rotate = useTransform(progress, [0, 1], [startRot, 0]);
  const scale = useTransform(progress, [0, 1], [startScale, 1]);
  const opacity = useTransform(progress, [0, 0.25, 1], [index === 0 ? 1 : 0.85, 0.96, 1]);

  return (
    <motion.div
      style={{
        x,
        y,
        rotate,
        scale,
        opacity,
        background: '#ffffff',
        border: '1px solid #e5e5e5',
        borderTop: `3px solid ${accent}`,
        padding: '22px 18px',
        borderRadius: 12,
        textAlign: 'center',
        boxShadow: aboutSpread ? '0 8px 24px rgba(0,0,0,0.18)' : '0 14px 36px rgba(0,0,0,0.3)',
        cursor: 'default',
        position: 'relative',
        zIndex: 4 - index,
        willChange: 'transform, opacity'
      }}
      whileHover={{ y: -6, borderColor: accent }}
    >
      <div className="dashboard-icon-badge" style={{ width: 46, height: 46, borderRadius: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: 12 }}>{emoji}</div>
      <h3 className="gu-text" style={{ fontWeight: 800, fontSize: '1rem', color: '#171717', marginBottom: 8, lineHeight: 1.4 }}>{title}</h3>
      <p className="gu-text" style={{ color: '#525252', fontSize: '0.86rem', lineHeight: 1.7, margin: 0 }}>{desc}</p>
    </motion.div>
  );
}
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
    tagColor: '#2D493B',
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
    tagColor: '#2563eb',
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
    tagColor: '#2D493B',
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
    tagColor: '#2D493B',
    waMessage: 'મને ગુજરાતી વર્ણનાત્મક PDF ₹99 માટે વિગત આપો.',
    linkUrl: '/materials'
  },
];

const DEFAULT_OFFERS = [
  {
    id: 1,
    badge: '🔥 SUPER SAVER',
    tagColor: '#2D493B',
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
    tagColor: '#2D493B',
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
  const aboutDeckRef = useRef(null);
  const aboutInView = useInView(aboutDeckRef, { once: false, amount: 0.22 });
  const [aboutSpread, setAboutSpread] = useState(false);

  useEffect(() => {
    if (!aboutInView) {
      setAboutSpread(false);
      return;
    }
    const t = setTimeout(() => setAboutSpread(true), 350);
    return () => clearTimeout(t);
  }, [aboutInView]);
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

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  // Option 2: Parallax classroom background
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, -64]);
  const parallaxScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  // Option 5: Scroll-reactive horizontal marquee offset
  const marqueeX = useTransform(scrollYProgress, [0, 1], [0, -140]);
  // Option 4: Direct scroll-linked reversible fan-out for About Us cards
  const { scrollYProgress: aboutScroll } = useScroll({
    target: aboutDeckRef,
    offset: ['start 92%', 'center 52%']
  });
  const smoothAbout = useSpring(aboutScroll, { stiffness: 160, damping: 24, restDelta: 0.002 });

  const EXAM_BADGES = [
    'TET-1', 'TET-2', 'TAT (માધ્યમિક)', 'TAT (ઉચ્ચતર)', 'HMAT',
    'GCERT / NCERT', 'SEB Option-E', 'Negative Marking', 'All Gujarat Live Rank', 'Instant PDF Scorecard'
  ];

  return (
    <div className="home-classroom-bg has-parallax-layer" style={{ minHeight: '100dvh', overflowX: 'clip' }}>
      {/* ── Option 2: Parallax Classroom Background Layer ── */}
      <motion.div
        className="home-parallax-layer"
        aria-hidden="true"
        style={{ y: parallaxY, scale: parallaxScale }}
      />
      {/* ── Option 1: Top Modern Scroll Progress Indicator ── */}
      <motion.div
        style={{
          scaleX,
          transformOrigin: '0%',
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: 'linear-gradient(90deg, #2563eb, #00DA92, #7466F6)',
          zIndex: 9999
        }}
      />
      <Navbar />

      {/* ── Hero Section with Dynamic Carousel ── */}
      <section id="main-content" className="hero-section" style={{ position: 'relative', padding: 'clamp(30px, 5vw, 60px) 16px', background: 'transparent' }}>
        <div style={{
          maxWidth: 1180, margin: '0 auto', width: '100%',
          display: 'flex', alignItems: 'center', gap: 32,
          flexDirection: 'row',
          flexWrap: 'wrap'
        }}>

          {/* Left Text / CTA Content */}
          <motion.div
            initial={{ opacity: 1, x: 0 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0.75, 0.2, 1] }}
            style={{ flex: '1 1 420px', minWidth: 0, zIndex: 1, textAlign: 'left', background: 'transparent', padding: '10px 4px', textShadow: '0 2px 12px rgba(0, 0, 0, 0.85)' }}
          >
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: '#2563eb',
                color: '#ffffff',
                fontWeight: 800, fontSize: '0.8rem',
                padding: '6px 14px', borderRadius: 999, marginBottom: 16,
                border: '1px solid rgba(255,255,255,0.2)',
                boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)',
                textShadow: 'none'
              }}
            >
              <Sparkles size={14} /> Trinetra Online Academy — શિક્ષક ભરતી સ્પેશિયલ
            </motion.div>

            <h1 className="hero-focal-enter" style={{
              fontSize: 'clamp(1.42rem, 5.2vw, 2.4rem)',
              fontWeight: 800,
              color: '#FFFFFF',
              lineHeight: 1.35,
              marginBottom: 12,
              letterSpacing: '-0.2px'
            }}>
              <div>મહેનત તમારી, માર્ગદર્શન અમારું</div>
              <div style={{ color: '#00DA92', textShadow: '0 2px 12px rgba(0,0,0,0.9)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span>✨ સફળતા તમારી! 🏆</span>
              </div>
            </h1>

            <p className="gu-text hero-focal-enter hero-focal-delay-1" style={{
              color: '#f5f5f5', fontSize: 'clamp(0.88rem, 2.5vw, 1.02rem)',
              fontWeight: 600,
              marginBottom: 18, lineHeight: 1.65, maxWidth: 540
            }}>
              TET-1, TET-2, TAT (માધ્યમિક & ઉચ્ચતર માધ્યમિક) અને તમામ શિક્ષક ભરતી પરીક્ષાઓ માટે વિષયવાર MCQ ટેસ્ટ, પાઠ્યપુસ્તક આધારિત PDF મટીરીયલ અને ઓનલાઇન મોક ટેસ્ટ પ્લેટફોર્મ.
            </p>

            {/* Micro Highlights Glass Badges */}
            <div className="hero-focal-enter hero-focal-delay-2" style={{ display: 'flex', gap: 7, marginTop: 12, marginBottom: 18, flexWrap: 'wrap' }}>
              <motion.span whileHover={{ y: -2 }} style={{ background: '#2563eb', border: '1px solid rgba(255,255,255,0.2)', color: '#ffffff', fontSize: '0.76rem', fontWeight: 800, padding: '4px 11px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 5, textShadow: 'none' }}>
                ✓ TET & TAT ટેસ્ટ સિરીઝ
              </motion.span>
              <motion.span whileHover={{ y: -2 }} style={{ background: '#ffffff', border: '1px solid #e5e5e5', color: '#171717', fontSize: '0.76rem', fontWeight: 800, padding: '4px 11px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 5, textShadow: 'none' }}>
                ✓ NCERT / GCERT મટીરીયલ
              </motion.span>
              <motion.span whileHover={{ y: -2 }} style={{ background: '#151517', border: '1px solid #00DA92', color: '#00DA92', fontSize: '0.76rem', fontWeight: 800, padding: '4px 11px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', gap: 5, textShadow: 'none' }}>
                ✓ ઓલ ગુજરાત લાઈવ રેન્ક
              </motion.span>
            </div>

          </motion.div>

          {/* Right Marketing Carousel Container */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            style={{ flex: '1 1 340px', maxWidth: 420, margin: '0 auto', width: '100%', zIndex: 1 }}
          >
            <div style={{
              background: 'transparent',
              borderRadius: 22,
              padding: '8px',
              border: 'none',
              boxShadow: 'none',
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
                  background: 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: 'none'
                }}
                title="ક્લિક કરીને મોટું પોસ્ટર જુઓ (Zoom HD)"
              >
                {/* Poster Badge (e.g. BEST SELLER) */}
                {currentPoster.badge && (
                  <div style={{
                    position: 'absolute', top: 12, left: 12,
                    background: currentPoster.tagColor || (currentPoster.badge.toUpperCase().includes('BEST') ? '#2563eb' : '#2563eb'),
                    color: 'white', fontWeight: 800, fontSize: '0.74rem',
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
                  background: 'rgba(255, 255, 255, 0.86)', color: '#2D493B',
                  fontSize: '0.74rem', fontWeight: 800,
                  padding: '4px 11px', borderRadius: 20,
                  display: 'flex', alignItems: 'center', gap: 5,
                  backdropFilter: 'blur(8px)', zIndex: 3,
                  border: '1px solid rgba(255,255,255,0.22)',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
                }}>
                  <Maximize2 size={13} /> Zoom
                </div>

                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentPoster.id || currentPoster.imageUrl || heroIdx}
                    src={getImageSrc(currentPoster.imageUrl)}
                    alt={currentPoster.title || 'Marketing Poster'}
                    loading="eager"
                    initial={{ opacity: 0, scale: 0.96, x: 16 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.96, x: -16 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ scale: 1.02 }}
                    style={{
                      width: '100%', height: '100%',
                      objectFit: 'contain',
                      display: 'block'
                    }}
                    onError={(e) => {
                      e.target.src = '/images/poster_maths.png';
                    }}
                  />
                </AnimatePresence>

                {/* Left/Right Navigation Arrows */}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                  style={{
                    position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)',
                    background: 'rgba(255, 255, 255, 0.86)', color: '#2D493B', border: '1px solid rgba(255,255,255,0.25)',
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
                    background: 'rgba(255, 255, 255, 0.86)', color: '#2D493B', border: '1px solid rgba(255,255,255,0.25)',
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
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: 'clamp(1.15rem, 3.4vw, 1.32rem)',
                  margin: 0,
                  lineHeight: 1.32,
                  letterSpacing: '-0.01em',
                  textShadow: '0 2px 10px rgba(0, 0, 0, 0.9)'
                }}>
                  {currentPoster.title}
                </h3>

                {/* Subtitle */}
                {currentPoster.subtitle && (
                  <div style={{
                    color: '#F3EADB',
                    fontSize: 'clamp(0.88rem, 2.5vw, 0.98rem)',
                    fontWeight: 700,
                    lineHeight: 1.45,
                    textShadow: '0 2px 8px rgba(0, 0, 0, 0.9)'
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
                      background: 'transparent',
                      border: 'none',
                      borderRadius: 14,
                      padding: '6px 2px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      marginTop: 6,
                      boxShadow: 'none'
                    }}>
                      {/* Left Price Group */}
                      <div>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                          {/* Discounted Offer Price */}
                          {currentPoster.price && (
                            <div style={{ display: 'flex', alignItems: 'flex-start', color: '#FFFFFF' }}>
                              <span style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: 1, marginRight: 2, color: '#2563eb', textShadow: '0 2px 8px rgba(0, 0, 0, 0.95)' }}>₹</span>
                              <span style={{
                                fontSize: 'clamp(1.45rem, 4.2vw, 1.85rem)',
                                fontWeight: 800,
                                lineHeight: 1,
                                letterSpacing: '-0.02em',
                                textShadow: '0 2px 10px rgba(0, 0, 0, 0.95)'
                              }}>
                                {pNew !== null ? pNew : currentPoster.price.replace(/[^\d]/g, '') || currentPoster.price}
                              </span>
                            </div>
                          )}

                          {/* Strikethrough Old Price */}
                          {currentPoster.oldPrice && (
                            <span style={{
                              color: '#F3EADB',
                              textDecoration: 'line-through',
                              fontSize: '1.02rem',
                              fontWeight: 700,
                              letterSpacing: '0.2px',
                              textShadow: '0 2px 8px rgba(0, 0, 0, 0.9)'
                            }}>
                              {formatCurrency(currentPoster.oldPrice)}
                            </span>
                          )}
                        </div>

                        {/* Savings Subtext */}
                        {savingsAmount ? (
                          <div style={{ color: '#2563eb', fontSize: '0.78rem', fontWeight: 800, marginTop: 3, textShadow: '0 2px 8px rgba(0, 0, 0, 0.95)' }}>
                            🎉 તમારી બચત: ₹{savingsAmount}
                          </div>
                        ) : (
                          <div style={{ color: '#F3EADB', fontSize: '0.74rem', fontWeight: 700, marginTop: 2, textShadow: '0 2px 8px rgba(0, 0, 0, 0.9)' }}>
                            ⚡ સ્પેશિયલ ઓફર પ્રાઇસ
                          </div>
                        )}
                      </div>

                      {/* Right Flaming Discount Tag */}
                      <div style={{
                        background: '#2563eb',
                        color: '#000000',
                        padding: '6px 14px',
                        borderRadius: 20,
                        fontSize: '0.78rem',
                        fontWeight: 800,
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
                    background: '#F3EADB',
                    border: '1px solid #2D493B',
                    color: '#2D493B',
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
                    background: '#F3EADB',
                    border: '1px solid #2D493B',
                    color: '#2D493B',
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
                    background: '#F3EADB',
                    border: '1px solid rgba(45, 73, 59, 0.28)',
                    color: '#2D493B',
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
                    background: 'linear-gradient(135deg, #2D493B 0%, #2D493B 50%, #2D493B 100%)',
                    color: 'white',
                    padding: '10px 16px',
                    borderRadius: 10,
                    fontWeight: 800,
                    fontSize: '0.86rem',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    flex: 1,
                    justifyContent: 'center',
                    boxShadow: '0 6px 18px rgba(45, 73, 59,0.45)',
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
                      background: 'rgba(0, 0, 0, 0.06)',
                      color: '#2D493B',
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
                      background: heroIdx === i ? '#2563eb' : 'rgba(255, 255, 255, 0.45)',
                      transition: 'width 0.2s ease-out, background 0.2s ease-out', padding: 0
                    }}
                  />
                ))}
              </div>

            </div>
          </motion.div>

        </div>
      </section>

      {/* ── Quick Stats Strip (3 Separate Compact Pills) ── */}
      <div style={{
        background: 'transparent',
        padding: '6px 12px 10px'
      }}>
        <div className="quick-stats-grid">
          {[
            { num: 500, suffix: '+', label: 'સક્રિય વિદ્યાર્થીઓ', accent: '#00DA92' },
            { num: 1000, suffix: '+', label: 'MCQ પ્રશ્નોત્તરી', accent: '#2563eb' },
            { num: 4, suffix: '+', label: 'મુખ્ય વિષયો (TET-2)', accent: '#7466F6' },
          ].map((s, i) => (
            <motion.div
              key={i}
              className="quick-stat-pill"
              initial={{ opacity: 0, y: 14, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.32, delay: i * 0.08 }}
              whileHover={{ y: -3, borderColor: s.accent }}
            >
              <div className="quick-stat-num" style={{ color: s.accent }}><AnimatedCounter target={s.num} suffix={s.suffix} /></div>
              <div className="quick-stat-label">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Option 5: Horizontal Scroll-Reactive Exam Marquee Strip ── */}
      <div className="home-marquee-wrap" aria-label="Supported Exams and Features">
        <motion.div style={{ x: marqueeX }}>
          <div className="home-marquee-track">
            {[...EXAM_BADGES, ...EXAM_BADGES, ...EXAM_BADGES].map((badge, idx) => (
              <span key={idx} className="home-marquee-pill">
                <span className="home-marquee-dot" aria-hidden="true" />
                {badge}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── Option 3 & 4: About Us Section (Sticky Story + Scroll-Linked Card Deck) ── */}
      <section id="about" className="home-sticky-section" style={{ padding: 'clamp(36px,6vw,64px) 16px', background: 'transparent' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>

          {/* Option 6: Masked Clip-Path Editorial Heading Reveal */}
          <motion.div
            initial={{ opacity: 0, y: 22, clipPath: 'inset(0 0 100% 0)' }}
            whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{ textAlign: 'center', marginBottom: 36 }}
          >
            <div style={{ display: 'inline-block', background: '#2563eb', color: '#ffffff', fontWeight: 800, fontSize: '0.8rem', padding: '5px 16px', borderRadius: 999, marginBottom: 12, border: '1px solid rgba(255,255,255,0.2)', boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)' }}>
              🏛️ Trinetra Online Academy — શિક્ષક સજ્જતા મંચ
            </div>
            <h2 style={{ fontSize: 'clamp(1.4rem,4vw,2.1rem)', fontWeight: 800, color: '#FFFFFF', marginBottom: 12, letterSpacing: '-0.2px', textShadow: '0 2px 10px rgba(0,0,0,0.9)' }}>
              ત્રિનેત્ર ઓનલાઇન એકેડેમી વિશે
            </h2>
            <p className="gu-text" style={{ color: '#f5f5f5', fontSize: 'clamp(0.88rem,3vw,1.05rem)', maxWidth: 780, margin: '0 auto', lineHeight: 1.8, fontWeight: 600, textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>
              TET-1, TET-2, TAT (માધ્યમિક & ઉચ્ચતર) અને HMAT પરીક્ષાઓ માટે ગુજરાતનું સર્વશ્રેષ્ઠ અને વિશ્વસનીય સ્માર્ટ ઓનલાઇન મોક ટેસ્ટ & પ્રિપેરેશન પ્લેટફોર્મ.
            </p>
          </motion.div>

          {/* Info Cards (Card-Deck Stack -> Fan-Out Spring Animation on Scroll) */}
          <div
            ref={aboutDeckRef}
            onClick={() => setAboutSpread(true)}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
              gap: 18,
              marginBottom: 32,
              position: 'relative'
            }}
          >
            {[
              { emoji: '🎯', title: 'અમારું લક્ષ્ય (Our Mission)', desc: 'ગુજરાતના ભાવિ સરકારી શિક્ષકોને આધુનિક સ્માર્ટ ટેકનોલોજી દ્વારા પ્રથમ પ્રયાસે સફળ બનાવવા.', accent: '#2563eb' },
              { emoji: '📚', title: 'GCERT / NCERT કવરેજ', desc: 'ધોરણ ૬ થી ૧૨ ના નવા પાઠ્યપુસ્તકો અને શૈક્ષણિક મનોવિજ્ઞાન આધારિત ચેપ્ટર-વાઇઝ MCQ ટેસ્ટ.', accent: '#00DA92' },
              { emoji: '🧠', title: 'SEB પરીક્ષા પદ્ધતિ & Opt-E', desc: 'રાજ્ય પરીક્ષા બોર્ડ (SEB) ના નવા નેગેટિવ માર્કિંગ અને ૫-ઓપ્શન (Option E) મુજબ સચોટ પ્રેક્ટિસ.', accent: '#7466F6' },
              { emoji: '📊', title: 'લાઈવ એનાલિટિક્સ & PDF', desc: 'ઓલ ગુજરાત લાઈવ રેન્ક, વિગતવાર પ્રશ્નવાર સોલ્યુશન અને સેકન્ડોમાં કલરફુલ PDF સ્કોરકાર્ડ.', accent: '#2563eb' },
            ].map((c, i) => {
              const isDesktop = typeof window !== 'undefined' ? window.innerWidth >= 768 : true;
              const startX = isDesktop ? (1.5 - i) * 68 : 0;
              const startY = isDesktop ? i * 6 : i * -14;
              const startRot = i === 0 ? 0 : (i % 2 === 0 ? -4 : 4);
              const startScale = 1 - i * 0.04;

              return (
                <ScrollDeckCard
                  key={i}
                  progress={smoothAbout}
                  startX={startX}
                  startY={startY}
                  startRot={startRot}
                  startScale={startScale}
                  index={i}
                  accent={c.accent}
                  emoji={c.emoji}
                  title={c.title}
                  desc={c.desc}
                  aboutSpread={aboutSpread}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Option 3 & 6: Dynamic Dhamaka Offers Section ── */}
      <section id="offers" className="home-sticky-section" style={{ padding: 'clamp(36px,6vw,64px) 16px', background: 'transparent' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 22, clipPath: 'inset(0 0 100% 0)' }}
            whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{ textAlign: 'center', marginBottom: 32 }}
          >
            <div style={{ display: 'inline-block', background: '#7466F6', color: '#ffffff', fontWeight: 800, fontSize: '0.8rem', padding: '5px 16px', borderRadius: 999, marginBottom: 10, border: '1px solid rgba(255,255,255,0.2)', boxShadow: '0 4px 12px rgba(116, 102, 246, 0.35)' }}>
              🔥 ખાસ સમય મર્યાદિત ઑફર્સ
            </div>
            <h2 style={{ fontSize: 'clamp(1.4rem, 4vw, 2rem)', fontWeight: 800, color: '#FFFFFF', marginBottom: 6, textShadow: '0 2px 10px rgba(0,0,0,0.9)' }}>
              ધમાકા ઑફર્સ (Dhamaka Offers)
            </h2>
            <p className="gu-text" style={{ color: '#f5f5f5', fontSize: 'clamp(0.85rem, 3vw, 0.98rem)', fontWeight: 600, textShadow: '0 2px 8px rgba(0,0,0,0.9)' }}>
              TET-2 અને સ્પર્ધાત્મક પરીક્ષાની તૈયારી માટે ખાસ ડિસ્કાઉન્ટ પેકેજ & કૂપન કોડ્સ
            </p>
          </motion.div>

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
                background: 'rgba(0, 0, 0, 0.85)', color: '#ffffff',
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
              style={{ width: '100%', maxHeight: '75vh', objectFit: 'contain', display: 'block', background: '#000000' }}
              onError={(e) => {
                e.target.src = '/images/poster_maths.png';
              }}
            />

            <div style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, background: '#F3EADB' }}>
              <span style={{ color: '#2D493B', fontSize: '0.85rem', fontWeight: 700 }}>
                🎓 Trinetra Online Academy
              </span>
              <a
                href="https://play.google.com/store/apps/details?id=co.bolton.unhnx"
                target="_blank"
                rel="noreferrer"
                style={{
                  background: 'linear-gradient(135deg, #2D493B 0%, #2D493B 100%)',
                  color: 'white', padding: '8px 16px',
                  borderRadius: 8, fontWeight: 800, fontSize: '0.82rem',
                  textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6,
                  boxShadow: '0 2px 10px rgba(45, 73, 59,0.4)',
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
        background: 'transparent', color: '#FFFFFF',
        textAlign: 'center', padding: '28px 16px 36px',
        borderTop: '1px solid rgba(255, 255, 255, 0.2)',
        textShadow: '0 2px 10px rgba(0, 0, 0, 0.9)'
      }}>
        <div style={{ marginBottom: 6, color: '#FFFFFF', fontWeight: 800, fontSize: 'clamp(0.95rem,3vw,1.15rem)' }}>
          🎓 Trinetra Online Academy
        </div>
        <div style={{ fontSize: 'clamp(0.85rem,3vw,0.95rem)', color: '#f5f5f5', fontWeight: 700, marginBottom: 12 }}>
          📞 WhatsApp / Helpline: <strong style={{ color: '#00DA92' }}>8200405300</strong>
        </div>

        {/* 🌐 Social Links Strip */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
          <motion.a
            whileHover={{ y: -2, scale: 1.04 }}
            href="https://t.me/Trinetra_Online"
            target="_blank"
            rel="noreferrer"
            style={{
              background: '#2563eb', color: 'white', padding: '6px 14px', borderRadius: 999,
              fontSize: '0.8rem', fontWeight: 800, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6,
              boxShadow: '0 2px 10px rgba(37, 99, 235, 0.35)'
            }}>
            ✈ Telegram
          </motion.a>
          <motion.a
            whileHover={{ y: -2, scale: 1.04 }}
            href="https://youtube.com/@trinetra_academy100?si=o40zQ7nNp8bMptcU"
            target="_blank"
            rel="noreferrer"
            style={{
              background: '#E10B05', color: 'white', padding: '6px 14px', borderRadius: 999,
              fontSize: '0.8rem', fontWeight: 800, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6,
              boxShadow: '0 2px 10px rgba(225, 11, 5, 0.35)'
            }}>
            ▶ YouTube
          </motion.a>
          <motion.a
            whileHover={{ y: -2, scale: 1.04 }}
            href="https://www.instagram.com/trinetra_online_academy?igsh=d2JqYmE4eWNsNmts"
            target="_blank"
            rel="noreferrer"
            style={{
              background: '#7466F6', color: 'white', padding: '6px 14px', borderRadius: 999,
              fontSize: '0.8rem', fontWeight: 800, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6,
              boxShadow: '0 2px 10px rgba(116, 102, 246, 0.35)'
            }}>
            📷 Instagram
          </motion.a>
        </div>

        <div style={{ fontSize: 'clamp(0.72rem,2.5vw,0.8rem)', color: '#e5e5e5', fontWeight: 600 }}>
          © 2026 Trinetra Online Academy. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function OfferCard({ offer, onZoom }) {
  const {
    badge = '🔥 SPECIAL OFFER',
    tagColor = '#2563eb',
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
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.15 }}
      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      style={{
        background: 'transparent',
        backdropFilter: 'none',
        WebkitBackdropFilter: 'none',
        border: 'none',
        borderRadius: 16,
        padding: '16px 12px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        boxShadow: 'none',
        textShadow: '0 2px 10px rgba(0, 0, 0, 0.9)',
        maxWidth: 520,
        width: '100%',
        margin: '0 auto'
      }}
    >
      <div>
        {/* Badge & Poster Preview */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <span style={{
            background: '#7466F6',
            color: '#ffffff',
            fontWeight: 800,
            fontSize: '0.74rem',
            padding: '4px 12px',
            borderRadius: 999,
            boxShadow: '0 2px 8px rgba(116, 102, 246, 0.35)'
          }}>
            {badge}
          </span>

          {imageUrl && (
            <span style={{ color: '#f5f5f5', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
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
              background: 'radial-gradient(circle at center, #ffffff 0%, #2D493B 100%)',
              border: '1.5px solid rgba(0, 0, 0, 0.12)',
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
              border: '1px solid rgba(45, 73, 59,0.4)',
              color: '#2D493B',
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
        <h3 className="gu-text" style={{ fontWeight: 800, fontSize: '1.15rem', color: '#FFFFFF', marginBottom: 6, lineHeight: 1.35 }}>
          {title}
        </h3>

        {subtitle && (
          <div style={{ color: '#2563eb', fontSize: '0.84rem', fontWeight: 800, marginBottom: 8 }}>
            {subtitle}
          </div>
        )}

        <p className="gu-text" style={{ color: '#F3EADB', fontSize: '0.86rem', lineHeight: 1.6, marginBottom: 14 }}>
          {description}
        </p>
      </div>

      <div>
        {/* ── Coupon Code Voucher Box ── */}
        {couponCode && (
          <div style={{
            background: '#F3EADB',
            border: '1.5px dashed #2563eb',
            borderRadius: 10,
            padding: '8px 12px',
            marginBottom: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ background: '#2563eb', color: '#000000', width: 28, height: 28, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Ticket size={16} />
              </div>
              <div>
                <div style={{ color: '#2D493B', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.5px' }}>
                  🎟️ કૂપન કોડ (COUPON):
                </div>
                <div style={{ color: '#000000', fontWeight: 800, fontSize: '0.96rem', letterSpacing: '1px', fontFamily: 'monospace' }}>
                  {couponCode}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCopyCode(couponCode)}
              style={{
                background: copied ? '#2563eb' : '#2D493B',
                color: copied ? '#000000' : '#FFFFFF',
                border: '1px solid #2D493B',
                padding: '5px 11px',
                borderRadius: 6,
                fontSize: '0.74rem',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontFamily: 'Hind Vadodara, sans-serif',
                transition: 'all 0.2s',
                boxShadow: copied ? '0 2px 8px rgba(37, 99, 235,0.4)' : 'none'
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, paddingTop: 10, borderTop: '1px dashed rgba(255, 255, 255, 0.25)' }}>
            {oldPrice && (
              <span style={{ textDecoration: 'line-through', color: '#d4d4d8', fontSize: '1rem', fontWeight: 700 }}>
                {oldPrice}
              </span>
            )}
            <span style={{ fontSize: '1.55rem', fontWeight: 800, color: '#00DA92' }}>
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
            background: '#2563eb',
            color: '#FFFFFF',
            width: '100%',
            justifyContent: 'center',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 0',
            borderRadius: 10,
            fontWeight: 800,
            fontSize: '0.92rem',
            boxShadow: '0 4px 16px rgba(37, 99, 235, 0.35)',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}
        >
          📱 એપ્લિકેશન પર મેળવો →
        </a>
      </div>
    </motion.div>
  );
}


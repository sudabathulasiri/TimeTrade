import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import SceneBackground from './SceneBackground';

/* ── Inline styles as JS objects (mirrors global.css tokens) ── */
const T = {
  bg: '#f7f4ef',
  surface: '#ffffff',
  surface2: '#f0ece4',
  border: '#e0d9ce',
  text: '#1c1a17',
  muted: '#7a7166',
  accent: '#c45c1a',
  accent2: '#e8834a',
  green: '#1a6645',
  red: '#9b2226',
};

const paperBg = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23c4a882' fill-opacity='0.06'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`;

/* ─────────────────────────────────────────────
   Scroll-reveal wrapper — fades + lifts content into place
   as it enters the viewport. Pure motion, no color/font changes.
───────────────────────────────────────────── */
function Reveal({ children, delay = 0, style }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(36px)',
        transition: `opacity .8s cubic-bezier(.2,.7,.2,1) ${delay}s, transform .8s cubic-bezier(.2,.7,.2,1) ${delay}s`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────
   3D tilt hook — subtle perspective tilt that follows
   the cursor, released with a spring-back on leave.
───────────────────────────────────────────── */
function useTilt(strength = 10) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const onMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: py * -strength, y: px * strength });
  };
  const onMouseLeave = () => setTilt({ x: 0, y: 0 });

  return {
    ref,
    onMouseMove,
    onMouseLeave,
    x: tilt.x,
    y: tilt.y,
    style: {
      transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
      transition: 'transform .25s ease-out',
      transformStyle: 'preserve-3d',
    },
  };
}

/* ─────────────────────────────────────────────
   CountUp — animates a number from 0 to its target once
   it scrolls into view. Parses "2,400+", "4.8★", etc.
───────────────────────────────────────────── */
function CountUp({ value }) {
  const ref = useRef(null);
  const [display, setDisplay] = useState(value.replace(/[0-9.]/g, (c) => (c === '.' ? '.' : '0')));
  const match = value.match(/^([^\d]*)([\d,]*\.?\d*)(.*)$/);
  const prefix = match ? match[1] : '';
  const numStr = match ? match[2] : '';
  const suffix = match ? match[3] : '';
  const target = parseFloat(numStr.replace(/,/g, '')) || 0;
  const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.unobserve(el);
        const duration = 1400;
        const start = performance.now();
        const tick = (now) => {
          const u = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - u, 3);
          const current = target * eased;
          const formatted = decimals > 0
            ? current.toFixed(decimals)
            : Math.round(current).toLocaleString();
          setDisplay(`${prefix}${formatted}${suffix}`);
          if (u < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();

  }, []);

  return <span ref={ref}>{display}</span>;
}

/* ─────────────────────────────────────────────
   Custom cursor — a small dot with a trailing ring that
   eases toward the pointer and expands over clickable elements.
───────────────────────────────────────────── */
function CustomCursor({ accent }) {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    setEnabled(true);

    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
      }
      const target = e.target;
      const isInteractive = target.closest && target.closest('a, button, .cursor-target');
      if (ringRef.current) {
        ringRef.current.style.width = isInteractive ? '46px' : '30px';
        ringRef.current.style.height = isInteractive ? '46px' : '30px';
        ringRef.current.style.borderColor = isInteractive ? accent : 'rgba(28,26,23,0.35)';
        ringRef.current.style.background = isInteractive ? 'rgba(196,92,26,0.08)' : 'transparent';
      }
    };

    let raf;
    const follow = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      }
      raf = requestAnimationFrame(follow);
    };

    window.addEventListener('mousemove', onMove);
    follow();

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [accent]);

  if (!enabled) return null;

  return (
    <>
      <div ref={dotRef} style={{
        position: 'fixed', top: 0, left: 0, width: 6, height: 6,
        borderRadius: '50%', background: accent, pointerEvents: 'none',
        zIndex: 9999, willChange: 'transform',
      }} />
      <div ref={ringRef} style={{
        position: 'fixed', top: 0, left: 0, width: 30, height: 30,
        borderRadius: '50%', border: '1.5px solid rgba(28,26,23,0.35)',
        pointerEvents: 'none', zIndex: 9998, willChange: 'transform, width, height',
        transition: 'width .2s ease, height .2s ease, border-color .2s ease, background .2s ease',
      }} />
    </>
  );
}

/* ─────────────────────────────────────────────
   Small inline icon set — replaces emoji (which render
   inconsistently across OS/browsers) with crisp, on-brand SVGs.
───────────────────────────────────────────── */
const ICONS = {
  coding: (c) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="8 9 4 12.5 8 16" /><polyline points="16 9 20 12.5 16 16" /><line x1="14" y1="6" x2="10" y2="19" />
    </svg>
  ),
  music: (c) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" />
    </svg>
  ),
  design: (c) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2a10 10 0 1 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.4-.3-.4-.5-.9-.5-1.4 0-1.1.9-2 2-2h2.3A4.2 4.2 0 0 0 21.5 11 9.9 9.9 0 0 0 12 2Z" />
      <circle cx="7.5" cy="10.5" r="1" fill={c} /><circle cx="11.5" cy="7" r="1" fill={c} /><circle cx="16" cy="10" r="1" fill={c} />
    </svg>
  ),
  clock: (c) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15.5 14" />
    </svg>
  ),
};

/* ─────────────────────────────────────────────
   Sub-components
───────────────────────────────────────────── */

function Avatar({ initials, bg, size = 34, ml = -8 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: bg, border: `2.5px solid ${T.bg}`,
      marginLeft: ml === -8 ? -8 : 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Syne', sans-serif", fontSize: '.65rem', fontWeight: 700,
      color: '#fff', flexShrink: 0,
    }}>
      {initials}
    </div>
  );
}

function MockCard({ icon, cat, catStyle, title, desc, providerInitials, providerBg, providerName, credits, transform }) {
  const [hovered, setHovered] = useState(false);
  const tilt = useTilt(6);
  return (
    <div
      ref={tilt.ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); tilt.onMouseLeave(); }}
      onMouseMove={tilt.onMouseMove}
      style={{
        background: 'rgba(255, 255, 255, 0.72)',
        backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
        borderRadius: 20, height: '100%', display: 'flex', flexDirection: 'column',
        border: hovered ? `1px solid ${T.accent}` : '1px solid rgba(196, 92, 26, 0.14)',
        padding: '1.25rem', textAlign: 'left',
        boxShadow: hovered
          ? '0 18px 46px rgba(196, 92, 26, 0.18)'
          : '0 10px 28px rgba(120, 90, 60, 0.10)',
        transform: hovered
          ? `${transform} scale(1.02) perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`
          : transform,
        transformStyle: 'preserve-3d',
        transition: 'transform 0.25s ease-out, border-color 0.3s ease, box-shadow 0.3s ease',
      }}
    >
      <span style={{
        fontSize: '.72rem', fontWeight: 600, padding: '.3rem .7rem .3rem .6rem',
        borderRadius: 100, display: 'inline-flex', alignItems: 'center', gap: '.35rem',
        marginBottom: '.85rem', width: 'fit-content', ...catStyle
      }}>
        {ICONS[icon] && ICONS[icon](catStyle.color)} {cat}
      </span>
      <div style={{
        fontFamily: "'Syne',sans-serif", fontSize: '.95rem', fontWeight: 700,
        marginBottom: '.4rem', lineHeight: 1.3, color: T.text
      }}>{title}</div>
      <div style={{ fontSize: '.78rem', color: T.muted, marginBottom: '.8rem', lineHeight: 1.4, flex: 1 }}>{desc}</div>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderTop: '1px solid rgba(196, 92, 26, 0.15)', paddingTop: '.7rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.45rem' }}>
          <div style={{
            width: 26, height: 26, borderRadius: '50%', background: providerBg,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'Syne',sans-serif", fontSize: '.65rem', fontWeight: 700, color: '#fff'
          }}>
            {providerInitials}
          </div>
          <span style={{ fontSize: '.78rem', fontWeight: 600, color: T.text }}>{providerName}</span>
        </div>
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '.3rem',
          fontFamily: "'Syne',sans-serif", fontSize: '1rem', fontWeight: 800, color: T.accent
        }}>
          {credits} {ICONS.clock(T.accent)}
        </span>
      </div>
    </div>
  );
}

function StepCard({ num, icon, title, desc }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.03)',
        border: hovered ? `1px solid ${T.accent}` : '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: 20, padding: '2.2rem 1.8rem', position: 'relative', overflow: 'hidden',
        transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
        boxShadow: hovered ? '0 15px 35px rgba(0, 0, 0, 0.4)' : 'none',
        transition: 'all 0.3s ease',
      }}
    >
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: T.accent, transform: hovered ? 'scaleX(1)' : 'scaleX(0.4)',
        transition: 'transform 0.3s ease'
      }} />
      <div style={{
        fontFamily: "'Syne',sans-serif", fontSize: '3.5rem', fontWeight: 800,
        color: hovered ? T.accent2 : 'rgba(232, 131, 74, 0.2)',
        lineHeight: 1, marginBottom: '.75rem',
        transition: 'color 0.3s ease'
      }}>{num}</div>
      <div style={{ fontSize: '2.5rem', marginBottom: '1rem', transform: hovered ? 'scale(1.1) rotate(5deg)' : 'scale(1)', transition: 'transform 0.3s ease' }}>{icon}</div>
      <div style={{
        fontFamily: "'Syne',sans-serif", fontSize: '1.25rem', fontWeight: 700,
        color: '#fff', marginBottom: '.5rem'
      }}>{title}</div>
      <div style={{ fontSize: '.9rem', color: '#9e8f82', lineHeight: 1.65 }}>{desc}</div>
    </div>
  );
}

function CreditRow({ icon, label, desc, badge, badgeBg, badgeColor, highlight }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: '1rem',
        background: highlight ? 'rgba(255, 255, 255, 0.7)' : 'rgba(255, 255, 255, 0.45)',
        backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
        borderRadius: 16,
        border: highlight ? `2px solid ${T.accent}` : (hovered ? `1px solid ${T.accent}` : '1px solid rgba(196, 92, 26, 0.15)'),
        padding: '1.1rem 1.25rem',
        boxShadow: hovered ? '0 12px 35px rgba(196, 92, 26, 0.08)' : '0 6px 20px rgba(0,0,0,.02)',
        transition: 'all 0.3s ease',
        transform: hovered ? 'translateX(8px)' : 'translateX(0)',
      }}>
      <div style={{ fontSize: '1.8rem', transform: hovered ? 'scale(1.1)' : 'scale(1)', transition: 'transform 0.3s' }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: '.95rem', marginBottom: '.15rem', color: T.text }}>{label}</div>
        <div style={{ fontSize: '.8rem', color: T.muted }}>{desc}</div>
      </div>
      <div style={{
        fontFamily: "'Syne',sans-serif", fontSize: '1.1rem', fontWeight: 800,
        padding: '.3rem .85rem', borderRadius: 100,
        background: badgeBg, color: badgeColor
      }}>
        {badge}
      </div>
    </div>
  );
}

function CategoryCard({ emoji, name, count }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'rgba(255, 255, 255, 0.45)',
        backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
        border: hovered ? `1px solid ${T.accent}` : '1px solid rgba(196, 92, 26, 0.15)',
        borderRadius: 16, padding: '1.5rem 1rem', textAlign: 'center', cursor: 'pointer',
        transition: 'all 0.3s ease',
        transform: hovered ? 'translateY(-6px)' : 'translateY(0)',
        boxShadow: hovered ? '0 12px 35px rgba(196, 92, 26, 0.15)' : '0 6px 20px rgba(196, 92, 26, 0.02)',
      }}>
      <div style={{ fontSize: '2rem', marginBottom: '.6rem', transform: hovered ? 'scale(1.15)' : 'scale(1)', transition: 'transform 0.3s ease' }}>{emoji}</div>
      <div style={{ fontWeight: 600, fontSize: '.95rem', marginBottom: '.25rem', color: T.text }}>{name}</div>
      <div style={{ fontSize: '.75rem', color: T.muted }}>{count}</div>
    </div>
  );
}

function TestimonialCard({ quote, name, role, initials, avatarBg }) {
  const [hovered, setHovered] = useState(false);
  const tilt = useTilt(4);
  return (
    <div
      ref={tilt.ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); tilt.onMouseLeave(); }}
      onMouseMove={tilt.onMouseMove}
      style={{
        background: 'rgba(255, 255, 255, 0.45)',
        backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
        borderRadius: 20,
        border: hovered ? `1px solid ${T.accent}` : '1px solid rgba(196, 92, 26, 0.15)',
        padding: '1.5rem',
        boxShadow: hovered ? '0 12px 40px rgba(196, 92, 26, 0.12)' : '0 8px 32px rgba(196, 92, 26, 0.04)',
        transform: hovered
          ? `translateY(-6px) perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`
          : 'translateY(0)',
        transformStyle: 'preserve-3d',
        transition: 'transform 0.25s ease-out, border-color 0.3s ease, box-shadow 0.3s ease',
      }}
    >
      <div style={{ color: '#f59e0b', fontSize: '1rem', marginBottom: '1rem', letterSpacing: 2 }}>★★★★★</div>
      <p style={{
        fontSize: '.95rem', lineHeight: 1.7, color: T.text,
        marginBottom: '1.25rem', fontStyle: 'italic'
      }}>"{quote}"</p>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '.75rem',
        borderTop: '1px solid rgba(196, 92, 26, 0.15)', paddingTop: '1rem'
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: '50%', background: avatarBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: "'Syne',sans-serif", fontSize: '.8rem', fontWeight: 700,
          color: '#fff', flexShrink: 0
        }}>{initials}</div>
        <div>
          <div style={{ fontWeight: 600, fontSize: '.9rem', marginBottom: '.1rem', color: T.text }}>{name}</div>
          <div style={{ fontSize: '.78rem', color: T.muted }}>{role}</div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Main Landing Page
───────────────────────────────────────────── */
export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false });
  const handleHeroMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setGlow({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
      active: true,
    });
  };

  return (
    <div style={{
      fontFamily: "'DM Sans', sans-serif", background: T.bg,
      color: T.text, overflowX: 'hidden', backgroundImage: paperBg
    }}>

      <SceneBackground />

      <div style={{ position: 'relative', zIndex: 1 }}>

        {/* Google Fonts */}
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        a { text-decoration: none; }

        /* Responsive helpers */
        @media (max-width: 768px) {
          .hero-grid { grid-template-columns: 1fr 1fr !important; }
          .hero-grid .mock-third { display: none !important; }
          .credit-cols { grid-template-columns: 1fr !important; }
          .nav-links-desktop { display: none !important; }
        }
        @media (max-width: 480px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .hero-grid .mock-second { display: none !important; }
          .stats-grid { grid-template-columns: 1fr 1fr !important; }
          .cat-grid { grid-template-columns: repeat(3,1fr) !important; }
        }

        /* Hover transitions */
        .nav-link-item:hover { color: #fff !important; background: rgba(255,255,255,.08) !important; }
        .btn-primary-cta:hover { background: #b0511a !important; transform: translateY(-2px); }
        .btn-outline-cta:hover { border-color: #c45c1a !important; color: #c45c1a !important; }
        .btn-ghost-nav:hover { background: rgba(255,255,255,.08) !important; color: #fff !important; }
        .footer-link:hover { color: #e8834a !important; }
        .cat-card-item:hover { transform: translateY(-4px); border-color: #c45c1a !important; box-shadow: 0 8px 30px rgba(0,0,0,.1); }

        /* Scroll animation */
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }

        @keyframes cardEnter {
          from { opacity: 0; transform: translateY(28px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .card-enter { opacity: 0; animation: cardEnter .7s cubic-bezier(.2,.7,.2,1) forwards; }

        @keyframes badgePulse {
          0% { box-shadow: 0 0 0 0 rgba(196,92,26,0.45); }
          70% { box-shadow: 0 0 0 6px rgba(196,92,26,0); }
          100% { box-shadow: 0 0 0 0 rgba(196,92,26,0); }
        }

        /* Custom cursor — only on devices with a real pointer (skip touch) */
        @media (hover: hover) and (pointer: fine) {
          body { cursor: none; }
          a, button, .cursor-target { cursor: none; }
        }
      `}</style>

        <CustomCursor accent={T.accent} />

        {/* ── NAV ── */}
        <header style={{
          position: 'fixed', top: 20, left: '5vw', right: '5vw', zIndex: 100,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          pointerEvents: 'none'
        }}>
          <Link to="/" style={{
            pointerEvents: 'auto',
            fontFamily: "'Syne', sans-serif", fontSize: '1.4rem', fontWeight: 800,
            color: '#fff', letterSpacing: '-.5px', textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: '.5rem',
            textShadow: '0 2px 10px rgba(0,0,0,0.5)'
          }}>
            <span>⏱</span> TimeTrade
          </Link>

          <div className="nav-pill" style={{
            pointerEvents: 'auto',
            display: 'flex', alignItems: 'center', gap: '1.5rem',
            background: 'rgba(28, 26, 23, 0.82)',
            backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: 100,
            padding: '0.45rem 0.45rem 0.45rem 1.5rem',
            boxShadow: '0 10px 30px rgba(0,0,0,0.25)'
          }}>
            <div className="nav-links-desktop" style={{ display: 'flex', gap: '.25rem' }}>
              {[['#how-it-works', 'How it works'], ['#categories', 'Categories'], ['#credits', 'Time Credits']].map(([href, label]) => (
                <a key={href} href={href} className="nav-link-item" style={{
                  padding: '.4rem .85rem', borderRadius: 100, fontSize: '.86rem',
                  fontWeight: 600, color: '#c4b9a8', transition: 'color .15s, background .15s',
                }}>{label}</a>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <Link to="/login" className="btn-ghost-nav" style={{
                fontSize: '.85rem', color: '#c4b9a8', textDecoration: 'none',
                fontWeight: 600, padding: '0.45rem 0.9rem', borderRadius: 100,
                transition: 'all 0.15s'
              }}>Login</Link>
              <Link to="/register" className="btn-primary-cta" style={{
                fontSize: '.86rem', fontWeight: 700,
                background: T.accent, color: '#fff', textDecoration: 'none',
                borderRadius: 100, padding: '0.55rem 1.3rem',
                display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                transition: 'background .15s, transform .1s'
              }}>
                Join Free <span style={{
                  background: '#fff', color: T.accent, width: 18, height: 18,
                  borderRadius: '50%', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '0.65rem'
                }}>➔</span>
              </Link>
            </div>
          </div>
        </header>

        {/* ── HERO ── */}
        <section
          onMouseMove={handleHeroMove}
          onMouseLeave={() => setGlow((g) => ({ ...g, active: false }))}
          style={{
            minHeight: '100vh', paddingTop: 100, display: 'flex',
            alignItems: 'center', justifyContent: 'flex-start',
            textAlign: 'left', padding: '100px 5vw 5rem', position: 'relative', overflow: 'hidden',
          }}>
          {/* Glow */}
          <div style={{
            position: 'absolute', top: -200, left: '10%',
            width: 900, height: 900, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(196,92,26,.07) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />

          {/* Cursor-follow glow — a soft ember that trails the pointer,
              reinforcing the 3D clock scene behind the content. */}
          <div style={{
            position: 'absolute', left: `${glow.x}%`, top: `${glow.y}%`,
            transform: 'translate(-50%,-50%)',
            width: 460, height: 460, borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(232,131,74,.14) 0%, rgba(196,92,26,.06) 45%, transparent 70%)',
            opacity: glow.active ? 1 : 0,
            transition: 'opacity .4s ease, left .12s linear, top .12s linear',
            pointerEvents: 'none',
          }} />

          <div style={{ maxWidth: 600, position: 'relative', zIndex: 1 }}>
            {/* Badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '.5rem',
              color: T.accent, fontSize: '.82rem', fontWeight: 600,
              padding: '.35rem 1rem', borderRadius: 100, marginBottom: '1.75rem',
              letterSpacing: '.04em', textTransform: 'uppercase',
              background: 'rgba(196,92,26,0.08)', border: `1px solid rgba(196,92,26,0.18)`,
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: '50%', background: T.accent,
                boxShadow: `0 0 0 rgba(196,92,26,0.4)`, animation: 'badgePulse 2.2s infinite',
                flexShrink: 0,
              }} />
              A community-run skill exchange
            </div>

            {/* Headline */}
            <h1 style={{
              fontFamily: "'Syne',sans-serif",
              fontSize: 'clamp(2.8rem, 8vw, 5.5rem)',
              fontWeight: 800, lineHeight: 1.05, letterSpacing: -2,
              color: T.text, marginBottom: '1.5rem',
            }}>
              Trade your skills,<br />
              not your{' '}
              <span style={{ color: T.accent, position: 'relative', display: 'inline-block' }}>
                money
                <span style={{
                  position: 'absolute', left: 0, right: 0, bottom: -4,
                  height: 4, borderRadius: 2, background: T.accent2, opacity: .5,
                }} />
              </span>
            </h1>

            {/* Sub */}
            <p style={{
              fontSize: 'clamp(1rem, 2.5vw, 1.2rem)', color: T.muted,
              maxWidth: 520, margin: '0 0 2.5rem 0', lineHeight: 1.7,
            }}>
              TimeTrade is a community where your expertise is currency.
              Offer a skill, earn Time Credits, spend them on skills you need.
              No cash, no invoices — just fair exchange.
            </p>

            {/* Actions */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'flex-start',
              gap: '1rem', flexWrap: 'wrap', marginBottom: '3.5rem'
            }}>
              <Link to="/register" className="btn-primary-cta" style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.05rem', padding: '.8rem 2rem', background: T.accent, color: '#fff',
                borderRadius: 12, fontWeight: 600, fontFamily: "'DM Sans',sans-serif",
                border: 'none', transition: 'background .15s, transform .1s',
              }}>Start with 5 free credits →</Link>
              <a href="#how-it-works" className="btn-outline-cta" style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.05rem', padding: '.8rem 2rem', background: 'transparent',
                color: T.text, border: `2px solid ${T.border}`, borderRadius: 12,
                fontWeight: 600, fontFamily: "'DM Sans',sans-serif",
                transition: 'border-color .15s, color .15s',
              }}>See how it works</a>
            </div>

            {/* Social proof */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'flex-start',
              gap: '.75rem', fontSize: '.85rem', color: T.muted
            }}>
              <div style={{ display: 'flex' }}>
                {[['JK', T.accent], ['SM', T.green], ['AR', '#185fa5'], ['LP', '#7c3aed']].map(([i, bg], idx) => (
                  <div key={i} style={{
                    width: 34, height: 34, borderRadius: '50%', background: bg,
                    border: `2.5px solid ${T.bg}`, marginLeft: idx === 0 ? 0 : -8,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: "'Syne',sans-serif", fontSize: '.65rem', fontWeight: 700, color: '#fff',
                  }}>{i}</div>
                ))}
              </div>
              <span>Join <strong>2,400+</strong> members trading skills every day</span>
            </div>

            {/* Mock cards */}
            <div className="hero-grid" style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
              gap: '1rem', marginTop: '3.5rem', maxWidth: 680, margin: '3.5rem 0 0 0',
            }}>
              <div className="card-enter" style={{ animationDelay: '.15s' }}>
                <MockCard emoji="💻" cat="Coding" catStyle={{ background: '#e8f4fd', color: '#1565c0' }}
                  title="Debug your React app" desc="Fix hooks, state, and performance issues"
                  providerInitials="AK" providerBg={T.accent} providerName="Aarav K." credits={2}
                  transform="translateY(0)" />
              </div>
              <div className="card-enter mock-second" style={{ animationDelay: '.3s' }}>
                <MockCard emoji="🎵" cat="Music" catStyle={{ background: '#fdf3e8', color: '#bf5d00' }}
                  title="Guitar lessons for beginners" desc="Chords, strumming, your first song"
                  providerInitials="SM" providerBg={T.green} providerName="Sara M." credits={1}
                  transform="translateY(-12px)" />
              </div>
              <div className="card-enter mock-third" style={{ animationDelay: '.45s' }}>
                <MockCard emoji="🎨" cat="Design" catStyle={{ background: '#fce8fd', color: '#7b1fa2' }}
                  title="Logo design for your project" desc="3 concepts, SVG + PNG deliverables"
                  providerInitials="LP" providerBg="#7c3aed" providerName="Lena P." credits={3}
                  transform="translateY(-6px)" />
              </div>
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS ── */}
        <section id="how-it-works" style={{
          background: 'transparent', borderTop: `3px solid ${T.accent}`, padding: '6rem 5vw',
        }}>
          <Reveal style={{
            maxWidth: 1100, margin: '0 auto', background: 'rgba(28,26,23,0.86)',
            backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
            border: '1px solid rgba(255,255,255,.08)', borderRadius: 28, padding: '3.5rem 3rem'
          }}>
            <div style={{
              fontSize: '.78rem', fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '.12em', color: T.accent2, marginBottom: '.75rem'
            }}>Process</div>
            <h2 style={{
              fontFamily: "'Syne',sans-serif", fontSize: 'clamp(2rem,5vw,3rem)',
              fontWeight: 800, lineHeight: 1.1, letterSpacing: -1, color: '#fff', marginBottom: '1rem'
            }}>
              How TimeTrade works
            </h2>
            <p style={{ fontSize: '1.05rem', color: '#9e8f82', maxWidth: 520, lineHeight: 1.7 }}>
              Four simple steps from sign-up to your first trade.
            </p>

            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px,1fr))',
              gap: '1.5rem', marginTop: '3.5rem'
            }}>
              <StepCard num="01" icon="🎁" title="Join & get 5 credits"
                desc="Create a free account and receive 5 Time Credits immediately — no credit card, no strings attached. Spend them right away." />
              <StepCard num="02" icon="🛠️" title="Post your skills"
                desc="List the skills you can offer — coding, music, cooking, language tutoring, repairs, anything. Set the credit price you think is fair." />
              <StepCard num="03" icon="🔍" title="Browse & trade"
                desc="Browse services offered by the community. Find something you need, click Trade, and credits transfer instantly and atomically." />
              <StepCard num="04" icon="⭐" title="Rate & grow"
                desc="After each trade, leave a star rating. Build your reputation, earn more credits by providing services, and grow your community standing." />
            </div>
          </Reveal>
        </section>

        {/* ── TIME CREDIT EXPLAINER ── */}
        <section id="credits" style={{ padding: '6rem 5vw' }}>
          <Reveal style={{
            maxWidth: 1100, margin: '0 auto', background: 'rgba(255,255,255,0.6)',
            backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
            border: `1px solid ${T.border}`, borderRadius: 28, padding: '3rem'
          }}>
            <div className="credit-cols" style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr',
              gap: '4rem', alignItems: 'center'
            }}>

              {/* Visual ledger */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <CreditRow icon="🎉" label="Join TimeTrade" desc="Welcome bonus for every new member"
                  badge="+5 ⏱" badgeBg="rgba(26,102,69,.1)" badgeColor={T.green} />
                <CreditRow icon="💻" label="You book a coding session" desc="Credits go to the provider"
                  badge="−2 ⏱" badgeBg="rgba(155,34,38,.1)" badgeColor={T.red} />
                <CreditRow icon="🎵" label="Someone books your guitar lesson" desc="You provided the service"
                  badge="+1 ⏱" badgeBg="rgba(26,102,69,.1)" badgeColor={T.green} />
                <CreditRow icon="⏱" label="Your balance" desc="Always visible in your navbar"
                  badge="4 ⏱" badgeBg={T.surface2} badgeColor={T.muted} highlight />
              </div>

              {/* Text */}
              <div>
                <div style={{
                  fontSize: '.78rem', fontWeight: 600, textTransform: 'uppercase',
                  letterSpacing: '.12em', color: T.accent, marginBottom: '.75rem'
                }}>Time Credits</div>
                <h3 style={{
                  fontFamily: "'Syne',sans-serif", fontSize: '1.6rem', fontWeight: 800,
                  marginBottom: '1rem', letterSpacing: '-.5px'
                }}>
                  Your time is the only currency
                </h3>
                <p style={{ color: T.muted, marginBottom: '1.25rem', lineHeight: 1.75 }}>
                  Time Credits are the heartbeat of TimeTrade. Every credit represents one hour of skilled human effort — making all trades inherently equal and fair, regardless of the skill type.
                </p>
                <p style={{ color: T.muted, marginBottom: '1.5rem', lineHeight: 1.75 }}>
                  When you trade, credits move atomically using database transactions. Your balance is always accurate. No credit is ever created or destroyed mid-transfer.
                </p>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '.85rem',
                  background: T.text, color: '#fff', borderRadius: 14, padding: '1.1rem 1.4rem'
                }}>
                  <span style={{ fontSize: '1.5rem' }}>⏱</span>
                  <span style={{ fontFamily: "'Syne',sans-serif", fontSize: '1rem', fontWeight: 700 }}>
                    1 credit = <span style={{ color: T.accent2 }}>1 hour</span> of skilled work
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ── CATEGORIES ── */}
        <section id="categories" style={{ background: 'transparent', padding: '6rem 5vw' }}>
          <Reveal style={{
            maxWidth: 1100, margin: '0 auto', background: 'rgba(240,236,228,0.78)',
            backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
            border: `1px solid ${T.border}`, borderRadius: 28, padding: '3rem'
          }}>
            <div style={{
              fontSize: '.78rem', fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '.12em', color: T.accent, marginBottom: '.75rem'
            }}>What's available</div>
            <h2 style={{
              fontFamily: "'Syne',sans-serif", fontSize: 'clamp(2rem,5vw,3rem)',
              fontWeight: 800, lineHeight: 1.1, letterSpacing: -1, marginBottom: '1rem'
            }}>
              Skills for every need
            </h2>
            <p style={{ fontSize: '1.05rem', color: T.muted, maxWidth: 520, lineHeight: 1.7 }}>
              Browse across 10 categories and counting. The community grows every day.
            </p>

            <div className="cat-grid" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(150px,1fr))',
              gap: '1rem', marginTop: '3rem'
            }}>
              {[
                ['💻', 'Coding', '342 listings'], ['🎨', 'Design', '218 listings'],
                ['🎵', 'Music', '189 listings'], ['✍️', 'Writing', '154 listings'],
                ['📚', 'Tutoring', '231 listings'], ['🔧', 'Repairs', '97 listings'],
                ['🍳', 'Cooking', '82 listings'], ['💪', 'Fitness', '143 listings'],
                ['🌍', 'Language', '176 listings'], ['⭐', 'Other', '311 listings'],
              ].map(([emoji, name, count], idx) => (
                <Reveal key={name} delay={(idx % 5) * 0.06}>
                  <CategoryCard emoji={emoji} name={name} count={count} />
                </Reveal>
              ))}
            </div>
          </Reveal>
        </section>

        {/* ── STATS ── */}
        <section id="stats" style={{ background: 'transparent', padding: '5rem 5vw' }}>
          <Reveal style={{ maxWidth: 1100, margin: '0 auto' }}>
            <div className="stats-grid" style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))',
              gap: 1, background: 'rgba(196,92,26,0.88)', backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)', borderRadius: 20, overflow: 'hidden'
            }}>
              {[['2,400+', 'Active members'], ['1,943', 'Services listed'],
              ['8,712', 'Trades completed'], ['4.8★', 'Average rating']].map(([num, label]) => (
                <div key={label} style={{
                  background: 'rgba(255,255,255,.08)',
                  padding: '2.5rem 2rem', textAlign: 'center'
                }}>
                  <div style={{
                    fontFamily: "'Syne',sans-serif", fontSize: '3rem', fontWeight: 800,
                    color: '#fff', lineHeight: 1, marginBottom: '.35rem'
                  }}><CountUp value={num} /></div>
                  <div style={{ fontSize: '.88rem', color: 'rgba(255,255,255,.7)' }}>{label}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* ── TESTIMONIALS ── */}
        <section id="testimonials" style={{ padding: '6rem 5vw' }}>
          <Reveal style={{ maxWidth: 1100, margin: '0 auto' }}>
            <div style={{
              fontSize: '.78rem', fontWeight: 600, textTransform: 'uppercase',
              letterSpacing: '.12em', color: T.accent, marginBottom: '.75rem'
            }}>Community</div>
            <h2 style={{
              fontFamily: "'Syne',sans-serif", fontSize: 'clamp(2rem,5vw,3rem)',
              fontWeight: 800, lineHeight: 1.1, letterSpacing: -1, marginBottom: '1rem'
            }}>
              Real trades, real stories
            </h2>
            <p style={{ fontSize: '1.05rem', color: T.muted, maxWidth: 520, lineHeight: 1.7 }}>
              From coders to cooks, everyone has something to offer.
            </p>

            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))',
              gap: '1.25rem', marginTop: '3rem'
            }}>
              <TestimonialCard
                quote="I spent 2 credits to get my Python script debugged in an hour. Then I offered Spanish lessons and earned 6 credits back. This just makes sense."
                name="Rahul K." role="Software Engineer · Bangalore"
                initials="RK" avatarBg={T.accent} />
              <TestimonialCard
                quote="I'm a music teacher without a tech background. TimeTrade let me trade guitar lessons for someone to build my portfolio site. Absolutely brilliant."
                name="Mia L." role="Guitar Teacher · Berlin"
                initials="ML" avatarBg={T.green} />
              <TestimonialCard
                quote="The atomic credit transfer is rock solid. I've done 47 trades and never once had an issue with my balance. The trust this builds is incredible."
                name="Jordan P." role="UX Designer · Toronto"
                initials="JP" avatarBg="#185fa5" />
            </div>
          </Reveal>
        </section>

        {/* ── CTA ── */}
        <section id="cta" style={{ background: 'transparent', padding: '7rem 5vw', textAlign: 'center' }}>
          <Reveal style={{
            maxWidth: 640, margin: '0 auto', background: 'rgba(240,236,228,0.78)',
            backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
            border: `1px solid ${T.border}`, borderRadius: 28, padding: '3rem 2.5rem'
          }}>
            <div style={{ fontSize: '3.5rem', marginBottom: '1.25rem' }}>⏱</div>
            <h2 style={{
              fontFamily: "'Syne',sans-serif",
              fontSize: 'clamp(2rem,6vw,3.5rem)', fontWeight: 800,
              letterSpacing: -1.5, lineHeight: 1.1, marginBottom: '1.25rem'
            }}>
              Your expertise has value.<br />Start trading it today.
            </h2>
            <p style={{ fontSize: '1.05rem', color: T.muted, marginBottom: '2.5rem', lineHeight: 1.7 }}>
              Join TimeTrade free. Get 5 Time Credits instantly. Browse skills your community offers,
              or post your own and start earning.
            </p>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: '1rem', flexWrap: 'wrap'
            }}>
              <Link to="/register" className="btn-primary-cta" style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.05rem', padding: '.8rem 2rem', background: T.accent, color: '#fff',
                borderRadius: 12, fontWeight: 600, fontFamily: "'DM Sans',sans-serif",
                border: 'none', transition: 'background .15s, transform .1s',
              }}>Create free account →</Link>
              <Link to="/dashboard" className="btn-outline-cta" style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.05rem', padding: '.8rem 2rem', background: 'transparent',
                color: T.text, border: `2px solid ${T.border}`, borderRadius: 12,
                fontWeight: 600, fontFamily: "'DM Sans',sans-serif",
                transition: 'border-color .15s, color .15s',
              }}>Browse services</Link>
            </div>
            <p style={{ marginTop: '1.25rem', fontSize: '.82rem', color: T.muted }}>
              No credit card. No subscription. Start with{' '}
              <strong style={{ color: T.accent }}>5 free credits</strong>.
            </p>
          </Reveal>
        </section>

        {/* ── FOOTER ── */}
        <footer style={{ background: T.text, borderTop: `2px solid ${T.accent}`, padding: '3rem 5vw' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            <div style={{
              display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
              gap: '2rem', flexWrap: 'wrap'
            }}>
              <div>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '.5rem',
                  fontFamily: "'Syne',sans-serif", fontSize: '1.3rem', fontWeight: 800,
                  color: '#fff', marginBottom: '.75rem'
                }}>
                  <span>⏱</span> TimeTrade
                </div>
                <div style={{ fontSize: '.85rem', color: '#7a7166' }}>1 hour = 1 credit. Fair exchange, always.</div>
              </div>

              {[
                ['Product', [['/dashboard', 'Browse Services'], ['/post-service', 'Offer a Skill'], ['/register', 'Create Account'], ['/profile', 'My Profile']]],
                ['Categories', [['/dashboard?category=Coding', 'Coding'], ['/dashboard?category=Design', 'Design'], ['/dashboard?category=Music', 'Music'], ['/dashboard?category=Tutoring', 'Tutoring']]],
                ['About', [['#', 'How Credits Work'], ['#', 'Community Guidelines'], ['#', 'Privacy Policy'], ['#', 'Terms of Use']]],
              ].map(([heading, links]) => (
                <div key={heading}>
                  <h4 style={{
                    fontFamily: "'Syne',sans-serif", fontSize: '.85rem', fontWeight: 700,
                    color: '#fff', marginBottom: '.75rem', textTransform: 'uppercase', letterSpacing: '.08em'
                  }}>
                    {heading}
                  </h4>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
                    {links.map(([href, label]) => (
                      <li key={label}>
                        <Link to={href} className="footer-link" style={{ fontSize: '.85rem', color: '#7a7166', transition: 'color .15s' }}>
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div style={{
              paddingTop: '1.5rem', marginTop: '2rem', borderTop: '1px solid rgba(255,255,255,.06)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              fontSize: '.8rem', color: '#4a4540', flexWrap: 'wrap', gap: '.75rem'
            }}>
              <span>© 2026 TimeTrade. Built with Node.js, React, MongoDB.</span>
              <span>Made with purpose, not profit.</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
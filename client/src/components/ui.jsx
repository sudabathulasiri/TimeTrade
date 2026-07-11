/**
 * Shared UI primitives — extracted from LandingPage.jsx so the same
 * cursor, glow, reveal, and tilt interactions can be reused on any
 * inner page (Dashboard, Profile, PostService, etc).
 *
 * Usage:
 *   import { CustomCursor, Reveal, useTilt, CountUp, T } from '../components/ui';
 */

import React, { useState, useEffect, useRef } from 'react';

/* ── Shared theme tokens (mirrors global.css) ── */
export const T = {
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

/* ─────────────────────────────────────────────
   CustomCursor — small dot + trailing ring that eases toward
   the pointer and expands over clickable elements. Mount ONCE,
   near the root (e.g. in App.jsx), not per-page.
───────────────────────────────────────────── */
export function CustomCursor({ accent = T.accent }) {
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
            <style>{`
        @media (hover: hover) and (pointer: fine) {
          body { cursor: none; }
          a, button, .cursor-target { cursor: none; }
        }
      `}</style>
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
   Reveal — fades + lifts children into place as they scroll
   into the viewport. Pure motion, no color/font changes.
───────────────────────────────────────────── */
export function Reveal({ children, delay = 0, style }) {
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
   useTilt — subtle perspective tilt that follows the cursor,
   released with a spring-back on leave. Attach ref + handlers
   to any card-like element.
───────────────────────────────────────────── */
export function useTilt(strength = 10) {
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
   CountUp — animates a number from 0 to its target once it
   scrolls into view. Parses "2,400+", "4.8★", plain "12", etc.
───────────────────────────────────────────── */
export function CountUp({ value }) {
    const ref = useRef(null);
    const strValue = String(value);
    const [display, setDisplay] = useState(strValue.replace(/[0-9.]/g, (c) => (c === '.' ? '.' : '0')));
    const match = strValue.match(/^([^\d]*)([\d,]*\.?\d*)(.*)$/);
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
   HoverGlow — a thin wrapper that adds the landing page's
   signature "accent border + soft shadow lift" treatment to
   any block-level element on hover. Use for cards/rows that
   don't need full tilt, just the glow.
───────────────────────────────────────────── */
export function HoverGlow({ children, style, glowColor = 'rgba(196, 92, 26, 0.15)', lift = true }) {
    const [hovered, setHovered] = useState(false);
    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                border: hovered ? `1px solid ${T.accent}` : `1px solid ${T.border}`,
                boxShadow: hovered ? `0 12px 35px ${glowColor}` : '0 6px 20px rgba(0,0,0,.02)',
                transform: hovered && lift ? 'translateY(-4px)' : 'translateY(0)',
                transition: 'all 0.25s ease',
                ...style,
            }}
        >
            {children}
        </div>
    );
}
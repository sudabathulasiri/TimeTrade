import React, { useState } from 'react';
import { Link } from 'react-router-dom';

/* ── Inline styles as JS objects (mirrors global.css tokens) ── */
const T = {
  bg:      '#f7f4ef',
  surface: '#ffffff',
  surface2:'#f0ece4',
  border:  '#e0d9ce',
  text:    '#1c1a17',
  muted:   '#7a7166',
  accent:  '#c45c1a',
  accent2: '#e8834a',
  green:   '#1a6645',
  red:     '#9b2226',
};

const paperBg = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23c4a882' fill-opacity='0.06'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`;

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

function MockCard({ emoji, cat, catStyle, title, desc, providerInitials, providerBg, providerName, credits, transform }) {
  return (
    <div style={{
      background: T.surface, borderRadius: 16, border: `1.5px solid ${T.border}`,
      padding: '1.1rem', textAlign: 'left',
      boxShadow: '0 4px 20px rgba(0,0,0,.06)', transform,
    }}>
      <span style={{ fontSize: '.72rem', fontWeight: 600, padding: '.25rem .6rem',
        borderRadius: 100, display: 'inline-block', marginBottom: '.7rem', ...catStyle }}>
        {emoji} {cat}
      </span>
      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '.92rem', fontWeight: 700,
        marginBottom: '.4rem', lineHeight: 1.3 }}>{title}</div>
      <div style={{ fontSize: '.76rem', color: T.muted, marginBottom: '.8rem' }}>{desc}</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderTop: `1px solid ${T.border}`, paddingTop: '.7rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.45rem' }}>
          <div style={{ width: 26, height: 26, borderRadius: '50%', background: providerBg,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'Syne',sans-serif", fontSize: '.65rem', fontWeight: 700, color: '#fff' }}>
            {providerInitials}
          </div>
          <span style={{ fontSize: '.76rem', fontWeight: 600 }}>{providerName}</span>
        </div>
        <span style={{ fontFamily: "'Syne',sans-serif", fontSize: '1rem', fontWeight: 800, color: T.accent }}>
          {credits} ⏱
        </span>
      </div>
    </div>
  );
}

function StepCard({ num, icon, title, desc }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)',
      borderRadius: 20, padding: '2rem 1.5rem', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: T.accent }} />
      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '3.5rem', fontWeight: 800,
        color: 'rgba(196,92,26,.2)', lineHeight: 1, marginBottom: '.75rem' }}>{num}</div>
      <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>{icon}</div>
      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '1.1rem', fontWeight: 700,
        color: '#fff', marginBottom: '.5rem' }}>{title}</div>
      <div style={{ fontSize: '.88rem', color: '#9e8f82', lineHeight: 1.65 }}>{desc}</div>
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
        background: T.surface, borderRadius: 16,
        border: highlight ? `2px solid ${T.accent}` : `1.5px solid ${T.border}`,
        padding: '1.1rem 1.25rem', boxShadow: '0 2px 12px rgba(0,0,0,.05)',
        transition: 'transform .2s', transform: hovered ? 'translateX(6px)' : 'translateX(0)',
      }}>
      <div style={{ fontSize: '1.8rem' }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: '.95rem', marginBottom: '.15rem' }}>{label}</div>
        <div style={{ fontSize: '.8rem', color: T.muted }}>{desc}</div>
      </div>
      <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '1.1rem', fontWeight: 800,
        padding: '.3rem .85rem', borderRadius: 100,
        background: badgeBg, color: badgeColor }}>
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
        background: T.surface, border: `1.5px solid ${hovered ? T.accent : T.border}`,
        borderRadius: 16, padding: '1.5rem 1rem', textAlign: 'center', cursor: 'pointer',
        transition: 'transform .2s, box-shadow .2s, border-color .2s',
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: hovered ? '0 8px 30px rgba(0,0,0,.1)' : 'none',
      }}>
      <div style={{ fontSize: '2rem', marginBottom: '.6rem' }}>{emoji}</div>
      <div style={{ fontWeight: 600, fontSize: '.9rem', marginBottom: '.25rem' }}>{name}</div>
      <div style={{ fontSize: '.75rem', color: T.muted }}>{count}</div>
    </div>
  );
}

function TestimonialCard({ quote, name, role, initials, avatarBg }) {
  return (
    <div style={{
      background: T.surface, borderRadius: 20, border: `1.5px solid ${T.border}`,
      padding: '1.5rem', boxShadow: '0 2px 12px rgba(0,0,0,.05)',
    }}>
      <div style={{ color: '#f59e0b', fontSize: '1rem', marginBottom: '1rem', letterSpacing: 2 }}>★★★★★</div>
      <p style={{ fontSize: '.95rem', lineHeight: 1.7, color: T.text,
        marginBottom: '1.25rem', fontStyle: 'italic' }}>"{quote}"</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem',
        borderTop: `1px solid ${T.border}`, paddingTop: '1rem' }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: avatarBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: "'Syne',sans-serif", fontSize: '.8rem', fontWeight: 700,
          color: '#fff', flexShrink: 0 }}>{initials}</div>
        <div>
          <div style={{ fontWeight: 600, fontSize: '.9rem', marginBottom: '.1rem' }}>{name}</div>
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

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: T.bg,
      color: T.text, overflowX: 'hidden', backgroundImage: paperBg }}>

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
      `}</style>

      {/* ── NAV ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        height: 68, background: T.text, borderBottom: `2px solid ${T.accent}`,
        display: 'flex', alignItems: 'center', padding: '0 5vw', gap: '2rem',
      }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '.5rem',
          fontFamily: "'Syne',sans-serif", fontSize: '1.4rem', fontWeight: 800,
          color: '#fff', letterSpacing: '-.5px' }}>
          <span>⏱</span> TimeTrade
        </Link>

        <div className="nav-links-desktop" style={{ display: 'flex', gap: '.25rem', flex: 1 }}>
          {[['#how-it-works','How it works'],['#categories','Categories'],['#credits','Time Credits']].map(([href, label]) => (
            <a key={href} href={href} className="nav-link-item" style={{
              padding: '.4rem .85rem', borderRadius: 6, fontSize: '.88rem',
              fontWeight: 500, color: '#c4b9a8', transition: 'color .15s, background .15s',
            }}>{label}</a>
          ))}
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '.75rem' }}>
          <Link to="/login" className="btn-ghost-nav" style={{
            fontSize: '.88rem', padding: '.45rem .9rem', color: '#c4b9a8',
            border: '1px solid rgba(255,255,255,.18)', borderRadius: 8, background: 'none',
            transition: 'all .15s', fontWeight: 600, fontFamily: "'DM Sans',sans-serif",
          }}>Login</Link>
          <Link to="/register" style={{
            fontSize: '.9rem', padding: '.55rem 1.2rem', background: T.accent, color: '#fff',
            borderRadius: 8, fontWeight: 600, fontFamily: "'DM Sans',sans-serif",
            transition: 'background .15s',
          }} className="btn-primary-cta">Join Free</Link>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{
        minHeight: '100vh', paddingTop: 68, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '68px 5vw 5rem', position: 'relative', overflow: 'hidden',
      }}>
        {/* Glow */}
        <div style={{
          position: 'absolute', top: -200, left: '50%', transform: 'translateX(-50%)',
          width: 900, height: 900, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(196,92,26,.07) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ maxWidth: 780, position: 'relative', zIndex: 1 }}>
          {/* Badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '.5rem',
            color: T.accent, fontSize: '.82rem', fontWeight: 600,
            padding: '.35rem 1rem', borderRadius: 100, marginBottom: '1.75rem',
            letterSpacing: '.04em', textTransform: 'uppercase',
          }}>
            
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
            maxWidth: 520, margin: '0 auto 2.5rem', lineHeight: 1.7,
          }}>
            TimeTrade is a community where your expertise is currency.
            Offer a skill, earn Time Credits, spend them on skills you need.
            No cash, no invoices — just fair exchange.
          </p>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '1rem', flexWrap: 'wrap', marginBottom: '3.5rem' }}>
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
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '.75rem', fontSize: '.85rem', color: T.muted }}>
            <div style={{ display: 'flex' }}>
              {[['JK',T.accent],['SM',T.green],['AR','#185fa5'],['LP','#7c3aed']].map(([i,bg], idx) => (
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
            gap: '1rem', marginTop: '3.5rem', maxWidth: 680, margin: '3.5rem auto 0',
          }}>
            <MockCard emoji="💻" cat="Coding" catStyle={{ background:'#e8f4fd', color:'#1565c0' }}
              title="Debug your React app" desc="Fix hooks, state, and performance issues"
              providerInitials="AK" providerBg={T.accent} providerName="Aarav K." credits={2}
              transform="translateY(0)" />
            <MockCard className="mock-second" emoji="🎵" cat="Music" catStyle={{ background:'#fdf3e8', color:'#bf5d00' }}
              title="Guitar lessons for beginners" desc="Chords, strumming, your first song"
              providerInitials="SM" providerBg={T.green} providerName="Sara M." credits={1}
              transform="translateY(-12px)" />
            <MockCard className="mock-third" emoji="🎨" cat="Design" catStyle={{ background:'#fce8fd', color:'#7b1fa2' }}
              title="Logo design for your project" desc="3 concepts, SVG + PNG deliverables"
              providerInitials="LP" providerBg="#7c3aed" providerName="Lena P." credits={3}
              transform="translateY(-6px)" />
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" style={{
        background: T.text, borderTop: `3px solid ${T.accent}`, padding: '6rem 5vw',
      }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ fontSize: '.78rem', fontWeight: 600, textTransform: 'uppercase',
            letterSpacing: '.12em', color: T.accent2, marginBottom: '.75rem' }}>Process</div>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(2rem,5vw,3rem)',
            fontWeight: 800, lineHeight: 1.1, letterSpacing: -1, color: '#fff', marginBottom: '1rem' }}>
            How TimeTrade works
          </h2>
          <p style={{ fontSize: '1.05rem', color: '#9e8f82', maxWidth: 520, lineHeight: 1.7 }}>
            Four simple steps from sign-up to your first trade.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px,1fr))',
            gap: '1.5rem', marginTop: '3.5rem' }}>
            <StepCard num="01" icon="🎁" title="Join & get 5 credits"
              desc="Create a free account and receive 5 Time Credits immediately — no credit card, no strings attached. Spend them right away." />
            <StepCard num="02" icon="🛠️" title="Post your skills"
              desc="List the skills you can offer — coding, music, cooking, language tutoring, repairs, anything. Set the credit price you think is fair." />
            <StepCard num="03" icon="🔍" title="Browse & trade"
              desc="Browse services offered by the community. Find something you need, click Trade, and credits transfer instantly and atomically." />
            <StepCard num="04" icon="⭐" title="Rate & grow"
              desc="After each trade, leave a star rating. Build your reputation, earn more credits by providing services, and grow your community standing." />
          </div>
        </div>
      </section>

      {/* ── TIME CREDIT EXPLAINER ── */}
      <section id="credits" style={{ padding: '6rem 5vw' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div className="credit-cols" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr',
            gap: '4rem', alignItems: 'center' }}>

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
              <div style={{ fontSize: '.78rem', fontWeight: 600, textTransform: 'uppercase',
                letterSpacing: '.12em', color: T.accent, marginBottom: '.75rem' }}>Time Credits</div>
              <h3 style={{ fontFamily: "'Syne',sans-serif", fontSize: '1.6rem', fontWeight: 800,
                marginBottom: '1rem', letterSpacing: '-.5px' }}>
                Your time is the only currency
              </h3>
              <p style={{ color: T.muted, marginBottom: '1.25rem', lineHeight: 1.75 }}>
                Time Credits are the heartbeat of TimeTrade. Every credit represents one hour of skilled human effort — making all trades inherently equal and fair, regardless of the skill type.
              </p>
              <p style={{ color: T.muted, marginBottom: '1.5rem', lineHeight: 1.75 }}>
                When you trade, credits move atomically using database transactions. Your balance is always accurate. No credit is ever created or destroyed mid-transfer.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.85rem',
                background: T.text, color: '#fff', borderRadius: 14, padding: '1.1rem 1.4rem' }}>
                <span style={{ fontSize: '1.5rem' }}>⏱</span>
                <span style={{ fontFamily: "'Syne',sans-serif", fontSize: '1rem', fontWeight: 700 }}>
                  1 credit = <span style={{ color: T.accent2 }}>1 hour</span> of skilled work
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section id="categories" style={{ background: T.surface2, padding: '6rem 5vw' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ fontSize: '.78rem', fontWeight: 600, textTransform: 'uppercase',
            letterSpacing: '.12em', color: T.accent, marginBottom: '.75rem' }}>What's available</div>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(2rem,5vw,3rem)',
            fontWeight: 800, lineHeight: 1.1, letterSpacing: -1, marginBottom: '1rem' }}>
            Skills for every need
          </h2>
          <p style={{ fontSize: '1.05rem', color: T.muted, maxWidth: 520, lineHeight: 1.7 }}>
            Browse across 10 categories and counting. The community grows every day.
          </p>

          <div className="cat-grid" style={{ display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px,1fr))',
            gap: '1rem', marginTop: '3rem' }}>
            {[
              ['💻','Coding','342 listings'],['🎨','Design','218 listings'],
              ['🎵','Music','189 listings'],['✍️','Writing','154 listings'],
              ['📚','Tutoring','231 listings'],['🔧','Repairs','97 listings'],
              ['🍳','Cooking','82 listings'],['💪','Fitness','143 listings'],
              ['🌍','Language','176 listings'],['⭐','Other','311 listings'],
            ].map(([emoji, name, count]) => (
              <CategoryCard key={name} emoji={emoji} name={name} count={count} />
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{ background: T.accent, padding: '5rem 5vw' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div className="stats-grid" style={{ display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))',
            gap: 1, background: 'rgba(255,255,255,.15)', borderRadius: 20, overflow: 'hidden' }}>
            {[['2,400+','Active members'],['1,943','Services listed'],
              ['8,712','Trades completed'],['4.8★','Average rating']].map(([num, label]) => (
              <div key={label} style={{ background: 'rgba(255,255,255,.08)',
                padding: '2.5rem 2rem', textAlign: 'center' }}>
                <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '3rem', fontWeight: 800,
                  color: '#fff', lineHeight: 1, marginBottom: '.35rem' }}>{num}</div>
                <div style={{ fontSize: '.88rem', color: 'rgba(255,255,255,.7)' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section style={{ padding: '6rem 5vw' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ fontSize: '.78rem', fontWeight: 600, textTransform: 'uppercase',
            letterSpacing: '.12em', color: T.accent, marginBottom: '.75rem' }}>Community</div>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(2rem,5vw,3rem)',
            fontWeight: 800, lineHeight: 1.1, letterSpacing: -1, marginBottom: '1rem' }}>
            Real trades, real stories
          </h2>
          <p style={{ fontSize: '1.05rem', color: T.muted, maxWidth: 520, lineHeight: 1.7 }}>
            From coders to cooks, everyone has something to offer.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px,1fr))',
            gap: '1.25rem', marginTop: '3rem' }}>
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
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ background: T.surface2, padding: '7rem 5vw', textAlign: 'center' }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: '1.25rem' }}>⏱</div>
          <h2 style={{ fontFamily: "'Syne',sans-serif",
            fontSize: 'clamp(2rem,6vw,3.5rem)', fontWeight: 800,
            letterSpacing: -1.5, lineHeight: 1.1, marginBottom: '1.25rem' }}>
            Your expertise has value.<br />Start trading it today.
          </h2>
          <p style={{ fontSize: '1.05rem', color: T.muted, marginBottom: '2.5rem', lineHeight: 1.7 }}>
            Join TimeTrade free. Get 5 Time Credits instantly. Browse skills your community offers,
            or post your own and start earning.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '1rem', flexWrap: 'wrap' }}>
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
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: T.text, borderTop: `2px solid ${T.accent}`, padding: '3rem 5vw' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
            gap: '2rem', flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem',
                fontFamily: "'Syne',sans-serif", fontSize: '1.3rem', fontWeight: 800,
                color: '#fff', marginBottom: '.75rem' }}>
                <span>⏱</span> TimeTrade
              </div>
              <div style={{ fontSize: '.85rem', color: '#7a7166' }}>1 hour = 1 credit. Fair exchange, always.</div>
            </div>

            {[
              ['Product', [['/dashboard','Browse Services'],['/post-service','Offer a Skill'],['/register','Create Account'],['/profile','My Profile']]],
              ['Categories', [['/dashboard?category=Coding','Coding'],['/dashboard?category=Design','Design'],['/dashboard?category=Music','Music'],['/dashboard?category=Tutoring','Tutoring']]],
              ['About', [['#','How Credits Work'],['#','Community Guidelines'],['#','Privacy Policy'],['#','Terms of Use']]],
            ].map(([heading, links]) => (
              <div key={heading}>
                <h4 style={{ fontFamily: "'Syne',sans-serif", fontSize: '.85rem', fontWeight: 700,
                  color: '#fff', marginBottom: '.75rem', textTransform: 'uppercase', letterSpacing: '.08em' }}>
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

          <div style={{ paddingTop: '1.5rem', marginTop: '2rem', borderTop: '1px solid rgba(255,255,255,.06)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            fontSize: '.8rem', color: '#4a4540', flexWrap: 'wrap', gap: '.75rem' }}>
            <span>© 2026 TimeTrade. Built with Node.js, React, MongoDB.</span>
            <span>Made with purpose, not profit.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
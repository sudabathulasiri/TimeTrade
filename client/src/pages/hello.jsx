import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  // Using the exact Orange from your Sign In button: #C2611A
  const orangePrimary = '#C2611A';

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#fcfcfd', // Light off-white
      backgroundImage: 'radial-gradient(#e5e7eb 1px, transparent 1px)', // The Login Page Grid
      backgroundSize: '24px 24px',
      color: '#111827', 
      fontFamily: 'var(--font-body)' 
    }}>
      {/* Header / Navbar */}
      <header style={{ 
        background: '#111827', 
        color: '#ffffff', 
        padding: '1rem 2rem', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.025em' }}>TimeTrade</div>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <a href="#about" style={{ color: '#fff', textDecoration: 'none', fontSize: '0.9rem' }}>About</a>
          <a href="#how" style={{ color: '#fff', textDecoration: 'none', fontSize: '0.9rem' }}>How it Works</a>
          <Link to="/login" style={{ color: '#fff', textDecoration: 'none', fontSize: '0.9rem' }}>Login</Link>
          <Link to="/register" style={{ 
            background: orangePrimary, 
            color: '#fff', 
            borderRadius: '8px', 
            padding: '0.6rem 1.2rem', 
            fontWeight: 700, 
            textDecoration: 'none' 
          }}>
            Join Free
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main style={{ 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: '6rem 1rem',
        textAlign: 'center'
      }}>
        <div style={{ marginBottom: '1.5rem' }}>
           <span style={{ fontSize: '3rem' }}>⏱️</span>
        </div>
        
        <h1 style={{ 
          fontSize: '4rem', 
          fontWeight: 900, 
          color: '#111827', 
          margin: '0 0 1rem 0',
          lineHeight: '1.1'
        }}>
          Time is the New Currency
        </h1>
        
        <p style={{ 
          fontSize: '1.25rem', 
          color: '#4b5563', 
          maxWidth: '700px', 
          margin: '0 auto 2.5rem auto',
          lineHeight: '1.6'
        }}>
          Exchange skills and knowledge in a community where your time is valued. 
          Learn from experts, teach what you know, and build connections that matter.
        </p>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/login" style={{ 
            background: orangePrimary, 
            color: '#fff', 
            padding: '1rem 2rem', 
            borderRadius: '8px', 
            fontWeight: 700, 
            fontSize: '1.1rem',
            textDecoration: 'none',
            boxShadow: '0 4px 14px rgba(194, 97, 26, 0.3)'
          }}>
            Explore Skills
          </Link>
          <Link to="/register" style={{ 
            background: '#fff', 
            color: '#111827', 
            border: `2px solid ${orangePrimary}`, 
            padding: '1rem 2rem', 
            borderRadius: '8px', 
            fontWeight: 700, 
            fontSize: '1.1rem',
            textDecoration: 'none' 
          }}>
            Join the Tribe
          </Link>
        </div>
      </main>

      {/* About Section */}
      <section id="about" style={{ 
        background: '#fff', 
        padding: '5rem 2rem',
        borderTop: '1px solid #e5e7eb'
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '1.5rem' }}>About TimeTrade</h2>
          <p style={{ fontSize: '1.15rem', color: '#4b5563', lineHeight: '1.8' }}>
            A professional exchange network where your time and expertise become value. 
            Connect with experts, teach what you know, and earn credits for every session.
          </p>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how" style={{ 
        padding: '5rem 2rem',
        background: '#f9fafb'
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, textAlign: 'center', marginBottom: '3rem' }}>How it Works</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
            <div style={cardStyle}>
              <div style={iconStyle}>👤</div>
              <h4 style={{ margin: '1rem 0' }}>Create a Profile</h4>
              <p style={{ color: '#6b7280' }}>List your skills and tell the community what you can teach.</p>
            </div>
            <div style={cardStyle}>
              <div style={iconStyle}>🔍</div>
              <h4 style={{ margin: '1rem 0' }}>Find an Expert</h4>
              <p style={{ color: '#6b7280' }}>Search for help with coding, languages, or any other skill.</p>
            </div>
            <div style={cardStyle}>
              <div style={iconStyle}>🤝</div>
              <h4 style={{ margin: '1rem 0' }}>Trade Time</h4>
              <p style={{ color: '#6b7280' }}>Earn credits by teaching and spend them to learn something new!</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '3rem 2rem', textAlign: 'center', color: '#9ca3af', fontSize: '0.9rem', borderTop: '1px solid #e5e7eb' }}>
        © 2026 TimeTrade | Seshadri Rao Gudlavalleru Engineering College | CSE Department
      </footer>
    </div>
  );
};

// Simple Styles for Cards
const cardStyle = {
  background: '#fff',
  padding: '2rem',
  borderRadius: '16px',
  textAlign: 'center',
  border: '1px solid #e5e7eb',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
};

const iconStyle = {
  fontSize: '2.5rem',
  marginBottom: '1rem'
};

export default LandingPage;
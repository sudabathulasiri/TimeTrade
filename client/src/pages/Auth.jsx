/**
 * Auth Pages – Login & Register
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { Reveal } from '../components/ui';

/* ── Login ─────────────────────────────────────────────────────────────────── */
export function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! ⏱');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Reveal>
        <div className="auth-card">
          <div className="auth-brand">
            <span className="brand-icon-lg">⏱</span>
            <h1>TimeTrade</h1>
            <p>Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" className="cursor-target" value={form.email} onChange={set('email')}
                placeholder="you@example.com" required autoComplete="email" />
            </div>
            <div className="form-field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" className="cursor-target" value={form.password} onChange={set('password')}
                placeholder="••••••••" required autoComplete="current-password" />
            </div>

            <button type="submit" className="btn-primary btn-lg btn-full cursor-target" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '0.8rem' }}>
            <Link to="/forgot-password" style={{ color: '#c45c1a', fontWeight: 600 }}>
              Forgot password?
            </Link>
          </p>

          <p className="auth-switch">
            New to TimeTrade? <Link to="/register">Join free – get 5 credits</Link>
          </p>
        </div>
      </Reveal>
    </div>
  );
}

/* ── Register ──────────────────────────────────────────────────────────────── */
export function Register() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', skills: '', bio: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const skills = form.skills.split(',').map((s) => s.trim()).filter(Boolean);
      await register({ name: form.name, email: form.email, password: form.password, skills, bio: form.bio });
      toast.success("Welcome! You've received 5 free Time Credits 🎉");
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Reveal>
        <div className="auth-card">
          <div className="auth-brand">
            <span className="brand-icon-lg">⏱</span>
            <h1>Join TimeTrade</h1>
            <p>Start with <strong>5 free Time Credits</strong></p>
          </div>

          <div className="credits-welcome-banner">
            🎁 Every new member gets <strong>5 ⏱ credits</strong> to spend immediately
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-field">
              <label htmlFor="name">Full Name</label>
              <input id="name" type="text" className="cursor-target" value={form.name} onChange={set('name')}
                placeholder="Jane Smith" required />
            </div>
            <div className="form-field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" className="cursor-target" value={form.email} onChange={set('email')}
                placeholder="you@example.com" required autoComplete="email" />
            </div>
            <div className="form-field">
              <label htmlFor="password">Password</label>
              <input id="password" type="password" className="cursor-target" value={form.password} onChange={set('password')}
                placeholder="Min. 6 characters" required minLength={6} />
            </div>
            <div className="form-field">
              <label htmlFor="skills">Your Skills <span className="field-hint-inline">(comma-separated)</span></label>
              <input id="skills" type="text" className="cursor-target" value={form.skills} onChange={set('skills')}
                placeholder="e.g. Python, Guitar, Spanish, Cooking" />
            </div>
            <div className="form-field">
              <label htmlFor="bio">Short Bio <span className="field-hint-inline">(optional)</span></label>
              <textarea id="bio" className="cursor-target" rows={2} value={form.bio} onChange={set('bio')}
                placeholder="Tell the community a bit about yourself…" maxLength={300} />
            </div>
            <button type="submit" className="btn-primary btn-lg btn-full cursor-target" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account – Free'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </Reveal>
    </div>
  );
}
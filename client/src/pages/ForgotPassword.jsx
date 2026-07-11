import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { Reveal } from '../components/ui';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      toast.success('Magic link sent to your inbox! 🚀');
      setEmail('');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to request magic link');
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
            <h1>Forgot Password</h1>
            <p>Enter your email and we’ll send a magic link to reset your password.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-field">
              <label htmlFor="forgot-email">Email</label>
              <input
                id="forgot-email"
                type="email"
                className="cursor-target"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </div>

            <button type="submit" className="btn-primary btn-full cursor-target" disabled={loading}>
              {loading ? 'Sending your magic link…' : 'Send Magic Link'}
            </button>
          </form>
        </div>
      </Reveal>
    </div>
  );
}
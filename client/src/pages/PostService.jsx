/**
 * PostService Page
 * Form to offer a new skill/service to the TimeTrade community.
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Reveal, HoverGlow } from '../components/ui';

const CATEGORIES = ['Coding', 'Design', 'Music', 'Writing', 'Tutoring', 'Repairs', 'Cooking', 'Fitness', 'Language', 'Other'];

const CATEGORY_EMOJIS = {
  Coding: '💻', Design: '🎨', Music: '🎵', Writing: '✍️', Tutoring: '📚',
  Repairs: '🔧', Cooking: '🍳', Fitness: '💪', Language: '🌍', Other: '⭐',
};

export default function PostService() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', category: '', description: '', creditsRequired: 1,
  });
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) return toast.error('Please select a category');
    setLoading(true);
    try {
      await api.post('/services', { ...form, creditsRequired: Number(form.creditsRequired) });
      toast.success('Service posted! 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post service');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page post-page">
      <Reveal>
        <div className="post-container">
          <div className="post-header">
            <h1>Offer a Skill</h1>
            <p className="post-subtitle">
              Share what you're good at. Earn Time Credits when others book you.
            </p>
          </div>

          <form className="post-form" onSubmit={handleSubmit}>
            {/* Title */}
            <div className="form-field">
              <label htmlFor="title">Service Title</label>
              <input
                id="title"
                type="text"
                className="cursor-target"
                placeholder="e.g. 'Fix your Python bugs', 'Guitar lessons for beginners'"
                value={form.title}
                onChange={set('title')}
                required
                maxLength={100}
              />
            </div>

            {/* Category picker */}
            <div className="form-field">
              <label>Category</label>
              <div className="category-grid">
                {CATEGORIES.map((cat, idx) => (
                  <Reveal key={cat} delay={(idx % 5) * 0.04}>
                    <button
                      type="button"
                      className={`cat-option cursor-target ${form.category === cat ? 'cat-option--active' : ''}`}
                      onClick={() => setForm((p) => ({ ...p, category: cat }))}
                      style={{ width: '100%' }}
                    >
                      <span className="cat-emoji">{CATEGORY_EMOJIS[cat]}</span>
                      <span>{cat}</span>
                    </button>
                  </Reveal>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="form-field">
              <label htmlFor="desc">Description</label>
              <textarea
                id="desc"
                className="cursor-target"
                rows={4}
                placeholder="What exactly will you help with? What should the requester expect?"
                value={form.description}
                onChange={set('description')}
                required
                maxLength={600}
              />
              <div className="field-hint">{form.description.length}/600</div>
            </div>

            {/* Credits */}
            <div className="form-field">
              <label htmlFor="credits">
                Credits Required &nbsp;
                <span className="field-badge">1 credit = 1 hour</span>
              </label>
              <div className="credits-input-row">
                <input
                  id="credits"
                  type="number"
                  className="cursor-target"
                  min={1}
                  max={20}
                  value={form.creditsRequired}
                  onChange={set('creditsRequired')}
                  required
                />
                <div className="credits-preview">
                  <span className="credits-preview-num">{form.creditsRequired}</span>
                  <span className="credits-preview-icon">⏱</span>
                  <span className="credits-preview-label">
                    {form.creditsRequired === 1 ? 'credit' : 'credits'}
                  </span>
                </div>
              </div>
            </div>

            {/* Info box */}
            <HoverGlow style={{ borderRadius: 12 }} lift={false}>
              <div className="info-box">
                <span className="info-icon">💡</span>
                <span>
                  When someone books this service, <strong>{form.creditsRequired} ⏱</strong> will be
                  transferred from their balance to yours automatically.
                </span>
              </div>
            </HoverGlow>

            <button type="submit" className="btn-primary btn-lg btn-full cursor-target" disabled={loading}>
              {loading ? 'Posting…' : 'Post Service →'}
            </button>
          </form>
        </div>
      </Reveal>
    </div>
  );
}
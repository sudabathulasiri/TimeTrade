/**
 * ServiceCard Component
 * Displays a single skill/service offering.
 * The "Trade" button opens the TradeModal to initiate a credit transfer.
 */

import React from 'react';
import { useTilt } from './ui';

const CATEGORY_COLORS = {
  Coding: { bg: '#e8f4fd', accent: '#2196f3', emoji: '💻' },
  Design: { bg: '#fce8fd', accent: '#9c27b0', emoji: '🎨' },
  Music: { bg: '#fdf3e8', accent: '#ff9800', emoji: '🎵' },
  Writing: { bg: '#e8fdf0', accent: '#4caf50', emoji: '✍️' },
  Tutoring: { bg: '#fdf8e8', accent: '#ffc107', emoji: '📚' },
  Repairs: { bg: '#fde8e8', accent: '#f44336', emoji: '🔧' },
  Cooking: { bg: '#fff3e8', accent: '#ff5722', emoji: '🍳' },
  Fitness: { bg: '#e8f5e9', accent: '#66bb6a', emoji: '💪' },
  Language: { bg: '#e8eaf6', accent: '#5c6bc0', emoji: '🌍' },
  Other: { bg: '#f5f5f5', accent: '#757575', emoji: '⭐' },
};

function StarRating({ rating }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} style={{ color: s <= Math.round(rating) ? '#f59e0b' : '#d1d5db' }}>★</span>
      ))}
      <span className="rating-num">{rating > 0 ? rating.toFixed(1) : 'New'}</span>
    </span>
  );
}

export default function ServiceCard({ service, onTrade, currentUserId }) {
  const cat = CATEGORY_COLORS[service.category] || CATEGORY_COLORS.Other;
  const isOwnService = service.provider?._id === currentUserId;
  const tilt = useTilt(5);

  return (
    <div
      ref={tilt.ref}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      className="service-card cursor-target"
      style={{ '--card-accent': cat.accent, '--card-bg': cat.bg, ...tilt.style }}
    >
      {/* Category badge */}
      <div className="card-category-badge" style={{ background: cat.bg, color: cat.accent }}>
        <span>{cat.emoji}</span> {service.category}
      </div>

      <h3 className="card-title">{service.title}</h3>

      <p className="card-desc">{service.description}</p>

      <div className="card-footer">
        <div className="card-provider">
          <div className="provider-avatar">
            {service.provider?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <div className="provider-name">{service.provider?.name || 'Unknown'}</div>
            <StarRating rating={service.provider?.rating || 0} />
          </div>
        </div>

        <div className="card-credits">
          <span className="credits-num">{service.creditsRequired}</span>
          <span className="credits-unit">⏱ credits</span>
        </div>
      </div>

      <button
        className={`btn-trade cursor-target ${isOwnService ? 'btn-trade--disabled' : ''}`}
        onClick={() => !isOwnService && onTrade(service)}
        disabled={isOwnService}
        title={isOwnService ? "This is your own service" : `Trade ${service.creditsRequired} credits`}
      >
        {isOwnService ? 'Your Listing' : `Trade · ${service.creditsRequired} ⏱`}
      </button>
    </div>
  );
}
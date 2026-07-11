/**
 * TradeModal Component
 * Confirms and executes a Time Credit transfer.
 * Shows: service details, cost, user's current balance, and post-trade balance.
 * After trade, shows chat for communication.
 */

import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Chat from './Chat';  // Added import for Chat component

export default function TradeModal({ service, onClose, onSuccess }) {
  const { user, updateBalance } = useAuth();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [transaction, setTransaction] = useState(null);  // Added state for transaction

  // Lock body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  if (!service) return null;

  const canAfford = user.timeBalance >= service.creditsRequired;
  const afterBalance = user.timeBalance - service.creditsRequired;

  const handleTrade = async () => {
    if (!canAfford) return;
    setLoading(true);
    try {
      const { data } = await api.post('/trades', {
        serviceId: service._id,
        message,
      });
      // Update global balance immediately in UI
      updateBalance(data.newBalance);
      toast.success(`Trade requested! Chat with the provider to coordinate.`);
      setTransaction(data.transaction);  // Set transaction to show chat
      onSuccess?.(data.transaction);
      // Removed onClose() to keep modal open for chat
    } catch (err) {
      toast.error(err.response?.data?.message || 'Trade failed');
    } finally {
      setLoading(false);
    }
  };

  // If transaction exists (trade created), show chat
  if (transaction) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal chat-modal" onClick={(e) => e.stopPropagation()}>
          <button className="modal-close cursor-target" onClick={onClose} aria-label="Close">✕</button>
          <div className="modal-header">
            <h2 className="modal-title">Chat with {transaction.provider.name}</h2>
            <p className="modal-subtitle">Coordinate your trade</p>
          </div>
          <Chat transactionId={transaction._id} currentUser={user} />
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close cursor-target" onClick={onClose} aria-label="Close">✕</button>

        <div className="modal-header">
          <div className="modal-icon">⏱</div>
          <h2 className="modal-title">Confirm Trade</h2>
          <p className="modal-subtitle">Exchange Time Credits for a skill</p>
        </div>

        {/* Service summary */}
        <div className="modal-service-box">
          <div className="modal-service-title">{service.title}</div>
          <div className="modal-service-meta">
            <span className="modal-category">{service.category}</span>
            <span className="modal-provider">by {service.provider?.name}</span>
          </div>
        </div>

        {/* Credit flow visualisation */}
        <div className="credit-flow">
          <div className="credit-flow-item">
            <div className="cfi-label">Your balance</div>
            <div className="cfi-value">{user.timeBalance} ⏱</div>
          </div>
          <div className="credit-flow-arrow">→</div>
          <div className="credit-flow-item credit-flow-cost">
            <div className="cfi-label">Cost</div>
            <div className="cfi-value cfi-cost">−{service.creditsRequired} ⏱</div>
          </div>
          <div className="credit-flow-arrow">→</div>
          <div className="credit-flow-item">
            <div className="cfi-label">After trade</div>
            <div className={`cfi-value ${afterBalance < 0 ? 'cfi-danger' : 'cfi-after'}`}>
              {afterBalance} ⏱
            </div>
          </div>
        </div>

        {!canAfford && (
          <div className="modal-warning">
            ⚠️ You need {service.creditsRequired - user.timeBalance} more credit{service.creditsRequired - user.timeBalance !== 1 ? 's' : ''}.
            Complete trades to earn more!
          </div>
        )}

        {/* Optional message */}
        <div className="modal-field">
          <label htmlFor="trade-msg">Message to provider (optional)</label>
          <textarea
            id="trade-msg"
            className="cursor-target"
            rows={3}
            placeholder="When are you available? Any specifics?"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={300}
          />
        </div>

        <div className="modal-actions">
          <button className="btn-ghost cursor-target" onClick={onClose}>Cancel</button>
          <button
            className="btn-primary btn-lg cursor-target"
            onClick={handleTrade}
            disabled={!canAfford || loading}
          >
            {loading ? 'Processing…' : `Confirm – ${service.creditsRequired} ⏱`}
          </button>
        </div>
      </div>
    </div>
  );
}
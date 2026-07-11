/**
 * Profile Page
 * Shows the user's skills, their own service listings, and full transaction history.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import Chat from '../components/Chat';  // Added import for Chat

function TransactionRow({ tx, userId, onChat, onConfirm }) {
  const isProvider  = tx.provider?._id === userId;
  const isRequester = tx.requester?._id === userId;
  const counterpart = isProvider ? tx.requester?.name : tx.provider?.name;
  const sign        = isProvider ? '+' : '−';
  const signClass   = isProvider ? 'tx-credit' : 'tx-debit';

  return (
    <div className="tx-row">
      <div className="tx-info">
        <div className="tx-service">{tx.service?.title || 'Deleted service'}</div>
        <div className="tx-meta">
          {isProvider ? `from ${counterpart}` : `to ${counterpart}`} ·{' '}
          <span className="tx-date">{new Date(tx.createdAt).toLocaleDateString()}</span> ·{' '}
          <span className={`tx-status ${tx.status}`}>{tx.status}</span>
        </div>
      </div>
      <div className={`tx-amount ${signClass}`}>
        {sign}{tx.credits} ⏱
      </div>
      <div className="tx-actions">
        {tx.chatEnabled && (
          <button className="btn-chat" onClick={() => onChat(tx)}>💬 Chat</button>
        )}
        {tx.status === 'pending' && isRequester && (
          <button className="btn-confirm" onClick={() => onConfirm(tx)}>✅ Confirm</button>
        )}
      </div>
    </div>
  );
}

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [myServices, setMyServices]     = useState([]);
  const [editSkills, setEditSkills]     = useState(false);
  const [skillInput, setSkillInput]     = useState('');
  const [loading, setLoading]           = useState(true);
  const [chatTransaction, setChatTransaction] = useState(null);
  const [confirmTx, setConfirmTx] = useState(null);  // For confirm modal
  const [rating, setRating] = useState(5);  // Default rating

  useEffect(() => {
    if (!user) return;
    setSkillInput(user.skills?.join(', ') || '');

    Promise.all([
      api.get('/trades/mine'),
      api.get(`/users/${user._id}/services`),
    ])
      .then(([txRes, svcRes]) => {
        setTransactions(txRes.data.transactions);
        setMyServices(svcRes.data.services);
      })
      .catch(() => toast.error('Could not load profile data'))
      .finally(() => setLoading(false));
  }, [user]);

  const saveSkills = async () => {
    try {
      const skills = skillInput.split(',').map((s) => s.trim()).filter(Boolean);
      await api.patch('/users/me', { skills });
      toast.success('Skills updated!');
      setEditSkills(false);
    } catch {
      toast.error('Could not save skills');
    }
  };

  const handleChat = (tx) => {
    setChatTransaction(tx);
  };

  const closeChat = () => {
    setChatTransaction(null);
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) return;

    try {
      await api.delete('/users/me');
      toast.success('Account deleted successfully');
      // Logout and redirect
      window.location.href = '/login';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
    }
  };

  const handleConfirm = (tx) => {
    setConfirmTx(tx);
    setRating(5);
  };

  const submitConfirmation = async () => {
    if (!confirmTx) return;

    try {
      const { data: confirmData } = await api.post(`/trades/${confirmTx._id}/confirm`);
      toast.success('Trade confirmed!');

      // Update local balance immediately
      if (confirmData?.newBalance != null) {
        updateUser((prev) => prev ? { ...prev, timeBalance: confirmData.newBalance } : prev);
      }

      // Save rating
      await api.post(`/trades/${confirmTx._id}/rate`, { rating });
      toast.success('Rating saved!');

      // Refresh transactions and user info
      const [{ data: txData }, { data: userData }] = await Promise.all([
        api.get('/trades/mine'),
        api.get('/auth/me'),
      ]);

      setTransactions(txData.transactions);
      if (userData?.user) {
        updateUser(userData.user);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to confirm trade');
    } finally {
      setConfirmTx(null);
    }
  };

  const earnedCredits  = transactions.filter((t) => t.provider?._id === user?._id).reduce((s, t) => s + t.credits, 0);
  const spentCredits   = transactions.filter((t) => t.requester?._id === user?._id).reduce((s, t) => s + t.credits, 0);

  return (
    <div className="page profile-page">
      {/* Profile header */}
      <section className="profile-header">
        <div className="profile-avatar-lg">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div className="profile-info">
          <h1 className="profile-name">{user?.name}</h1>
          <div className="profile-email">{user?.email}</div>
          <div className="profile-stats">
            <div className="pstat">
              <div className="pstat-num">{user?.timeBalance ?? '—'}</div>
              <div className="pstat-label">Balance ⏱</div>
            </div>
            <div className="pstat">
              <div className="pstat-num">{earnedCredits}</div>
              <div className="pstat-label">Earned ⏱</div>
            </div>
            <div className="pstat">
              <div className="pstat-num">{spentCredits}</div>
              <div className="pstat-label">Spent ⏱</div>
            </div>
            <div className="pstat">
              <div className="pstat-num">{user?.rating > 0 ? user.rating.toFixed(1) : '—'}</div>
              <div className="pstat-label">Rating ★</div>
            </div>
          </div>
        </div>
      </section>

      <div className="profile-body">
        {/* Skills */}
        <section className="profile-section">
          <div className="section-header">
            <h2>My Skills</h2>
            <button className="btn-ghost btn-sm" onClick={() => setEditSkills(!editSkills)}>
              {editSkills ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {editSkills ? (
            <div className="skills-edit">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="e.g. Python, Guitar, Cooking, Spanish"
              />
              <button className="btn-primary btn-sm" onClick={saveSkills}>Save</button>
            </div>
          ) : (
            <div className="skills-list">
              {user?.skills?.length > 0
                ? user.skills.map((s) => <span key={s} className="skill-tag">{s}</span>)
                : <span className="muted">No skills added yet. Click Edit to add some!</span>
              }
            </div>
          )}
        </section>

        {/* My Listings */}
        <section className="profile-section">
          <h2>My Service Listings</h2>
          {loading ? <div className="muted">Loading…</div> :
           myServices.length === 0
            ? <div className="empty-inline">No listings yet. <a href="/post-service">Offer a skill →</a></div>
            : myServices.map((svc) => (
              <div key={svc._id} className="my-service-row">
                <div>
                  <div className="msr-title">{svc.title}</div>
                  <div className="msr-meta">{svc.category} · {svc.completedCount} trade{svc.completedCount !== 1 ? 's' : ''}</div>
                </div>
                <div className="msr-credits">{svc.creditsRequired} ⏱</div>
              </div>
            ))
          }
        </section>

        {/* Transaction history */}
        <section className="profile-section">
          <h2>Transaction History</h2>
          {loading ? <div className="muted">Loading…</div> :
           transactions.length === 0
            ? <div className="empty-inline">No trades yet. Browse the dashboard to find a skill!</div>
            : transactions.map((tx) => (
              <TransactionRow key={tx._id} tx={tx} userId={user?._id} onChat={handleChat} onConfirm={handleConfirm} />
            ))
          }
        </section>

        {/* Delete Account */}
        <section className="profile-section">
          <div className="delete-account-section">
            <h2>Danger Zone</h2>
            <p className="muted">Permanently delete your account and all associated data. This action cannot be undone.</p>
            <button className="btn-danger" onClick={handleDeleteAccount}>
              <span className="trash-icon">🗑️</span> Delete Account
            </button>
            <p style={{ marginTop: '1rem' }}>
              <Link to="/forgot-password" style={{ color: '#c45c1a', fontWeight: '600' }}>
                Forgot Password?
              </Link>
            </p>
          </div>
        </section>
      </div>

      {confirmTx && (
        <div className="modal-overlay" onClick={() => setConfirmTx(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setConfirmTx(null)} aria-label="Close">✕</button>

            <div className="modal-header">
              <div className="modal-icon">⭐</div>
              <h2 className="modal-title">Confirm Trade</h2>
              <p className="modal-subtitle">Rate the provider after confirming.</p>
            </div>

            <div className="modal-service-box">
              <div className="modal-service-title">{confirmTx.service?.title}</div>
              <div className="modal-service-meta">
                <span className="modal-category">{confirmTx.service?.category}</span>
                <span className="modal-provider">with {confirmTx.provider?.name}</span>
              </div>
            </div>

            <div className="modal-field">
              <label>Rating</label>
              <div className="rating-stars">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={`star-btn ${rating >= value ? 'star-btn--active' : ''}`}
                    onClick={() => setRating(value)}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn-ghost" onClick={() => setConfirmTx(null)}>Cancel</button>
              <button className="btn-primary" onClick={submitConfirmation}>Confirm & Rate</button>
            </div>
          </div>
        </div>
      )}

      {chatTransaction && (
        <div className="modal-overlay" onClick={closeChat}>
          <div className="modal chat-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeChat} aria-label="Close">✕</button>
            <div className="modal-header">
              <h2 className="modal-title">Chat for {chatTransaction.service?.title}</h2>
              <p className="modal-subtitle">With {chatTransaction.requester?._id === user?._id ? chatTransaction.provider?.name : chatTransaction.requester?.name}</p>
            </div>
            <Chat transactionId={chatTransaction._id} currentUser={user} />
          </div>
        </div>
      )}
    </div>
  );
}

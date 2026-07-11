import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import Chat from '../components/Chat';
import { Reveal, HoverGlow } from '../components/ui';

export default function ChatPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedTx, setSelectedTx] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const getLastSeen = (txId) => {
    const value = localStorage.getItem(`chat:lastSeen:${txId}`);
    return value ? new Date(value).getTime() : 0;
  };

  const setLastSeen = (txId, when = new Date()) => {
    localStorage.setItem(`chat:lastSeen:${txId}`, when.toISOString());
  };

  const updateUnread = (convos) => {
    const count = convos.reduce((acc, tx) => {
      const lastMessageTime = tx.lastMessage ? new Date(tx.lastMessage.timestamp).getTime() : 0;
      return acc + (lastMessageTime > getLastSeen(tx._id) ? 1 : 0);
    }, 0);

    setUnreadCount(count);
    localStorage.setItem('chat:unreadCount', String(count));
  };

  useEffect(() => {
    if (!user) return;

    const fetchConversations = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/trades/mine');
        const convos = data.transactions.filter((tx) => tx.chatEnabled);
        setConversations(convos);
        updateUnread(convos);
      } catch (err) {
        toast.error('Could not load conversations');
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [user]);

  useEffect(() => {
    const handleResize = () => setSidebarOpen(window.innerWidth >= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === 'chat:unreadCount') {
        setUnreadCount(Number(event.newValue || 0));
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const selectConversation = (tx) => {
    setSelectedTx(tx);
    setLastSeen(tx._id);
    updateUnread(conversations);

    // On mobile, close sidebar when a conversation is selected.
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };


  const renderConversationItem = (tx, idx) => {
    const isProvider = tx.provider?._id === user?._id;
    const counterpart = isProvider ? tx.requester?.name : tx.provider?.name;
    const statusLabel = tx.status === 'pending' ? 'Pending' : tx.status === 'completed' ? 'Completed' : 'Cancelled';
    const lastMsg = tx.lastMessage;
    const lastText = lastMsg ? `${lastMsg.senderName || 'Someone'}: ${lastMsg.text}` : 'No messages yet';
    const lastTime = lastMsg ? new Date(lastMsg.timestamp).toLocaleTimeString() : '';

    const isUnread = lastMsg ? new Date(lastMsg.timestamp).getTime() > getLastSeen(tx._id) : false;

    return (
      <Reveal key={tx._id} delay={Math.min(idx, 8) * 0.04}>
        <HoverGlow style={{ borderRadius: 14 }} glowColor="rgba(196, 92, 26, 0.10)" lift={false}>
          <button
            className={`chat-item cursor-target ${selectedTx?._id === tx._id ? 'chat-item--active' : ''}`}
            onClick={() => selectConversation(tx)}
            style={{ width: '100%', border: 'none', background: 'transparent' }}
          >
            <div className="chat-item-top">
              <div className="chat-item-title">{tx.service?.title || 'Trade'}</div>
              {isUnread && <span className="chat-unread-badge">●</span>}
            </div>
            <div className="chat-item-meta">
              <span>{counterpart}</span>
              <span className={`chat-status chat-status--${tx.status}`}>{statusLabel}</span>
            </div>
            <div className="chat-item-preview">{lastText}</div>
            <div className="chat-item-time">{lastTime}</div>
          </button>
        </HoverGlow>
      </Reveal>
    );
  };

  return (
    <div className="page chat-page">
      <Reveal>
        <section className="chat-header">
          <div className="chat-header-main">
            <h1>Messages</h1>
            <p className="chat-subtitle">Pick a trade to chat with the other user.</p>
          </div>
          <div className="chat-header-actions">
            <button className="btn-ghost cursor-target" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? 'Hide' : 'Show'} conversations
            </button>
            <div className="chat-unread">Unread: {unreadCount}</div>
          </div>
        </section>
      </Reveal>

      <div className="chat-layout">
        <aside className={`chat-sidebar ${sidebarOpen ? '' : 'chat-sidebar--hidden'}`}>
          {loading ? (
            <div className="muted">Loading conversations…</div>
          ) : conversations.length === 0 ? (
            <div className="muted">No conversations yet. Start a trade to begin chatting.</div>
          ) : (
            conversations.map(renderConversationItem)
          )}
        </aside>

        <section className="chat-panel">
          {selectedTx ? (
            <Chat transactionId={selectedTx._id} currentUser={user} />
          ) : (
            <div className="chat-empty">
              <div className="chat-empty-title">Select a conversation</div>
              <div className="chat-empty-sub">Your chats will appear here once you start a trade.</div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
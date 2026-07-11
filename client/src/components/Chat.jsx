import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { sendMessage, getMessages, markMessagesSeen } from '../utils/api';

const Chat = ({ transactionId, currentUser }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);
  const socketRef = useRef();
  const typingTimeout = useRef(null);
  const messagesEndRef = useRef();
  const [lightboxImage, setLightboxImage] = useState(null);

  useEffect(() => {
    // Mark conversation as read when opening
    localStorage.setItem(`chat:lastSeen:${transactionId}`, new Date().toISOString());

    // Fetch existing messages (and mark them seen)
    const fetchMessages = async () => {
      try {
        const res = await getMessages(transactionId);
        const msgs = res.data.messages || [];
        setMessages(msgs);
        await markMessagesSeen(transactionId);
      } catch (err) {
        console.error(err);
      }
    };
    fetchMessages();

    // Connect to Socket.io
    socketRef.current = io();
    socketRef.current.emit('joinTrade', transactionId);

    socketRef.current.on('newMessage', (message) => {
      setMessages((prev) => [...prev, message]);
      // Keep the conversation marked as read while open
      localStorage.setItem(`chat:lastSeen:${transactionId}`, new Date().toISOString());
      // Mark on server as seen
      markMessagesSeen(transactionId).catch(() => { });
    });

    socketRef.current.on('typing', () => {
      setOtherTyping(true);
    });

    socketRef.current.on('stopTyping', () => {
      setOtherTyping(false);
    });

    return () => {
      socketRef.current.emit('leaveTrade', transactionId);
      socketRef.current.disconnect();
    };
  }, [transactionId]);

  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() && !selectedFile) return;

    const formData = new FormData();
    if (newMessage.trim()) {
      formData.append('message', newMessage);
    }
    if (selectedFile) {
      formData.append('file', selectedFile);
    }

    try {
      await sendMessage(transactionId, formData);
      setNewMessage('');
      setSelectedFile(null);
      setIsTyping(false);
      socketRef.current.emit('stopTyping', transactionId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleTyping = (value) => {
    setNewMessage(value);
    if (!socketRef.current) return;

    if (!isTyping) {
      setIsTyping(true);
      socketRef.current.emit('typing', transactionId);
    }

    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      setIsTyping(false);
      socketRef.current.emit('stopTyping', transactionId);
    }, 1000);
  };

  const handleDownload = async (url, filename) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error('Error downloading file:', err);
      window.open(url, '_blank');
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  return (
    <div className="chat-container">
      <div className="messages" style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
        {messages.map((msg, idx) => {
          const isMe = msg.sender._id === currentUser._id;
          return (
            <div
              key={msg._id}
              className={isMe ? 'message sent' : 'message received'}
              style={{
                opacity: 0,
                animation: 'chatMsgIn .35s cubic-bezier(.2,.7,.2,1) forwards',
                animationDelay: `${Math.min(idx, 8) * 0.03}s`,
              }}
            >
              <div className="message-header">
                <span className="message-author">{msg.sender.name}</span>
                <span className="message-ts">{new Date(msg.timestamp).toLocaleTimeString()}</span>
              </div>
              <div className="message-body">
                {msg.message && <div className="message-text">{msg.message}</div>}

                {msg.attachmentUrl && (
                  <div className="message-attachment" style={{ marginTop: '0.6rem' }}>
                    {msg.attachmentType === 'image' ? (
                      <div style={{ position: 'relative' }}>
                        <img
                          src={msg.attachmentUrl}
                          alt={msg.attachmentName}
                          onClick={() => setLightboxImage({ url: msg.attachmentUrl, name: msg.attachmentName })}
                          className="cursor-target"
                          style={{
                            maxWidth: '260px',
                            maxHeight: '190px',
                            borderRadius: 10,
                            border: '1px solid rgba(196, 92, 26, 0.15)',
                            display: 'block',
                            cursor: 'zoom-in',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                            transition: 'transform 0.2s',
                          }}
                          onMouseEnter={(e) => e.target.style.transform = 'scale(1.015)'}
                          onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                        />
                        <div style={{ display: 'flex', gap: '0.8rem', marginTop: '0.4rem' }}>
                          <button
                            type="button"
                            className="cursor-target"
                            onClick={() => setLightboxImage({ url: msg.attachmentUrl, name: msg.attachmentName })}
                            style={{ background: 'none', border: 'none', color: '#c45c1a', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600, textDecoration: 'underline', padding: 0 }}
                          >
                            🔍 Zoom
                          </button>
                          <button
                            type="button"
                            className="cursor-target"
                            onClick={() => handleDownload(msg.attachmentUrl, msg.attachmentName)}
                            style={{ background: 'none', border: 'none', color: '#c45c1a', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600, textDecoration: 'underline', padding: 0 }}
                          >
                            ⬇️ Save
                          </button>
                        </div>
                      </div>
                    ) : msg.attachmentType === 'pdf' ? (
                      <button
                        type="button"
                        className="cursor-target"
                        onClick={() => handleDownload(msg.attachmentUrl, msg.attachmentName)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          color: '#c45c1a',
                          fontWeight: 600,
                          fontSize: '0.9rem',
                          background: 'rgba(196, 92, 26, 0.06)',
                          padding: '0.5rem 0.8rem',
                          borderRadius: 8,
                          border: '1px solid rgba(196, 92, 26, 0.12)',
                          cursor: 'pointer',
                          textAlign: 'left'
                        }}
                      >
                        📄 {msg.attachmentName || 'Download PDF'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="cursor-target"
                        onClick={() => handleDownload(msg.attachmentUrl, msg.attachmentName)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          color: '#1a6645',
                          fontWeight: 600,
                          fontSize: '0.9rem',
                          background: 'rgba(26, 102, 69, 0.06)',
                          padding: '0.5rem 0.8rem',
                          borderRadius: 8,
                          border: '1px solid rgba(26, 102, 69, 0.12)',
                          cursor: 'pointer',
                          textAlign: 'left'
                        }}
                      >
                        📁 {msg.attachmentName || 'Download File'}
                      </button>
                    )}
                  </div>
                )}

                {isMe && (
                  <span className="message-seen">{msg.seen ? ' ✓✓' : ' ✓'}</span>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {selectedFile && (
        <div className="file-preview-bar" style={{
          display: 'flex', alignItems: 'center', gap: '0.6rem',
          background: '#f4f1ea', borderTop: '1px solid #e0d9ce',
          padding: '0.6rem 1.2rem', fontSize: '0.85rem'
        }}>
          <span style={{ color: '#c45c1a', fontWeight: 600 }}>📎 Ready to send:</span>
          <span style={{ color: '#1c1a17', fontStyle: 'italic' }}>{selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)</span>
          <button
            type="button"
            className="cursor-target"
            onClick={() => setSelectedFile(null)}
            style={{
              marginLeft: 'auto', background: 'none', border: 'none',
              color: '#9b2226', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem'
            }}
          >
            ✕
          </button>
        </div>
      )}

      <form onSubmit={handleSend} style={{ display: 'flex', alignItems: 'center', padding: '0.75rem 1rem', background: '#faf8f5', borderTop: '1px solid #e0d9ce', gap: '0.5rem' }}>
        <input
          type="file"
          id="chat-file-input"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <label
          htmlFor="chat-file-input"
          className="cursor-target"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 38, height: 38, borderRadius: '50%', background: '#f0ece4',
            cursor: 'pointer', fontSize: '1.2rem', transition: 'background 0.2s',
          }}
          title="Attach an image, PDF or other file"
          onMouseEnter={(e) => e.target.style.background = '#e6dfd3'}
          onMouseLeave={(e) => e.target.style.background = '#f0ece4'}
        >
          📎
        </label>

        <input
          type="text"
          className="cursor-target"
          value={newMessage}
          onChange={(e) => handleTyping(e.target.value)}
          placeholder="Type a message..."
          style={{
            flex: 1, padding: '0.6rem 1rem', borderRadius: 20,
            border: '1px solid #e0d9ce', background: '#fff', fontSize: '0.9rem',
            outline: 'none'
          }}
        />
        <button type="submit" className="cursor-target" style={{
          padding: '0.6rem 1.4rem', borderRadius: 20, background: '#c45c1a',
          color: '#fff', border: 'none', fontWeight: 600, cursor: 'pointer',
          transition: 'background 0.2s'
        }}
          onMouseEnter={(e) => e.target.style.background = '#b0511a'}
          onMouseLeave={(e) => e.target.style.background = '#c45c1a'}
        >
          Send
        </button>
      </form>

      {otherTyping && (
        <div className="typing-indicator" style={{ fontSize: '0.8rem', color: '#7a7166', fontStyle: 'italic', padding: '0.3rem 1.2rem' }}>
          Someone is typing…
        </div>
      )}

      {lightboxImage && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(28, 26, 23, 0.95)',
            backdropFilter: 'blur(8px)',
            zIndex: 99999,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            animation: 'lightboxFadeIn .2s ease',
          }}
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            className="cursor-target"
            onClick={() => setLightboxImage(null)}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              borderRadius: '50%',
              color: '#fff',
              width: '44px',
              height: '44px',
              fontSize: '1.5rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ✕
          </button>
          <img
            src={lightboxImage.url}
            alt={lightboxImage.name}
            style={{
              maxWidth: '90vw',
              maxHeight: '75vh',
              borderRadius: '12px',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
              objectFit: 'contain'
            }}
            onClick={(e) => e.stopPropagation()}
          />
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.95rem' }}>{lightboxImage.name}</span>
            <button
              type="button"
              className="cursor-target"
              style={{
                background: '#c45c1a',
                color: '#fff',
                padding: '0.6rem 1.4rem',
                borderRadius: '30px',
                fontWeight: 600,
                fontSize: '0.9rem',
                border: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                boxShadow: '0 4px 14px rgba(196, 92, 26, 0.3)',
                cursor: 'pointer'
              }}
              onClick={(e) => { e.stopPropagation(); handleDownload(lightboxImage.url, lightboxImage.name); }}
            >
              ⬇️ Download Image
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes chatMsgIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes lightboxFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default Chat;
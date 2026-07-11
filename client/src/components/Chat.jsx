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
      markMessagesSeen(transactionId).catch(() => {});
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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await sendMessage(transactionId, newMessage);
      setNewMessage('');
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

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map((msg) => {
          const isMe = msg.sender._id === currentUser._id;
          return (
            <div key={msg._id} className={isMe ? 'message sent' : 'message received'}>
              <div className="message-header">
                <span className="message-author">{msg.sender.name}</span>
                <span className="message-ts">{new Date(msg.timestamp).toLocaleTimeString()}</span>
              </div>
              <div className="message-body">
                {msg.message}
                {isMe && (
                  <span className="message-seen">{msg.seen ? ' ✓✓' : ' ✓'}</span>
                )}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSend}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => handleTyping(e.target.value)}
          placeholder="Type a message..."
        />
        <button type="submit">Send</button>
      </form>

      {otherTyping && (
        <div className="typing-indicator">
          Someone is typing…
        </div>
      )}
    </div>
  );
};

export default Chat;
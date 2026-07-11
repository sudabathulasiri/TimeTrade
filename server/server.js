/**
 * TimeTrade – Non-Monetary Skill Bartering Network
 * Main server entry point
 */

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

dotenv.config();

const app = express();

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000' }));
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/services',     require('./routes/services'));
app.use('/api/trades',       require('./routes/trades'));
app.use('/api/users',        require('./routes/users'));
app.use('/api/messages',     require('./routes/messages'));  // Added for chat
app.use('/api/uploads',      express.static(path.join(__dirname, 'uploads')));

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date() }));

// ── Global error handler ─────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Server Error' });
});

// ── Database + Start ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/timetrade';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    const server = http.createServer(app);
    const io = socketIo(server, {
      cors: {
        origin: 'http://localhost:3000', // Adjust for your client URL
        methods: ['GET', 'POST'],
      },
    });

    app.set('io', io);

    io.on('connection', (socket) => {
      socket.on('joinTrade', (transactionId) => {
        socket.join(transactionId);
      });

      socket.on('leaveTrade', (transactionId) => {
        socket.leave(transactionId);
      });

      socket.on('typing', (transactionId) => {
        socket.to(transactionId).emit('typing');
      });

      socket.on('stopTyping', (transactionId) => {
        socket.to(transactionId).emit('stopTyping');
      });
    });

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

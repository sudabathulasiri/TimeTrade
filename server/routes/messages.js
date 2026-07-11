const express = require('express');
const Message = require('../models/Message');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Get messages for a transaction (only participants can view)
router.get('/:transactionId', protect, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.transactionId);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });

    const userId = req.user._id.toString();
    if (transaction.requester.toString() !== userId && transaction.provider.toString() !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const messages = await Message.find({ transaction: req.params.transactionId })
      .populate('sender', 'name')
      .sort({ timestamp: 1 });

    res.json({ messages });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Send a message (can include an optional file attachment)
router.post('/:transactionId', protect, upload.single('file'), async (req, res) => {
  try {
    const { message } = req.body;
    const file = req.file;

    // Must have either message text or a file attachment
    if ((!message || message.trim() === '') && !file) {
      return res.status(400).json({ message: 'Message body or file attachment is required' });
    }

    const transaction = await Transaction.findById(req.params.transactionId);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });

    const userId = req.user._id.toString();
    if (transaction.requester.toString() !== userId && transaction.provider.toString() !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const receiverId = transaction.requester.toString() === userId ? transaction.provider : transaction.requester;

    const messageData = {
      transaction: req.params.transactionId,
      sender: userId,
      receiver: receiverId,
      message: message ? message.trim() : '',
    };

    if (file) {
      messageData.attachmentUrl = `/api/uploads/${file.filename}`;
      messageData.attachmentName = file.originalname;
      if (file.mimetype.startsWith('image/')) {
        messageData.attachmentType = 'image';
      } else if (file.mimetype === 'application/pdf') {
        messageData.attachmentType = 'pdf';
      } else {
        messageData.attachmentType = 'file';
      }
    }

    const newMessage = await Message.create(messageData);
    await newMessage.populate('sender', 'name');

    // Emit to Socket.io room for real-time
    const io = req.app.get('io');
    io.to(req.params.transactionId).emit('newMessage', newMessage);

    res.status(201).json({ message: newMessage });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Mark messages as seen
router.post('/:transactionId/seen', protect, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.transactionId);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });

    const userId = req.user._id.toString();
    if (transaction.requester.toString() !== userId && transaction.provider.toString() !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Message.updateMany(
      { transaction: req.params.transactionId, receiver: userId, seen: false },
      { seen: true }
    );

    res.json({ message: 'Messages marked as seen' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
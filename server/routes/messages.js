const express = require('express');
const Message = require('../models/Message');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');

const router = express.Router();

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

// Send a message (only participants can send)
router.post('/:transactionId', protect, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || message.trim() === '') {
      return res.status(400).json({ message: 'Message cannot be empty' });
    }

    const transaction = await Transaction.findById(req.params.transactionId);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });

    const userId = req.user._id.toString();
    if (transaction.requester.toString() !== userId && transaction.provider.toString() !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const receiverId = transaction.requester.toString() === userId ? transaction.provider : transaction.requester;

    const newMessage = await Message.create({
      transaction: req.params.transactionId,
      sender: userId,
      receiver: receiverId,
      message: message.trim(),
    });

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
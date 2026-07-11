/**
 * Users Routes – /api/users
 * GET  /:id          → public profile
 * PATCH /me          → update own profile (skills, bio)
 * GET  /:id/services → services offered by a user
 * DELETE /me         → delete own account (with cascade)
 */

const express = require('express');
const User = require('../models/User');
const Service = require('../models/Service');
const Transaction = require('../models/Transaction');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');

const router = express.Router();

// ── Public profile ────────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      'name skills rating ratingCount bio createdAt'
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Update own profile ────────────────────────────────────────────────────────
router.patch('/me', protect, async (req, res) => {
  try {
    const allowed = ['name', 'skills', 'bio'];
    const updates = {};
    allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({ user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── Services by user ──────────────────────────────────────────────────────────
router.get('/:id/services', async (req, res) => {
  try {
    const services = await Service.find({ provider: req.params.id, isActive: true })
      .sort({ createdAt: -1 });
    res.json({ services });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Delete own account ────────────────────────────────────────────────────────
router.delete('/me', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    // Delete related data
    await Service.deleteMany({ provider: userId });
    await Transaction.deleteMany({ $or: [{ requester: userId }, { provider: userId }] });
    await Message.deleteMany({ $or: [{ sender: userId }, { receiver: userId }] });

    // Delete the user
    await User.findByIdAndDelete(userId);

    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

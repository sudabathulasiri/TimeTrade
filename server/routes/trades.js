/**
 * Trades Routes – /api/trades
 * Updated for Local Compatibility (Removed Sessions/Replica Set requirement)
 */

const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const Service = require('../models/Service');
const Transaction = require('../models/Transaction');
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');
const { sendEmail } = require('../utils/email');

const requestEmailTemplate = (providerName, requesterName, serviceTitle) => {
  return `
    <div style="background-color: #fffbeb; padding: 40px 10px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.05); border: 1px solid #fde68a;">
        
        <div style="background: #fbbf24; padding: 30px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">You've Got a Fan! 🌟</h1>
        </div>

        <div style="padding: 40px; color: #4b5563; line-height: 1.8;">
          <p style="font-size: 18px;">Hey ${providerName},</p>
          
          <p>Big news! <b>${requesterName}</b> just spotted your skills and thinks you're the perfect person to help them out with <b>"${serviceTitle}"</b>.</p>

          <p>This is what TimeTrade is all about—sharing that brainpower of yours and getting rewarded for it. Once you finish helping them, those delicious Time Credits are coming your way! 🥳</p>

          <div style="background: #fff9db; border: 2px dashed #fbbf24; padding: 20px; margin: 30px 0; border-radius: 12px; text-align: center;">
            <p style="margin: 0; font-size: 16px; color: #92400e;"><b>What should you do now?</b></p>
            <p style="margin: 10px 0 0 0;">Head over to the chat session to say hello and coordinate the details. The sooner you start, the sooner you earn!</p>
          </div>

          <div style="text-align: center; margin-top: 40px;">
            <a href="http://localhost:3000/dashboard" style="background: #fbbf24; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 50px; font-weight: bold; font-size: 14px;">Open Chat & Help Out ➔</a>
          </div>
        </div>

        <div style="background: #fffdf2; padding: 30px; text-align: center; border-top: 1px solid #fef3c7;">
          <p style="font-size: 14px; color: #b45309; margin: 0;">
            Go get 'em, Coach!<br>
            TimeTrade — Where talent meets time.
          </p>
        </div>
      </div>
    </div>
  `;
};

const router = express.Router();

// ── Execute a trade ───────────────────────────────────────────────────────────
router.post('/', protect, async (req, res) => {
  try {
    const { serviceId, message = '' } = req.body;

    // 1. Load the service
    const service = await Service.findById(serviceId);
    if (!service || !service.isActive) {
      return res.status(404).json({ message: 'Service not found or inactive' });
    }

    const requesterId = req.user._id.toString();
    const providerId  = service.provider.toString();

    // 2. Prevent self-trade
    if (requesterId === providerId) {
      return res.status(400).json({ message: "You can't trade with yourself" });
    }

    // 3. Load both users
    const requester = await User.findById(requesterId);
    const provider  = await User.findById(providerId);

    if (!requester || !provider) {
      return res.status(404).json({ message: 'User not found' });
    }

    // 4. Check requester's balance
    if (requester.timeBalance < service.creditsRequired) {
      return res.status(400).json({
        message: `Insufficient credits. You have ${requester.timeBalance} but need ${service.creditsRequired}.`,
      });
    }

    // 6. Create immutable transaction log
    const transaction = await Transaction.create({
      requester: requester._id,
      provider:  provider._id,
      service:   service._id,
      credits:   service.creditsRequired,
      status:    'pending',
      message,
    });

    // Send notification email to provider
    await sendEmail(
      provider.email,
      'New Trade Request on TimeTrade',
      `Hey ${provider.name},\n\nBig news! ${requester.name} just spotted your skills and thinks you're the perfect person to help them out with "${service.title}".\n\nThis is what TimeTrade is all about—sharing that brainpower of yours and getting rewarded for it. Once you finish helping them, those delicious Time Credits are coming your way!\n\nHead over to the chat session to say hello and coordinate the details. The sooner you start, the sooner you earn!\n\nGo get 'em, Coach!\nTimeTrade — Where talent meets time.`,
      requestEmailTemplate(provider.name, requester.name, service.title)
    );

    // 7. Return the data
    await transaction.populate([
      { path: 'requester', select: 'name' },
      { path: 'provider',  select: 'name' },
      { path: 'service',   select: 'title category' },
    ]);

    res.status(201).json({
      transaction,
      newBalance: requester.timeBalance,
      chatEnabled: true,  // Added for chat access
    });

  } catch (err) {
    console.error('Trade error:', err);
    res.status(500).json({ message: err.message });
  }
});

// ── Confirm a pending trade ───────────────────────────────────────────────────
router.post('/:id/confirm', protect, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    if (transaction.status !== 'pending') {
      return res.status(400).json({ message: 'Transaction is not pending' });
    }

    if (transaction.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the requester can confirm this trade' });
    }

    // Load users and service
    const requester = await User.findById(transaction.requester);
    const provider = await User.findById(transaction.provider);
    const service = await Service.findById(transaction.service);

    if (!requester || !provider || !service) {
      return res.status(404).json({ message: 'User or service not found' });
    }

    // Recheck balance
    if (requester.timeBalance < transaction.credits) {
      return res.status(400).json({
        message: `Insufficient credits. You have ${requester.timeBalance} but need ${transaction.credits}.`,
      });
    }

    // Transfer Credits
    requester.timeBalance -= transaction.credits;
    await requester.save();

    provider.timeBalance += transaction.credits;
    await provider.save();

    // Update service count
    service.completedCount += 1;
    await service.save();

    // Update transaction status
    transaction.status = 'completed';
    await transaction.save();

    // Populate and return
    await transaction.populate([
      { path: 'requester', select: 'name' },
      { path: 'provider', select: 'name' },
      { path: 'service', select: 'title category' },
    ]);

    res.json({
      transaction,
      newBalance: requester.timeBalance,
    });

  } catch (err) {
    console.error('Confirm trade error:', err);
    res.status(500).json({ message: err.message });
  }
});

// ── Get trades for logged-in user ─────────────────────────────────────────────
router.get('/mine', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const transactions = await Transaction.find({
      $or: [{ requester: userId }, { provider: userId }],
    })
      .populate('requester', 'name')
      .populate('provider', 'name')
      .populate('service', 'title category creditsRequired')
      .sort({ createdAt: -1 })
      .limit(50);

    // Add chatEnabled flag and latest message preview to each transaction
    const transactionsWithChat = await Promise.all(
      transactions.map(async (txn) => {
        const lastMsg = await Message.findOne({ transaction: txn._id })
          .sort({ timestamp: -1 })
          .lean();

        return {
          ...txn.toObject(),
          chatEnabled: txn.status === 'pending' || txn.status === 'completed',
          lastMessage: lastMsg
            ? {
                text: lastMsg.message,
                senderName: lastMsg.sender?.name || null,
                timestamp: lastMsg.timestamp,
              }
            : null,
        };
      })
    );

    res.json({ transactions: transactionsWithChat });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Rate a completed trade ────────────────────────────────────────────────────
router.post('/:id/rate', protect, async (req, res) => {
  try {
    const { rating } = req.body; // 1–5
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be 1–5' });
    }

    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    
    if (transaction.requester.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the requester can rate this trade' });
    }
    if (transaction.rating) {
      return res.status(400).json({ message: 'Already rated' });
    }

    // Save rating on transaction
    transaction.rating = rating;
    await transaction.save();

    // Update provider's aggregate rating
    const provider = await User.findById(transaction.provider);
    const totalRating = (provider.rating * provider.ratingCount) + rating;
    provider.ratingCount += 1;
    provider.rating = parseFloat((totalRating / provider.ratingCount).toFixed(2));
    await provider.save();

    res.json({ message: 'Rating saved', providerRating: provider.rating });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
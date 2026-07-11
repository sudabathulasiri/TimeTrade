/**
 * Transaction Model
 * Immutable audit log of every Time Credit transfer between users.
 * Once created, transactions are never modified or deleted.
 */

const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema(
  {
    // The user who RECEIVES the service (pays credits)
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // The user who PROVIDES the service (earns credits)
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // The service being exchanged
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
    },

    // Credits transferred (snapshot at the moment of trade)
    credits: {
      type: Number,
      required: true,
      min: 1,
    },

    // 'pending' → provider has not yet delivered
    // 'completed' → both parties confirmed; credits already transferred
    // 'cancelled' → trade was voided; credits refunded
    status: {
      type: String,
      enum: ['pending', 'completed', 'cancelled'],
      default: 'pending', // for MVP, trades are instant
    },

    // Optional note from the requester
    message: {
      type: String,
      maxlength: 300,
      default: '',
    },

    // Star rating left by the requester for the provider (1–5)
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
  },
  {
    timestamps: true,
    // Prevent any field from being changed after creation
    strict: true,
  }
);

// Quickly retrieve all transactions for a given user (as provider or requester)
TransactionSchema.index({ requester: 1, createdAt: -1 });
TransactionSchema.index({ provider: 1, createdAt: -1 });

module.exports = mongoose.model('Transaction', TransactionSchema);

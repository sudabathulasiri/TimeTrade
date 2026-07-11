const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  transaction: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction',
    required: true,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  message: {
    type: String,
    required: false,
    maxlength: 500,
  },
  attachmentUrl: {
    type: String,
  },
  attachmentType: {
    type: String,
  },
  attachmentName: {
    type: String,
  },
  seen: {
    type: Boolean,
    default: false,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

MessageSchema.index({ transaction: 1, timestamp: 1 });

module.exports = mongoose.model('Message', MessageSchema);
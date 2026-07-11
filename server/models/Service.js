/**
 * Service Model
 * Represents a skill/service offered by a user in exchange for Time Credits.
 */

const mongoose = require('mongoose');

const CATEGORIES = [
  'Coding',
  'Design',
  'Music',
  'Writing',
  'Tutoring',
  'Repairs',
  'Cooking',
  'Fitness',
  'Language',
  'Other',
];

const ServiceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
      maxlength: 100,
    },

    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: CATEGORIES,
    },

    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 600,
    },

    // How many Time Credits the requester pays for this service
    creditsRequired: {
      type: Number,
      required: [true, 'Credits required'],
      min: [1, 'Must cost at least 1 credit'],
      max: [20, 'Cannot exceed 20 credits per service'],
    },

    // The user who is offering this service
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Mark a service as inactive without deleting it
    isActive: {
      type: Boolean,
      default: true,
    },

    // How many times this service has been booked
    completedCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Index for fast category + active filtering on the dashboard feed
ServiceSchema.index({ category: 1, isActive: 1 });

module.exports = mongoose.model('Service', ServiceSchema);
module.exports.CATEGORIES = CATEGORIES;

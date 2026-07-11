/**
 * User Model
 * Each new user receives 5 Time Credits to bootstrap their participation.
 * 1 Time Credit = 1 hour of skilled work.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // never return password in queries by default
    },

    // Skills this user can offer to the community
    skills: {
      type: [String],
      default: [],
    },

    // Time Credit balance – every new member starts with 5 free credits
    timeBalance: {
      type: Number,
      default: 5,
      min: 0,
    },

    // Aggregate rating (0–5 stars), updated after each completed trade
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },

    avatar: {
      type: String,
      default: '', // URL or initials-based placeholder
    },

    bio: {
      type: String,
      maxlength: 300,
      default: '',
    },

    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpire: Date,
  },
  { timestamps: true }
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare candidate password with stored hash
UserSchema.methods.matchPassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);

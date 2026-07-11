/**
 * Auth Routes – /api/auth
 * POST /register  → create account (starts with 5 Time Credits)
 * POST /login     → returns JWT
 * GET  /me        → returns logged-in user profile
 */

const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { sendEmail } = require('../utils/email');

const router = express.Router();
const clientUrl = process.env.CLIENT_URL || 'http://localhost:3000';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'timetrade_secret', {
    expiresIn: '7d',
  });

const welcomeEmailTemplate = (userName) => {
  return `
    <div style="background-color: #f3f4f6; padding: 40px 10px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.1);">
        
        <div style="background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%); padding: 50px 20px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 36px; text-shadow: 2px 2px 4px rgba(0,0,0,0.2);">You're In! 🚀</h1>
          <p style="color: #e0e7ff; font-size: 18px; margin-top: 10px;">Welcome to the TimeTrade Family, ${userName}</p>
        </div>

        <div style="padding: 40px; color: #374151; line-height: 1.8;">
          <p style="font-size: 18px; font-weight: 600;">Hi ${userName},</p>
          
          <p>The wait is over! You’ve just joined a community where <b>knowledge is currency</b> and <b>time is gold.</b> We think you're going to fit right in. 😎</p>

          <p>At TimeTrade, we believe everyone has a superpower—whether it's debugging code, playing the ukulele, or making the world's best biryani. Now, you can trade yours for anything you want to learn!</p>

          <div style="background: #fdf2ff; border: 2px solid #f5d0fe; padding: 25px; border-radius: 15px; margin: 30px 0; text-align: center;">
            <p style="margin: 0; color: #86198f; font-size: 14px; text-transform: uppercase; letter-spacing: 1px; font-weight: bold;">Initial Credits Bonus</p>
            <h2 style="margin: 10px 0; color: #a21caf; font-size: 28px;">✨ 5.00 Time Credits ✨</h2>
            <p style="margin: 0; color: #86198f; font-size: 14px;">That's 5 hours of <b>anything</b> you want to learn!</p>
          </div>

          <h3 style="color: #111827;">What's your first move?</h3>
          <ul style="padding-left: 20px;">
            <li style="margin-bottom: 10px;"><b>List a Skill:</b> What are you good at? Post it and start earning!</li>
            <li style="margin-bottom: 10px;"><b>Shop for Skills:</b> Browse the dashboard and find your next obsession.</li>
            <li style="margin-bottom: 10px;"><b>Chat & Connect:</b> Meet cool people who share your interests.</li>
          </ul>

          <div style="text-align: center; margin-top: 40px;">
            <a href="${clientUrl}/dashboard" style="background: #6366f1; color: #ffffff; padding: 18px 35px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 16px; display: inline-block; transition: background 0.3s ease;">Start Exploring the Dashboard ➔</a>
          </div>
        </div>

        <div style="background: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #f3f4f6;">
          <p style="font-size: 13px; color: #9ca3af; margin: 0;">
            This email was sent to you because you’re officially awesome.<br>
            TimeTrade — Skill sharing, simplified.
          </p>
        </div>
      </div>
    </div>
  `;
};

// ── Register ─────────────────────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, skills = [], bio = '' } = req.body;

    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password, skills, bio });
    const token = signToken(user._id);

    // Send welcome email
    await sendEmail(
      email,
      'Welcome to TimeTrade!',
      `Hi ${name},\n\nThe wait is over! You've just joined a community where knowledge is currency and time is gold. We think you're going to fit right in.\n\nAt TimeTrade, we believe everyone has a superpower. Now, you can trade yours for anything you want to learn!\n\nYou've started with 5 Time Credits - that's 5 hours of anything you want to learn!\n\nWhat's your first move?\n- List a Skill: What are you good at? Post it and start earning!\n- Shop for Skills: Browse the dashboard and find your next obsession.\n- Chat & Connect: Meet cool people who share your interests.\n\nStart exploring the dashboard!\n\nTimeTrade — Skill sharing, simplified.`,
      welcomeEmailTemplate(name)
    );

    res.status(201).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        skills: user.skills,
        timeBalance: user.timeBalance, // starts at 5
        rating: user.rating,
        bio: user.bio,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Login ─────────────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user._id);
    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        skills: user.skills,
        timeBalance: user.timeBalance,
        rating: user.rating,
        bio: user.bio,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── Get current user ─────────────────────────────────────────────────────────
const passwordResetEmailTemplate = (userName, resetLink) => {
  return `
    <div style="background-color: #f9fafb; padding: 50px 20px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
        <div style="background-color: #4f46e5; padding: 30px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 24px;">TimeTrade Password Reset 🔑</h1>
        </div>
        <div style="padding: 40px; color: #1f2937; line-height: 1.6;">
          <p style="font-size: 18px;">Hi ${userName} 👋,</p>
          <p>We received a request to reset the password for your TimeTrade account. No worries—it happens to the best of us! ✨</p>
          <div style="text-align: center; margin: 35px 0;">
            <a href="${resetLink}" style="background-color: #4f46e5; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Reset Your Password 🔒</a>
          </div>
          <p style="font-size: 14px; color: #6b7280; text-align: center;">This link is a "Magic Link" ✨ and will expire in 1 hour. If you didn't request this, you can safely ignore this email.</p>
        </div>
        <div style="background-color: #f3f4f6; padding: 20px; text-align: center; font-size: 12px; color: #9ca3af;">
          © 2026 TimeTrade Team | SRGEC CSE Department ⏱
        </div>
      </div>
    </div>
  `;
};

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Please provide an email address.' });
    }

    const user = await User.findOne({ email }).select('+resetPasswordToken +resetPasswordExpire');
    if (!user) {
      return res.status(404).json({ message: 'User with that email does not exist.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpire = Date.now() + 3600000; // 1 hour
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${clientUrl}/reset-password/${resetToken}`;

    const message = `Hello ${user.name},\n\nWe received a request to reset your password. Click the link below to proceed:\n${resetUrl}\n\nThis link expires in 1 hour. If you didn't request this, ignore this message.`;
    const htmlContent = passwordResetEmailTemplate(user.name, resetUrl);

    console.log('Sending forgot password email to', user.email);
    await sendEmail(user.email, 'TimeTrade Account Recovery', message, htmlContent);

    return res.json({ message: 'Password reset email sent. Check your inbox.' });
  } catch (err) {
    console.error('forgot-password:', err);
    return res.status(500).json({ message: 'Unable to send reset email' });
  }
});

// ── Reset password ───────────────────────────────────────────────────────────
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: 'Please provide a new password.' });
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpire: { $gt: Date.now() },
    }).select('+password +resetPasswordToken +resetPasswordExpire');

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token.' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    return res.json({ message: 'Password reset successful.' });
  } catch (err) {
    console.error('reset-password:', err);
    return res.status(500).json({ message: 'Unable to reset password.' });
  }
});

router.get('/me', protect, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;

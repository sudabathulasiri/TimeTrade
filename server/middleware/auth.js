/**
 * JWT Authentication Middleware
 * Verifies the Bearer token and attaches the decoded user to req.user.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorised – no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'timetrade_secret');
    // Attach full user (without password) to the request
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    next();
  } catch {
    res.status(401).json({ message: 'Token invalid or expired' });
  }
};

module.exports = { protect };

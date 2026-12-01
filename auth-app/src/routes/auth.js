const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { createAuthMiddleware } = require('../middleware/auth');

function createAuthRouter({ jwtSecret, jwtExpiresIn }) {
  const router = express.Router();
  const authenticate = createAuthMiddleware(jwtSecret);
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: 'Too many authentication attempts. Try again later.' }
  });

  router.post('/register', authLimiter, async (req, res, next) => {
    try {
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const password = req.body?.password;
      const issues = [];
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) issues.push('Enter a valid email address');
      if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
        issues.push('Password must be between 8 and 128 characters');
      }
      if (issues.length) return res.status(400).json({ message: 'Please check your details.', details: issues });

      const passwordHash = await bcrypt.hash(password, 10);
      await User.create({ email, passwordHash });
      return res.status(201).json({ message: 'Registration successful. Please log in.' });
    } catch (error) {
      if (error.code === 11000) return res.status(409).json({ message: 'This email is already registered. Please log in.' });
      return next(error);
    }
  });

  router.post('/login', authLimiter, async (req, res, next) => {
    try {
      const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      const password = req.body?.password;
      if (!email || typeof password !== 'string' || password.length > 128) {
        return res.status(400).json({ message: 'Email and password are required.' });
      }

      const user = await User.findOne({ email }).select('+passwordHash');
      const passwordMatches = user && await bcrypt.compare(password, user.passwordHash);
      if (!passwordMatches) return res.status(401).json({ message: 'Invalid email or password.' });

      const token = jwt.sign(
        { userId: user.id },
        jwtSecret,
        { expiresIn: jwtExpiresIn, algorithm: 'HS256' }
      );
      return res.json({ message: 'Login successful.', token, tokenType: 'Bearer', expiresIn: jwtExpiresIn });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/profile', authenticate, async (req, res, next) => {
    try {
      const user = await User.findById(req.userId).select('email');
      if (!user) return res.status(404).json({ message: 'User not found.' });
      return res.json({ message: 'You are viewing a protected profile.', email: user.email });
    } catch (error) {
      return next(error);
    }
  });

  router.post('/logout', (_req, res) => res.json({
    message: 'Logged out. The browser should remove its saved token.'
  }));

  return router;
}

module.exports = { createAuthRouter };

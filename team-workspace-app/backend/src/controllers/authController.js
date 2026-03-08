const User = require('../models/User');
const jwt = require('jsonwebtoken');
const env = require('../config/env');

// Helper to generate JWT
const getSignedJwtToken = (id) => {
  return jwt.sign({ id }, env.jwtSecret, {
    expiresIn: env.jwtExpire,
  });
};

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email }).select('+password');
    if (existingUser) {
      // Allow local/dev environments to recover from previously blocked signups.
      if (process.env.NODE_ENV !== 'production' || !existingUser.isVerified) {
        existingUser.name = name;
        existingUser.password = password;
        existingUser.isVerified = true;
        existingUser.verificationToken = undefined;
        await existingUser.save();

        const token = getSignedJwtToken(existingUser._id);
        return res.status(200).json({
          success: true,
          token,
          user: { _id: existingUser._id, name: existingUser.name, avatar: existingUser.avatar },
        });
      }

      return res.status(409).json({
        success: false,
        error: 'Email is already registered. Please log in.',
      });
    }

    // Create user directly without email verification.
    const user = await User.create({
      name,
      email,
      password,
      isVerified: true,
      verificationToken: undefined,
    });

    const token = getSignedJwtToken(user._id);
    return res.status(201).json({
      success: true,
      token,
      user: { _id: user._id, name: user.name, avatar: user.avatar },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Please provide an email and password' });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // Set user online
    user.isOnline = true;
    await user.save();

    const token = getSignedJwtToken(user._id);

    res.status(200).json({ success: true, token, user: { _id: user._id, name: user.name, avatar: user.avatar } });
  } catch (err) {
    next(err);
  }
};

// @desc    Get current user
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

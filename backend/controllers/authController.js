const User = require('../models/User');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// Helper: check if DB is ready before querying
function checkDB(res) {
  if (mongoose.connection.readyState !== 1) {
    res.status(503).json({
      success: false,
      message: 'Database not connected. Please check your MongoDB connection and restart the server.',
    });
    return false;
  }
  return true;
}

// @desc  Register user
// POST /api/auth/register
const register = async (req, res) => {
  if (!checkDB(res)) return;
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'Please fill all fields' });

    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const user = await User.create({ name, email, password });
    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    const msg = err.message?.includes('buffering') || err.message?.includes('ECONNREFUSED')
      ? 'Database not connected — please start MongoDB and restart the server.'
      : err.message;
    res.status(500).json({ success: false, message: msg });
  }
};

// @desc  Login user
// POST /api/auth/login
const login = async (req, res) => {
  if (!checkDB(res)) return;
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid email or password' });

    res.json({
      success: true,
      token: generateToken(user._id),
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    const msg = err.message?.includes('buffering') || err.message?.includes('ECONNREFUSED')
      ? 'Database not connected — please start MongoDB and restart the server.'
      : err.message;
    res.status(500).json({ success: false, message: msg });
  }
};

// @desc  Get current user
// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

module.exports = { register, login, getMe };


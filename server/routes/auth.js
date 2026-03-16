const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Register
router.post('/register', async (req, res) => {
  console.log('Register request received:', req.body);
  try {
    const { username, email, password, role } = req.body;

    // Validate required fields
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Check if user already exists
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(400).json({ message: 'Username already taken' });
    }

    // Create new user
    const user = new User({
      username,
      email,
      password,
      role,
    });

    await user.save();

    // Create token payload
    const tokenPayload = {
      userId: user._id.toString(),
      role: user.role
    };

    console.log('Creating token with payload:', tokenPayload);

    // Create token
    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Verify token can be decoded
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Verified token payload:', decoded);

    console.log('Registration successful:', {
      userId: user._id.toString(),
      role: user.role
    });

    res.status(201).json({
      token,
      user: {
        userId: user._id.toString(),
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
console.log(req.body)
    // Validate request body
    if (!req.body || !req.body.email || !req.body.password) {
      console.log('Login validation failed: Missing email or password');
      return res.status(400).json({ message: 'Please provide both email and password' });
    }

    const { email, password } = req.body;

    // Find user
  const user = await User.findOne({ email });
    if (!user) {
      console.log('Login failed: User not found');
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log('Login failed: Password mismatch');
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Create token payload
    const tokenPayload = {
      userId: user._id.toString(),
      role: user.role
    };

    console.log('Creating login token with payload:', tokenPayload);

    // Create token
    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Verify token can be decoded
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Verified login token payload:', decoded);

    res.json({
      token,
      user: {
        userId: user._id.toString(),
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;

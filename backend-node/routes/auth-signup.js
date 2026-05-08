const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const router = express.Router();

const ALLOWED_USER_TYPES = ['tenant', 'landlord', 'admin'];

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isDatabaseUnavailable(error) {
  const dbErrorCodes = ['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', '57P01'];
  return dbErrorCodes.includes(error.code);
}

// Signup route
router.post('/signup', async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      user_type,
      first_name,
      last_name,
      phone_number,
      trust_score,
      verified,
    } = req.body;

    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    if (String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }

    if (user_type && !ALLOWED_USER_TYPES.includes(user_type)) {
      return res.status(400).json({ error: 'Invalid user type selected' });
    }

    const safeTrustScore = Number.isFinite(Number(trust_score))
      ? Math.max(0, Math.min(5, Number(trust_score)))
      : 0;

    // Check if user already exists
    const existingUser = await pool.query(
      'SELECT * FROM users WHERE email = $1 OR username = $2',
      [email, username]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'Username or email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user into database
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash, first_name, last_name, phone_number, user_type, trust_score, verified)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, username, email, first_name, last_name, phone_number, user_type, trust_score, verified, created_at`,
      [
        username,
        email,
        hashedPassword,
        first_name || null,
        last_name || null,
        phone_number || null,
        user_type || 'tenant',
        safeTrustScore,
        Boolean(verified),
      ]
    );

    const user = result.rows[0];

    // Generate JWT token
    if (!process.env.JWT_SECRET) {
      console.error('Missing JWT_SECRET in environment');
      return res.status(500).json({ error: 'Server configuration error. Please contact support.' });
    }

    const accessToken = jwt.sign(
      { id: user.id, username: user.username, email: user.email, user_type: user.user_type },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      user,
      accessToken,
    });
  } catch (error) {
    console.error('Signup error:', error);

    if (error.code === '23505') {
      return res.status(409).json({ error: 'Username or email already exists' });
    }

    if (isDatabaseUnavailable(error)) {
      return res.status(503).json({ error: 'Database is temporarily unavailable. Please try again shortly.' });
    }

    return res.status(500).json({ error: 'Unable to complete signup right now. Please try again.' });
  }
});

module.exports = router;

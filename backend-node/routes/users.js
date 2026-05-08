const express = require('express');
const bcrypt = require('bcrypt');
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

// Middleware to authenticate JWT tokens
const { authenticateToken } = require('./auth');

// Get all users (admin only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, username, email, user_type, trust_score, verified, created_at FROM users');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT id, username, email, first_name, last_name, phone_number, avatar_url, user_type, trust_score, verified, created_at FROM users WHERE id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new user (signup)
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, user_type } = req.body;
    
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

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user into database
    const result = await pool.query(
      'INSERT INTO users (username, email, password_hash, user_type) VALUES ($1, $2, $3, $4) RETURNING id, username, email, user_type',
      [username, email, hashedPassword, user_type || 'tenant']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Username or email already exists' });
    }

    if (isDatabaseUnavailable(error)) {
      return res.status(503).json({ error: 'Database is temporarily unavailable. Please try again shortly.' });
    }

    res.status(500).json({ error: 'Unable to register user right now. Please try again.' });
  }
});

// Update user profile
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, phone_number, avatar_url } = req.body;

    const result = await pool.query(
      'UPDATE users SET first_name = $1, last_name = $2, phone_number = $3, avatar_url = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING id, username, email, first_name, last_name, phone_number, avatar_url',
      [first_name, last_name, phone_number, avatar_url, id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update trust score (admin only)
router.put('/:id/trust-score', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { trust_score } = req.body;

    if (trust_score < 0 || trust_score > 5) {
      return res.status(400).json({ error: 'Trust score must be between 0 and 5' });
    }

    const result = await pool.query(
      'UPDATE users SET trust_score = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, username, trust_score',
      [trust_score, id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Verify user account
router.put('/:id/verify', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'UPDATE users SET verified = true, updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING id, username, verified',
      [id]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete user
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

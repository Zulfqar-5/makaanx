const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('./auth');
const router = express.Router();

// Get all properties
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, landlord_id, title, description, address, city, rent_amount, bedrooms, bathrooms, area_sqft, status, created_at FROM properties WHERE status = $1 ORDER BY created_at DESC',
      ['available']
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get property by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM properties WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Property not found' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new property (landlord only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, description, address, city, state, postal_code, country, rent_amount, bedrooms, bathrooms, area_sqft, amenities, available_from } = req.body;
    const landlord_id = req.user.id;

    // Validate required fields
    if (!title || !address || !city || !rent_amount) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      'INSERT INTO properties (landlord_id, title, description, address, city, state, postal_code, country, rent_amount, bedrooms, bathrooms, area_sqft, amenities, available_from) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *',
      [landlord_id, title, description, address, city, state, postal_code, country, rent_amount, bedrooms, bathrooms, area_sqft, JSON.stringify(amenities || []), available_from]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update property
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, rent_amount, bedrooms, bathrooms, status, amenities } = req.body;

    // Verify ownership
    const propertyCheck = await pool.query('SELECT landlord_id FROM properties WHERE id = $1', [id]);
    if (propertyCheck.rows.length === 0) return res.status(404).json({ error: 'Property not found' });
    if (propertyCheck.rows[0].landlord_id !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

    const result = await pool.query(
      'UPDATE properties SET title = COALESCE($1, title), description = COALESCE($2, description), rent_amount = COALESCE($3, rent_amount), bedrooms = COALESCE($4, bedrooms), bathrooms = COALESCE($5, bathrooms), status = COALESCE($6, status), amenities = COALESCE($7, amenities), updated_at = CURRENT_TIMESTAMP WHERE id = $8 RETURNING *',
      [title, description, rent_amount, bedrooms, bathrooms, status, amenities ? JSON.stringify(amenities) : null, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete property
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const propertyCheck = await pool.query('SELECT landlord_id FROM properties WHERE id = $1', [id]);
    if (propertyCheck.rows.length === 0) return res.status(404).json({ error: 'Property not found' });
    if (propertyCheck.rows[0].landlord_id !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

    await pool.query('DELETE FROM properties WHERE id = $1', [id]);
    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search properties
router.get('/search', async (req, res) => {
  try {
    const { city, min_rent, max_rent, bedrooms } = req.query;
    let query = 'SELECT * FROM properties WHERE status = $1';
    const params = ['available'];

    if (city) {
      query += ` AND city ILIKE $${params.length + 1}`;
      params.push(`%${city}%`);
    }
    if (min_rent) {
      query += ` AND rent_amount >= $${params.length + 1}`;
      params.push(min_rent);
    }
    if (max_rent) {
      query += ` AND rent_amount <= $${params.length + 1}`;
      params.push(max_rent);
    }
    if (bedrooms) {
      query += ` AND bedrooms = $${params.length + 1}`;
      params.push(bedrooms);
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const db = require('../db/database');

// Get all public content for landing page
router.get('/content', async (req, res) => {
  try {
    const settingRows = await db.asyncAll('SELECT key, value FROM site_settings');
    const settings = {};
    settingRows.forEach(r => settings[r.key] = r.value);

    const stats = await db.asyncAll('SELECT * FROM stats ORDER BY order_index');
    const activities = await db.asyncAll('SELECT * FROM activities ORDER BY order_index');
    const achievements = await db.asyncAll('SELECT * FROM achievements ORDER BY order_index');
    const gallery = await db.asyncAll('SELECT * FROM gallery ORDER BY order_index');
    const programs = await db.asyncAll('SELECT * FROM programs ORDER BY order_index');

    res.json({ settings, stats, activities, achievements, gallery, programs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Submit contact message
router.post('/messages', async (req, res) => {
  const { name, email, phone, message } = req.body;
  if (!name || !message) return res.status(400).json({ error: 'Name and message required' });

  try {
    await db.asyncRun(
      'INSERT INTO messages (name, email, phone, message) VALUES (?, ?, ?, ?)',
      [name || '', email || '', phone || '', message || '']
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

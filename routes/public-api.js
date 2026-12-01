const express = require('express');
const router = express.Router();
const db = require('../db/database');
const { getYouTubeFeed, DEFAULT_CHANNEL_ID } = require('../utils/youtube');

router.get('/health', (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Get all public content for landing page
router.get('/content', async (req, res) => {
  try {
    const settingRows = await db.asyncAll('SELECT key, value FROM site_settings');
    const settings = {};
    settingRows.forEach(r => { settings[r.key] = r.value; });

    const stats = await db.asyncAll('SELECT * FROM stats ORDER BY order_index, id');
    const schedules = await db.asyncAll('SELECT * FROM schedules ORDER BY order_index, id');
    const activities = await db.asyncAll('SELECT * FROM activities ORDER BY order_index, id');
    const achievements = await db.asyncAll('SELECT * FROM achievements ORDER BY year DESC, order_index, id');
    const gallery = await db.asyncAll('SELECT * FROM gallery ORDER BY order_index, id');
    const programs = await db.asyncAll('SELECT * FROM programs ORDER BY order_index, id');

    res.json({ settings, stats, schedules, activities, achievements, gallery, programs });
  } catch (err) {
    console.error('GET /api/content error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Live YouTube RSS feed (@CoVuaTriTueTre) with resilient fallback
router.get('/youtube', async (req, res) => {
  try {
    const row = await db.asyncGet("SELECT value FROM site_settings WHERE key = 'youtube_channel_id'");
    const channelId = (row && row.value) ? row.value : DEFAULT_CHANNEL_ID;
    const feed = await getYouTubeFeed(channelId, false);
    res.json(feed);
  } catch (err) {
    console.error('GET /api/youtube error:', err);
    res.status(500).json({ error: 'Failed to load YouTube feed' });
  }
});

// Submit contact / trial registration message
router.post('/messages', async (req, res) => {
  const { name, email, phone, program_interest, message } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanPhone = String(phone || '').trim();
  const cleanMsg = String(message || '').trim();

  if (!cleanName || (!cleanMsg && !cleanPhone)) {
    return res.status(400).json({ error: 'Vui lòng nhập họ tên và số điện thoại hoặc lời nhắn' });
  }

  try {
    await db.asyncRun(
      'INSERT INTO messages (name, email, phone, program_interest, message) VALUES (?, ?, ?, ?, ?)',
      [cleanName, String(email || '').trim(), cleanPhone, String(program_interest || '').trim(), cleanMsg || 'Đăng ký tư vấn học thử']
    );
    res.json({ success: true });
  } catch (err) {
    console.error('POST /api/messages error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;

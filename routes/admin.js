const express = require('express');
const router = express.Router();
const db = require('../db/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { requireAdmin } = require('../middleware/auth');
const { getYouTubeFeed, clearYouTubeCache, DEFAULT_CHANNEL_ID } = require('../utils/youtube');

const JWT_SECRET = process.env.JWT_SECRET || 'trituetre_secret';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// ─── AUTH ───────────────────────────────────────────────────────────────────

router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  const user = await db.asyncGet('SELECT * FROM admin_users WHERE username = ?', [username]);
  if (!user || !bcrypt.compareSync(password || '', user.password_hash)) {
    return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu' });
  }
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
  res.cookie('admin_token', token, { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.json({ success: true, token });
});

router.post('/logout', (req, res) => {
  res.clearCookie('admin_token');
  res.json({ success: true });
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({ username: req.admin.username });
});

// ─── SETTINGS ───────────────────────────────────────────────────────────────

router.get('/settings', requireAdmin, async (req, res) => {
  const rows = await db.asyncAll('SELECT key, value FROM site_settings');
  const settings = {};
  rows.forEach(r => { settings[r.key] = r.value; });
  res.json(settings);
});

router.put('/settings', requireAdmin, async (req, res) => {
  for (const [key, value] of Object.entries(req.body || {})) {
    await db.asyncRun(
      'INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)',
      [key, String(value ?? '')]
    );
    if (key === 'youtube_channel_id') clearYouTubeCache();
  }
  res.json({ success: true });
});

// ─── YOUTUBE REFRESH ─────────────────────────────────────────────────────────

router.post('/youtube/refresh', requireAdmin, async (req, res) => {
  const row = await db.asyncGet("SELECT value FROM site_settings WHERE key = 'youtube_channel_id'");
  const channelId = (row && row.value) ? row.value : DEFAULT_CHANNEL_ID;
  const feed = await getYouTubeFeed(channelId, true);
  res.json({ success: true, count: feed.videos.length, source: feed.source, updatedAt: feed.updatedAt });
});

// ─── SCHEDULES ──────────────────────────────────────────────────────────────

router.get('/schedules', requireAdmin, async (req, res) => {
  res.json(await db.asyncAll('SELECT * FROM schedules ORDER BY order_index, id'));
});

router.post('/schedules', requireAdmin, async (req, res) => {
  const { group_type, level_name, elo_range, schedule_text, note, order_index } = req.body || {};
  const result = await db.asyncRun(
    'INSERT INTO schedules (group_type, level_name, elo_range, schedule_text, note, order_index) VALUES (?, ?, ?, ?, ?, ?)',
    [group_type || 'offline', level_name || '', elo_range || '', schedule_text || '', note || '', Number(order_index) || 0]
  );
  res.json({ id: result.lastID });
});

router.put('/schedules/:id', requireAdmin, async (req, res) => {
  const { group_type, level_name, elo_range, schedule_text, note, order_index } = req.body || {};
  await db.asyncRun(
    'UPDATE schedules SET group_type=?, level_name=?, elo_range=?, schedule_text=?, note=?, order_index=? WHERE id=?',
    [group_type || 'offline', level_name || '', elo_range || '', schedule_text || '', note || '', Number(order_index) || 0, req.params.id]
  );
  res.json({ success: true });
});

router.delete('/schedules/:id', requireAdmin, async (req, res) => {
  await db.asyncRun('DELETE FROM schedules WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

// ─── STATS ───────────────────────────────────────────────────────────────────

router.get('/stats', requireAdmin, async (req, res) => {
  res.json(await db.asyncAll('SELECT * FROM stats ORDER BY order_index, id'));
});

router.post('/stats', requireAdmin, async (req, res) => {
  const { label, value, icon, order_index } = req.body || {};
  const result = await db.asyncRun(
    'INSERT INTO stats (label, value, icon, order_index) VALUES (?, ?, ?, ?)',
    [label, value, icon || '🏆', Number(order_index) || 0]
  );
  res.json({ id: result.lastID });
});

router.put('/stats/:id', requireAdmin, async (req, res) => {
  const { label, value, icon, order_index } = req.body || {};
  await db.asyncRun(
    'UPDATE stats SET label=?, value=?, icon=?, order_index=? WHERE id=?',
    [label, value, icon, Number(order_index) || 0, req.params.id]
  );
  res.json({ success: true });
});

router.delete('/stats/:id', requireAdmin, async (req, res) => {
  await db.asyncRun('DELETE FROM stats WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

// ─── ACTIVITIES ──────────────────────────────────────────────────────────────

router.get('/activities', requireAdmin, async (req, res) => {
  res.json(await db.asyncAll('SELECT * FROM activities ORDER BY order_index, id'));
});

router.post('/activities', requireAdmin, async (req, res) => {
  const { title, description, icon, image_url, is_active, order_index } = req.body || {};
  const result = await db.asyncRun(
    'INSERT INTO activities (title, description, icon, image_url, is_active, order_index) VALUES (?, ?, ?, ?, ?, ?)',
    [title, description, icon || '♟️', image_url || null, is_active ? 1 : 0, Number(order_index) || 0]
  );
  res.json({ id: result.lastID });
});

router.put('/activities/:id', requireAdmin, async (req, res) => {
  const { title, description, icon, image_url, is_active, order_index } = req.body || {};
  await db.asyncRun(
    'UPDATE activities SET title=?, description=?, icon=?, image_url=?, is_active=?, order_index=? WHERE id=?',
    [title, description, icon, image_url || null, is_active ? 1 : 0, Number(order_index) || 0, req.params.id]
  );
  res.json({ success: true });
});

router.delete('/activities/:id', requireAdmin, async (req, res) => {
  await db.asyncRun('DELETE FROM activities WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

// ─── ACHIEVEMENTS ────────────────────────────────────────────────────────────

router.get('/achievements', requireAdmin, async (req, res) => {
  res.json(await db.asyncAll('SELECT * FROM achievements ORDER BY year DESC, order_index, id'));
});

router.post('/achievements', requireAdmin, async (req, res) => {
  const { year, title, description, image_url, category, order_index } = req.body || {};
  const result = await db.asyncRun(
    'INSERT INTO achievements (year, title, description, image_url, category, order_index) VALUES (?, ?, ?, ?, ?, ?)',
    [year, title, description, image_url || null, category || 'national', Number(order_index) || 0]
  );
  res.json({ id: result.lastID });
});

router.put('/achievements/:id', requireAdmin, async (req, res) => {
  const { year, title, description, image_url, category, order_index } = req.body || {};
  await db.asyncRun(
    'UPDATE achievements SET year=?, title=?, description=?, image_url=?, category=?, order_index=? WHERE id=?',
    [year, title, description, image_url || null, category, Number(order_index) || 0, req.params.id]
  );
  res.json({ success: true });
});

router.delete('/achievements/:id', requireAdmin, async (req, res) => {
  await db.asyncRun('DELETE FROM achievements WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

// ─── GALLERY ─────────────────────────────────────────────────────────────────

router.get('/gallery', requireAdmin, async (req, res) => {
  res.json(await db.asyncAll('SELECT * FROM gallery ORDER BY order_index, id'));
});

router.post('/gallery/upload', requireAdmin, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const { caption, category, order_index } = req.body || {};
  const imageUrl = `/uploads/${req.file.filename}`;
  const result = await db.asyncRun(
    'INSERT INTO gallery (image_url, caption, category, order_index) VALUES (?, ?, ?, ?)',
    [imageUrl, caption || '', category || 'classes', Number(order_index) || 0]
  );
  res.json({ id: result.lastID, image_url: imageUrl });
});

router.put('/gallery/:id', requireAdmin, async (req, res) => {
  const { caption, category, order_index } = req.body || {};
  await db.asyncRun(
    'UPDATE gallery SET caption=?, category=?, order_index=? WHERE id=?',
    [caption, category, Number(order_index) || 0, req.params.id]
  );
  res.json({ success: true });
});

router.delete('/gallery/:id', requireAdmin, async (req, res) => {
  const item = await db.asyncGet('SELECT * FROM gallery WHERE id=?', [req.params.id]);
  if (item) {
    if (item.image_url && item.image_url.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '..', item.image_url);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    await db.asyncRun('DELETE FROM gallery WHERE id=?', [req.params.id]);
  }
  res.json({ success: true });
});

// ─── PROGRAMS ────────────────────────────────────────────────────────────────

router.get('/programs', requireAdmin, async (req, res) => {
  res.json(await db.asyncAll('SELECT * FROM programs ORDER BY order_index, id'));
});

router.post('/programs', requireAdmin, async (req, res) => {
  const { title, description, icon, status, link_url, badge_text, order_index } = req.body || {};
  const result = await db.asyncRun(
    'INSERT INTO programs (title, description, icon, status, link_url, badge_text, order_index) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [title, description, icon || '📚', status || 'coming_soon', link_url || null, badge_text || 'Sắp ra mắt', Number(order_index) || 0]
  );
  res.json({ id: result.lastID });
});

router.put('/programs/:id', requireAdmin, async (req, res) => {
  const { title, description, icon, status, link_url, badge_text, order_index } = req.body || {};
  await db.asyncRun(
    'UPDATE programs SET title=?, description=?, icon=?, status=?, link_url=?, badge_text=?, order_index=? WHERE id=?',
    [title, description, icon, status, link_url || null, badge_text, Number(order_index) || 0, req.params.id]
  );
  res.json({ success: true });
});

router.delete('/programs/:id', requireAdmin, async (req, res) => {
  await db.asyncRun('DELETE FROM programs WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

// ─── MESSAGES ────────────────────────────────────────────────────────────────

router.get('/messages', requireAdmin, async (req, res) => {
  res.json(await db.asyncAll('SELECT * FROM messages ORDER BY created_at DESC'));
});

router.put('/messages/:id/read', requireAdmin, async (req, res) => {
  await db.asyncRun('UPDATE messages SET is_read=1 WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

router.delete('/messages/:id', requireAdmin, async (req, res) => {
  await db.asyncRun('DELETE FROM messages WHERE id=?', [req.params.id]);
  res.json({ success: true });
});

// ─── IMAGE UPLOAD (generic) ──────────────────────────────────────────────────

router.post('/upload', requireAdmin, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

module.exports = router;

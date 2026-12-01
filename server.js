require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const compression = require('compression');
const helmet = require('helmet');
const migrate = require('./db/migrate');

const publicApiRoutes = require('./routes/public-api');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── MIDDLEWARE ───────────────────────────────────────────────────────────────
app.use(compression());
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Force UTF-8 charset for HTML responses
app.use((req, res, next) => {
  const send = res.send.bind(res);
  res.send = function(body) {
    if (res.getHeader('content-type') && res.getHeader('content-type').includes('text/html')) {
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
    }
    return send(body);
  };
  next();
});

// ─── STATIC FILES ─────────────────────────────────────────────────────────────
app.use('/images', express.static(path.join(__dirname, 'public', 'images'), {
  maxAge: '7d',
}));

app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (filePath.endsWith('.css')) res.setHeader('Content-Type', 'text/css; charset=utf-8');
    if (filePath.endsWith('.js')) res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  }
}));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── API ROUTES ───────────────────────────────────────────────────────────────
app.use('/api', publicApiRoutes);
app.use('/api/admin', adminRoutes);

// ─── SPA FALLBACK ─────────────────────────────────────────────────────────────
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── START ────────────────────────────────────────────────────────────────────
async function start() {
  try {
    await migrate();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🌐 Trí Tuệ Trẻ Royal Chess Portal running on port ${PORT}`);
      console.log(`🔑 Admin dashboard ready at /admin`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();

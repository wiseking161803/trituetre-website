const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'trituetre_secret';

function requireAdmin(req, res, next) {
  const token = req.cookies?.admin_token || req.headers['authorization']?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

module.exports = { requireAdmin };

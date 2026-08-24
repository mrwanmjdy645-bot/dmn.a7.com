const jwt = require('jsonwebtoken');
const db = require('../config/db');

function getCookie(req, name) {
  const cookies = (req.headers.cookie || '').split(';').map((cookie) => cookie.trim());
  const entry = cookies.find((cookie) => cookie.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
}

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader && authHeader.split(' ')[1];
  const token = bearerToken || getCookie(req, 'a7_admin_token');

  if (!token) {
    return res.status(401).json({ message: 'Token missing' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'a7-super-secret');
    const user = db.prepare('SELECT id, email, role, is_active FROM users WHERE id = ?').get(decoded.id);
    if (!user || !user.is_active) {
      return res.status(403).json({ message: 'Account is inactive' });
    }
    req.user = { ...decoded, role: user.role, email: user.email };
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
}

module.exports = { authenticateToken };

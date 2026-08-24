function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Permission denied' });
    }

    return next();
  };
}

function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Not authenticated' });
    if (req.user.role === 'super_admin') return next();
    const db = require('../config/db');
    const granted = db.prepare('SELECT 1 FROM permissions WHERE user_id = ? AND permission = ?').get(req.user.id, permission);
    if (!granted) return res.status(403).json({ message: 'Permission denied' });
    return next();
  };
}

module.exports = { requireRole, requirePermission };

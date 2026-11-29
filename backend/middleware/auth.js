const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verifies the JWT access token
exports.protect = async (req, res, next) => {
  try {
    const h = req.headers.authorization || '';
    if (!h.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authorized, token missing' });
    const decoded = jwt.verify(h.split(' ')[1], process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.id).select('-password -refreshToken');
    if (!user) return res.status(401).json({ message: 'User no longer exists' });
    req.user = user;
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Token invalid or expired' });
  }
};

// RBAC middleware
exports.authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role))
    return res.status(403).json({ message: `Access denied: requires role ${roles.join(' or ')}` });
  next();
};

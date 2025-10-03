// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET;

module.exports = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({ success: false, error: 'Authorization token missing or malformed' });
    }

    const token = parts[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    // attach minimal user info to req.user
    req.user = { id: decoded.sub, username: decoded.username };
    return next();
  } catch (err) {
    console.error('authMiddleware error', err);
    return res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
};

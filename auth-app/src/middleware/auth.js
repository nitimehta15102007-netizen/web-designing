const jwt = require('jsonwebtoken');

function createAuthMiddleware(jwtSecret) {
  return function authenticate(req, res, next) {
    const authHeader = req.get('authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Access denied. Please log in first.' });
    }

    try {
      const token = authHeader.slice('Bearer '.length).trim();
      const claims = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
      if (typeof claims.userId !== 'string') throw new Error('Invalid token subject');
      req.userId = claims.userId;
      return next();
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token. Please log in again.' });
    }
  };
}

module.exports = { createAuthMiddleware };

const jwt = require('jsonwebtoken');

// Protect user routes (Bearer token in Authorization header)
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') && authHeader.split(' ')[1];
  if (!token)
    return res.status(401).json({ success: false, message: 'Not authorized — no token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Reject if the token actually belongs to an admin (role: 'admin')
    // This prevents admin tokens from being used on user-only routes
    if (decoded.role === 'admin')
      return res.status(403).json({ success: false, message: 'Admin cannot use user routes' });
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

// Protect admin routes (admintoken header)
const protectAdmin = (req, res, next) => {
  const token = req.headers.admintoken;
  if (!token)
    return res.status(401).json({ success: false, message: 'Not authorized — admin token missing' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Admin access required' });
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

// Protect doctor routes (dtoken header)
const protectDoctor = (req, res, next) => {
  const token = req.headers.dtoken;
  if (!token)
    return res.status(401).json({ success: false, message: 'Not authorized — doctor token missing' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.docId = decoded.id;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

module.exports = { protect, protectAdmin, protectDoctor };

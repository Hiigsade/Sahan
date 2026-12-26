import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { getJwtSecret, isDbConnected, memoryStore } from '../store.js';

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret);

    let user;
    if (isDbConnected()) {
      user = await User.findById(decoded.userId).select('-passwordHash').lean();
    } else {
      user = memoryStore.users.find((u) => u._id === decoded.userId) || null;
    }

    if (!user) {
      return res.status(401).json({ error: 'Account no longer exists.' });
    }
    req.user = {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      creatorSlug: user.creatorSlug || null
    };
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: '403 Access Denied: Administrator role required.' });
  }
  return next();
}

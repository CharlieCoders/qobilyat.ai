const jwt = require('jsonwebtoken');
const db = require('../db');

function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
}

// Har qanday himoyalangan endpoint uchun: Authorization: Bearer <token>
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Tizimga kirilmagan.' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = db.getUser(payload.email);
    if (!user) return res.status(401).json({ error: 'Foydalanuvchi topilmadi.' });
    req.user = user; // to'liq obyekt (parol bilan) — faqat ichki ishlatish uchun
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Sessiya eskirgan, qaytadan kiring.' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: "Bu bo'lim faqat admin uchun." });
  }
  next();
}

module.exports = { requireAuth, requireAdmin, sanitizeUser };

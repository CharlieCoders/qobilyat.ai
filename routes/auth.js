const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { requireAuth, sanitizeUser } = require('../middleware/auth');

const router = express.Router();

function signToken(email) {
  return jwt.sign({ email: email.toLowerCase() }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, maktab, sinf, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Barcha maydonlarni to'ldiring." });
    }
    if (!email.includes('@')) {
      return res.status(400).json({ error: "Email manzil noto'g'ri." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Parol kamida 6 belgidan iborat bo'lsin." });
    }
    const normEmail = email.trim().toLowerCase();
    if (db.getUser(normEmail)) {
      return res.status(409).json({ error: "Bu email allaqachon ro'yxatdan o'tgan." });
    }
    const hashed = await bcrypt.hash(password, 10);
    const newUser = {
      name: name.trim(),
      email: normEmail,
      maktab: maktab || '',
      sinf: sinf || '',
      password: hashed,
      role: 'student',
      photo: null,
      results: null,
      portfolio: [],
      createdAt: Date.now()
    };
    await db.saveUser(newUser);
    const token = signToken(normEmail);
    res.json({ token, user: sanitizeUser(newUser) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server xatosi. Keyinroq urinib ko\'ring.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Barcha maydonlarni to'ldiring." });
    }
    const normEmail = email.trim().toLowerCase();
    const user = db.getUser(normEmail);
    if (!user) {
      return res.status(404).json({
        error: normEmail === 'admin' ? "Login yoki parol noto'g'ri." : 'Bunday foydalanuvchi topilmadi.'
      });
    }
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({
        error: normEmail === 'admin' ? "Login yoki parol noto'g'ri." : "Parol noto'g'ri."
      });
    }
    const token = signToken(normEmail);
    res.json({ token, user: sanitizeUser(user) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server xatosi. Keyinroq urinib ko\'ring.' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json(sanitizeUser(req.user));
});

module.exports = router;

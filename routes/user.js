const express = require('express');
const db = require('../db');
const { requireAuth, sanitizeUser } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');

const router = express.Router();

router.post('/avatar', requireAuth, uploadAvatar.single('photo'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Rasm fayli topilmadi.' });
    const user = req.user;
    user.photo = `/uploads/avatars/${req.file.filename}`;
    await db.saveUser(user);
    res.json(sanitizeUser(user));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server xatosi.' });
  }
});

module.exports = router;

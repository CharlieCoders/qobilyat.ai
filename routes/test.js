const express = require('express');
const db = require('../db');
const { requireAuth, sanitizeUser } = require('../middleware/auth');

const router = express.Router();

router.post('/submit', requireAuth, async (req, res) => {
  try {
    const { scores, topCategory, topPercent } = req.body;
    if (!scores || !topCategory || typeof topPercent !== 'number') {
      return res.status(400).json({ error: "Test natijalari to'liq emas." });
    }
    const user = req.user;
    user.results = { scores, topCategory, topPercent, date: Date.now() };
    await db.saveUser(user);
    res.json(sanitizeUser(user));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server xatosi.' });
  }
});

module.exports = router;

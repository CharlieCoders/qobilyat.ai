const express = require('express');
const db = require('../db');
const { requireAuth, sanitizeUser } = require('../middleware/auth');
const { uploadPortfolioImage } = require('../middleware/upload');

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  res.json(req.user.portfolio || []);
});

router.post('/', requireAuth, uploadPortfolioImage.single('image'), async (req, res) => {
  try {
    const { type, date, title, description } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Sarlavhani kiriting.' });
    }
    const user = req.user;
    const item = {
      id: 'pf' + Date.now(),
      type: type || 'other',
      date: date ? new Date(date).getTime() : Date.now(),
      title: title.trim(),
      description: (description || '').trim(),
      image: req.file ? `/uploads/portfolio/${req.file.filename}` : null
    };
    user.portfolio = user.portfolio || [];
    user.portfolio.push(item);
    await db.saveUser(user);
    res.json(sanitizeUser(user));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server xatosi.' });
  }
});

router.put('/:id', requireAuth, uploadPortfolioImage.single('image'), async (req, res) => {
  try {
    const user = req.user;
    const item = (user.portfolio || []).find(p => p.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'Yozuv topilmadi.' });
    const { type, date, title, description } = req.body;
    if (title !== undefined) item.title = title.trim();
    if (type !== undefined) item.type = type;
    if (date !== undefined) item.date = new Date(date).getTime();
    if (description !== undefined) item.description = description.trim();
    if (req.file) item.image = `/uploads/portfolio/${req.file.filename}`;
    await db.saveUser(user);
    res.json(sanitizeUser(user));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server xatosi.' });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const user = req.user;
    user.portfolio = (user.portfolio || []).filter(p => p.id !== req.params.id);
    await db.saveUser(user);
    res.json(sanitizeUser(user));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server xatosi.' });
  }
});

module.exports = router;

const express = require('express');
const db = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { uploadAnnFile } = require('../middleware/upload');

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const anns = db.getAnns().sort((a, b) => b.date - a.date);
  res.json(anns);
});

router.post('/', requireAuth, requireAdmin, uploadAnnFile.single('file'), async (req, res) => {
  try {
    const { type, title, text } = req.body;
    if (!title || !title.trim() || !text || !text.trim()) {
      return res.status(400).json({ error: 'Sarlavha va matnni kiriting.' });
    }
    const anns = db.getAnns();
    const ann = {
      id: Date.now(),
      type: type === 'ad' ? 'ad' : 'info',
      title: title.trim(),
      text: text.trim(),
      date: Date.now(),
      fileData: req.file ? `/uploads/announcements/${req.file.filename}` : null,
      fileType: req.file ? req.file.mimetype : null,
      fileName: req.file ? req.file.originalname : null
    };
    anns.push(ann);
    await db.saveAnns(anns);
    res.json(anns.sort((a, b) => b.date - a.date));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server xatosi.' });
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const anns = db.getAnns().filter(a => String(a.id) !== req.params.id);
    await db.saveAnns(anns);
    res.json(anns.sort((a, b) => b.date - a.date));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server xatosi.' });
  }
});

module.exports = router;

const express = require('express');
const db = require('../db');
const { requireAuth, requireAdmin, sanitizeUser } = require('../middleware/auth');

const router = express.Router();

router.get('/users', requireAuth, requireAdmin, (req, res) => {
  const users = Object.values(db.getUsers())
    .filter(u => u.role === 'student')
    .map(sanitizeUser)
    .sort((a, b) => b.createdAt - a.createdAt);
  res.json(users);
});

module.exports = router;

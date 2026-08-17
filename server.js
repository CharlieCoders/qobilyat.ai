require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = require('./db');

if (!process.env.JWT_SECRET) {
  console.error('XATOLIK: .env faylida JWT_SECRET belgilanmagan. .env.example faylidan nusxa oling.');
  process.exit(1);
}

// Birinchi marta ishga tushganda admin foydalanuvchisini avtomatik yaratish
async function seedAdmin() {
  const login = (process.env.ADMIN_LOGIN || 'admin').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'admin2026';
  const existing = db.getUser(login);
  if (!existing) {
    const hashed = await bcrypt.hash(password, 10);
    await db.saveUser({
      name: 'Administrator',
      email: login,
      role: 'admin',
      password: hashed,
      createdAt: Date.now()
    });
    console.log(`Admin foydalanuvchi yaratildi: ${login} / ${password}`);
  }
}

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*'
}));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Yuklangan fayllar (rasm, sertifikat, PDF) statik tarzda ochiladi
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API yo'nalishlari
app.use('/api/auth', require('./routes/auth'));
app.use('/api/test', require('./routes/test'));
app.use('/api/user', require('./routes/user'));
app.use('/api/portfolio', require('./routes/portfolio'));
app.use('/api/announcements', require('./routes/announcements'));
app.use('/api/admin', require('./routes/admin'));

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Agar frontend (index.html) shu serverdan birga xizmat qilinsa,
// uni ./public papkasiga qo'ying — quyidagi qatorlar uni avtomatik serve qiladi.
const PUBLIC_DIR = path.join(__dirname, 'public');
app.use(express.static(PUBLIC_DIR));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'), err => {
    if (err) next();
  });
});

// Xatoliklarni umumiy tutish (masalan multer fayl hajmi xatosi)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(400).json({ error: err.message || 'Noma\'lum xatolik yuz berdi.' });
});

const PORT = process.env.PORT || 4000;
db.ensureFile();
seedAdmin().then(() => {
  app.listen(PORT, () => {
    console.log(`Server ${PORT}-portda ishga tushdi: http://localhost:${PORT}`);
  });
});

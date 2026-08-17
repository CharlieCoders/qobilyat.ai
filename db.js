/**
 * Juda oddiy, hech qanday tashqi DB serveriga muhtoj bo'lmagan
 * JSON-fayl asosidagi ma'lumotlar bazasi qatlami.
 *
 * Har qanday oddiy hosting (Hostinger VPS/Node hosting va h.k.) da
 * ishlaydi, chunki hech qanday native compile yoki alohida DB server
 * talab qilmaydi. Agar kelajakda foydalanuvchilar soni juda ko'payib
 * ketsa, bu qatlamni MySQL/PostgreSQL bilan almashtirish mumkin —
 * qolgan kod (routes/*) faqat shu faylda eksport qilingan funksiyalar
 * bilan ishlaydi.
 */
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const DEFAULT_DATA = {
  users: {},   // email -> user object
  anns: []     // announcements array
};

function ensureFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DATA, null, 2));
  }
}

function readRaw() {
  ensureFile();
  const txt = fs.readFileSync(DB_FILE, 'utf8');
  try {
    return JSON.parse(txt);
  } catch (e) {
    console.error('db.json buzilgan, standart holatga qaytarilmoqda:', e);
    return { ...DEFAULT_DATA };
  }
}

// Barcha yozish amallarini ketma-ket (bitta navbatda) bajarish uchun
// oddiy promise-zanjiri — bir vaqtda bir nechta so'rov kelsa ham
// fayl buzilib qolmasligi uchun.
let writeQueue = Promise.resolve();
function writeRaw(data) {
  writeQueue = writeQueue.then(() => {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  });
  return writeQueue;
}

function getUsers() {
  return readRaw().users;
}
function saveUsers(users) {
  const data = readRaw();
  data.users = users;
  return writeRaw(data);
}
function getUser(email) {
  return getUsers()[(email || '').toLowerCase()] || null;
}
function saveUser(user) {
  const users = getUsers();
  users[user.email.toLowerCase()] = user;
  return saveUsers(users);
}

function getAnns() {
  return readRaw().anns;
}
function saveAnns(anns) {
  const data = readRaw();
  data.anns = anns;
  return writeRaw(data);
}

module.exports = {
  ensureFile,
  getUsers,
  saveUsers,
  getUser,
  saveUser,
  getAnns,
  saveAnns
};

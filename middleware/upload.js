const multer = require('multer');
const path = require('path');
const fs = require('fs');

function makeUploader(subfolder, { maxSizeMB, allowedMimes }) {
  const dir = path.join(__dirname, '..', 'uploads', subfolder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname) || '';
      cb(null, `${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`);
    }
  });

  return multer({
    storage,
    limits: { fileSize: maxSizeMB * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (allowedMimes && !allowedMimes.includes(file.mimetype)) {
        return cb(new Error('Ruxsat etilmagan fayl turi.'));
      }
      cb(null, true);
    }
  });
}

const uploadAvatar = makeUploader('avatars', {
  maxSizeMB: 5,
  allowedMimes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
});

const uploadPortfolioImage = makeUploader('portfolio', {
  maxSizeMB: 5,
  allowedMimes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
});

const uploadAnnFile = makeUploader('announcements', {
  maxSizeMB: 4,
  allowedMimes: ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf']
});

module.exports = { uploadAvatar, uploadPortfolioImage, uploadAnnFile };

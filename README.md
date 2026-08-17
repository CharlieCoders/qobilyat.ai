# Qobiliyat Portfolisi AI — Backend

Bu papka "Qobiliyat Portfolisi AI" (Pop tumani) loyihasi uchun to'liq backend server:
**Node.js + Express + JSON-fayl bazasi (`data/db.json`)**. Hech qanday alohida
DB serveri (MySQL, MongoDB va h.k.) kerak emas — shuning uchun har qanday oddiy
hosting'da (shu jumladan Hostinger'ning Node.js xizmatida) ishlaydi.

Frontend (`public/index.html`) allaqachon shu backend bilan gaplashadigan qilib
sozlangan va shu serverning o'zi tomonidan serve qilinadi — ya'ni **bitta serverni
ishga tushirsangiz, saytning o'zi ham, ma'lumotlar ombori ham ishlab ketadi.**

## Nima o'zgardi?

Asl faylda barcha ma'lumotlar (foydalanuvchilar, testlar, portfolio, e'lonlar)
faqat brauzeringizning `localStorage`'ida saqlanardi — ya'ni har bir o'quvchi
faqat **o'z qurilmasida** ko'rinar edi, boshqa hech kim (hatto admin ham boshqa
qurilmadan) buni ko'ra olmasdi. Endi hammasi serverda, umumiy joyda saqlanadi:

- `data/db.json` — foydalanuvchilar va e'lonlar
- `uploads/` — yuklangan rasm/PDF fayllar (avatar, portfolio rasmlari, e'lon fayllari)

## O'rnatish (lokal kompyuterda sinash uchun)

```bash
cd backend
cp .env.example .env      # so'ng .env faylini oching va JWT_SECRET'ni almashtiring!
npm install
npm start
```

Server `http://localhost:4000` da ishga tushadi va saytning o'zi ham shu manzilda ochiladi.

Standart admin login: **admin** / **admin2026** (birinchi ishga tushganda avtomatik
yaratiladi — `.env` faylidagi `ADMIN_LOGIN` / `ADMIN_PASSWORD` orqali o'zgartirishingiz mumkin).

## Serverga (hostingga) joylash

### 1-variant: Hostinger "Node.js" xizmati / har qanday VPS

1. Ushbu `backend` papkasini butunlay serverga yuklang (FTP, Git yoki fayl menejeri orqali).
2. Serverda: `npm install --production`
3. `.env` faylini yarating (`.env.example`dan nusxa) va:
   - `JWT_SECRET` ni albatta uzun, tasodifiy qatorga almashtiring
     (masalan lokal terminalda: `openssl rand -hex 32`)
   - `ADMIN_PASSWORD` ni ham almashtiring
   - Agar hosting sizga PORT beradigan bo'lsa (masalan cPanel Node.js), uni `PORT`ga yozing
4. Serverni ishga tushiring: `npm start` (yoki hosting panelida "Startup file: server.js" deb ko'rsating)
5. Domeningizni shu Node ilovasiga yo'naltiring (proxy/Passenger sozlamalari — hosting
   qo'llanmasiga qarang, Hostinger'da bu "Node.js" bo'limida avtomatik amalga oshadi).

Shu bilan tugadi — bitta ilova ham saytni, ham API'ni, ham fayllarni xizmat qiladi.

### 2-variant: Frontend va backend alohida joylarda

Agar frontendni (masalan) statik hosting'da, backendni esa boshqa serverda
joylashtirmoqchi bo'lsangiz:

1. `public/index.html` faylini ochib, quyidagi qatorni toping:
   ```js
   const API_BASE = '/api';
   ```
   va uni backend serveringizning to'liq manzili bilan almashtiring, masalan:
   ```js
   const API_BASE = 'https://api.sizning-domeningiz.uz/api';
   ```
2. `.env`dagi `CORS_ORIGIN`ga frontend domeningizni yozing, masalan:
   ```
   CORS_ORIGIN=https://portfolio.sizning-domeningiz.uz
   ```
3. `public/index.html`ni frontend hosting'ga, qolgan hammasini backend serverga joylang.

## Ma'lumotlarni zaxira nusxalash (backup)

Barcha ma'lumot ikkita joyda:
- `data/db.json` — foydalanuvchilar, testlar, e'lonlar (matn ko'rinishida)
- `uploads/` — yuklangan rasm/PDF fayllar

Vaqti-vaqti bilan shu ikki narsani (masalan cron orqali kuniga bir marta)
boshqa joyga (masalan bulutli saqlash) nusxalab turishni tavsiya qilamiz.

## Kelajakda kengaytirish

Foydalanuvchilar soni juda ko'payib ketsa (masalan minglab bir vaqtdagi
so'rovlar), `db.json` faylini haqiqiy DB serveriga (masalan PostgreSQL yoki
MySQL) ko'chirish oson — barcha ma'lumotlar bilan ishlash `db.js` faylida
markazlashtirilgan, shuning uchun faqat shu bitta faylni almashtirish kifoya,
`routes/` papkasidagi kodni o'zgartirish shart emas.

## API endpointlar qisqacha

| Method | Yo'l | Tavsif |
|---|---|---|
| POST | `/api/auth/register` | O'quvchi ro'yxatdan o'tishi |
| POST | `/api/auth/login` | Kirish (o'quvchi yoki admin) |
| GET  | `/api/auth/me` | Joriy foydalanuvchi (token orqali) |
| POST | `/api/test/submit` | Test natijalarini saqlash |
| POST | `/api/user/avatar` | Profil rasmini yuklash |
| GET/POST | `/api/portfolio` | Portfolio ro'yxati / yangi yozuv qo'shish |
| PUT/DELETE | `/api/portfolio/:id` | Yozuvni tahrirlash / o'chirish |
| GET | `/api/announcements` | E'lonlar ro'yxati |
| POST/DELETE | `/api/announcements(/:id)` | E'lon qo'shish / o'chirish (faqat admin) |
| GET | `/api/admin/users` | Barcha o'quvchilar (faqat admin) |

Barcha himoyalangan endpointlar `Authorization: Bearer <token>` sarlavhasini talab qiladi.

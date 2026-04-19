# Doctor Appointment App — Setup Guide

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env — fill in your MongoDB Atlas URI, JWT secret, and admin credentials
npm install
node seedAdmin.js   # Run ONCE to create admin in MongoDB Atlas
npm start
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 🔑 Admin Login Fix

Admin credentials are now stored in **MongoDB Atlas** (not just `.env`).  
This means your friend/collaborator can log in from any machine using the same database.

**One-time setup:**
```bash
cd backend
node seedAdmin.js
```

After this, anyone with access to the same Atlas database can log in with:
- Email: value of `ADMIN_EMAIL` in your `.env`
- Password: value of `ADMIN_PASSWORD` in your `.env`

---

## 🐛 Bugs Fixed

| Bug | Fix |
|-----|-----|
| Data disappears after restart | `dotenv.config()` now uses `__dirname` so `.env` always loads correctly |
| Admin login fails on other machines | Admin stored in MongoDB Atlas, not just `.env` |
| Can't verify DB connection | Server now logs the connected host on startup |

---

## ⚠️ Security Checklist

- [ ] Never commit `.env` to GitHub (already in `.gitignore`)
- [ ] Change your MongoDB Atlas password (rotate it if ever exposed)
- [ ] Set a strong `JWT_SECRET` (32+ random characters)
- [ ] Set a strong `ADMIN_PASSWORD`
- [ ] Share `.env` with collaborators privately (not via chat/email in plain text)

---

## 📁 Project Structure

```
doctor-app/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── middleware/       # Auth & upload middleware
│   ├── uploads/         # Local image uploads
│   ├── server.js        # Entry point
│   ├── seedAdmin.js     # ← Run once to create admin in DB
│   ├── .env             # ← Your secrets (never commit this)
│   └── .env.example     # ← Template to share with team
└── frontend/
    ├── src/
    │   ├── pages/
    │   ├── components/
    │   └── context/
    └── .env             # VITE_BACKEND_URL (empty for local dev)
```

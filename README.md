# 💕 CloseUp — Dating App

A full-stack Tinder-style dating application built with React + Node.js + MongoDB Atlas.

## 🚀 Features
- Swipe Discovery (Like, Dislike, Super Like)
- Real-time Chat with Socket.io
- Location-based Nearby Users (Leaflet Map)
- Shake Discovery
- Full Authentication (Email/Password + OTP Login)
- 2FA with Google Authenticator (TOTP)
- Email Verification after Signup
- Password Reset via Email
- Account Deletion
- Privacy, Notifications, Location & Preference Settings
- Profile View Tracking
- Likes Received Page
- Bug Reporting via Supabase
- 100 Real Indian User Profiles (Seeded)

## 🛠️ Tech Stack
| Layer | Tech |
|-------|------|
| Frontend | React, Vite, Framer Motion, Leaflet |
| Backend | Node.js, Express, Socket.io |
| Database | MongoDB Atlas |
| Auth | JWT, bcryptjs, speakeasy (2FA) |
| Email | Nodemailer (Gmail SMTP) |
| Bug Tracking | Supabase |

## ⚡ Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp apps/backend/.env.example apps/backend/.env
# Fill in MONGODB_URI, JWT_SECRET, SMTP_USER, SMTP_PASS

# 3. Seed 100 Indian profiles
node seed.js

# 4. Start dev servers
npm run dev:backend   # Port 5000
npm run dev:frontend  # Port 5173

# 5. Load Testing
npm run load-test
```

## 🔑 Default Test Account
- **Email**: test@example.com
- **Password**: Password123

## 📮 API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/signup | Register |
| POST | /api/auth/login | Login |
| POST | /api/auth/send-otp | Send OTP |
| POST | /api/auth/verify-otp | Login via OTP |
| POST | /api/auth/verify-email | Verify email link |
| POST | /api/auth/forgot-password | Send reset email |
| POST | /api/auth/reset-password | Reset with token |
| POST | /api/auth/change-password | Change password (auth) |
| GET  | /api/auth/setup-2fa | Get QR code for 2FA |
| POST | /api/auth/enable-2fa | Confirm & enable 2FA |
| POST | /api/auth/disable-2fa | Disable 2FA |
| POST | /api/auth/verify-2fa | Verify TOTP on login |
| DELETE | /api/auth/account | Delete account |

### Users
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/users/me | Get own profile + stats |
| PUT | /api/users/profile | Update profile |
| PUT | /api/users/settings | Update settings |
| GET | /api/users/nearby | Discover nearby users |
| GET | /api/users/likes-received | Who liked me |
| GET | /api/users/profile-views | Who viewed my profile |

## 🔐 Environment Variables
```
PORT=5000
MONGODB_URI=<your_atlas_uri>
JWT_SECRET=<strong_secret>
APP_URL=http://localhost:5173
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=<gmail>
SMTP_PASS=<app_password>
```

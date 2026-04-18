# 🔐 Auth API — JWT Authentication with Refresh Tokens

A production-style authentication REST API built with **Node.js**, **Express**, and **MongoDB**.

## What This Demonstrates
- Secure user registration & login
- Password hashing with **bcrypt** (salt rounds = 12)
- Short-lived **JWT access tokens** (15 min) + long-lived **refresh tokens** (7 days)
- Refresh tokens stored in **httpOnly cookies** (protected from XSS)
- Token stored in DB — can be **invalidated on logout** (unlike stateless JWT alone)
- **Role-based access control** (user / admin)
- Centralized error handling middleware
- Clean MVC folder structure

## Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | None | Create account |
| POST | `/api/auth/login` | None | Login, receive tokens |
| POST | `/api/auth/refresh` | Cookie | Get new access token |
| POST | `/api/auth/logout` | Cookie | Clear tokens |
| GET | `/api/users/me` | Bearer | Get my profile |
| PATCH | `/api/users/me` | Bearer | Update my profile |
| DELETE | `/api/users/me` | Bearer | Delete my account |
| GET | `/health` | None | Server health check |

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secrets

# 3. Run in development
npm run dev

# 4. Run in production
npm start
```

## How to Use

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "albert",
  "email": "albert@example.com",
  "password": "securepass123"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "albert@example.com",
  "password": "securepass123"
}
```
Returns `accessToken`. Save it and send as `Authorization: Bearer <token>` on protected routes.

### Access Protected Route
```http
GET /api/users/me
Authorization: Bearer <your_access_token>
```

### Refresh Access Token (when it expires)
```http
POST /api/auth/refresh
# Refresh token is sent automatically via cookie
```

## Folder Structure
```
src/
├── server.js              # Entry point
├── models/
│   └── user.model.js      # Mongoose schema + password hashing
├── controllers/
│   ├── auth.controller.js # Register, login, refresh, logout
│   └── user.controller.js # Profile CRUD
├── routes/
│   ├── auth.routes.js
│   └── user.routes.js
├── middleware/
│   ├── auth.middleware.js  # protect + restrictTo
│   └── error.middleware.js # Central error handler
└── utils/
    └── token.utils.js      # JWT helpers
```

## Security Highlights
- Passwords never stored in plain text
- Refresh tokens stored in `httpOnly` cookies — invisible to JavaScript
- Access tokens short-lived — limits damage if stolen
- Logout invalidates server-side token — true session termination
- Vague login error messages — don't reveal which field is wrong

// utils/token.utils.js
// Helper functions for creating and verifying JWTs

const jwt = require("jsonwebtoken");

// ─── Generate a short-lived access token ─────────────────────
// Access tokens are sent with every request in the Authorization header.
// They expire quickly (15 min) so a stolen token has limited damage.
const generateAccessToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m" }
  );
};

// ─── Generate a long-lived refresh token ─────────────────────
// Refresh tokens live in an httpOnly cookie (not accessible by JS).
// They're used ONLY to get a new access token when it expires.
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d" }
  );
};

// ─── Verify a token and return the payload ───────────────────
const verifyToken = (token, secret) => {
  return jwt.verify(token, secret);
};

// ─── Send refresh token as a secure httpOnly cookie ──────────
// httpOnly = JS can't read it (protects against XSS attacks)
// secure = only sent over HTTPS in production
// sameSite = protects against CSRF
const sendRefreshTokenCookie = (res, token) => {
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
  });
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  sendRefreshTokenCookie,
};

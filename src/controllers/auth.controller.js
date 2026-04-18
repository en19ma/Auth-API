// controllers/auth.controller.js
// Handles register, login, logout, and token refresh logic

const User = require("../models/user.model");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  sendRefreshTokenCookie,
} = require("../utils/token.utils");

// ─── REGISTER ────────────────────────────────────────────────
// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    // Create user — password is hashed automatically by the model's pre-save hook
    const user = await User.create({ username, email, password });

    // Issue tokens right away so user is logged in immediately after registering
    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Save refresh token to DB so we can invalidate it on logout
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    sendRefreshTokenCookie(res, refreshToken);

    res.status(201).json({
      message: "Account created successfully",
      accessToken,
      user: { id: user._id, username: user.username, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err); // Pass to central error handler
  }
};

// ─── LOGIN ────────────────────────────────────────────────────
// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // Explicitly select password since we used select: false in the model
    const user = await User.findOne({ email }).select("+password +refreshToken");

    if (!user || !(await user.comparePassword(password))) {
      // Intentionally vague — don't tell attackers which field is wrong
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    sendRefreshTokenCookie(res, refreshToken);

    res.json({
      message: "Logged in successfully",
      accessToken,
      user: { id: user._id, username: user.username, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

// ─── REFRESH TOKEN ────────────────────────────────────────────
// POST /api/auth/refresh
// Called automatically by the frontend when access token expires
const refresh = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;

    if (!token) {
      return res.status(401).json({ message: "No refresh token." });
    }

    // Verify the refresh token
    const decoded = verifyToken(token, process.env.JWT_REFRESH_SECRET);

    // Find user and check the token matches what we stored
    const user = await User.findById(decoded.id).select("+refreshToken");

    if (!user || user.refreshToken !== token) {
      return res.status(403).json({ message: "Invalid refresh token." });
    }

    // Issue a fresh access token
    const newAccessToken = generateAccessToken(user._id);

    res.json({ accessToken: newAccessToken });
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(403).json({ message: "Refresh token expired. Please log in again." });
    }
    next(err);
  }
};

// ─── LOGOUT ──────────────────────────────────────────────────
// POST /api/auth/logout
const logout = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;

    if (token) {
      // Remove refresh token from DB — invalidates it server-side
      await User.findOneAndUpdate({ refreshToken: token }, { refreshToken: null });
    }

    // Clear the cookie
    res.clearCookie("refreshToken", { httpOnly: true, sameSite: "strict" });

    res.json({ message: "Logged out successfully." });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, refresh, logout };

// server.js — Entry point for the Auth API
// This file boots up Express, connects to MongoDB, and starts listening

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const { errorHandler } = require("./middleware/error.middleware");

const app = express();

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true }));
app.use(express.json());         // Parse incoming JSON bodies
app.use(cookieParser());         // Parse cookies (used for refresh tokens)

// ─── Routes ──────────────────────────────────────────────────
app.use("/api/auth", authRoutes);   // /api/auth/register, /login, /logout, /refresh
app.use("/api/users", userRoutes);  // /api/users/me (protected)

// Health check — useful for deployment platforms
app.get("/health", (req, res) => res.json({ status: "ok", uptime: process.uptime() }));

// ─── Global Error Handler (must be last middleware) ───────────
app.use(errorHandler);

// ─── Connect to MongoDB, then start server ────────────────────
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Connected to MongoDB");
    app.listen(PORT, () => console.log(`🚀 Auth API running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1); // Exit if DB fails — no point running without it
  });

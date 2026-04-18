// routes/auth.routes.js

const express = require("express");
const router = express.Router();
const { register, login, refresh, logout } = require("../controllers/auth.controller");

// POST /api/auth/register — create account
router.post("/register", register);

// POST /api/auth/login — get tokens
router.post("/login", login);

// POST /api/auth/refresh — exchange refresh token for new access token
router.post("/refresh", refresh);

// POST /api/auth/logout — clear tokens
router.post("/logout", logout);

module.exports = router;

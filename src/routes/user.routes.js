// routes/user.routes.js

const express = require("express");
const router = express.Router();
const { getMe, updateMe, deleteMe } = require("../controllers/user.controller");
const { protect } = require("../middleware/auth.middleware");

// All routes below require a valid access token
router.use(protect);

// GET    /api/users/me — get my profile
// PATCH  /api/users/me — update my profile
// DELETE /api/users/me — delete my account
router.route("/me").get(getMe).patch(updateMe).delete(deleteMe);

module.exports = router;

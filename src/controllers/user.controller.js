// controllers/user.controller.js
// Handles user profile endpoints (all protected)

const User = require("../models/user.model");

// GET /api/users/me — returns the currently logged-in user's profile
const getMe = async (req, res) => {
  // req.user is set by the protect middleware
  res.json({
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt,
    },
  });
};

// PATCH /api/users/me — update username or email
const updateMe = async (req, res, next) => {
  try {
    const { username, email } = req.body;

    // Only allow updating safe fields — not password or role here
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { username, email },
      { new: true, runValidators: true } // Return updated doc and run schema validators
    );

    res.json({ message: "Profile updated.", user: updated });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/users/me — delete own account
const deleteMe = async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    res.clearCookie("refreshToken");
    res.json({ message: "Account deleted." });
  } catch (err) {
    next(err);
  }
};

module.exports = { getMe, updateMe, deleteMe };

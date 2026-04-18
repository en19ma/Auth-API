// middleware/auth.middleware.js
// Protects routes — only lets through requests with a valid access token

const { verifyToken } = require("../utils/token.utils");
const User = require("../models/user.model");

const protect = async (req, res, next) => {
  try {
    // 1. Get token from Authorization header: "Bearer <token>"
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided. Please log in." });
    }

    const token = authHeader.split(" ")[1];

    // 2. Verify the token — throws if expired or tampered with
    const decoded = verifyToken(token, process.env.JWT_ACCESS_SECRET);

    // 3. Check the user still exists in the database
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "User no longer exists." });
    }

    // 4. Attach user to the request so route handlers can use it
    req.user = user;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired. Please refresh." });
    }
    return res.status(401).json({ message: "Invalid token." });
  }
};

// Role-based access — use after protect middleware
// e.g. router.delete("/user/:id", protect, restrictTo("admin"), deleteUser)
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission for this action." });
    }
    next();
  };
};

module.exports = { protect, restrictTo };

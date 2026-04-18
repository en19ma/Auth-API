// middleware/error.middleware.js
// Central error handler — catches all errors thrown in route handlers

const errorHandler = (err, req, res, next) => {
  // Log the full error in development for debugging
  if (process.env.NODE_ENV !== "production") {
    console.error("❌ Error:", err);
  }

  // Mongoose duplicate key (e.g. email/username already exists)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({ message: `${field} already in use.` });
  }

  // Mongoose validation error (e.g. required field missing)
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(", ") });
  }

  // Mongoose bad ObjectId (e.g. /users/not-a-real-id)
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID format." });
  }

  // Default fallback
  res.status(err.statusCode || 500).json({
    message: err.message || "Something went wrong on the server.",
  });
};

module.exports = { errorHandler };

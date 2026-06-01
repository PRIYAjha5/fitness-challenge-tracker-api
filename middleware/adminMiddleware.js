// middleware/adminMiddleware.js
// Restricts access to admin-only routes
// Must be used AFTER the protect middleware (req.user must exist)

/**
 * adminOnly - Middleware to check if the logged-in user is an admin
 *
 * How it works:
 * 1. protect middleware runs first and sets req.user
 * 2. This middleware checks if req.user.role === "admin"
 * 3. If yes, allow access; if no, return 403 Forbidden
 */
const adminOnly = (req, res, next) => {
  // req.user is set by the protect middleware
  if (req.user && req.user.role === "admin") {
    next(); // User is admin, allow access
  } else {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required.",
    });
  }
};

module.exports = { adminOnly };

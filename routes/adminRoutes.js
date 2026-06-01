// routes/adminRoutes.js
// Defines all admin-only API endpoints
// All routes here require: protect (JWT) + adminOnly (role check)

const express = require("express");
const router = express.Router();

// Import controller functions
const {
  getAllUsers,
  getAllChallengesAdmin,
  adminDeleteChallenge,
  getPlatformStats,
  toggleChallengeStatus,
} = require("../controllers/adminController");

// Import middleware
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

// Apply both middlewares to ALL routes in this file
// protect: verifies JWT token
// adminOnly: checks if user role is "admin"
router.use(protect, adminOnly);

// ─── Admin Routes ─────────────────────────────────────────────────────────────

// GET /api/admin/users - View all registered users
router.get("/users", getAllUsers);

// GET /api/admin/stats - Get platform statistics
router.get("/stats", getPlatformStats);

// GET /api/admin/challenges - View all challenges
// (admin sees all, including inactive)
router.get("/challenges", getAllChallengesAdmin);

// DELETE /api/admin/challenges/:id - Delete any challenge
router.delete("/challenges/:id", adminDeleteChallenge);

// PUT /api/admin/challenges/:id/toggle - Toggle challenge active status
router.put("/challenges/:id/toggle", toggleChallengeStatus);

module.exports = router;

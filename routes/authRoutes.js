// routes/authRoutes.js
// Defines all authentication-related API endpoints

const express = require("express");
const router = express.Router();

// Import controller functions
const {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
} = require("../controllers/authController");

// Import middleware
const { protect } = require("../middleware/authMiddleware");
const { validateRegister, validateLogin } = require("../middleware/validateMiddleware");

// ─── Auth Routes ──────────────────────────────────────────────────────────────

// POST /api/auth/register - Register a new user
// validateRegister runs first to check inputs, then registerUser handles the logic
router.post("/register", validateRegister, registerUser);

// POST /api/auth/login - Login and get JWT token
router.post("/login", validateLogin, loginUser);

// GET /api/auth/profile - Get logged-in user's profile (protected)
// protect middleware verifies the JWT token before allowing access
router.get("/profile", protect, getUserProfile);

// PUT /api/auth/profile - Update logged-in user's profile (protected)
router.put("/profile", protect, updateUserProfile);

module.exports = router;

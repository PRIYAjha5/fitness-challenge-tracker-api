// routes/progressRoutes.js
// Defines all progress tracking API endpoints

const express = require("express");
const router = express.Router();

// Import controller functions
const {
  addProgress,
  updateProgress,
  getUserProgress,
  markChallengeCompleted,
} = require("../controllers/progressController");

// Import middleware
const { protect } = require("../middleware/authMiddleware");
const { validateProgress } = require("../middleware/validateMiddleware");

// ─── Progress Routes ──────────────────────────────────────────────────────────

// POST /api/progress - Log new daily progress (protected)
router.post("/", protect, validateProgress, addProgress);

// GET /api/progress/user/:userId - Get all progress for a specific user (protected)
router.get("/user/:userId", protect, getUserProgress);

// IMPORTANT: /complete must be defined BEFORE /:id
// Otherwise Express matches "complete" as the :id parameter

// PUT /api/progress/:id/complete - Mark challenge as completed (protected)
router.put("/:id/complete", protect, markChallengeCompleted);

// PUT /api/progress/:id - Update a progress entry (protected)
router.put("/:id", protect, updateProgress);

module.exports = router;

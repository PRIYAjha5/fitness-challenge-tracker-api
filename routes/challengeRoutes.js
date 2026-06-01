// routes/challengeRoutes.js
// Defines all fitness challenge API endpoints

const express = require("express");
const router = express.Router();

// Import controller functions
const {
  createChallenge,
  getAllChallenges,
  getChallengeById,
  updateChallenge,
  deleteChallenge,
  joinChallenge,
  getLeaderboard,
} = require("../controllers/challengeController");

// Import middleware
const { protect } = require("../middleware/authMiddleware");
const { validateChallenge } = require("../middleware/validateMiddleware");

// ─── Challenge Routes ─────────────────────────────────────────────────────────

// IMPORTANT: /leaderboard must be defined BEFORE /:id
// Otherwise Express would treat "leaderboard" as an :id parameter

// GET /api/challenges/leaderboard - Get top users ranked by points
router.get("/leaderboard", getLeaderboard);

// GET /api/challenges - Get all challenges (with filter, search, pagination)
// POST /api/challenges - Create a new challenge (protected)
router
  .route("/")
  .get(getAllChallenges)
  .post(protect, validateChallenge, createChallenge);

// GET /api/challenges/:id - Get single challenge
// PUT /api/challenges/:id - Update challenge (protected)
// DELETE /api/challenges/:id - Delete challenge (protected)
router
  .route("/:id")
  .get(getChallengeById)
  .put(protect, updateChallenge)
  .delete(protect, deleteChallenge);

// POST /api/challenges/:id/join - Join a challenge (protected)
router.post("/:id/join", protect, joinChallenge);

module.exports = router;

// controllers/progressController.js
// Handles daily progress tracking for fitness challenges

const Progress = require("../models/Progress");
const Challenge = require("../models/Challenge");
const User = require("../models/User");

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Add daily progress for a challenge
// @route   POST /api/progress
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const addProgress = async (req, res) => {
  try {
    const { challengeId, completedValue, date, notes } = req.body;

    // Verify the challenge exists
    const challenge = await Challenge.findById(challengeId);
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    // Check if the user has joined this challenge
    const hasJoined = challenge.participants.includes(req.user._id);
    if (!hasJoined) {
      return res.status(400).json({
        success: false,
        message: "You must join this challenge before logging progress",
      });
    }

    // ─── Calculate points earned ───────────────────────────────────────────
    // Points formula: (completedValue / target) * 100, capped at 100 per entry
    const completionPercentage = (completedValue / challenge.target) * 100;
    const pointsEarned = Math.min(Math.round(completionPercentage), 100);

    // Determine status based on completion
    const status = completedValue >= challenge.target ? "Completed" : "In Progress";

    // Create the progress entry
    const progress = await Progress.create({
      userId: req.user._id,
      challengeId,
      completedValue,
      date: date || Date.now(),
      status,
      pointsEarned,
      notes,
    });

    // Update user's total points
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { totalPoints: pointsEarned }, // $inc increments the value
    });

    // Calculate completion percentage for response
    const completionPct = Math.min(
      Math.round((completedValue / challenge.target) * 100),
      100
    );

    res.status(201).json({
      success: true,
      message: "Progress logged successfully",
      data: {
        ...progress.toObject(),
        completionPercentage: completionPct,
        challengeTarget: challenge.target,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error logging progress",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update a progress entry
// @route   PUT /api/progress/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const updateProgress = async (req, res) => {
  try {
    const progress = await Progress.findById(req.params.id);

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: "Progress entry not found",
      });
    }

    // Only the owner of this progress entry can update it
    if (progress.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this progress entry",
      });
    }

    const { completedValue, notes } = req.body;

    // Get the challenge to recalculate points
    const challenge = await Challenge.findById(progress.challengeId);

    // Guard: challenge may have been deleted
    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Associated challenge not found",
      });
    }

    // Recalculate points if completedValue is being updated
    let pointsDiff = 0;
    if (completedValue !== undefined) {
      const newPoints = Math.min(
        Math.round((completedValue / challenge.target) * 100),
        100
      );
      pointsDiff = newPoints - progress.pointsEarned; // difference to add/subtract

      progress.completedValue = completedValue;
      progress.pointsEarned = newPoints;
      progress.status = completedValue >= challenge.target ? "Completed" : "In Progress";
    }

    if (notes !== undefined) progress.notes = notes;

    const updatedProgress = await progress.save();

    // Adjust user's total points by the difference
    if (pointsDiff !== 0) {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { totalPoints: pointsDiff },
      });
    }

    res.status(200).json({
      success: true,
      message: "Progress updated successfully",
      data: updatedProgress,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error updating progress",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all progress entries for a specific user
// @route   GET /api/progress/user/:userId
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const getUserProgress = async (req, res) => {
  try {
    // Users can only view their own progress (unless admin)
    if (
      req.params.userId !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to view this user's progress",
      });
    }

    const progressList = await Progress.find({ userId: req.params.userId })
      .populate("challengeId", "title category target duration") // get challenge details
      .sort("-date"); // newest first

    // Calculate summary statistics
    const totalPoints = progressList.reduce((sum, p) => sum + p.pointsEarned, 0);
    const completedCount = progressList.filter((p) => p.status === "Completed").length;

    res.status(200).json({
      success: true,
      message: "User progress fetched successfully",
      data: progressList,
      summary: {
        totalEntries: progressList.length,
        totalPointsEarned: totalPoints,
        completedChallenges: completedCount,
        inProgressChallenges: progressList.length - completedCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error fetching user progress",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Mark a challenge as completed for the logged-in user
// @route   PUT /api/progress/:id/complete
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const markChallengeCompleted = async (req, res) => {
  try {
    const progress = await Progress.findById(req.params.id);

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: "Progress entry not found",
      });
    }

    // Only the owner can mark their progress as completed
    if (progress.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this progress entry",
      });
    }

    if (progress.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "This challenge is already marked as completed",
      });
    }

    // Award bonus points for completing the challenge
    const bonusPoints = 50;
    progress.status = "Completed";
    progress.pointsEarned += bonusPoints;
    await progress.save();

    // Add bonus points to user's total
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { totalPoints: bonusPoints },
    });

    res.status(200).json({
      success: true,
      message: `Challenge marked as completed! You earned ${bonusPoints} bonus points.`,
      data: progress,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error marking challenge as completed",
      error: error.message,
    });
  }
};

module.exports = { addProgress, updateProgress, getUserProgress, markChallengeCompleted };

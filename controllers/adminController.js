// controllers/adminController.js
// Admin-only operations: view users, manage challenges

const User = require("../models/User");
const Challenge = require("../models/Challenge");
const Progress = require("../models/Progress");

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all registered users
// @route   GET /api/admin/users
// @access  Admin only
// ─────────────────────────────────────────────────────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get all users, excluding passwords
    const users = await User.find()
      .select("-password")
      .sort("-createdAt")
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments();

    res.status(200).json({
      success: true,
      message: "All users fetched successfully",
      data: users,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error fetching users",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all challenges (including inactive ones)
// @route   GET /api/admin/challenges
// @access  Admin only
// ─────────────────────────────────────────────────────────────────────────────
const getAllChallengesAdmin = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Admin can see ALL challenges including inactive ones
    const challenges = await Challenge.find()
      .populate("createdBy", "name email")
      .sort("-createdAt")
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Challenge.countDocuments();

    res.status(200).json({
      success: true,
      message: "All challenges fetched successfully",
      data: challenges,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error fetching challenges",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Admin delete any challenge (inappropriate content removal)
// @route   DELETE /api/admin/challenges/:id
// @access  Admin only
// ─────────────────────────────────────────────────────────────────────────────
const adminDeleteChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    await challenge.deleteOne();

    // Also remove all progress records for this challenge
    const deletedProgress = await Progress.deleteMany({ challengeId: req.params.id });

    res.status(200).json({
      success: true,
      message: "Challenge deleted by admin successfully",
      data: {
        deletedChallenge: challenge.title,
        progressRecordsRemoved: deletedProgress.deletedCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error deleting challenge",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get platform statistics (dashboard overview)
// @route   GET /api/admin/stats
// @access  Admin only
// ─────────────────────────────────────────────────────────────────────────────
const getPlatformStats = async (req, res) => {
  try {
    // Run all count queries in parallel for efficiency
    const [totalUsers, totalChallenges, totalProgress, completedProgress] =
      await Promise.all([
        User.countDocuments(),
        Challenge.countDocuments(),
        Progress.countDocuments(),
        Progress.countDocuments({ status: "Completed" }),
      ]);

    // Get top 5 users by points
    const topUsers = await User.find()
      .select("name email totalPoints fitnessGoal")
      .sort("-totalPoints")
      .limit(5);

    // Get most popular challenges (by participant count)
    const popularChallenges = await Challenge.aggregate([
      {
        $project: {
          title: 1,
          category: 1,
          participantCount: { $size: "$participants" },
        },
      },
      { $sort: { participantCount: -1 } },
      { $limit: 5 },
    ]);

    res.status(200).json({
      success: true,
      message: "Platform statistics fetched successfully",
      data: {
        overview: {
          totalUsers,
          totalChallenges,
          totalProgressEntries: totalProgress,
          completedChallenges: completedProgress,
          completionRate:
            totalProgress > 0
              ? `${Math.round((completedProgress / totalProgress) * 100)}%`
              : "0%",
        },
        topUsers,
        popularChallenges,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error fetching stats",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Toggle challenge active/inactive status
// @route   PUT /api/admin/challenges/:id/toggle
// @access  Admin only
// ─────────────────────────────────────────────────────────────────────────────
const toggleChallengeStatus = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    // Toggle the isActive field
    challenge.isActive = !challenge.isActive;
    await challenge.save();

    res.status(200).json({
      success: true,
      message: `Challenge ${challenge.isActive ? "activated" : "deactivated"} successfully`,
      data: {
        challengeId: challenge._id,
        title: challenge.title,
        isActive: challenge.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error toggling challenge status",
      error: error.message,
    });
  }
};

module.exports = {
  getAllUsers,
  getAllChallengesAdmin,
  adminDeleteChallenge,
  getPlatformStats,
  toggleChallengeStatus,
};

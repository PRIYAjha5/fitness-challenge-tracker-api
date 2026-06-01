// controllers/challengeController.js
// Handles all fitness challenge CRUD operations and join functionality

const Challenge = require("../models/Challenge");
const Progress = require("../models/Progress");

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create a new fitness challenge
// @route   POST /api/challenges
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const createChallenge = async (req, res) => {
  try {
    const { title, description, category, target, duration, startDate, endDate } = req.body;

    // Create challenge and set createdBy to the logged-in user's ID
    const challenge = await Challenge.create({
      title,
      description,
      category,
      target,
      duration,
      startDate,
      endDate,
      createdBy: req.user._id, // from protect middleware
    });

    res.status(201).json({
      success: true,
      message: "Challenge created successfully",
      data: challenge,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error creating challenge",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all challenges with filtering, sorting, search, and pagination
// @route   GET /api/challenges
// @access  Public
// Query params: category, search, page, limit, sort
// ─────────────────────────────────────────────────────────────────────────────
const getAllChallenges = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 10, sort = "-createdAt" } = req.query;

    // Build the filter object dynamically
    let filter = { isActive: true };

    // Filter by category if provided
    if (category) {
      filter.category = category;
    }

    // Search by title (case-insensitive regex search)
    if (search) {
      filter.title = { $regex: search, $options: "i" };
    }

    // Calculate how many documents to skip for pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute the query with filter, sort, skip, and limit
    const challenges = await Challenge.find(filter)
      .populate("createdBy", "name email") // replace createdBy ID with user's name and email
      .sort(sort) // default: newest first
      .skip(skip)
      .limit(parseInt(limit));

    // Count total matching documents for pagination info
    const total = await Challenge.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: "Challenges fetched successfully",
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
// @desc    Get a single challenge by ID
// @route   GET /api/challenges/:id
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const getChallengeById = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("participants", "name email totalPoints");

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Challenge fetched successfully",
      data: challenge,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error fetching challenge",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update a challenge (only by creator or admin)
// @route   PUT /api/challenges/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const updateChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    // Only the creator or an admin can update the challenge
    if (
      challenge.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this challenge",
      });
    }

    // Update the challenge with new data
    const updatedChallenge = await Challenge.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true } // return updated doc and run schema validators
    );

    res.status(200).json({
      success: true,
      message: "Challenge updated successfully",
      data: updatedChallenge,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error updating challenge",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete a challenge (only by creator or admin)
// @route   DELETE /api/challenges/:id
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const deleteChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    // Only the creator or an admin can delete the challenge
    if (
      challenge.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this challenge",
      });
    }

    await challenge.deleteOne();

    // Also delete all progress records related to this challenge
    await Progress.deleteMany({ challengeId: req.params.id });

    res.status(200).json({
      success: true,
      message: "Challenge deleted successfully",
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
// @desc    Join a challenge
// @route   POST /api/challenges/:id/join
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const joinChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      return res.status(404).json({
        success: false,
        message: "Challenge not found",
      });
    }

    // Check if user already joined this challenge
    const alreadyJoined = challenge.participants.includes(req.user._id);
    if (alreadyJoined) {
      return res.status(400).json({
        success: false,
        message: "You have already joined this challenge",
      });
    }

    // Add user to participants array
    challenge.participants.push(req.user._id);
    await challenge.save();

    res.status(200).json({
      success: true,
      message: "Successfully joined the challenge",
      data: {
        challengeId: challenge._id,
        title: challenge.title,
        participantCount: challenge.participants.length,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error joining challenge",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get leaderboard - top users ranked by total points
// @route   GET /api/challenges/leaderboard
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const getLeaderboard = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    // Aggregate progress data to calculate total points per user
    const leaderboard = await Progress.aggregate([
      // Step 1: Group by userId and sum their points
      {
        $group: {
          _id: "$userId",
          totalPoints: { $sum: "$pointsEarned" },
          completedChallenges: {
            $sum: { $cond: [{ $eq: ["$status", "Completed"] }, 1, 0] },
          },
          totalEntries: { $sum: 1 },
        },
      },
      // Step 2: Sort by totalPoints descending (highest first)
      { $sort: { totalPoints: -1 } },
      // Step 3: Limit results
      { $limit: parseInt(limit) },
      // Step 4: Join with User collection to get user details
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userDetails",
        },
      },
      // Step 5: Flatten the userDetails array
      { $unwind: "$userDetails" },
      // Step 6: Shape the output
      {
        $project: {
          _id: 0,
          userId: "$_id",
          name: "$userDetails.name",
          email: "$userDetails.email",
          fitnessGoal: "$userDetails.fitnessGoal",
          totalPoints: 1,
          completedChallenges: 1,
          totalEntries: 1,
        },
      },
    ]);

    // Add rank numbers to each entry
    const rankedLeaderboard = leaderboard.map((entry, index) => ({
      rank: index + 1,
      ...entry,
    }));

    res.status(200).json({
      success: true,
      message: "Leaderboard fetched successfully",
      data: rankedLeaderboard,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error fetching leaderboard",
      error: error.message,
    });
  }
};

module.exports = {
  createChallenge,
  getAllChallenges,
  getChallengeById,
  updateChallenge,
  deleteChallenge,
  joinChallenge,
  getLeaderboard,
};

// models/Challenge.js
// Mongoose schema and model for the Challenge collection

const mongoose = require("mongoose");

// Define the Challenge Schema
const challengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Challenge title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    description: {
      type: String,
      required: [true, "Challenge description is required"],
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Running", "Cycling", "Gym", "Yoga", "Steps", "Swimming", "Other"],
    },

    // Target value to achieve (e.g., 100 km, 10000 steps)
    target: {
      type: Number,
      required: [true, "Target value is required"],
      min: [1, "Target must be a positive number"],
    },

    // Duration in days
    duration: {
      type: Number,
      required: [true, "Duration is required"],
      min: [1, "Duration must be at least 1 day"],
    },

    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },

    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },

    // Reference to the User who created this challenge
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // references the User model
      required: true,
    },

    // Array of user IDs who joined this challenge
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

// ─── Virtual Field: Number of participants ────────────────────────────────────
// Virtual fields are not stored in DB but computed on the fly
challengeSchema.virtual("participantCount").get(function () {
  return this.participants.length;
});

// ─── Index for search and filter performance ──────────────────────────────────
challengeSchema.index({ title: "text", description: "text" }); // enables text search
challengeSchema.index({ category: 1 }); // faster category filtering

// Create and export the Challenge model
const Challenge = mongoose.model("Challenge", challengeSchema);
module.exports = Challenge;

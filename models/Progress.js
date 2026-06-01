// models/Progress.js
// Mongoose schema and model for tracking daily progress on challenges

const mongoose = require("mongoose");

// Define the Progress Schema
const progressSchema = new mongoose.Schema(
  {
    // Reference to the user who logged this progress
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },

    // Reference to the challenge this progress belongs to
    challengeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Challenge",
      required: [true, "Challenge ID is required"],
    },

    // How much the user completed (e.g., 5 km out of 10 km target)
    completedValue: {
      type: Number,
      required: [true, "Completed value is required"],
      min: [0.1, "Completed value must be positive"],
    },

    // Date of this progress entry
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
    },

    // Current status of the challenge for this user
    status: {
      type: String,
      enum: ["In Progress", "Completed"],
      default: "In Progress",
    },

    // Points earned for this progress entry
    pointsEarned: {
      type: Number,
      default: 0,
    },

    // Optional notes about the progress
    notes: {
      type: String,
      maxlength: [200, "Notes cannot exceed 200 characters"],
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

// ─── Index for faster queries ─────────────────────────────────────────────────
progressSchema.index({ userId: 1, challengeId: 1 }); // compound index for user+challenge queries

// Create and export the Progress model
const Progress = mongoose.model("Progress", progressSchema);
module.exports = Progress;

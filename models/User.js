// models/User.js
// Mongoose schema and model for the User collection

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Define the User Schema
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true, // removes extra whitespace
      minlength: [2, "Name must be at least 2 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true, // no two users can have the same email
      lowercase: true, // store email in lowercase
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please enter a valid email",
      ],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // password won't be returned in queries by default
    },

    age: {
      type: Number,
      min: [10, "Age must be at least 10"],
      max: [100, "Age must be less than 100"],
    },

    fitnessGoal: {
      type: String,
      enum: ["Weight Loss", "Muscle Gain", "Endurance", "Flexibility", "General Fitness"],
      default: "General Fitness",
    },

    role: {
      type: String,
      enum: ["user", "admin"], // only these two values are allowed
      default: "user",
    },

    totalPoints: {
      type: Number,
      default: 0, // new users start with 0 points
    },
  },
  {
    timestamps: true, // automatically adds createdAt and updatedAt fields
  }
);

// ─── Pre-save Hook: Hash password before saving ───────────────────────────────
// This runs automatically before every .save() call
userSchema.pre("save", async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified("password")) {
    return next();
  }

  // Generate a salt (random string) with 10 rounds of complexity
  const salt = await bcrypt.genSalt(10);

  // Hash the password using the salt
  this.password = await bcrypt.hash(this.password, salt);

  next(); // continue to save
});

// ─── Instance Method: Compare entered password with hashed password ───────────
// Used during login to verify the password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Create and export the User model
const User = mongoose.model("User", userSchema);
module.exports = User;

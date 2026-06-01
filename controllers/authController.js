// controllers/authController.js
// Handles all authentication logic: register, login, get profile

const User = require("../models/User");
const generateToken = require("../utils/generateToken");

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public (no token needed)
// ─────────────────────────────────────────────────────────────────────────────
const registerUser = async (req, res) => {
  try {
    const { name, email, password, age, fitnessGoal } = req.body;

    // Check if a user with this email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email already exists",
      });
    }

    // Create the new user (password will be hashed by the pre-save hook in User model)
    const user = await User.create({
      name,
      email,
      password,
      age,
      fitnessGoal,
    });

    // Generate JWT token for the new user
    const token = generateToken(user._id);

    // Send success response with user data and token
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        fitnessGoal: user.fitnessGoal,
        role: user.role,
        totalPoints: user.totalPoints,
        token, // JWT token for future authenticated requests
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error during registration",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Login user and return JWT token
// @route   POST /api/auth/login
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email — we need to explicitly select password since it's hidden by default
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Compare entered password with the hashed password in the database
    const isPasswordMatch = await user.matchPassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate JWT token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        age: user.age,
        fitnessGoal: user.fitnessGoal,
        role: user.role,
        totalPoints: user.totalPoints,
        token,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error during login",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get logged-in user's profile
// @route   GET /api/auth/profile
// @access  Private (requires JWT token)
// ─────────────────────────────────────────────────────────────────────────────
const getUserProfile = async (req, res) => {
  try {
    // req.user is set by the protect middleware after verifying the JWT token
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile fetched successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error fetching profile",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update logged-in user's profile
// @route   PUT /api/auth/profile
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update only the fields that were sent in the request
    if (req.body.name !== undefined) user.name = req.body.name;
    if (req.body.age !== undefined) user.age = req.body.age;
    if (req.body.fitnessGoal !== undefined) user.fitnessGoal = req.body.fitnessGoal;

    // If user wants to update password
    if (req.body.password) {
      user.password = req.body.password; // pre-save hook will hash it
    }

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        age: updatedUser.age,
        fitnessGoal: updatedUser.fitnessGoal,
        role: updatedUser.role,
        totalPoints: updatedUser.totalPoints,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error updating profile",
      error: error.message,
    });
  }
};

module.exports = { registerUser, loginUser, getUserProfile, updateUserProfile };

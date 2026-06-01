// server.js
// Main entry point for the Fitness Challenge Tracker API
// This file sets up Express, connects to MongoDB, and starts the server

// ─── Load environment variables FIRST (before anything else) ─────────────────
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

// Import database connection function
const connectDB = require("./config/db");

// Import all route files
const authRoutes = require("./routes/authRoutes");
const challengeRoutes = require("./routes/challengeRoutes");
const progressRoutes = require("./routes/progressRoutes");
const adminRoutes = require("./routes/adminRoutes");

// Import error handling middleware
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

// ─── Connect to MongoDB Atlas ─────────────────────────────────────────────────
connectDB();

// ─── Initialize Express App ───────────────────────────────────────────────────
const app = express();

// ─── Built-in Middleware ──────────────────────────────────────────────────────

// Parse incoming JSON request bodies
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// ─── Third-party Middleware ───────────────────────────────────────────────────

// CORS: Allow requests from any origin (configure for production)
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Morgan: HTTP request logger
// "dev" format: colored output showing method, URL, status, response time
app.use(morgan("dev"));

// ─── API Routes ───────────────────────────────────────────────────────────────

// Health check route - useful for deployment platforms to verify the server is running
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🏋️ Fitness Challenge Tracker API is running!",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      challenges: "/api/challenges",
      progress: "/api/progress",
      admin: "/api/admin",
    },
  });
});

// Mount route handlers at their respective base paths
app.use("/api/auth", authRoutes);           // Authentication routes
app.use("/api/challenges", challengeRoutes); // Challenge CRUD routes
app.use("/api/progress", progressRoutes);   // Progress tracking routes
app.use("/api/admin", adminRoutes);         // Admin management routes

// ─── Error Handling Middleware ────────────────────────────────────────────────
// These MUST be after all routes

// Handle 404 - Route not found
app.use(notFound);

// Global error handler - catches all errors passed via next(error)
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n🚀 Server running in ${process.env.NODE_ENV || "development"} mode`);
  console.log(`📡 Listening on port ${PORT}`);
  console.log(`🌐 URL: http://localhost:${PORT}\n`);
});

// Export app for testing purposes
module.exports = app;

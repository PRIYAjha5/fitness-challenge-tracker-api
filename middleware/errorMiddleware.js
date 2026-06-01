// middleware/errorMiddleware.js
// Global error handling middleware for the entire application

/**
 * notFound - Handles requests to routes that don't exist (404)
 * This middleware runs when no route matches the request
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error); // pass the error to the errorHandler below
};

/**
 * errorHandler - Global error handler
 * Express recognizes this as an error handler because it has 4 parameters (err, req, res, next)
 * Any error passed via next(error) lands here
 */
const errorHandler = (err, req, res, next) => {
  // Sometimes the status code is still 200 even on error, so we default to 500
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // ─── Handle specific Mongoose errors ──────────────────────────────────────

  // CastError: Invalid MongoDB ObjectId (e.g., /api/challenges/invalid-id)
  if (err.name === "CastError" && err.kind === "ObjectId") {
    statusCode = 404;
    message = "Resource not found (invalid ID format)";
  }

  // ValidationError: Mongoose schema validation failed
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
  }

  // Duplicate key error (e.g., email already exists)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists. Please use a different ${field}.`;
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token has expired, please login again";
  }

  // Send the error response
  res.status(statusCode).json({
    success: false,
    message,
    // Show stack trace only in development mode (not in production)
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

module.exports = { notFound, errorHandler };

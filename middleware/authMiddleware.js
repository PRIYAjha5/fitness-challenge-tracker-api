// middleware/authMiddleware.js
// Protects routes by verifying the JWT token sent in the request header

const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * protect - Middleware to verify JWT and attach user to request
 *
 * How it works:
 * 1. Client sends request with header: Authorization: Bearer <token>
 * 2. We extract the token from the header
 * 3. We verify the token using our JWT_SECRET
 * 4. We find the user from the decoded token's id
 * 5. We attach the user to req.user so controllers can use it
 */
const protect = async (req, res, next) => {
  let token;

  // Check if Authorization header exists and starts with "Bearer"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Extract token from "Bearer <token>" → get the part after "Bearer "
      token = req.headers.authorization.split(" ")[1];

      // Verify the token using the secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find the user by id stored in the token (exclude password field)
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "User not found, authorization denied",
        });
      }

      return next(); // Token is valid, proceed to the next middleware/controller
    } catch (error) {
      console.error("Token verification failed:", error.message);
      return res.status(401).json({
        success: false,
        message: "Not authorized, token failed",
      });
    }
  }

  // If no token was found in the header
  return res.status(401).json({
    success: false,
    message: "Not authorized, no token provided",
  });
};

module.exports = { protect };

// utils/generateToken.js
// Utility function to generate a JWT token for authenticated users

const jwt = require("jsonwebtoken");

/**
 * generateToken - Creates a signed JWT token
 * @param {string} id - The MongoDB user _id
 * @returns {string} - Signed JWT token string
 *
 * How JWT works:
 * 1. We sign a payload (user id) with a secret key
 * 2. The token is sent to the client after login/register
 * 3. Client sends this token in the Authorization header for protected routes
 * 4. Server verifies the token using the same secret key
 */
const generateToken = (id) => {
  return jwt.sign(
    { id }, // Payload: what we store inside the token
    process.env.JWT_SECRET, // Secret key from .env file
    { expiresIn: process.env.JWT_EXPIRE || "7d" } // Token expiry time
  );
};

module.exports = generateToken;

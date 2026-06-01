// middleware/validateMiddleware.js
// Validation rules using express-validator for all API inputs

const { body, validationResult } = require("express-validator");

// ─── Helper: Run validation and return errors ─────────────────────────────────
/**
 * validate - Checks if there are validation errors and returns them
 * This is always the LAST item in a validation chain array
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Format errors into a clean array of messages
    const errorMessages = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errorMessages,
    });
  }

  next(); // No errors, proceed
};

// ─── Auth Validations ─────────────────────────────────────────────────────────

// Validation rules for user registration
const validateRegister = [
  body("name")
    .trim()
    .notEmpty().withMessage("Name is required")
    .isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),

  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Please enter a valid email address")
    .normalizeEmail(),

  body("password")
    .notEmpty().withMessage("Password is required")
    .isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),

  body("age")
    .optional()
    .isInt({ min: 10, max: 100 }).withMessage("Age must be between 10 and 100"),

  body("fitnessGoal")
    .optional()
    .isIn(["Weight Loss", "Muscle Gain", "Endurance", "Flexibility", "General Fitness"])
    .withMessage("Invalid fitness goal"),

  validate, // always last
];

// Validation rules for login
const validateLogin = [
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Please enter a valid email address"),

  body("password")
    .notEmpty().withMessage("Password is required"),

  validate,
];

// ─── Challenge Validations ────────────────────────────────────────────────────

const validateChallenge = [
  body("title")
    .trim()
    .notEmpty().withMessage("Title is required")
    .isLength({ min: 3, max: 100 }).withMessage("Title must be between 3 and 100 characters"),

  body("description")
    .trim()
    .notEmpty().withMessage("Description is required")
    .isLength({ max: 500 }).withMessage("Description cannot exceed 500 characters"),

  body("category")
    .notEmpty().withMessage("Category is required")
    .isIn(["Running", "Cycling", "Gym", "Yoga", "Steps", "Swimming", "Other"])
    .withMessage("Invalid category. Choose from: Running, Cycling, Gym, Yoga, Steps, Swimming, Other"),

  body("target")
    .notEmpty().withMessage("Target is required")
    .isFloat({ min: 1 }).withMessage("Target must be a positive number"),

  body("duration")
    .notEmpty().withMessage("Duration is required")
    .isInt({ min: 1 }).withMessage("Duration must be at least 1 day"),

  body("startDate")
    .notEmpty().withMessage("Start date is required")
    .isISO8601().withMessage("Start date must be a valid date (YYYY-MM-DD)"),

  body("endDate")
    .notEmpty().withMessage("End date is required")
    .isISO8601().withMessage("End date must be a valid date (YYYY-MM-DD)")
    .custom((endDate, { req }) => {
      if (new Date(endDate) <= new Date(req.body.startDate)) {
        throw new Error("End date must be after start date");
      }
      return true;
    }),

  validate,
];

// ─── Progress Validations ─────────────────────────────────────────────────────

const validateProgress = [
  body("challengeId")
    .notEmpty().withMessage("Challenge ID is required")
    .isMongoId().withMessage("Invalid Challenge ID format"),

  body("completedValue")
    .notEmpty().withMessage("Completed value is required")
    .isFloat({ min: 0.1 }).withMessage("Completed value must be a positive number"),

  body("date")
    .optional()
    .isISO8601().withMessage("Date must be a valid date (YYYY-MM-DD)"),

  body("notes")
    .optional()
    .isLength({ max: 200 }).withMessage("Notes cannot exceed 200 characters"),

  validate,
];

module.exports = {
  validateRegister,
  validateLogin,
  validateChallenge,
  validateProgress,
};

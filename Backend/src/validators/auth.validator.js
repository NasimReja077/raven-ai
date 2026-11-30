import { body, param } from "express-validator";

const passwordRules = (field) =>
  body(field)
    .isString()
    .withMessage("Password is required")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters")
    .matches(/[a-z]/)
    .withMessage("Password must contain a lowercase letter")
    .matches(/[A-Z]/)
    .withMessage("Password must contain an uppercase letter")
    .matches(/\d/)
    .withMessage("Password must contain a number");

const emailField = () =>
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail()
    .trim();

export const signupValidator = [
  body("username")
    .isString()
    .withMessage("Username is required")
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage("Username must be between 3 and 50 characters")
    .matches(/^[a-zA-Z0-9_.-]+$/)
    .withMessage("Username can only contain letters, numbers, underscores, dots and hyphens"),
  emailField(),
  passwordRules("password"),
  body("confirmPassword")
    .isString()
    .withMessage("Confirm password is required")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match"),
];

export const loginValidator = [emailField(), body("password").isString().notEmpty()];

export const verifyOTPValidator = [
  emailField(),
  body("otp").isString().matches(/^\d{6}$/).withMessage("OTP must be exactly 6 digits"),
];

export const resendOTPValidator = [emailField()];
export const forgotPasswordValidator = [emailField()];

export const resetPasswordValidator = [
  param("token").isString().isLength({ min: 30, max: 100 }).withMessage("Invalid reset token"),
  passwordRules("password"),
  body("confirmPassword")
    .optional()
    .isString()
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match"),
];

export const googleTokenValidator = [
  body("idToken").isString().isLength({ min: 20, max: 4096 }).withMessage("Google ID token is required"),
];

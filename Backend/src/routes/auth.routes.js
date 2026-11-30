import express from "express";
import {
  forgotPassword,
  getMe,
  googleCallback,
  googleRedirect,
  googleTokenLogin,
  login,
  logout,
  refreshToken,
  resendOTP,
  resetPassword,
  signup,
  verifyOTP,
} from "../controllers/auth.controller.js";
import protect from "../middlewares/auth.middleware.js";
import validate from "../middlewares/validationMiddleware.js";
import {
  authLimiter,
  forgotPasswordLimiter,
  googleLimiter,
  otpVerifyLimiter,
  refreshLimiter,
  resendOtpLimiter,
} from "../middlewares/rateLimitMiddleware.js";
import {
  forgotPasswordValidator,
  googleTokenValidator,
  loginValidator,
  resendOTPValidator,
  resetPasswordValidator,
  signupValidator,
  verifyOTPValidator,
} from "../validators/auth.validator.js";

const router = express.Router();

router.post("/signup", authLimiter, signupValidator, validate, signup);
router.post("/verify-otp", otpVerifyLimiter, verifyOTPValidator, validate, verifyOTP);
router.post("/resend-otp", resendOtpLimiter, resendOTPValidator, validate, resendOTP);
router.post("/login", authLimiter, loginValidator, validate, login);
router.post("/refresh-token", refreshLimiter, refreshToken);
router.post("/forgot-password", forgotPasswordLimiter, forgotPasswordValidator, validate, forgotPassword);
router.post("/reset-password/:token", authLimiter, resetPasswordValidator, validate, resetPassword);
router.post("/logout", protect, logout);
router.get("/google", googleLimiter, googleRedirect);
router.get("/google/callback", googleLimiter, googleCallback);
router.post("/google/token", googleLimiter, googleTokenValidator, validate, googleTokenLogin);
router.get("/me", protect, getMe);

export default router;

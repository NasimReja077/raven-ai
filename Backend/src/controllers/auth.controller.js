import { User } from "../models/User.model.js";
import { connection as redis } from "../config/redis.config.js";
import { authConfig } from "../config/auth.config.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  createOTP,
  verifyOTP as verifyOtpCode,
  reserveOTPResend,
} from "../utils/generateOTP.js";
import {
  isAccessTokenRevoked,
  isRefreshSessionActive,
  issueSession,
  revokeAccessToken,
  revokeSession,
  rotateSession,
  verifyAccessToken,
  verifyRefreshToken,
} from "../services/token.service.js";
import {
  createResetToken,
  consumeResetToken,
  reservePasswordReset,
} from "../services/resetToken.service.js";
import {
  findOrCreateGoogleUser,
  googleProfileFromCode,
  createGoogleAuthorization,
  verifyGoogleIdToken,
} from "../services/google.service.js";
import {
  sendOTPEmail,
  sendPasswordResetConfirmation,
  sendPasswordResetEmail,
  sendWelcomeEmail,
} from "../services/email.service.js";

const STATE_COOKIE = "googleOAuthState";
const STATE_TTL_SECONDS = 10 * 60;
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
});

const setAuthCookies = (res, { accessToken, refreshToken }) => {
  const options = cookieOptions();
  res.cookie("accessToken", accessToken, {
    ...options,
    maxAge: authConfig.accessTokenTtlSeconds * 1000,
  });
  res.cookie("refreshToken", refreshToken, {
    ...options,
    maxAge: authConfig.refreshTokenTtlSeconds * 1000,
  });
};

const clearAuthCookies = (res) => {
  const options = cookieOptions();
  res.clearCookie("accessToken", options);
  res.clearCookie("refreshToken", options);
};

const publicUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
  avatar: user.avatar,
  isEmailVerified: Boolean(user.isEmailVerified || user.isVerified),
});

const sendAuthResponse = async (res, user, statusCode, message) => {
  const tokens = await issueSession(user);
  setAuthCookies(res, tokens);
  return res.status(statusCode).json(
    new ApiResponse(statusCode, { user: publicUser(user), accessToken: tokens.accessToken }, message),
  );
};

const bestEffortEmail = (promise, label) => {
  promise.catch((error) => console.error(`${label} failed:`, error.message));
};

const sendGenericResetResponse = (res) =>
  res
    .status(200)
    .json(new ApiResponse(200, null, "If an account exists for this email, a password reset link has been sent."));

export const signup = asyncHandler(async (req, res) => {
  const username = req.body.username.trim();
  const email = req.body.email.trim().toLowerCase();
  const existingUser = await User.findOne({ $or: [{ email }, { username }] });
  if (existingUser) {
    throw new ApiError(409, existingUser.email === email ? "Email already exists" : "Username already exists");
  }

  const user = await User.create({
    username,
    email,
    password: req.body.password,
    authProvider: "local",
    isEmailVerified: false,
    isVerified: false,
  });
  const otp = await createOTP(email);
  await sendOTPEmail(email, user.username, otp.code, Math.ceil(otp.expiresIn / 60));

  return res.status(201).json(
    new ApiResponse(
      201,
      { email: user.email, requiresVerification: true, expiresIn: otp.expiresIn },
      "Registration successful. Verify your email with the code we sent.",
    ),
  );
});

export const verifyOTP = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email }).select("+tokenVersion");
  if (!user) throw new ApiError(400, "Invalid email or verification code");
  if (user.isEmailVerified || user.isVerified) throw new ApiError(400, "Email is already verified");

  const result = await verifyOtpCode(email, req.body.otp, "verify");
  if (!result.valid) throw new ApiError(400, result.reason);

  user.isEmailVerified = true;
  user.isVerified = true;
  user.lastLoginAt = new Date();
  await user.save();
  bestEffortEmail(sendWelcomeEmail(user.email, user.username), "Welcome email");
  return sendAuthResponse(res, user, 200, "Email verified successfully");
});

export const resendOTP = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const allowed = await reserveOTPResend(email);
  if (!allowed) {
    throw new ApiError(429, `Please wait ${authConfig.otpResendCooldownSeconds} seconds before requesting another code.`);
  }

  const user = await User.findOne({ email });
  if (user && !user.isEmailVerified && !user.isVerified) {
    const otp = await createOTP(email);
    await sendOTPEmail(email, user.username, otp.code, Math.ceil(otp.expiresIn / 60));
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      { expiresIn: authConfig.otpTtlSeconds, resendAfter: authConfig.otpResendCooldownSeconds },
      "If this account is awaiting verification, a new code has been sent.",
    ),
  );
});

export const login = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email }).select("+password +tokenVersion");
  if (!user || !(await user.comparePassword(req.body.password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (!user.isEmailVerified && !user.isVerified) {
    throw new ApiError(403, "Please verify your email before logging in");
  }
  user.lastLoginAt = new Date();
  await user.save();
  return sendAuthResponse(res, user, 200, "Login successful");
});

export const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new ApiError(401, "Refresh token not found. Please log in again.");

  const decoded = verifyRefreshToken(token);
  if (!(await isRefreshSessionActive(decoded))) throw new ApiError(401, "Refresh token is no longer valid.");

  const user = await User.findById(decoded.id).select("+tokenVersion");
  if (!user || Number(user.tokenVersion || 0) !== Number(decoded.tokenVersion || 0)) {
    throw new ApiError(401, "Please log in again.");
  }
  if (!user.isEmailVerified && !user.isVerified) throw new ApiError(403, "Please verify your email first.");

  const tokens = await rotateSession(user, decoded);
  if (!tokens) throw new ApiError(401, "Refresh token has already been used.");
  setAuthCookies(res, tokens);
  return res.status(200).json(
    new ApiResponse(200, { accessToken: tokens.accessToken }, "Access token refreshed successfully"),
  );
});

export const logout = asyncHandler(async (req, res) => {
  await revokeAccessToken(req.auth);
  await revokeSession(req.cookies?.refreshToken);
  clearAuthCookies(res);
  return res.status(200).json(new ApiResponse(200, null, "Logout successful"));
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const user = await User.findOne({ email });
  if (!user) return sendGenericResetResponse(res);

  const allowed = await reservePasswordReset(email);
  if (!allowed) return sendGenericResetResponse(res);

  const token = await createResetToken(user._id);
  const resetUrl = `${authConfig.frontendUrl}/reset-password/${encodeURIComponent(token)}`;
  await sendPasswordResetEmail(email, resetUrl, user.username);
  return sendGenericResetResponse(res);
});

export const resetPassword = asyncHandler(async (req, res) => {
  const userId = await consumeResetToken(req.params.token);
  if (!userId) throw new ApiError(400, "Invalid or expired reset link");

  const user = await User.findById(userId).select("+tokenVersion");
  if (!user) throw new ApiError(400, "Invalid or expired reset link");

  user.password = req.body.password;
  user.tokenVersion = Number(user.tokenVersion || 0) + 1;
  user.isEmailVerified = true;
  user.isVerified = true;
  await user.save();
  bestEffortEmail(sendPasswordResetConfirmation(user.email, user.username), "Password reset confirmation");

  return res.status(200).json(new ApiResponse(200, null, "Password reset successful. Please log in."));
});

export const getMe = asyncHandler(async (req, res) =>
  res.status(200).json(new ApiResponse(200, { user: publicUser(req.user) }, "User profile fetched successfully")),
);

export const googleRedirect = asyncHandler(async (req, res) => {
  const { state, verifier, url } = createGoogleAuthorization();
  await redis.set(`auth:google-state:${state}`, verifier, "EX", STATE_TTL_SECONDS);
  res.cookie(STATE_COOKIE, state, {
    ...cookieOptions(),
    sameSite: "lax",
    maxAge: STATE_TTL_SECONDS * 1000,
  });
  return res.redirect(url);
});

export const googleCallback = asyncHandler(async (req, res) => {
  const frontend = authConfig.frontendUrl;
  const stateCookie = req.cookies?.[STATE_COOKIE];
  res.clearCookie(STATE_COOKIE, { ...cookieOptions(), sameSite: "lax" });

  if (req.query.error) return res.redirect(`${frontend}/login?error=google_denied`);
  if (
    typeof req.query.code !== "string" ||
    typeof req.query.state !== "string" ||
    !stateCookie ||
    req.query.state !== stateCookie
  ) {
    return res.redirect(`${frontend}/login?error=google_state_mismatch`);
  }

  const verifier = await redis.getdel(`auth:google-state:${req.query.state}`);
  if (!verifier) return res.redirect(`${frontend}/login?error=google_state_expired`);

  try {
    const profile = await googleProfileFromCode(req.query.code, verifier);
    const { user, isNew } = await findOrCreateGoogleUser(profile);
    await User.updateOne({ _id: user._id }, { lastLoginAt: new Date() });
    const tokens = await issueSession(user);
    setAuthCookies(res, tokens);
    if (isNew) bestEffortEmail(sendWelcomeEmail(user.email, user.username), "Welcome email");
    return res.redirect(`${frontend}/oauth/callback`);
  } catch (error) {
    console.error("Google OAuth callback failed:", error.message);
    return res.redirect(`${frontend}/login?error=google_failed`);
  }
});

export const googleTokenLogin = asyncHandler(async (req, res) => {
  const profile = await verifyGoogleIdToken(req.body.idToken);
  const { user, isNew } = await findOrCreateGoogleUser(profile);
  user.lastLoginAt = new Date();
  await user.save();
  if (isNew) bestEffortEmail(sendWelcomeEmail(user.email, user.username), "Welcome email");
  return sendAuthResponse(res, user, 200, "Google login successful");
});

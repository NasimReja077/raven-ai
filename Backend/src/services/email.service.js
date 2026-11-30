import { authConfig } from "../config/auth.config.js";
import { enqueueEmail } from "../jobs/email.queue.js";

export const sendOTPEmail = (email, username, otp, expiresInMinutes = 5) =>
  enqueueEmail("otp", email, { username, otp, expiresInMinutes }, { priority: 5 });

export const sendWelcomeEmail = (email, username) =>
  enqueueEmail("welcome", email, { username }, { priority: 1 });

export const sendPasswordResetEmail = (email, resetUrl, username) =>
  enqueueEmail(
    "passwordReset",
    email,
    {
      username,
      resetUrl,
      expiresInMinutes: Math.ceil(authConfig.resetTokenTtlSeconds / 60),
    },
    { priority: 4 },
  );

export const sendPasswordResetConfirmation = (email, username) =>
  enqueueEmail("passwordResetSuccess", email, { username }, { priority: 3 });

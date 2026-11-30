const seconds = (value, fallback) => {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

export const authConfig = {
  frontendUrl: (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, ""),
  accessTokenTtlSeconds: seconds(process.env.ACCESS_TOKEN_TTL_SECONDS, 900),
  refreshTokenTtlSeconds: seconds(process.env.REFRESH_TOKEN_TTL_SECONDS, 7 * 24 * 60 * 60),
  otpTtlSeconds: seconds(process.env.OTP_EXPIRY_SECONDS, 300),
  otpResendCooldownSeconds: seconds(process.env.OTP_RESEND_COOLDOWN_SECONDS, 60),
  otpMaxAttempts: seconds(process.env.OTP_MAX_ATTEMPTS, 5),
  resetTokenTtlSeconds: seconds(process.env.PASSWORD_RESET_EXPIRY_SECONDS, 30 * 60),
  resetCooldownSeconds: seconds(process.env.PASSWORD_RESET_COOLDOWN_SECONDS, 60),
};

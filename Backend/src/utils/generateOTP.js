import crypto from "node:crypto";
import { connection as redis } from "../config/redis.config.js";
import { authConfig } from "../config/auth.config.js";

const otpKey = (email, purpose) => `auth:otp:${purpose}:${email.toLowerCase()}`;
const attemptsKey = (email, purpose) => `auth:otp-attempts:${purpose}:${email.toLowerCase()}`;
const cooldownKey = (email, purpose) => `auth:otp-resend:${purpose}:${email.toLowerCase()}`;

const hmac = (email, purpose, otp) => {
  const secret = process.env.OTP_SECRET || process.env.JWT_SECRET;
  if (!secret) throw new Error("OTP_SECRET or JWT_SECRET must be configured");
  return crypto
    .createHmac("sha256", secret)
    .update(`${purpose}:${email.toLowerCase()}:${otp}`)
    .digest();
};

export const generateOTP = () => crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");

export const createOTP = async (email, purpose = "verify") => {
  const normalizedEmail = email.toLowerCase();
  const otp = generateOTP();
  const key = otpKey(normalizedEmail, purpose);
  await redis
    .multi()
    .set(key, hmac(normalizedEmail, purpose, otp).toString("hex"), "EX", authConfig.otpTtlSeconds)
    .set(attemptsKey(normalizedEmail, purpose), "0", "EX", authConfig.otpTtlSeconds)
    .exec();
  return { code: otp, expiresIn: authConfig.otpTtlSeconds };
};

export const verifyOTP = async (email, otp, purpose = "verify") => {
  const normalizedEmail = email.toLowerCase();
  const key = otpKey(normalizedEmail, purpose);
  const attempts = Number((await redis.get(attemptsKey(normalizedEmail, purpose))) || 0);

  if (attempts >= authConfig.otpMaxAttempts) {
    await redis.del(key, attemptsKey(normalizedEmail, purpose));
    return { valid: false, reason: "Too many incorrect codes. Request a new code." };
  }

  const stored = await redis.get(key);
  if (!stored) return { valid: false, reason: "Code expired or not found. Request a new code." };

  const expected = hmac(normalizedEmail, purpose, otp);
  const actual = Buffer.from(stored, "hex");
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    const remaining = await redis.incr(attemptsKey(normalizedEmail, purpose));
    if (remaining === 1) {
      await redis.expire(attemptsKey(normalizedEmail, purpose), authConfig.otpTtlSeconds);
    }
    return {
      valid: false,
      reason:
        remaining >= authConfig.otpMaxAttempts
          ? "Too many incorrect codes. Request a new code."
          : `Invalid code. ${authConfig.otpMaxAttempts - remaining} attempts remaining.`,
    };
  }

  await redis.del(key, attemptsKey(normalizedEmail, purpose));
  return { valid: true };
};

export const reserveOTPResend = async (email, purpose = "verify") =>
  redis.set(cooldownKey(email, purpose), "1", "EX", authConfig.otpResendCooldownSeconds, "NX");

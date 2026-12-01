import { connection as redis } from "../config/redis.config.js";
import ApiError from "../utils/ApiError.js";

const incrementScript =
  "local count = redis.call('INCR', KEYS[1]); " +
  "if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]); end; " +
  "return {count, redis.call('TTL', KEYS[1])}";

const createLimiter = ({ name, windowSeconds, limit }) => async (req, res, next) => {
  try {
    const identity = req.ip || req.socket.remoteAddress || "unknown";
    const key = `rate-limit:${name}:${identity}`;
    const [count, ttl] = await redis.eval(incrementScript, 1, key, String(windowSeconds));
    res.setHeader("RateLimit-Limit", String(limit));
    res.setHeader("RateLimit-Remaining", String(Math.max(0, limit - Number(count))));
    res.setHeader("RateLimit-Reset", String(Math.max(0, Number(ttl))));
    if (Number(count) > limit) {
      res.setHeader("Retry-After", String(Math.max(1, Number(ttl))));
      return next(new ApiError(429, "Too many requests. Please try again later."));
    }
    return next();
  } catch (error) {
    console.error(`Rate limiter "${name}" failed:`, error.message);
    return next(new ApiError(503, "Request protection is temporarily unavailable."));
  }
};

const minute = 60;

export const apiLimiter = createLimiter({
  name: "api",
  windowSeconds: 15 * minute,
  limit: Number(process.env.RATE_LIMIT_MAX) || 100,
});
export const authLimiter = createLimiter({
  name: "auth",
  windowSeconds: 15 * minute,
  limit: Number(process.env.AUTH_RATE_LIMIT_MAX) || 20,
});
export const otpVerifyLimiter = createLimiter({ name: "otp-verify", windowSeconds: 10 * minute, limit: 10 });
export const resendOtpLimiter = createLimiter({ name: "otp-resend", windowSeconds: 60 * minute, limit: 5 });
export const forgotPasswordLimiter = createLimiter({ name: "forgot-password", windowSeconds: 60 * minute, limit: 5 });
export const refreshLimiter = createLimiter({ name: "refresh", windowSeconds: 15 * minute, limit: 60 });
export const googleLimiter = createLimiter({ name: "google-oauth", windowSeconds: 15 * minute, limit: 30 });
const CHAT_LIMIT = 20;
const CHAT_WINDOW_SECONDS = 15 * minute;

export const checkChatRateLimit = async (userId) => {
  const key = `rate-limit:chat:${userId}`;
  const [count, ttl] = await redis.eval(
    incrementScript,
    1,
    key,
    String(CHAT_WINDOW_SECONDS),
  );
  return {
    allowed: Number(count) <= CHAT_LIMIT,
    remaining: Math.max(0, CHAT_LIMIT - Number(count)),
    retryAfter: Math.max(1, Number(ttl)),
  };
};

export const chatLimiter = async (req, res, next) => {
  try {
    const limit = await checkChatRateLimit(req.user._id.toString());
    res.setHeader("RateLimit-Limit", String(CHAT_LIMIT));
    res.setHeader("RateLimit-Remaining", String(limit.remaining));
    res.setHeader("RateLimit-Reset", String(limit.retryAfter));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfter));
      return next(new ApiError(429, "Too many chat requests. Please try again later."));
    }
    return next();
  } catch (error) {
    console.error('Chat rate limiter failed:', error.message);
    return next(new ApiError(503, "Request protection is temporarily unavailable."));
  }
};

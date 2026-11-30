import crypto from "node:crypto";
import { connection as redis } from "../config/redis.config.js";
import { authConfig } from "../config/auth.config.js";

const tokenKey = (hash) => `auth:password-reset:${hash}`;
const userTokenKey = (userId) => `auth:password-reset-user:${userId}`;
const cooldownKey = (email) => `auth:password-reset-cooldown:${email.toLowerCase()}`;
const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

export const createResetToken = async (userId) => {
  const token = crypto.randomBytes(32).toString("base64url");
  const hash = hashToken(token);
  const previous = await redis.get(userTokenKey(userId));
  const transaction = redis.multi();
  if (previous) transaction.del(tokenKey(previous));
  transaction
    .set(tokenKey(hash), String(userId), "EX", authConfig.resetTokenTtlSeconds)
    .set(userTokenKey(userId), hash, "EX", authConfig.resetTokenTtlSeconds);
  await transaction.exec();
  return token;
};

export const consumeResetToken = async (token) => {
  const hash = hashToken(token);
  const userId = await redis.get(tokenKey(hash));
  if (!userId) return null;
  const currentHash = await redis.get(userTokenKey(userId));
  if (currentHash !== hash) return null;
  const consumed = await redis.eval(
    "if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end " +
      "redis.call('DEL', KEYS[1]); redis.call('DEL', KEYS[2]); return 1",
    2,
    tokenKey(hash),
    userTokenKey(userId),
    userId,
  );
  return consumed === 1 ? userId : null;
};

export const reservePasswordReset = (email) =>
  redis.set(cooldownKey(email), "1", "EX", authConfig.resetCooldownSeconds, "NX");

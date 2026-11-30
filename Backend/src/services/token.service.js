import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import { connection as redis } from "../config/redis.config.js";
import { authConfig } from "../config/auth.config.js";
import ApiError from "../utils/ApiError.js";

const refreshKey = (jti) => `auth:refresh:${jti}`;
const accessBlacklistKey = (jti) => `auth:access-revoked:${jti}`;

const jwtSecrets = () => {
  if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
    throw new Error("JWT_SECRET and JWT_REFRESH_SECRET must both be configured");
  }
  if (process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET) {
    throw new Error("JWT_SECRET and JWT_REFRESH_SECRET must be different");
  }
  return { access: process.env.JWT_SECRET, refresh: process.env.JWT_REFRESH_SECRET };
};

export const createAccessToken = (user) => {
  const { access } = jwtSecrets();
  return jwt.sign(
    { id: String(user._id), type: "access", tokenVersion: user.tokenVersion || 0 },
    access,
    { expiresIn: authConfig.accessTokenTtlSeconds, jwtid: crypto.randomUUID() },
  );
};

const createRefreshToken = (user) => {
  const { refresh } = jwtSecrets();
  return jwt.sign(
    { id: String(user._id), type: "refresh", tokenVersion: user.tokenVersion || 0 },
    refresh,
    { expiresIn: authConfig.refreshTokenTtlSeconds, jwtid: crypto.randomUUID() },
  );
};

export const verifyAccessToken = (token) => {
  const { access } = jwtSecrets();
  const decoded = jwt.verify(token, access);
  if (decoded.type !== "access") throw new ApiError(401, "Invalid access token");
  return decoded;
};

export const verifyRefreshToken = (token) => {
  const { refresh } = jwtSecrets();
  const decoded = jwt.verify(token, refresh);
  if (decoded.type !== "refresh") throw new ApiError(401, "Invalid refresh token");
  return decoded;
};

export const issueSession = async (user) => {
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  const decoded = jwt.decode(refreshToken);
  await redis.set(refreshKey(decoded.jti), String(user._id), "EX", authConfig.refreshTokenTtlSeconds);
  return { accessToken, refreshToken };
};

export const rotateSession = async (user, decoded) => {
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  const next = jwt.decode(refreshToken);
  const result = await redis.eval(
    "if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end " +
      "redis.call('DEL', KEYS[1]); redis.call('SET', KEYS[2], ARGV[1], 'EX', ARGV[2]); return 1",
    2,
    refreshKey(decoded.jti),
    refreshKey(next.jti),
    String(user._id),
    String(authConfig.refreshTokenTtlSeconds),
  );
  if (result !== 1) return null;
  return { accessToken, refreshToken };
};

export const revokeSession = async (refreshToken) => {
  if (!refreshToken) return;
  const decoded = jwt.decode(refreshToken);
  if (decoded?.jti) await redis.del(refreshKey(decoded.jti));
};

export const revokeAccessToken = async (decoded) => {
  if (!decoded?.jti || !decoded?.exp) return;
  const ttl = decoded.exp - Math.floor(Date.now() / 1000);
  if (ttl > 0) await redis.set(accessBlacklistKey(decoded.jti), "1", "EX", ttl);
};

export const isAccessTokenRevoked = async (jti) =>
  jti ? Boolean(await redis.exists(accessBlacklistKey(jti))) : true;

export const isRefreshSessionActive = async (decoded) =>
  decoded?.jti && (await redis.get(refreshKey(decoded.jti))) === String(decoded.id);

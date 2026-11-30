import crypto from "node:crypto";
import { User } from "../models/User.model.js";

const requiredGoogleConfig = () => {
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = process.env;
  if (!clientId || !clientSecret) {
    const error = new Error("Google OAuth is not configured");
    error.statusCode = 503;
    throw error;
  }
  return { clientId, clientSecret };
};

const callbackUrl = () =>
  process.env.GOOGLE_CALLBACK_URL || "http://localhost:5000/api/auth/google/callback";

const requestJson = async (url, options) => {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(10_000) });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error("Google OAuth request failed");
    error.statusCode = 401;
    throw error;
  }
  return result;
};

export const createGoogleAuthorization = () => {
  const { clientId } = requiredGoogleConfig();
  const state = crypto.randomBytes(32).toString("base64url");
  const verifier = crypto.randomBytes(48).toString("base64url");
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: callbackUrl(),
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return { state, verifier, url: url.toString() };
};

export const googleProfileFromCode = async (code, verifier) => {
  const { clientId, clientSecret } = requiredGoogleConfig();
  const token = await requestJson("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: callbackUrl(),
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
  });
  if (!token.id_token) throw new Error("Google did not return an ID token");
  return verifyGoogleIdToken(token.id_token);
};

export const verifyGoogleIdToken = async (idToken) => {
  const { clientId } = requiredGoogleConfig();
  const claims = await requestJson(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`,
  );
  if (claims.aud !== clientId || claims.email_verified !== "true" || !claims.sub || !claims.email) {
    const error = new Error("Google account could not be verified");
    error.statusCode = 401;
    throw error;
  }
  return {
    googleId: claims.sub,
    email: claims.email.toLowerCase(),
    username: claims.name || claims.email.split("@")[0],
    avatar: claims.picture,
  };
};

export const findOrCreateGoogleUser = async (profile) => {
  let user = await User.findOne({ googleId: profile.googleId }).select("+tokenVersion");
  if (user) return { user, isNew: false };

  user = await User.findOne({ email: profile.email }).select("+tokenVersion");
  if (user) {
    user.googleId = profile.googleId;
    user.authProvider = "google";
    user.isEmailVerified = true;
    user.isVerified = true;
    if (profile.avatar) user.avatar = profile.avatar;
    await user.save();
    return { user, isNew: false };
  }

  const base = profile.email
    .split("@")[0]
    .replace(/[^a-zA-Z0-9_.-]/g, "")
    .slice(0, 45) || "user";
  let username = base;
  for (let suffix = 1; await User.exists({ username }); suffix += 1) {
    username = `${base}${suffix}`.slice(0, 50);
  }

  user = await User.create({
    username,
    email: profile.email,
    googleId: profile.googleId,
    authProvider: "google",
    avatar: profile.avatar,
    isEmailVerified: true,
    isVerified: true,
  });
  return { user, isNew: true };
};

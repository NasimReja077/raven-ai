// src/middlewares/auth.middleware.js
import { User } from '../models/User.model.js';
import { isAccessTokenRevoked, verifyAccessToken } from '../services/token.service.js';
import ApiError from '../utils/ApiError.js';

export const authenticateAccessToken = async (token) => {
  try {
    if (!token) {
      throw new ApiError(401, 'Unauthorized - Please log in to access this resource');
    }

    const decoded = verifyAccessToken(token);
    if (await isAccessTokenRevoked(decoded.jti)) {
      throw new ApiError(401, 'Token is no longer valid. Please log in again.');
    }

    const user = await User.findById(decoded.id).select('+tokenVersion');
    if (!user) {
      throw new ApiError(401, 'The user belonging to this token no longer exists');
    }
    if (Number(user.tokenVersion || 0) !== Number(decoded.tokenVersion || 0)) {
      throw new ApiError(401, 'Your session is no longer valid. Please log in again.');
    }

    return { user, decoded };
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Your session has expired. Please log in again');
    }
    if (error.name === 'JsonWebTokenError') {
      throw new ApiError(401, 'Invalid authentication token. Please log in again');
    }
    throw error;
  }
};

const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Try to get token from Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } 
    // 2. Fallback: Check for access token in cookie (if you're also storing it there)
    else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    } 
    // 3. Old fallback
    else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    const { user, decoded } = await authenticateAccessToken(token);

    // Attach authenticated identity to the request.
    req.user = user;
    req.token = token;
    req.auth = decoded;

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Your session has expired. Please log in again'));
    }
    if (error.name === 'JsonWebTokenError') {
      return next(new ApiError(401, 'Invalid authentication token. Please log in again'));
    }

    return next(error);
  }
};

export default protect;
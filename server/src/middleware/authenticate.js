
import { verifyAccessToken } from '../utils/tokens.js';
import User from '../models/User.js';

export const authenticate = async (req, res, next) => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const payload = verifyAccessToken(token);

    if (payload.type !== 'access') {
      return res.status(401).json({
        success: false,
        message: 'Invalid access token',
      });
    }

    const user = await User.findById(payload.sub);

    if (!user || user.isDisabled) {
      return res.status(401).json({
        success: false,
        message: 'Account unavailable',
      });
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    };

    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired access token',
    });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Administrator access required',
    });
  }

  next();
};

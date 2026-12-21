
import {
  registerUser,
  loginUser,
  rotateRefreshToken,
  logoutUser,
  forgotPassword,
  resetPassword,
  updateUserProfile,
  changeUserPassword,
  listUserSessions,
  revokeOtherSessions,
} from '../services/auth.service.js';

import {
  setAuthCookies,
  clearAuthCookies,
} from '../utils/cookies.js';

export const register = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await loginUser({
      ...req.body,
      userAgent: req.get('user-agent'),
    });

    setAuthCookies(
      res,
      result.accessToken,
      result.refreshToken
    );

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { user: result.user },
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const result = await rotateRefreshToken(
      req.cookies?.refreshToken,
      req.get('user-agent')
    );

    setAuthCookies(
      res,
      result.accessToken,
      result.refreshToken
    );

    res.status(200).json({
      success: true,
      message: 'Session refreshed',
      data: { user: result.user },
    });
  } catch (error) {
    clearAuthCookies(res);
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    await logoutUser(req.cookies?.refreshToken);

    clearAuthCookies(res);

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const me = async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
};

export const forgotPasswordController = async (
  req,
  res,
  next
) => {
  try {
    await forgotPassword(req.body.email);

    res.status(200).json({
      success: true,
      message:
        'If the account exists, password reset instructions will be provided.',
    });
  } catch (error) {
    next(error);
  }
};

export const resetPasswordController = async (
  req,
  res,
  next
) => {
  try {
    await resetPassword(req.body);

    clearAuthCookies(res);

    res.status(200).json({
      success: true,
      message: 'Password reset successfully. Please log in again.',
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfileController = async (req, res, next) => {
  try {
    const user = await updateUserProfile(req.user.id, req.body);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const changePasswordController = async (req, res, next) => {
  try {
    await changeUserPassword(req.user.id, {
      ...req.body,
      currentRefreshToken: req.cookies?.refreshToken,
    });

    res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const getSessionsController = async (req, res, next) => {
  try {
    const sessions = await listUserSessions(
      req.user.id,
      req.cookies?.refreshToken
    );

    res.status(200).json({
      success: true,
      data: { sessions },
    });
  } catch (error) {
    next(error);
  }
};

export const revokeOtherSessionsController = async (req, res, next) => {
  try {
    const revokedCount = await revokeOtherSessions(
      req.user.id,
      req.cookies?.refreshToken
    );

    res.status(200).json({
      success: true,
      message:
        revokedCount > 0
          ? `Signed out of ${revokedCount} other session${revokedCount === 1 ? '' : 's'}.`
          : 'No other active sessions found.',
      data: { revokedCount },
    });
  } catch (error) {
    next(error);
  }
};

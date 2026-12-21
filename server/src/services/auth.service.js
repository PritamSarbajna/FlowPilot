
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';

import User from '../models/User.js';
import Subscription from '../models/Subscription.js';
import RefreshToken from '../models/RefreshToken.js';

import {
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
  hashToken,
  generateRandomToken,
} from '../utils/tokens.js';

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const SALT_ROUNDS = 12;
const REFRESH_DURATION = 7 * 24 * 60 * 60 * 1000;
const RESET_DURATION = 15 * 60 * 1000;

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// REGISTER
export const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw createError('Email already registered', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({
    name,
    email,
    passwordHash,
  });

  try {
    await Subscription.create({
      userId: user._id,
      plan: 'free',
      status: 'active',
    });
  } catch (error) {
    // Avoid leaving an account without its initial subscription.
    await User.deleteOne({ _id: user._id });
    throw error;
  }

  return publicUser(user);
};

// LOGIN
export const loginUser = async ({ email, password, userAgent }) => {
  const user = await User.findOne({ email })
    .select('+passwordHash');

  if (!user) {
    throw createError('Invalid email or password', 401);
  }

  if (user.isDisabled) {
    throw createError('Account has been disabled', 403);
  }

  const validPassword = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!validPassword) {
    throw createError('Invalid email or password', 401);
  }

  const familyId = randomUUID();

  const accessToken = createAccessToken(user);

  const refreshToken = createRefreshToken(
    user,
    familyId
  );

  const tokenHash = hashToken(refreshToken);

  await RefreshToken.create({
    userId: user._id,
    tokenHash,
    familyId,
    expiresAt: new Date(Date.now() + REFRESH_DURATION),
    userAgent: userAgent || null,
  });

  return {
    user: publicUser(user),
    accessToken,
    refreshToken,
  };
};

// REFRESH TOKEN ROTATION
export const rotateRefreshToken = async (rawToken, userAgent) => {
  if (!rawToken) {
    throw createError('Refresh token missing', 401);
  }

  let payload;

  try {
    payload = verifyRefreshToken(rawToken);
  } catch {
    throw createError('Invalid or expired refresh token', 401);
  }

  if (payload.type !== 'refresh') {
    throw createError('Invalid token type', 401);
  }

  const oldHash = hashToken(rawToken);

  const existingToken = await RefreshToken.findOne({
    tokenHash: oldHash,
  }).select('+tokenHash');

  if (!existingToken) {
    throw createError('Refresh session not found', 401);
  }

  // Detect reuse of an already rotated/revoked token.
  if (existingToken.revokedAt) {
    await RefreshToken.updateMany(
      {
        familyId: existingToken.familyId,
        revokedAt: null,
      },
      {
        $set: { revokedAt: new Date() },
      }
    );

    throw createError(
      'Refresh token reuse detected. Please log in again.',
      401
    );
  }

  if (
    existingToken.userId.toString() !== payload.sub ||
    existingToken.familyId !== payload.familyId ||
    existingToken.expiresAt <= new Date()
  ) {
    throw createError('Invalid refresh session', 401);
  }

  const user = await User.findById(payload.sub);

  if (!user || user.isDisabled) {
    await RefreshToken.updateMany(
      {
        familyId: existingToken.familyId,
        revokedAt: null,
      },
      {
        $set: { revokedAt: new Date() },
      }
    );

    throw createError('Account unavailable', 401);
  }

  const newRefreshToken = createRefreshToken(
    user,
    existingToken.familyId
  );

  const newHash = hashToken(newRefreshToken);

  // Atomic consumption: only one request can rotate this token.
  const consumedToken = await RefreshToken.findOneAndUpdate(
    {
      _id: existingToken._id,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    },
    {
      $set: {
        revokedAt: new Date(),
        replacedByTokenHash: newHash,
      },
    },
    {
      new: true,
    }
  );

  if (!consumedToken) {
    // Another request consumed this token.
    await RefreshToken.updateMany(
      {
        familyId: existingToken.familyId,
        revokedAt: null,
      },
      {
        $set: { revokedAt: new Date() },
      }
    );

    throw createError(
      'Refresh session conflict. Please log in again.',
      401
    );
  }

  try {
    await RefreshToken.create({
      userId: user._id,
      tokenHash: newHash,
      familyId: existingToken.familyId,
      expiresAt: new Date(Date.now() + REFRESH_DURATION),
      userAgent: userAgent || null,
    });
  } catch (error) {
    // Fail closed if replacement session cannot be persisted.
    await RefreshToken.updateMany(
      {
        familyId: existingToken.familyId,
        revokedAt: null,
      },
      {
        $set: { revokedAt: new Date() },
      }
    );

    throw error;
  }

  return {
    user: publicUser(user),
    accessToken: createAccessToken(user),
    refreshToken: newRefreshToken,
  };
};

// LOGOUT
export const logoutUser = async (rawToken) => {
  if (!rawToken) return;

  try {
    const payload = verifyRefreshToken(rawToken);

    if (payload.type !== 'refresh') return;

    const tokenHash = hashToken(rawToken);

    await RefreshToken.updateOne(
      {
        tokenHash,
        userId: payload.sub,
        revokedAt: null,
      },
      {
        $set: {
          revokedAt: new Date(),
        },
      }
    );
  } catch {
    // Logout remains successful for invalid/expired tokens.
  }
};

// FORGOT PASSWORD
export const forgotPassword = async (email) => {
  const user = await User.findOne({ email });

  // Do not disclose whether an email is registered.
  if (!user || user.isDisabled) {
    return;
  }

  const resetToken = generateRandomToken();

  user.passwordResetTokenHash = hashToken(resetToken);
  user.passwordResetExpiresAt = new Date(
    Date.now() + RESET_DURATION
  );

  await user.save();

  // Development-only mock email delivery.
  if (process.env.NODE_ENV !== 'production') {
    console.log(
      `[FlowPilot] Password reset token for ${email}: ${resetToken}`
    );
  }
};

// RESET PASSWORD
export const resetPassword = async ({ token, password }) => {
  const tokenHash = hashToken(token);

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
    isDisabled: false,
  }).select(
    '+passwordResetTokenHash +passwordResetExpiresAt'
  );

  if (!user) {
    throw createError(
      'Reset token is invalid or expired',
      400
    );
  }

  user.passwordHash = await bcrypt.hash(
    password,
    SALT_ROUNDS
  );

  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;

  await user.save();

  // Revoke all existing sessions after password reset.
  await RefreshToken.updateMany(
    {
      userId: user._id,
      revokedAt: null,
    },
    {
      $set: { revokedAt: new Date() },
    }
  );
};

// UPDATE PROFILE
export const updateUserProfile = async (userId, { name }) => {
  const user = await User.findById(userId);

  if (!user || user.isDisabled) {
    throw createError('Account unavailable', 404);
  }

  user.name = name.trim();
  await user.save();

  return publicUser(user);
};

// CHANGE PASSWORD
export const changeUserPassword = async (
  userId,
  { currentPassword, newPassword, currentRefreshToken }
) => {
  const user = await User.findById(userId).select('+passwordHash');

  if (!user || user.isDisabled) {
    throw createError('Account unavailable', 404);
  }

  const validCurrent = await bcrypt.compare(
    currentPassword,
    user.passwordHash
  );

  if (!validCurrent) {
    throw createError('Current password is incorrect', 400);
  }

  if (currentPassword === newPassword) {
    throw createError(
      'New password must be different from your current password',
      400
    );
  }

  user.passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await user.save();

  const currentHash = currentRefreshToken
    ? hashToken(currentRefreshToken)
    : null;

  await RefreshToken.updateMany(
    {
      userId: user._id,
      revokedAt: null,
      ...(currentHash ? { tokenHash: { $ne: currentHash } } : {}),
    },
    {
      $set: { revokedAt: new Date() },
    }
  );
};

// LIST ACTIVE SESSIONS
export const listUserSessions = async (userId, currentRefreshToken) => {
  const currentHash = currentRefreshToken
    ? hashToken(currentRefreshToken)
    : null;

  const sessions = await RefreshToken.find({
    userId,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  })
    .select('+tokenHash')
    .sort({ createdAt: -1 })
    .lean();

  return sessions.map((session) => ({
    id: session._id.toString(),
    userAgent: session.userAgent || 'Browser session',
    createdAt: session.createdAt,
    expiresAt: session.expiresAt,
    isCurrent: Boolean(currentHash && session.tokenHash === currentHash),
  }));
};

// REVOKE OTHER ACTIVE SESSIONS
export const revokeOtherSessions = async (userId, currentRefreshToken) => {
  const currentHash = currentRefreshToken
    ? hashToken(currentRefreshToken)
    : null;

  const result = await RefreshToken.updateMany(
    {
      userId,
      revokedAt: null,
      ...(currentHash ? { tokenHash: { $ne: currentHash } } : {}),
    },
    {
      $set: { revokedAt: new Date() },
    }
  );

  return result.modifiedCount || 0;
};

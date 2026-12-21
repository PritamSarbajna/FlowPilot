
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';

import {
  register,
  login,
  refresh,
  logout,
  me,
  forgotPasswordController,
  resetPasswordController,
  updateProfileController,
  changePasswordController,
  getSessionsController,
  revokeOtherSessionsController,
} from '../controllers/auth.controller.js';

import { authenticate } from '../middleware/authenticate.js';
import { verifyOrigin } from '../middleware/csrf.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Try again later.',
  },
});

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform(
    (value) => value.toLowerCase()
  ),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform(
    (value) => value.toLowerCase()
  ),
  password: z.string().min(1).max(128),
});

const forgotSchema = z.object({
  email: z.string().trim().email().max(254).transform(
    (value) => value.toLowerCase()
  ),
});

const resetSchema = z.object({
  token: z.string().length(64),
  password: z.string().min(8).max(128),
});

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required').max(128),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

// Registration
router.post(
  '/register',
  verifyOrigin,
  authLimiter,
  validate(registerSchema),
  register
);

// Login
router.post(
  '/login',
  verifyOrigin,
  authLimiter,
  validate(loginSchema),
  login
);

// Refresh
router.post(
  '/refresh',
  verifyOrigin,
  authLimiter,
  refresh
);

// Logout
router.post(
  '/logout',
  verifyOrigin,
  logout
);

// Current user
router.get('/me', authenticate, me);

// Profile update
router.patch(
  '/profile',
  verifyOrigin,
  authenticate,
  validate(profileSchema),
  updateProfileController
);

// Change password
router.post(
  '/change-password',
  verifyOrigin,
  authenticate,
  authLimiter,
  validate(changePasswordSchema),
  changePasswordController
);

// Active sessions
router.get('/sessions', authenticate, getSessionsController);

router.post(
  '/logout-other-sessions',
  verifyOrigin,
  authenticate,
  revokeOtherSessionsController
);

// Forgot password
router.post(
  '/forgot-password',
  verifyOrigin,
  authLimiter,
  validate(forgotSchema),
  forgotPasswordController
);

// Reset password
router.post(
  '/reset-password',
  verifyOrigin,
  authLimiter,
  validate(resetSchema),
  resetPasswordController
);

export default router;


import { Router } from 'express';

import {
  authenticate,
  requireAdmin,
} from '../middleware/authenticate.js';

import { verifyOrigin } from '../middleware/csrf.js';

import {
  getAllUsers,
  updateUserStatus,
} from '../controllers/admin.controller.js';

const router = Router();

// Every admin endpoint requires authentication and admin privileges.
router.use(authenticate, requireAdmin);

router.get('/users', getAllUsers);

router.patch(
  '/users/:id/status',
  verifyOrigin,
  updateUserStatus
);

export default router;

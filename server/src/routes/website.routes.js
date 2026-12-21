import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { verifyOrigin } from '../middleware/csrf.js';

import {
  createWebsite,
  getWebsites,
  getWebsiteById,
  updateWebsite,
  deleteWebsite,
} from '../controllers/website.controller.js';

const router = Router();

// All website routes require authentication.
router.use(authenticate);

router.get('/', getWebsites);
router.get('/:id', getWebsiteById);

// Mutating requests also require origin verification.
router.post('/', verifyOrigin, createWebsite);
router.patch('/:id', verifyOrigin, updateWebsite);
router.delete('/:id', verifyOrigin, deleteWebsite);

export default router;
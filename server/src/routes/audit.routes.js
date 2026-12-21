
import { Router } from 'express';

import { authenticate } from '../middleware/authenticate.js';
import { verifyOrigin } from '../middleware/csrf.js';

import {
  createAudit,
  getAudits,
  getAuditById,
  generateAuditSuggestions,
} from '../controllers/audit.controller.js';

const router = Router();

// All audit routes require authentication.
router.use(authenticate);

// Start a new audit.
router.post('/', verifyOrigin, createAudit);

// Get the authenticated user's audit history.
router.get('/', getAudits);

// Generate AI suggestions for a completed audit.
router.post('/:id/ai-suggestions', verifyOrigin, generateAuditSuggestions);

// Get one audit report.
router.get('/:id', getAuditById);

export default router;

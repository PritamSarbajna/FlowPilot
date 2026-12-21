
import { Router } from 'express';

import { authenticate } from '../middleware/authenticate.js';
import { verifyOrigin } from '../middleware/csrf.js';

import {
  createSubscription,
  verifySubscriptionPayment,
  handleRazorpayWebhook,
  cancelSubscription,
  getCurrentSubscription,
  getPaymentHistory,
  cancelPendingSubscription
} from '../controllers/subscription.controller.js';

const router = Router();

// Razorpay calls this endpoint directly, without user authentication.
router.post('/webhook', handleRazorpayWebhook);

// All remaining subscription routes require authentication.
router.use(authenticate);

router.get('/me', getCurrentSubscription);

router.get('/payments', getPaymentHistory);

router.post('/', verifyOrigin, createSubscription);

router.post(
  '/verify',
  verifyOrigin,
  verifySubscriptionPayment
);

router.post(
  '/cancel',
  verifyOrigin,
  cancelSubscription
);

router.post(
  '/cancel-pending',
  verifyOrigin,
  cancelPendingSubscription
);

export default router;

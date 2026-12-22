
import crypto from 'node:crypto';

import razorpay from '../config/razorpay.js';
import User from '../models/User.js';
import Subscription from '../models/Subscription.js';
import Payment from '../models/Payment.js';
import WebhookEvent from '../models/WebhookEvent.js';
import { getPlanConfig } from '../config/plans.js';
import { reconcileUserWebsitesForPlan } from '../services/subscriptionDowngrade.service.js';

const getRazorpayPlanId = (plan) => {
  if (plan === 'pro') {
    return process.env.RAZORPAY_PRO_PLAN_ID;
  }

  if (plan === 'business') {
    return process.env.RAZORPAY_BUSINESS_PLAN_ID;
  }

  return null;
};


const safeCompare = (expected, received) => {
  if (
    typeof expected !== 'string' ||
    typeof received !== 'string' ||
    !/^[a-f0-9]{64}$/i.test(expected) ||
    !/^[a-f0-9]{64}$/i.test(received)
  ) {
    return false;
  }

  const expectedBuffer = Buffer.from(expected, 'hex');
  const receivedBuffer = Buffer.from(received, 'hex');

  return crypto.timingSafeEqual(
    expectedBuffer,
    receivedBuffer
  );
};



const verifyWebhookSignature = (rawBody, receivedSignature) => {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (
    !webhookSecret ||
    !Buffer.isBuffer(rawBody) ||
    typeof receivedSignature !== 'string'
  ) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  return safeCompare(expectedSignature, receivedSignature);
};

const getWebhookDate = (timestamp) => {
  if (
    typeof timestamp !== 'number' ||
    !Number.isFinite(timestamp) ||
    timestamp <= 0
  ) {
    return null;
  }

  const date = new Date(timestamp * 1000);

  return Number.isNaN(date.getTime()) ? null : date;
};

const getValidPaidPlan = (planId) => {
  if (planId === process.env.RAZORPAY_PRO_PLAN_ID) {
    return 'pro';
  }

  if (planId === process.env.RAZORPAY_BUSINESS_PLAN_ID) {
    return 'business';
  }

  return null;
};

const getSubscriptionPeriod = (entity) => {
  const start = getWebhookDate(entity.current_start);
  const end = getWebhookDate(entity.current_end);

  return {
    ...(start ? { currentPeriodStart: start } : {}),
    ...(end ? { currentPeriodEnd: end } : {}),
  };
};

export const createSubscription = async (req, res) => {
  let lockedSubscription = false;

  try {
    const { plan } = req.body;

    if (!['pro', 'business'].includes(plan)) {
      return res.status(400).json({
        success: false,
        message: 'Choose a valid paid plan.',
      });
    }

    const planId = getRazorpayPlanId(plan);

    if (!planId) {
      return res.status(500).json({
        success: false,
        message: 'Razorpay plan configuration is missing.',
      });
    }

    const user = await User.findById(req.user.id);

    if (!user || user.isDisabled) {
      return res.status(401).json({
        success: false,
        message: 'Account unavailable.',
      });
    }

    // Prevent multiple simultaneous checkout attempts.
    const subscription = await Subscription.findOneAndUpdate(
      {
        userId: user._id,
        status: 'active',
        pendingPlan: null,
        pendingProviderSubscriptionId: null,
        providerSubscriptionId: null,
      },
      {
        $set: {
          pendingPlan: plan,
        },
      },
      {
        new: true,
      }
    );

    if (!subscription) {
      return res.status(409).json({
        success: false,
        message:
          'A paid subscription or checkout is already active or pending.',
      });
    }

    lockedSubscription = true;

    const razorpaySubscription =
      await razorpay.subscriptions.create({
        plan_id: planId,
        total_count: 120,
        quantity: 1,
        customer_notify: true,
        notes: {
          userId: user._id.toString(),
          plan,
          product: 'FlowPilot',
        },
      });

    subscription.pendingProviderSubscriptionId =
      razorpaySubscription.id;

    await subscription.save();

    return res.status(201).json({
      success: true,
      message: 'Subscription created successfully.',
      data: {
        subscriptionId: razorpaySubscription.id,
        plan,
        keyId: process.env.RAZORPAY_KEY_ID,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error(
      'Create subscription error:',
      error.message
    );

    if (lockedSubscription) {
      await Subscription.findOneAndUpdate(
        {
          userId: req.user.id,
          pendingProviderSubscriptionId: null,
        },
        {
          $set: {
            pendingPlan: null,
          },
        }
      );
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to create subscription.',
    });
  }
};

export const verifySubscriptionPayment = async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_subscription_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_payment_id ||
      !razorpay_subscription_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: 'Missing payment verification details.',
      });
    }

    const subscription = await Subscription.findOne({
      userId: req.user.id,
      pendingProviderSubscriptionId: razorpay_subscription_id,
      pendingPlan: { $in: ['pro', 'business'] },
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Pending subscription not found.',
      });
    }

    const generatedSignature = crypto
      .createHmac(
        'sha256',
        process.env.RAZORPAY_KEY_SECRET
      )
      .update(
        `${razorpay_payment_id}|${subscription.pendingProviderSubscriptionId}`
      )
      .digest('hex');

    if (!safeCompare(generatedSignature, razorpay_signature)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature.',
      });
    }

    return res.status(200).json({
      success: true,
      message:
        'Checkout signature verified. Awaiting subscription activation confirmation.',
    });
  } catch (error) {
    console.error(
      'Subscription verification error:',
      error.message
    );

    return res.status(500).json({
      success: false,
      message: 'Payment verification failed.',
    });
  }
};



export const handleRazorpayWebhook = async (req, res) => {
  let webhookEventRecord = null;

  try {
    const signature = req.get('X-Razorpay-Signature');
    const eventId = req.get('x-razorpay-event-id');

    // 1. Verify the original raw request body.
    if (!verifyWebhookSignature(req.body, signature)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid webhook signature.',
      });
    }

    if (!eventId || eventId.length > 255) {
      return res.status(400).json({
        success: false,
        message: 'Missing or invalid webhook event ID.',
      });
    }

    // 2. Parse the payload only after signature verification.
    let payload;

    try {
      payload = JSON.parse(req.body.toString('utf8'));
    } catch {
      return res.status(400).json({
        success: false,
        message: 'Invalid webhook payload.',
      });
    }

    const eventName = payload.event;
    const eventCreatedAt = getWebhookDate(payload.created_at);

    if (typeof eventName !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Invalid webhook event.',
      });
    }

    // 3. Register this event to prevent duplicate processing.
    
    // 3. Register this event to prevent duplicate processing.
    const processingStartedAt = new Date();
    const staleProcessingBefore = new Date(
      Date.now() - 5 * 60 * 1000
    );

    try {
      webhookEventRecord = await WebhookEvent.create({
        eventId,
        event: eventName,
        status: 'processing',
        processingStartedAt,
      });
    } catch (error) {
      if (error.code === 11000) {
        const existingEvent = await WebhookEvent.findOne({
          eventId,
        });

        if (existingEvent?.status === 'processed') {
          return res.status(200).json({
            success: true,
            message: 'Duplicate event already processed.',
          });
        }

        if (existingEvent?.status === 'processing') {
          // Atomically claim events abandoned for more than 5 minutes.
          webhookEventRecord = await WebhookEvent.findOneAndUpdate(
            {
              eventId,
              status: 'processing',
              $or: [
                {
                  processingStartedAt: {
                    $lt: staleProcessingBefore,
                  },
                },
                {
                  processingStartedAt: null,
                },
              ],
            },
            {
              $set: {
                processingStartedAt: new Date(),
                errorMessage: null,
              },
            },
            {
              new: true,
            }
          );

          if (!webhookEventRecord) {
            return res.status(503).json({
              success: false,
              message: 'Event is already being processed. Please retry.',
            });
          }
        } else if (existingEvent?.status === 'failed') {
          // Atomically claim events previously marked as failed.
          webhookEventRecord = await WebhookEvent.findOneAndUpdate(
            {
              eventId,
              status: 'failed',
            },
            {
              $set: {
                status: 'processing',
                processingStartedAt: new Date(),
                errorMessage: null,
              },
            },
            {
              new: true,
            }
          );

          if (!webhookEventRecord) {
            return res.status(503).json({
              success: false,
              message: 'Event retry is already in progress.',
            });
          }
        } else {
          return res.status(503).json({
            success: false,
            message: 'Unable to claim webhook event. Please retry.',
          });
        }
      } else {
        throw error;
      }
    }


    // 4. Extract the subscription entity.
    const subscriptionEntity =
      payload.payload?.subscription?.entity;

    if (!subscriptionEntity?.id) {
      webhookEventRecord.status = 'processed';
      webhookEventRecord.processingStartedAt = null;
      webhookEventRecord.processedAt = new Date();
      await webhookEventRecord.save();

      return res.status(200).json({
        success: true,
        message: 'Event acknowledged.',
      });
    }

    // 5. Match this Razorpay subscription to FlowPilot.
    const subscription = await Subscription.findOne({
      $or: [
        {
          providerSubscriptionId: subscriptionEntity.id,
        },
        {
          pendingProviderSubscriptionId: subscriptionEntity.id,
        },
      ],
    });

    if (!subscription) {
      webhookEventRecord.status = 'processed';
      webhookEventRecord.processingStartedAt = null;
      webhookEventRecord.processedAt = new Date();
      await webhookEventRecord.save();

      return res.status(200).json({
        success: true,
        message: 'Subscription not associated with FlowPilot.',
      });
    }

    // Ignore older events that arrive after newer subscription updates.
if (
  eventCreatedAt &&
  subscription.lastWebhookCreatedAt &&
  eventCreatedAt < subscription.lastWebhookCreatedAt
) {
  webhookEventRecord.status = 'processed';
  webhookEventRecord.processingStartedAt = null;
  webhookEventRecord.processedAt = new Date();
  webhookEventRecord.errorMessage = null;

  await webhookEventRecord.save();

  return res.status(200).json({
    success: true,
    message: 'Outdated webhook event ignored.',
  });
}

    // 6. Verify that the subscription belongs to a configured plan.
    const paidPlan = getValidPaidPlan(
      subscriptionEntity.plan_id
    );

    if (!paidPlan) {
      webhookEventRecord.status = 'processed';
      webhookEventRecord.processingStartedAt = null;
      webhookEventRecord.processedAt = new Date();
      await webhookEventRecord.save();

      return res.status(200).json({
        success: true,
        message: 'Unrecognized Razorpay plan ignored.',
      });
    }

    if (eventCreatedAt) {
        subscription.lastWebhookCreatedAt = eventCreatedAt;
        }

    const subscriptionId = subscriptionEntity.id;
    const paymentEntity = payload.payload?.payment?.entity;

    // 7. Handle successful activation, renewal and resumption.
    if (
      [
        'subscription.activated',
        'subscription.charged',
        'subscription.resumed',
      ].includes(eventName)
    ) {
      subscription.plan = paidPlan;
      subscription.status = 'active';
      subscription.provider = 'razorpay';
      subscription.providerSubscriptionId = subscriptionId;
      subscription.providerCustomerId =
        subscriptionEntity.customer_id || null;

      subscription.pendingPlan = null;
      subscription.pendingProviderSubscriptionId = null;
      subscription.cancelAtPeriodEnd = false;

      Object.assign(
        subscription,
        getSubscriptionPeriod(subscriptionEntity)
      );

      await subscription.save();
      await reconcileUserWebsitesForPlan({
        userId: subscription.userId,
        plan: paidPlan,
      });

            // Record recurring payments only when required payment data is valid.
      if (eventName === 'subscription.charged') {
        const paymentId = paymentEntity?.id;
        const paymentAmount = paymentEntity?.amount;

        if (
          typeof paymentId === 'string' &&
          paymentId.length > 0 &&
          Number.isSafeInteger(paymentAmount) &&
          paymentAmount > 0 &&
          ['INR'].includes(paymentEntity?.currency || 'INR')
        ) {
          try {
  await Payment.findOneAndUpdate(
    {
      providerPaymentId: paymentId,
    },
    {
      $setOnInsert: {
        userId: subscription.userId,
        subscriptionId: subscription._id,
        provider: 'razorpay',
        providerPaymentId: paymentId,
        providerOrderId: null,
        plan: paidPlan,
        amount: paymentAmount,
        currency: paymentEntity.currency || 'INR',
        status: 'success',
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
    }
  );
} catch (error) {
  if (error.code === 11000) {
    const existingPayment = await Payment.findOne({
      providerPaymentId: paymentId,
    });

    if (existingPayment) {
      console.log(
        'Duplicate Razorpay payment ignored:',
        paymentId
      );
    } else {
      throw error;
    }
  } else {
    throw error;
  }
}
        } else {
          console.warn(
            'Razorpay charged event has invalid payment data:',
            subscriptionId
          );
        }
      }
    }

    // 8. Payment pending: retain current access while Razorpay retries.
else if (eventName === 'subscription.pending') {
  await subscription.save();
}

// 9. Retries exhausted or subscription paused.
else if (
  [
    'subscription.halted',
    'subscription.paused',
  ].includes(eventName)
) {
  subscription.status = 'past_due';
  await subscription.save();
}

    // 9. Cancellation, completion or expiration: return to Free.
    else if (
      [
        'subscription.cancelled',
        'subscription.completed',
        'subscription.expired',
      ].includes(eventName)
    ) {
      subscription.plan = 'free';
      subscription.status = 'active';
      subscription.provider = 'mock';

      subscription.providerSubscriptionId = null;
      subscription.providerCustomerId = null;

      subscription.pendingPlan = null;
      subscription.pendingProviderSubscriptionId = null;

      subscription.cancelAtPeriodEnd = false;
      subscription.currentPeriodStart = new Date();
      subscription.currentPeriodEnd = null;

      await subscription.save();
      await reconcileUserWebsitesForPlan({
        userId: subscription.userId,
        plan: 'free',
      });
    }

    // 10. Mark the event as successfully processed.
    webhookEventRecord.status = 'processed';
    webhookEventRecord.processingStartedAt = null;
    webhookEventRecord.processedAt = new Date();
    webhookEventRecord.errorMessage = null;

    await webhookEventRecord.save();

    return res.status(200).json({
      success: true,
      message: 'Webhook processed successfully.',
    });
  } catch (error) {
    console.error(
      'Razorpay webhook error:',
      error.message
    );

    // Allow Razorpay to retry failed processing.
    if (webhookEventRecord) {
      try {
        webhookEventRecord.status = 'failed';
        webhookEventRecord.processingStartedAt = null;
        webhookEventRecord.errorMessage =
          error.message.slice(0, 500);

        await webhookEventRecord.save();
      } catch (saveError) {
        console.error(
          'Webhook event update error:',
          saveError.message
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: 'Webhook processing failed.',
    });
  }
};


export const cancelPendingSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      userId: req.user.id,
      pendingPlan: { $in: ['pro', 'business'] },
      pendingProviderSubscriptionId: { $ne: null },
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No pending checkout found.',
      });
    }

    const pendingSubscriptionId =
      subscription.pendingProviderSubscriptionId;

    let razorpayResponse;

    try {
      razorpayResponse = await razorpay.subscriptions.cancel(
        pendingSubscriptionId,
        { cancel_at_cycle_end: false }
      );
    } catch (cancelError) {
      // Razorpay cannot cancel subscriptions before billing begins.
      if (
        cancelError.statusCode === 400 &&
        cancelError.error?.description?.includes(
          'no billing cycle is going on'
        )
      ) {
        razorpayResponse = await razorpay.subscriptions.fetch(
          pendingSubscriptionId
        );

        // Only release the lock for an unauthorized subscription.
        if (razorpayResponse.status !== 'created') {
          throw cancelError;
        }
      } else {
        throw cancelError;
      }
    }

    // Release the local lock only if it still references this checkout.
    const updatedSubscription = await Subscription.findOneAndUpdate(
      {
        _id: subscription._id,
        userId: req.user.id,
        pendingProviderSubscriptionId: pendingSubscriptionId,
      },
      {
        $set: {
          pendingPlan: null,
          pendingProviderSubscriptionId: null,
        },
      },
      { new: true }
    );

    if (!updatedSubscription) {
      return res.status(409).json({
        success: false,
        message: 'Pending checkout changed. Refresh your subscription.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Pending checkout released successfully.',
      data: {
        subscriptionId: pendingSubscriptionId,
        providerStatus: razorpayResponse.status,
      },
    });
  } catch (error) {
    console.error('Cancel pending subscription error:', {
      statusCode: error?.statusCode,
      description: error?.error?.description,
      fullError: error,
    });

    return res.status(500).json({
      success: false,
      message: 'Unable to cancel pending checkout.',
    });
  }
};

export const cancelSubscription = async (req, res) => {
  try {
    const { cancelAtPeriodEnd } = req.body;

    if (typeof cancelAtPeriodEnd !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'cancelAtPeriodEnd must be true or false.',
      });
    }

    const subscription = await Subscription.findOne({
      userId: req.user.id,
      plan: { $in: ['pro', 'business'] },
      provider: 'razorpay',
      providerSubscriptionId: { $ne: null },
      status: { $in: ['active', 'past_due'] },
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No cancellable paid subscription found.',
      });
    }

    if (subscription.cancelAtPeriodEnd) {
      return res.status(409).json({
        success: false,
        message: 'Subscription cancellation is already scheduled.',
      });
    }

    const razorpayResponse = await razorpay.subscriptions.cancel(
      subscription.providerSubscriptionId,
      {
        cancel_at_cycle_end: cancelAtPeriodEnd,
      }
    );

    subscription.cancelAtPeriodEnd = cancelAtPeriodEnd;
    await subscription.save();

    return res.status(200).json({
      success: true,
      message: cancelAtPeriodEnd
        ? 'Subscription cancellation scheduled for the end of the billing cycle.'
        : 'Subscription cancellation requested.',
      data: {
        subscriptionId: subscription.providerSubscriptionId,
        cancelAtPeriodEnd,
        providerStatus: razorpayResponse.status,
        currentPeriodEnd: subscription.currentPeriodEnd,
      },
    });
  } catch (error) {
    console.error('Cancel subscription error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to cancel subscription.',
    });
  }
};


export const getCurrentSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOneAndUpdate(
      { userId: req.user.id },
      {
        $setOnInsert: {
          userId: req.user.id,
          plan: 'free',
          status: 'active',
          provider: 'mock',
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    const planConfig = getPlanConfig(subscription.plan);

    return res.status(200).json({
      success: true,
      data: {
        plan: subscription.plan,
        planName: planConfig.name,
        status: subscription.status,
        websiteLimit: Number.isFinite(planConfig.websiteLimit)
          ? planConfig.websiteLimit
          : null,
        unlimitedWebsites: !Number.isFinite(planConfig.websiteLimit),
        scheduleMinutes: planConfig.scheduleMinutes,
        aiSuggestions: planConfig.aiSuggestions,
        currentPeriodStart: subscription.currentPeriodStart,
        currentPeriodEnd: subscription.currentPeriodEnd,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
        pendingPlan: subscription.pendingPlan,
        provider: subscription.provider,
      },
    });
  } catch (error) {
    console.error('Get current subscription error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve subscription details.',
    });
  }
};


export const getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({
      userId: req.user.id,
    })
      .select(
        'providerPaymentId plan amount currency status createdAt'
      )
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return res.status(200).json({
      success: true,
      data: payments,
    });
  } catch (error) {
    console.error('Get payment history error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve payment history.',
    });
  }
};
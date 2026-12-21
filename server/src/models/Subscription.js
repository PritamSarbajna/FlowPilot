
import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },

    plan: {
      type: String,
      enum: ['free', 'pro', 'business'],
      default: 'free',
    },

    status: {
      type: String,
      enum: [
        'active',
        'pending',
        'cancelled',
        'past_due',
        'expired',
      ],
      default: 'active',
    },

    currentPeriodStart: {
      type: Date,
      default: Date.now,
    },

    currentPeriodEnd: {
      type: Date,
      default: null,
    },

    cancelAtPeriodEnd: {
      type: Boolean,
      default: false,
    },

    lastWebhookCreatedAt: {
      type: Date,
      default: null,
    },

    provider: {
      type: String,
      enum: ['mock', 'razorpay'],
      default: 'mock',
    },

    providerCustomerId: {
      type: String,
      default: null,
    },

    providerSubscriptionId: {
      type: String,
      default: null,
    },

    pendingPlan: {
      type: String,
      enum: ['pro', 'business', null],
      default: null,
    },

    pendingProviderSubscriptionId: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Subscription = mongoose.model(
  'Subscription',
  subscriptionSchema
);

export default Subscription;

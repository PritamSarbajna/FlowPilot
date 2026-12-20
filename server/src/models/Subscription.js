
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

    provider: {
      type: String,
      enum: ['mock'],
      default: 'mock',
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

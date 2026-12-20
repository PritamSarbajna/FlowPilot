
import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    subscriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subscription',
      required: true,
    },

    provider: {
      type: String,
      enum: ['mock'],
      default: 'mock',
    },

    providerPaymentId: {
      type: String,
      required: true,
      unique: true,
    },

    providerEventId: {
      type: String,
      default: null,
    },

    plan: {
      type: String,
      enum: ['free', 'pro', 'business'],
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: 'INR',
    },

    status: {
      type: String,
      enum: ['pending', 'success', 'failed', 'refunded'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index(
  { providerEventId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      providerEventId: { $type: 'string' },
    },
  }
);

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;

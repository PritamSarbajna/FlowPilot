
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
      enum: ['mock', 'razorpay'],
      default: 'razorpay',
    },

    providerPaymentId: {
      type: String,
      required: true,
      unique: true,
    },

    providerOrderId: {
      type: String,
      default: null,
      index: true,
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

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;


import mongoose from 'mongoose';

const auditSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    websiteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Website',
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ['pending', 'running', 'completed', 'failed'],
      default: 'pending',
    },

    idempotencyKey: {
      type: String,
      required: true,
      unique: true,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    score: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },

    report: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    aiSuggestions: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    aiStatus: {
      type: String,
      enum: ['not_required', 'pending', 'completed', 'failed'],
      default: 'pending',
    },

    aiGenerationLockUntil: {
      type: Date,
      default: null,
    },

    error: {
      type: String,
      default: null,
    },

    retryCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

auditSchema.index({
  websiteId: 1,
  createdAt: -1,
});

const Audit = mongoose.model('Audit', auditSchema);

export default Audit;

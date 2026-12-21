
import mongoose from 'mongoose';

const websiteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    name: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    hostname: {
      type: String,
      required: true,
      lowercase: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    scheduleMinutes: {
      type: Number,
      enum: [15, 60, 1440],
      default: 1440,
    },

    nextRunAt: {
      type: Date,
      default: Date.now,
      index: true,
    },

    lastRunAt: {
      type: Date,
      default: null,
    },

    lastAuditStatus: {
      type: String,
      enum: ['pending', 'running', 'completed', 'failed'],
      default: null,
    },

    retryCount: {
  type: Number,
  default: 0,
  min: 0,
},

nextRetryAt: {
  type: Date,
  default: null,
  index: true,
},

lastAuditError: {
  type: String,
  default: null,
},
    
    auditLockToken: {
      type: String,
      default: null,
    },

    auditLockExpiresAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// A user cannot add the same website twice.
websiteSchema.index(
  { userId: 1, hostname: 1 },
  { unique: true }
);

// Used by the background scheduler.
websiteSchema.index({
  isActive: 1,
  nextRunAt: 1,
});

const Website = mongoose.model('Website', websiteSchema);

export default Website;


import mongoose from 'mongoose';

import { Audit, Website } from '../models/index.js';
import { executeWebsiteAudit } from '../services/auditExecution.service.js';
import { Subscription } from '../models/index.js';
import { generateAiSuggestions } from '../services/aiSuggestions.service.js';

const sendError = (res, status, message) => {
  return res.status(status).json({
    success: false,
    message,
  });
};

// POST /api/audits
export const createAudit = async (req, res, next) => {
  try {
    const { websiteId } = req.body;

    if (!mongoose.isValidObjectId(websiteId)) {
      return sendError(res, 400, 'A valid website ID is required');
    }

    const website = await Website.findOne({
      _id: websiteId,
      userId: req.user.id,
    });

    if (!website) {
      return sendError(res, 404, 'Website not found');
    }

    if (!website.isActive) {
      return sendError(res, 400, 'This website is inactive');
    }

    const result = await executeWebsiteAudit({
      websiteId: website._id,
      userId: req.user.id,
    });

    if (!result.success) {
  if (result.skipped) {
    return sendError(
      res,
      409,
      'An audit is already running for this website. Please try again later.'
    );
  }
      return sendError(
        res,
        502,
        'The website audit failed. Please check that the website is accessible and try again.'
      );
    }

    return res.status(201).json({
      success: true,
      message: 'Website audit completed successfully',
      audit: result.audit,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/audits
export const getAudits = async (req, res, next) => {
  try {
    const audits = await Audit.find({
      userId: req.user.id,
    })
      .populate('websiteId', 'name url hostname')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: audits.length,
      audits,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/audits/:id
export const getAuditById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, 400, 'A valid audit ID is required');
    }

    const audit = await Audit.findOne({
      _id: id,
      userId: req.user.id,
    }).populate('websiteId', 'name url hostname');

    if (!audit) {
      return sendError(res, 404, 'Audit not found');
    }

    return res.status(200).json({
      success: true,
      audit,
    });
  } catch (error) {
    next(error);
  }
};



// POST /api/audits/:id/ai-suggestions
export const generateAuditSuggestions = async (req, res, next) => {
  let auditId;
  let lockUntil;

  try {
    const { id } = req.params;
    auditId = id;

    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, 400, 'A valid audit ID is required');
    }

    // Verify the user's actual subscription from the database.
    const subscription = await Subscription.findOne({
      userId: req.user.id,
      status: 'active',
    });

    if (
      !subscription ||
      !['pro', 'business'].includes(subscription.plan)
    ) {
      return sendError(
        res,
        403,
        'AI suggestions are available on active Pro and Business plans only.'
      );
    }

    // Verify audit ownership.
    const audit = await Audit.findOne({
      _id: id,
      userId: req.user.id,
    });

    if (!audit) {
      return sendError(res, 404, 'Audit not found');
    }

    if (audit.status !== 'completed' || !audit.report) {
      return sendError(
        res,
        400,
        'AI suggestions require a completed website audit.'
      );
    }

    // Return previously generated suggestions instead of
    // spending Gemini quota again.
    if (
      audit.aiStatus === 'completed' &&
      audit.aiSuggestions
    ) {
      return res.status(200).json({
        success: true,
        message: 'AI suggestions already generated',
        aiSuggestions: audit.aiSuggestions,
      });
    }

    // Acquire an atomic generation lock.
    const now = new Date();
    lockUntil = new Date(now.getTime() + 5 * 60 * 1000);

    const lockedAudit = await Audit.findOneAndUpdate(
      {
        _id: id,
        userId: req.user.id,
        status: 'completed',
        $or: [
          { aiGenerationLockUntil: null },
          { aiGenerationLockUntil: { $exists: false } },
          { aiGenerationLockUntil: { $lte: now } },
        ],
      },
      {
        $set: {
          aiStatus: 'pending',
          aiGenerationLockUntil: lockUntil,
        },
      },
      {
        new: true,
      }
    );

    if (!lockedAudit) {
      return sendError(
        res,
        409,
        'AI suggestions are already being generated. Please try again shortly.'
      );
    }

    try {
      // Only the saved audit report is sent to Gemini.
      const suggestions = await generateAiSuggestions(
        lockedAudit.report
      );

      // Save only if this request still owns the lock.
      const savedAudit = await Audit.findOneAndUpdate(
        {
          _id: id,
          userId: req.user.id,
          aiGenerationLockUntil: lockUntil,
        },
        {
          $set: {
            aiSuggestions: suggestions,
            aiStatus: 'completed',
            aiGenerationLockUntil: null,
          },
        },
        {
          new: true,
        }
      );

      if (!savedAudit) {
        return sendError(
          res,
          409,
          'AI generation lock expired. Please try again.'
        );
      }

      return res.status(200).json({
        success: true,
        message: 'AI suggestions generated successfully',
        aiSuggestions: savedAudit.aiSuggestions,
      });
    } catch (error) {
      await Audit.updateOne(
        {
          _id: id,
          userId: req.user.id,
          aiGenerationLockUntil: lockUntil,
        },
        {
          $set: {
            aiStatus: 'failed',
            aiGenerationLockUntil: null,
          },
        }
      );

      throw error;
    }
  } catch (error) {
    next(error);
  }
};

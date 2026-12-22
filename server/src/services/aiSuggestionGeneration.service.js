
import { Audit, Subscription } from '../models/index.js';
import { generateAiSuggestions } from './aiSuggestions.service.js';

const AI_LOCK_DURATION_MS = 5 * 60 * 1000;

export const generateSuggestionsForAudit = async ({
  auditId,
  userId,
}) => {
  const subscription = await Subscription.findOne({
    userId,
    status: 'active',
    plan: { $in: ['pro', 'business'] },
  });

  if (!subscription) {
    return {
      success: false,
      reason: 'AI access is not available for this subscription.',
      skipped: true,
    };
  }

  const now = new Date();
  const lockUntil = new Date(now.getTime() + AI_LOCK_DURATION_MS);

  // Atomically claim this audit for AI generation.
  const audit = await Audit.findOneAndUpdate(
    {
      _id: auditId,
      userId,
      status: 'completed',
      report: { $ne: null },
      aiStatus: { $ne: 'completed' },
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
    },
  );

  if (!audit) {
    return {
      success: false,
      skipped: true,
      reason: 'Audit already has suggestions or is being processed.',
    };
  }

  try {
    const suggestions = await generateAiSuggestions(audit.report);

    const savedAudit = await Audit.findOneAndUpdate(
      {
        _id: auditId,
        userId,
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
      },
    );

    if (!savedAudit) {
      throw new Error('AI generation lock expired or was replaced.');
    }

    return {
      success: true,
      aiSuggestions: savedAudit.aiSuggestions,
    };
  } catch (error) {
    await Audit.updateOne(
      {
        _id: auditId,
        userId,
        aiGenerationLockUntil: lockUntil,
      },
      {
        $set: {
          aiStatus: 'failed',
          aiGenerationLockUntil: null,
        },
      },
    );

    throw error;
  }
};

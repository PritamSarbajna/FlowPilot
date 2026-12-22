import { Website } from '../models/index.js';
import { getPlanConfig } from '../config/plans.js';

/**
 * Reconciles a user's monitored websites when their subscription plan changes.
 * On downgrade to a plan with a smaller limit (e.g. Business -> Free),
 * preserves the oldest active website(s) up to `websiteLimit` and pauses excess
 * websites (`isActive: false`) without deleting historical audit data.
 */
export const reconcileUserWebsitesForPlan = async ({ userId, plan }) => {
  const planConfig = getPlanConfig(plan);

  if (!Number.isFinite(planConfig.websiteLimit)) {
    await Website.updateMany(
      { userId },
      { $set: { scheduleMinutes: planConfig.scheduleMinutes } }
    );
    return { keptActive: null, pausedCount: 0 };
  }

  const websites = await Website.find({ userId })
    .select('_id isActive createdAt')
    .sort({ isActive: -1, createdAt: 1, _id: 1 })
    .lean();

  if (websites.length === 0) {
    return { keptActive: 0, pausedCount: 0 };
  }

  const activeAllowedIds = websites
    .slice(0, planConfig.websiteLimit)
    .map((site) => site._id);

  const excessIds = websites
    .slice(planConfig.websiteLimit)
    .map((site) => site._id);

  if (activeAllowedIds.length > 0) {
    await Website.updateMany(
      { _id: { $in: activeAllowedIds }, userId },
      { $set: { scheduleMinutes: planConfig.scheduleMinutes } }
    );
  }

  let pausedCount = 0;

  if (excessIds.length > 0) {
    const result = await Website.updateMany(
      { _id: { $in: excessIds }, userId },
      {
        $set: {
          isActive: false,
          nextRetryAt: null,
          scheduleMinutes: planConfig.scheduleMinutes,
        },
      }
    );
    pausedCount = result.modifiedCount || 0;
  }

  return {
    keptActive: activeAllowedIds.length,
    pausedCount,
  };
};

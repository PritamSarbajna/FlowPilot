import cron from "node-cron";

import { Subscription, Website } from "../models/index.js";
import { PLANS, getPlanConfig } from "../config/plans.js";
import { executeWebsiteAudit } from "./auditExecution.service.js";

const MAX_WEBSITES_PER_TICK = 20;
const MAX_CONCURRENT_AUDITS = 2;

let isSchedulerRunning = false;

const runDueAudits = async () => {
  if (isSchedulerRunning) {
    return;
  }

  isSchedulerRunning = true;

  try {
    const now = new Date();

    const subscriptions = await Subscription.find({
      status: "active",
    })
      .select("userId plan")
      .lean();

    if (subscriptions.length === 0) {
      return;
    }

    const subscriptionMap = new Map(
      subscriptions.map((subscription) => [
        subscription.userId.toString(),
        subscription,
      ]),
    );

    const activeUserIds = subscriptions.map(
      (subscription) => subscription.userId,
    );

    const planPriorityBranches = Object.entries(PLANS).map(
      ([plan, config]) => ({
        case: {
          $eq: ["$subscription.plan", plan],
        },
        then: config.priority,
      }),
    );

    // Find websites due for either a normal audit or a retry.
    const websites = await Website.aggregate([
      {
        $match: {
          userId: { $in: activeUserIds },
          isActive: true,
          $or: [
            { nextRetryAt: { $lte: now } },
            {
              nextRetryAt: null,
              nextRunAt: { $lte: now },
            },
          ],
        },
      },
      {
        $lookup: {
          from: "subscriptions",
          localField: "userId",
          foreignField: "userId",
          as: "subscription",
        },
      },
      {
        $unwind: "$subscription",
      },
      {
        $match: {
          "subscription.status": "active",
        },
      },
      {
        $addFields: {
          planPriority: {
            $switch: {
              branches: planPriorityBranches,
              default: 1,
            },
          },
          dueAt: {
            $ifNull: ["$nextRetryAt", "$nextRunAt"],
          },
        },
      },
      {
        $sort: {
          planPriority: -1,
          dueAt: 1,
        },
      },
      {
        $limit: MAX_WEBSITES_PER_TICK,
      },
      {
        $project: {
          subscription: 0,
          planPriority: 0,
          dueAt: 0,
        },
      },
    ]);

    if (websites.length === 0) {
      return;
    }

    let nextIndex = 0;

    const worker = async () => {
      while (nextIndex < websites.length) {
        const website = websites[nextIndex];
        nextIndex += 1;

        try {
          const subscription = subscriptionMap.get(website.userId.toString());

          if (!subscription) {
            continue;
          }

          const planConfig = getPlanConfig(subscription.plan);

          await Website.updateOne(
            {
              _id: website._id,
              userId: website.userId,
              isActive: true,
            },
            {
              $set: {
                scheduleMinutes: planConfig.scheduleMinutes,
              },
            },
          );

          const isRetry = Boolean(website.nextRetryAt);

          const result = await executeWebsiteAudit({
            websiteId: website._id,
            userId: website.userId,
          });

          if (result.success) {
            console.log(
              `[Audit Scheduler] Completed ${isRetry ? "retry" : "scheduled audit"} for ${website.url}`,
            );
          } else if (result.retryScheduled) {
            console.warn(
              `[Audit Scheduler] Retry ${result.retryCount} scheduled for ${website.url} at ${result.nextRetryAt}`,
            );
          } else {
            console.warn(
              `[Audit Scheduler] Audit failed or skipped for ${website.url}:`,
              result.reason,
            );
          }
        } catch (error) {
          console.error(
            `[Audit Scheduler] Error processing website ${website._id}:`,
            error,
          );
        }
      }
    };

    const workerCount = Math.min(MAX_CONCURRENT_AUDITS, websites.length);

    await Promise.all(Array.from({ length: workerCount }, () => worker()));
  } catch (error) {
    console.error("[Audit Scheduler] Scheduler execution failed:", error);
  } finally {
    isSchedulerRunning = false;
  }
};

export const startAuditScheduler = () => {
  cron.schedule("* * * * *", () => {
    runDueAudits();
  });

  console.log("[Audit Scheduler] Background scheduler started.");
};

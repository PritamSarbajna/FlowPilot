import { randomUUID } from "node:crypto";

import { Audit, Website } from "../models/index.js";
import { AUDIT_RETRY_CONFIG, getRetryDelay } from "../config/retry.js";
import { crawlWebsite } from "./websiteCrawler.service.js";
import { generateSuggestionsForAudit } from './aiSuggestionGeneration.service.js';

const AUDIT_LOCK_DURATION_MS = 5 * 60 * 1000;

const RETRYABLE_HTTP_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504]);

const RETRYABLE_ERROR_CODES = new Set([
  "ECONNABORTED",
  "ETIMEDOUT",
  "ECONNRESET",
  "ECONNREFUSED",
  "EHOSTUNREACH",
  "EPIPE",
  "EAI_AGAIN",
]);

const isRetryableError = (error) => {
  if (RETRYABLE_HTTP_STATUSES.has(error.status)) {
    return true;
  }

  if (error.status >= 500 && error.status <= 599) {
    return true;
  }

  return RETRYABLE_ERROR_CODES.has(error.code);
};

const markStaleAuditsFailed = async (websiteId, staleBefore) => {
  await Audit.updateMany(
    {
      websiteId,
      status: { $in: ["pending", "running"] },
      startedAt: { $lte: staleBefore },
    },
    {
      $set: {
        status: "failed",
        completedAt: new Date(),
        error: "Audit expired because its execution lock timed out.",
      },
    },
  );
};

const startAuditLockHeartbeat = ({ websiteId, userId, lockToken }) => {
  let lockLost = false;
  let heartbeatInProgress = false;

  const timer = setInterval(async () => {
    if (heartbeatInProgress || lockLost) return;

    heartbeatInProgress = true;

    try {
      const now = new Date();

      const result = await Website.updateOne(
        {
          _id: websiteId,
          userId,
          auditLockToken: lockToken,
          auditLockExpiresAt: { $gt: now },
        },
        {
          $set: {
            auditLockExpiresAt: new Date(
              now.getTime() + AUDIT_LOCK_DURATION_MS,
            ),
          },
        },
      );

      if (result.modifiedCount !== 1) {
        lockLost = true;
      }
    } catch (error) {
      console.error("Audit lock renewal failed:", error);
      lockLost = true;
    } finally {
      heartbeatInProgress = false;
    }
  }, 60_000);

  return {
    stop: () => clearInterval(timer),
    isLost: () => lockLost,
  };
};

export const executeWebsiteAudit = async ({ websiteId, userId }) => {
  let website = null;
  let audit = null;
  let lockToken = null;
  let lockAcquired = false;
  let lockHeartbeat = null;

  try {
    website = await Website.findOne({
      _id: websiteId,
      userId,
      isActive: true,
    });

    if (!website) {
      return {
        success: false,
        reason: "Website not found or inactive",
      };
    }

    lockToken = randomUUID();

    const now = new Date();

    const lockedWebsite = await Website.findOneAndUpdate(
      {
        _id: website._id,
        userId,
        isActive: true,
        $or: [
          { auditLockToken: null },
          { auditLockExpiresAt: { $lte: now } },
          { auditLockExpiresAt: null },
        ],
      },
      {
        $set: {
          lastAuditStatus: "running",
          lastRunAt: now,
          auditLockToken: lockToken,
          auditLockExpiresAt: new Date(now.getTime() + AUDIT_LOCK_DURATION_MS),
        },
      },
      { returnDocument: "after" },
    );

    if (!lockedWebsite) {
      return {
        success: false,
        reason: "Another audit is already running",
        skipped: true,
      };
    }

    lockAcquired = true;

    lockHeartbeat = startAuditLockHeartbeat({
      websiteId: website._id,
      userId,
      lockToken,
    });

    await markStaleAuditsFailed(
      website._id,
      new Date(now.getTime() - AUDIT_LOCK_DURATION_MS),
    );

    audit = await Audit.create({
      userId,
      websiteId: website._id,
      status: "running",
      idempotencyKey: randomUUID(),
      startedAt: now,
      retryCount: website.retryCount || 0,
      aiStatus: "not_required",
    });

    // Crawl the homepage and up to five internal pages.
    const crawlResult = await crawlWebsite(lockedWebsite.url);

    const homepage = crawlResult.pages[0];

    if (!homepage) {
      throw new Error("The website homepage could not be audited.");
    }

    // Preserve the existing homepage report structure for dashboard compatibility.
    const report = {
      ...homepage.report,

      responseTimeMs: homepage.responseTimeMs,
      pageSizeBytes: homepage.pageSizeBytes,

      crawl: {
        robots: crawlResult.robots,

        averageScore: Math.round(
          crawlResult.pages.reduce(
            (total, page) => total + (page.report.score?.overall || 0),
            0,
          ) / crawlResult.pages.length,
        ),

        pages: crawlResult.pages.map((page) => ({
          url: page.url,
          status: page.status,
          responseTimeMs: page.responseTimeMs,
          pageSizeBytes: page.pageSizeBytes,
          score: page.report.score,
          findings: page.report.findings,
          report: page.report,
        })),

        pageErrors: crawlResult.pageErrors,
      },
    };

    if (lockHeartbeat.isLost()) {
      throw new Error("Audit lock renewal failed");
    }

    const stillOwnsLock = await Website.exists({
      _id: website._id,
      userId,
      auditLockToken: lockToken,
      auditLockExpiresAt: { $gt: new Date() },
    });

    if (!stillOwnsLock) {
      throw new Error("Audit lock expired or was replaced");
    }

    audit.status = "completed";
    audit.completedAt = new Date();
    audit.score = report.score.overall;
    audit.report = report;
    audit.error = null;

    await audit.save();

    const completedAt = new Date();

    const releaseResult = await Website.updateOne(
      {
        _id: website._id,
        userId,
        auditLockToken: lockToken,
      },
      {
        $set: {
          lastAuditStatus: "completed",
          lastRunAt: completedAt,
          nextRunAt: new Date(
            completedAt.getTime() + lockedWebsite.scheduleMinutes * 60 * 1000,
          ),
          retryCount: 0,
          nextRetryAt: null,
          lastAuditError: null,
          auditLockToken: null,
          auditLockExpiresAt: null,
        },
      },
    );

    if (releaseResult.modifiedCount !== 1) {
      throw new Error("Could not release the audit lock");
    }

    lockAcquired = false;

// Automatically generate AI recommendations for eligible subscribers.
// AI failure must never turn a successful SEO audit into a failed audit.
// Start AI generation in the background.
// Do not delay the completed audit response.
void generateSuggestionsForAudit({
  auditId: audit._id,
  userId,
}).catch((aiError) => {
  console.error(
    `[AI Suggestions] Automatic generation failed for audit ${audit._id}:`,
    aiError.message,
  );
});

return {
  success: true,
      audit: {
        id: audit._id,
        websiteId: audit.websiteId,
        status: audit.status,
        score: audit.score,
        report: audit.report,
        startedAt: audit.startedAt,
        completedAt: audit.completedAt,
        createdAt: audit.createdAt,
      },
    };
  } catch (error) {
    console.error("Audit execution failed:", error);

    if (audit) {
      try {
        audit.status = "failed";
        audit.completedAt = new Date();
        audit.error = "The audit could not be completed. Please try again.";
        await audit.save();
      } catch (saveError) {
        console.error("Could not update failed audit:", saveError);
      }
    }

    let retryScheduled = false;
    let nextRetryAt = null;
    let currentRetryCount = website?.retryCount || 0;

    if (lockAcquired && website && lockToken) {
      try {
        const failureTime = new Date();
        const retryable = isRetryableError(error);

        if (retryable && currentRetryCount < AUDIT_RETRY_CONFIG.maxRetries) {
          currentRetryCount += 1;

          const delay = getRetryDelay(currentRetryCount);

          if (delay !== null) {
            nextRetryAt = new Date(failureTime.getTime() + delay);

            retryScheduled = true;
          }
        }

        const updateFields = {
          lastAuditStatus: "failed",
          lastRunAt: failureTime,
          lastAuditError: String(
            error.message || "Audit execution failed",
          ).slice(0, 500),
          auditLockToken: null,
          auditLockExpiresAt: null,
        };

        if (retryScheduled) {
          updateFields.retryCount = currentRetryCount;
          updateFields.nextRetryAt = nextRetryAt;
        } else {
          updateFields.retryCount = 0;
          updateFields.nextRetryAt = null;
          updateFields.nextRunAt = new Date(
            failureTime.getTime() + website.scheduleMinutes * 60 * 1000,
          );
        }

        const releaseResult = await Website.updateOne(
          {
            _id: website._id,
            userId,
            auditLockToken: lockToken,
          },
          {
            $set: updateFields,
          },
        );

        if (releaseResult.modifiedCount !== 1) {
          console.error(
            "Audit failure recorded, but lock release was not confirmed.",
          );
        }
      } catch (updateError) {
        console.error("Could not release audit lock:", updateError);
      }
    }

    return {
      success: false,
      reason: error.message || "Audit execution failed",
      auditId: audit?._id || null,
      retryScheduled,
      retryCount: currentRetryCount,
      nextRetryAt,
    };
  } finally {
    lockHeartbeat?.stop();
  }
};

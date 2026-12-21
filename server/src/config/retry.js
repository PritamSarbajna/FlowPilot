
export const AUDIT_RETRY_CONFIG = {
  // Maximum number of retries after the initial attempt.
  maxRetries: 3,

  // Exponential backoff delays in milliseconds.
  delays: [
    60 * 1000,       // 1 minute
    5 * 60 * 1000,   // 5 minutes
    15 * 60 * 1000,  // 15 minutes
  ],
};

export const getRetryDelay = (retryCount) => {
  const index = retryCount - 1;

  if (
    index < 0 ||
    index >= AUDIT_RETRY_CONFIG.delays.length
  ) {
    return null;
  }

  return AUDIT_RETRY_CONFIG.delays[index];
};

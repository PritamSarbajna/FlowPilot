import axios from "axios";
import http from "node:http";
import https from "node:https";

import {
  validatePublicUrl,
  resolvePublicAddresses,
} from "../utils/urlSafety.js";

const MAX_REDIRECTS = 5;
const REQUEST_TIMEOUT_MS = 15000;
const MAX_HTML_RESPONSE_BYTES = 3 * 1024 * 1024;
const MAX_RESOURCE_RESPONSE_BYTES = 256 * 1024;

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

const createHttpError = (status) => {
  const error = new Error(`The website returned HTTP ${status}`);
  error.status = status;
  return error;
};

/**
 * Resolve and validate the hostname again when Node opens
 * a connection. This helps protect against DNS rebinding.
 */
const pinnedLookup = (hostname, options, callback) => {
  resolvePublicAddresses(hostname)
    .then((records) => {
      if (options?.all) {
        callback(null, records);
        return;
      }

      const selected = records[0];

      callback(null, selected.address, selected.family);
    })
    .catch(callback);
};

const createAgents = () => ({
  httpAgent: new http.Agent({
    keepAlive: false,
    lookup: pinnedLookup,
  }),

  httpsAgent: new https.Agent({
    keepAlive: false,
    lookup: pinnedLookup,
  }),
});

const isHtmlContentType = (contentType = "") => {
  const normalized = contentType.toLowerCase();

  return (
    normalized.includes("text/html") ||
    normalized.includes("application/xhtml+xml")
  );
};

const validateWithSignal = async (url, signal) => {
  if (!signal) {
    return validatePublicUrl(url);
  }

  if (signal.aborted) {
    throw new Error("Resource check time budget exceeded");
  }

  return new Promise((resolve, reject) => {
    const onAbort = () => {
      cleanup();
      reject(new Error("Resource check time budget exceeded"));
    };

    const cleanup = () => {
      signal.removeEventListener("abort", onAbort);
    };

    signal.addEventListener("abort", onAbort, { once: true });

    validatePublicUrl(url).then(
      (result) => {
        cleanup();
        resolve(result);
      },
      (error) => {
        cleanup();
        reject(error);
      },
    );

    if (signal.aborted) {
      onAbort();
    }
  });
};

/**
 * Performs one request without automatically following redirects.
 * Every destination is validated before its request is made.
 */
const requestPublicUrl = async ({
  inputUrl,
  timeout,
  maxResponseBytes,
  accept,
  useRange = false,
  signal,
}) => {
  const safeTarget = await validateWithSignal(inputUrl, signal);
  const agents = createAgents();

  try {
    const response = await axios.request({
      method: "GET",
      url: safeTarget.url,

      httpAgent: agents.httpAgent,
      httpsAgent: agents.httpsAgent,

      proxy: false,
      maxRedirects: 0,

      timeout,
      signal,
      maxContentLength: maxResponseBytes,
      maxBodyLength: maxResponseBytes,

      responseType: "arraybuffer",
      validateStatus: () => true,

      headers: {
        Accept: accept,
        "Accept-Encoding": "identity",
        "User-Agent": "FlowPilotBot/1.0 (+https://flowpilot.example)",
        ...(useRange ? { Range: "bytes=0-0" } : {}),
      },
    });

    const body = Buffer.from(response.data || []);

    if (body.length > maxResponseBytes) {
      throw new Error("The website response exceeded the size limit");
    }

    return {
      url: safeTarget.url,
      status: response.status,
      contentType: response.headers["content-type"] || "",
      contentLength: response.headers["content-length"] || null,
      location: response.headers.location || null,
      body,
    };
  } finally {
    agents.httpAgent.destroy();
    agents.httpsAgent.destroy();
  }
};

/**
 * Safely fetches a public HTML page.
 *
 * Existing audit behavior is preserved.
 */
export const safeFetchHtml = async (inputUrl) => {
  let currentUrl = inputUrl;
  const startedAt = Date.now();

  for (
    let redirectCount = 0;
    redirectCount <= MAX_REDIRECTS;
    redirectCount += 1
  ) {
    const response = await requestPublicUrl({
      inputUrl: currentUrl,
      timeout: REQUEST_TIMEOUT_MS,
      maxResponseBytes: MAX_HTML_RESPONSE_BYTES,
      accept: "text/html,application/xhtml+xml",
    });

    if (REDIRECT_STATUSES.has(response.status)) {
      const location = response.location;

      if (!location) {
        throw new Error(
          "The website returned a redirect without a destination",
        );
      }

      if (redirectCount === MAX_REDIRECTS) {
        throw new Error("The website exceeded the redirect limit");
      }

      currentUrl = new URL(location, response.url).toString();
      continue;
    }

    if (response.status < 200 || response.status >= 300) {
      throw createHttpError(response.status);
    }

    if (!isHtmlContentType(response.contentType)) {
      throw new Error("The URL did not return an HTML document");
    }

    return {
      url: response.url,
      status: response.status,
      contentType: response.contentType,
      responseTimeMs: Date.now() - startedAt,
      pageSizeBytes: response.body.length,
      body: response.body,
    };
  }

  throw new Error("Unable to fetch the website safely");
};

/**
 * Verifies a public website is live and reachable over HTTP(S) before saving.
 * Validates every redirect target and confirms a non-error HTML response.
 */
export const verifyLiveWebsite = async (inputUrl) => {
  let currentUrl = inputUrl;

  for (
    let redirectCount = 0;
    redirectCount <= MAX_REDIRECTS;
    redirectCount += 1
  ) {
    let response;

    try {
      response = await requestPublicUrl({
        inputUrl: currentUrl,
        timeout: 10000,
        maxResponseBytes: MAX_HTML_RESPONSE_BYTES,
        accept: "text/html,application/xhtml+xml,*/*",
      });
    } catch (error) {
      throw new Error(
        `Could not reach the website (${error.message}). Make sure the domain exists and is online.`
      );
    }

    if (REDIRECT_STATUSES.has(response.status)) {
      if (!response.location) {
        throw new Error(
          "The website returned a redirect without a valid destination."
        );
      }

      if (redirectCount === MAX_REDIRECTS) {
        throw new Error("The website exceeded the maximum redirect limit.");
      }

      currentUrl = new URL(response.location, response.url).toString();
      continue;
    }

    if (response.status < 200 || response.status >= 400) {
      throw new Error(
        `The website responded with HTTP ${response.status} during the live check.`
      );
    }

    if (response.contentType && !isHtmlContentType(response.contentType)) {
      throw new Error("The URL did not return an HTML webpage.");
    }

    const parsed = new URL(response.url);

    return {
      url: parsed.toString(),
      hostname: parsed.hostname.replace(/^\[|\]$/g, "").toLowerCase(),
      status: response.status,
    };
  }

  throw new Error("Unable to verify website reachability.");
};


/**
 * Safely fetches a public text resource such as robots.txt.
 * Redirects are manually followed and every destination is validated.
 */
export const safeFetchText = async (
  inputUrl,
  { maxResponseBytes = 512 * 1024 } = {}
) => {
  let currentUrl = inputUrl;

  for (
    let redirectCount = 0;
    redirectCount <= MAX_REDIRECTS;
    redirectCount += 1
  ) {
    const response = await requestPublicUrl({
      inputUrl: currentUrl,
      timeout: REQUEST_TIMEOUT_MS,
      maxResponseBytes,
      accept: "text/plain,text/*,*/*",
    });

    if (REDIRECT_STATUSES.has(response.status)) {
      if (!response.location) {
        throw new Error(
          "The text resource redirected without a destination",
        );
      }

      if (redirectCount === MAX_REDIRECTS) {
        throw new Error("The text resource exceeded the redirect limit");
      }

      currentUrl = new URL(
        response.location,
        response.url,
      ).toString();

      continue;
    }

    return {
      url: response.url,
      status: response.status,
      contentType: response.contentType,
      body: response.body,
    };
  }

  throw new Error("Unable to fetch the text resource safely");
};


/**
 * Checks a public resource using a small GET request.
 *
 * HTTP error responses are returned to the caller instead of
 * being thrown, so the resource checker can classify them.
 */
export const safeFetchResource = async (inputUrl, { signal } = {}) => {
  let currentUrl = inputUrl;

  for (
    let redirectCount = 0;
    redirectCount <= MAX_REDIRECTS;
    redirectCount += 1
  ) {
    const response = await requestPublicUrl({
      inputUrl: currentUrl,
      timeout: 5000,
      maxResponseBytes: MAX_RESOURCE_RESPONSE_BYTES,
      accept: "*/*",
      useRange: true,
      signal,
    });

    if (REDIRECT_STATUSES.has(response.status)) {
      const location = response.location;

      if (!location) {
        return {
          url: response.url,
          status: response.status,
          result: "inconclusive",
          reason: "Redirect has no destination",
        };
      }

      if (redirectCount === MAX_REDIRECTS) {
        return {
          url: response.url,
          status: response.status,
          result: "inconclusive",
          reason: "Redirect limit exceeded",
        };
      }

      try {
        currentUrl = new URL(location, response.url).toString();
      } catch {
        return {
          url: response.url,
          status: response.status,
          result: "inconclusive",
          reason: "Invalid redirect destination",
        };
      }

      continue;
    }

    let result = "working";
    let reason = null;

    if (response.status === 404 || response.status === 410) {
      result = "broken";
      reason = `HTTP ${response.status}`;
    } else if (response.status >= 500) {
      result = "server_error";
      reason = `HTTP ${response.status}`;
    } else if (response.status === 429) {
      result = "inconclusive";
      reason = "Rate limited";
    } else if (response.status >= 400) {
      result = "inconclusive";
      reason = `HTTP ${response.status}`;
    } else if (response.status < 200 || response.status >= 300) {
      result = "inconclusive";
      reason = `Unexpected HTTP ${response.status}`;
    }

    return {
      url: response.url,
      status: response.status,
      contentType: response.contentType,
      result,
      reason,
    };
  }

  return {
    url: currentUrl,
    status: null,
    result: "inconclusive",
    reason: "Unable to complete the request",
  };
};

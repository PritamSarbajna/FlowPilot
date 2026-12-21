import { safeFetchResource } from "./safeFetch.service.js";

const MAX_LINKS = 30;
const MAX_IMAGES = 20;
const CONCURRENCY = 3;
const RESOURCE_CHECK_BUDGET_MS = 30_000;

const isBlockedError = (message = "") => {
  return /restricted IP|local and internal|standard HTTP|credentials are not allowed|Only HTTP and HTTPS|invalid website hostname/i.test(
    message,
  );
};

const normalizeResourceUrl = (input, baseUrl) => {
  if (typeof input !== "string" || !input.trim()) {
    return null;
  }

  try {
    const parsed = new URL(input.trim(), baseUrl);

    if (!["http:", "https:"].includes(parsed.protocol)) {
      return null;
    }

    parsed.hash = "";

    return parsed.toString();
  } catch {
    return null;
  }
};

const prepareResources = (links, images, baseUrl) => {
  const preparedLinks = links
    .filter((link) => ["internal", "external"].includes(link.type))
    .map((link) => ({
      url: normalizeResourceUrl(link.url || link.href, baseUrl),
      text: link.text || "",
      type: link.type,
    }))
    .filter((link) => link.url)
    .slice(0, MAX_LINKS);

  const preparedImages = images
    .map((image) => ({
      url: normalizeResourceUrl(image.src, baseUrl),
      alt: image.alt ?? null,
    }))
    .filter((image) => image.url)
    .slice(0, MAX_IMAGES);

  return {
    links: preparedLinks,
    images: preparedImages,
  };
};

/**
 * Runs resource requests with a fixed concurrency limit.
 */
const runWithConcurrency = async (
  items,
  worker,
  concurrency,
  signal,
) => {
  const results = new Array(items.length);
  let nextIndex = 0;

  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    async () => {
      while (true) {
        const currentIndex = nextIndex;
        nextIndex += 1;

        if (currentIndex >= items.length) {
          break;
        }

        results[currentIndex] = await worker(
          items[currentIndex],
          signal,
        );
      }
    },
  );

  await Promise.all(workers);

  return results;
};

const classifyResource = async (resource, signal) => {
  if (signal.aborted) {
    return {
      ...resource,
      requestedUrl: resource.url,
      status: null,
      result: "inconclusive",
      reason: "Resource check time budget exceeded",
    };
  }

  try {
    const result = await safeFetchResource(resource.url, { signal });

    return {
      ...resource,
      ...result,
      requestedUrl: resource.url,
    };
  } catch (error) {
    const message = error.message || "Resource request failed";

    if (signal.aborted) {
      return {
        ...resource,
        requestedUrl: resource.url,
        status: null,
        result: "inconclusive",
        reason: "Resource check time budget exceeded",
      };
    }

    return {
      ...resource,
      requestedUrl: resource.url,
      status: null,
      result: isBlockedError(message) ? "blocked" : "inconclusive",
      reason: isBlockedError(message)
        ? "Destination rejected by security validation"
        : message,
    };
  }
};

const summarizeResults = (results) => {
  const summary = {
    checked: results.length,
    working: 0,
    broken: 0,
    serverErrors: 0,
    blocked: 0,
    inconclusive: 0,
    invalidType: 0,
  };

  for (const item of results) {
    switch (item.result) {
      case "working":
        summary.working += 1;
        break;

      case "broken":
        summary.broken += 1;
        break;

      case "server_error":
        summary.serverErrors += 1;
        break;

      case "blocked":
        summary.blocked += 1;
        break;

      case "invalid_type":
        summary.invalidType += 1;
        break;

      default:
        summary.inconclusive += 1;
        break;
    }
  }

  return summary;
};

/**
 * Checks internal/external links and image resources.
 *
 * Each unique URL is requested only once, even if it appears
 * in multiple places in the document.
 */
export const checkPageResources = async ({
  links = [],
  images = [],
  baseUrl,
}) => {
  const prepared = prepareResources(links, images, baseUrl);

  const uniqueResources = new Map();

  for (const resource of [...prepared.links, ...prepared.images]) {
    if (!uniqueResources.has(resource.url)) {
      uniqueResources.set(resource.url, {
        url: resource.url,
      });
    }
  }

  const uniqueList = [...uniqueResources.values()];

  const controller = new AbortController();

const deadlineTimer = setTimeout(() => {
  controller.abort();
}, RESOURCE_CHECK_BUDGET_MS);

let checkedResults;

try {
  checkedResults = await runWithConcurrency(
    uniqueList,
    classifyResource,
    CONCURRENCY,
    controller.signal,
  );
} finally {
  clearTimeout(deadlineTimer);
}

  const resultsByUrl = new Map(
  checkedResults.map((result) => [result.requestedUrl, result])
);

  const checkedLinks = prepared.links.map((link) => ({
    ...link,
    ...(resultsByUrl.get(link.url) || {
      result: "inconclusive",
      status: null,
      reason: "Resource was not checked",
    }),
  }));

  const checkedImages = prepared.images.map((image) => {
    const checked = resultsByUrl.get(image.url) || {
      result: "inconclusive",
      status: null,
      reason: "Resource was not checked",
    };

    const contentType = (checked.contentType || "").toLowerCase();

    if (checked.result === "working" && !contentType.startsWith("image/")) {
      return {
        ...image,
        ...checked,
        result: "invalid_type",
        reason: `Expected an image but received ${contentType || "unknown content type"}`,
      };
    }

    return {
      ...image,
      ...checked,
    };
  });

  return {
    links: {
      ...summarizeResults(checkedLinks),
      internal: checkedLinks.filter((item) => item.type === "internal").length,
      external: checkedLinks.filter((item) => item.type === "external").length,
      results: checkedLinks,
    },

    images: {
      ...summarizeResults(checkedImages),
      results: checkedImages,
    },
  };
};

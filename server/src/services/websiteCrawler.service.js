import { safeFetchHtml } from './safeFetch.service.js';
import { analyzeHtml } from './seoAnalyzer.service.js';
import { checkPageResources } from './resourceChecker.service.js';
import {
  getRobotsRules,
  isAllowedByRobots,
  checkSitemaps,
} from './robots.service.js';

const MAX_INTERNAL_PAGES = 5;
const MAX_URL_LENGTH = 2048;

const normalizePageUrl = (input, baseUrl) => {
  try {
    const parsed = new URL(input, baseUrl);

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }

    if (parsed.username || parsed.password) {
      return null;
    }

    parsed.hash = '';

    const normalized = parsed.toString();

    if (normalized.length > MAX_URL_LENGTH) {
      return null;
    }

    return normalized;
  } catch {
    return null;
  }
};

const isSameWebsite = (url, websiteUrl) => {
  try {
    return (
      new URL(url).origin.toLowerCase() ===
      new URL(websiteUrl).origin.toLowerCase()
    );
  } catch {
    return false;
  }
};

const analyzePage = async (url, websiteUrl) => {
  const fetchedPage = await safeFetchHtml(url);

  if (!isSameWebsite(fetchedPage.url, websiteUrl)) {
    throw new Error('Page redirected outside the original website.');
  }

  const html = fetchedPage.body.toString('utf8');
  const report = analyzeHtml(html, fetchedPage.url);

  report.resourceChecks = await checkPageResources({
    links: report.links.samples,
    images: report.images.samples,
    baseUrl: fetchedPage.url,
  });

  return {
    url: fetchedPage.url,
    status: fetchedPage.status,
    responseTimeMs: fetchedPage.responseTimeMs,
    pageSizeBytes: fetchedPage.pageSizeBytes,
    report,
  };
};
export const crawlWebsite = async (websiteUrl) => {
  const robots = await getRobotsRules(websiteUrl);

  const sitemapAudit = await checkSitemaps(
  websiteUrl,
  robots.sitemap
);

  const homepageUrl = normalizePageUrl(websiteUrl, websiteUrl);

  if (!homepageUrl) {
    throw new Error('Invalid homepage URL.');
  }

  if (!isAllowedByRobots(robots.parser, homepageUrl)) {
    throw new Error('The website robots.txt disallows crawling its homepage.');
  }

  const homepage = await analyzePage(homepageUrl, websiteUrl);

  const visited = new Set([homepage.url]);
  const queue = [];

  let internalPagesAttempted = 0;

  const addInternalLinks = (page) => {
    for (const link of page.report.links.samples) {
      if (link.type !== 'internal' || !link.url) {
        continue;
      }

      const normalizedUrl = normalizePageUrl(
        link.url,
        page.url
      );

      if (!normalizedUrl) continue;

      if (!isSameWebsite(normalizedUrl, websiteUrl)) {
        continue;
      }

      if (visited.has(normalizedUrl)) continue;

      if (!isAllowedByRobots(robots.parser, normalizedUrl)) {
        continue;
      }

      visited.add(normalizedUrl);
      queue.push(normalizedUrl);
    }
  };

  addInternalLinks(homepage);

  const pages = [homepage];
  const pageErrors = [];

  while (
    queue.length > 0 &&
    internalPagesAttempted < MAX_INTERNAL_PAGES
  ) {
    const nextUrl = queue.shift();

    internalPagesAttempted += 1;

    try {
      const page = await analyzePage(nextUrl, websiteUrl);

      pages.push(page);
      addInternalLinks(page);
    } catch (error) {
      pageErrors.push({
        url: nextUrl,
        error: String(
          error.message || 'Page could not be audited'
        ).slice(0, 300),
      });
    }
  }

  return {
    websiteUrl,
    robots: {
        available: robots.available,
        sitemaps: robots.sitemap || [],
        sitemapAudit,
    },
    crawlSummary: {
      pagesAudited: pages.length,
      internalPagesAudited: pages.length - 1,
      internalPagesAttempted,
      maximumInternalPages: MAX_INTERNAL_PAGES,
      pagesFailed: pageErrors.length,
    },
    pages,
    pageErrors,
  };
};
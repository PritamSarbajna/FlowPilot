
import robotsParser from 'robots-parser';
import { load } from 'cheerio';

import { safeFetchText } from './safeFetch.service.js';

const USER_AGENT = 'FlowPilotBot';
const MAX_SITEMAPS = 5;
const MAX_SITEMAP_URLS = 5000;
const MAX_SITEMAP_BYTES = 5 * 1024 * 1024;

export const getRobotsRules = async (websiteUrl) => {
  const origin = new URL(websiteUrl).origin;
  const robotsUrl = `${origin}/robots.txt`;

  try {
    const response = await safeFetchText(robotsUrl);

    if (response.status === 404 || response.status === 410) {
      return {
        available: false,
        parser: null,
        sitemap: [],
      };
    }

    if (response.status < 200 || response.status >= 300) {
      throw new Error(
        `robots.txt returned HTTP ${response.status}`
      );
    }

    const content = response.body.toString('utf8');

    const parser = robotsParser(response.url, content);

    return {
      available: true,
      parser,
      sitemap: parser.getSitemaps() || [],
    };
  } catch (error) {
    throw new Error(
      `Could not safely retrieve robots.txt: ${error.message}`
    );
  }
};

export const isAllowedByRobots = (parser, pageUrl) => {
  if (!parser) return true;

  return parser.isAllowed(pageUrl, USER_AGENT) !== false;
};

/**
 * Normalizes a sitemap URL and rejects unsafe URL formats.
 * SSRF protection is additionally enforced by safeFetchText.
 */
const normalizeSitemapUrl = (input, baseUrl) => {
  try {
    const parsed = new URL(input, baseUrl);

    if (
      !['http:', 'https:'].includes(parsed.protocol) ||
      parsed.username ||
      parsed.password
    ) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
};

/**
 * Analyzes a sitemap XML document.
 *
 * Sitemap indexes return their child sitemap URLs.
 * URL sets return their valid page URL count.
 */
const analyzeSitemapXml = (xml) => {
  const $ = load(xml, {
    xmlMode: true,
  });

  const isUrlSet = $('urlset').length > 0;
  const isSitemapIndex = $('sitemapindex').length > 0;

  if (!isUrlSet && !isSitemapIndex) {
    return {
      validXml: false,
      type: 'unknown',
      urlsFound: 0,
      childSitemaps: [],
      error: 'The response does not contain a valid sitemap root element.',
    };
  }

  const locations = $('loc')
    .toArray()
    .slice(0, MAX_SITEMAP_URLS);

  const validLocations = locations
    .map((element) => $(element).text().trim())
    .filter((value) => {
      try {
        const parsed = new URL(value);

        return (
          ['http:', 'https:'].includes(parsed.protocol) &&
          !parsed.username &&
          !parsed.password
        );
      } catch {
        return false;
      }
    });

  return {
    validXml: true,
    type: isSitemapIndex ? 'sitemapindex' : 'urlset',
    urlsFound: isUrlSet ? validLocations.length : 0,
    childSitemaps: isSitemapIndex ? validLocations : [],
    error: null,
  };
};

/**
 * Safely retrieves and validates discovered sitemap files,
 * including child sitemaps referenced by sitemap indexes.
 */
export const checkSitemaps = async (
  websiteUrl,
  discoveredSitemaps = []
) => {
  const origin = new URL(websiteUrl).origin;

  const candidates = discoveredSitemaps.length > 0
    ? discoveredSitemaps
    : [`${origin}/sitemap.xml`];

  const queue = [];
  const queued = new Set();

  const enqueueSitemap = (inputUrl, baseUrl = origin) => {
    const normalizedUrl = normalizeSitemapUrl(
      inputUrl,
      baseUrl
    );

    if (!normalizedUrl || queued.has(normalizedUrl)) {
      return;
    }

    if (queued.size >= MAX_SITEMAPS) {
      return;
    }

    queued.add(normalizedUrl);
    queue.push(normalizedUrl);
  };

  for (const candidate of candidates) {
    enqueueSitemap(candidate);
  }

  const results = [];

  while (
    queue.length > 0 &&
    results.length < MAX_SITEMAPS
  ) {
    const sitemapUrl = queue.shift();

    try {
      const response = await safeFetchText(sitemapUrl, {
        maxResponseBytes: MAX_SITEMAP_BYTES,
      });

      if (response.status === 404 || response.status === 410) {
        results.push({
          url: sitemapUrl,
          status: response.status,
          available: false,
          validXml: false,
          type: 'unknown',
          urlsFound: 0,
          error: 'Sitemap file not found.',
        });

        continue;
      }

      if (response.status < 200 || response.status >= 300) {
        results.push({
          url: sitemapUrl,
          status: response.status,
          available: false,
          validXml: false,
          type: 'unknown',
          urlsFound: 0,
          error: `Sitemap returned HTTP ${response.status}.`,
        });

        continue;
      }

      const xml = response.body.toString('utf8');
      const analysis = analyzeSitemapXml(xml);

      results.push({
        url: response.url,
        status: response.status,
        available: true,
        ...analysis,
      });

      // Sitemap indexes contain references to child sitemap files.
      // Resolve them against the final URL after redirects.
      if (analysis.validXml && analysis.type === 'sitemapindex') {
        for (const childSitemap of analysis.childSitemaps) {
          if (results.length + queue.length >= MAX_SITEMAPS) {
            break;
          }

          enqueueSitemap(childSitemap, response.url);
        }
      }
    } catch (error) {
      results.push({
        url: sitemapUrl,
        status: null,
        available: false,
        validXml: false,
        type: 'unknown',
        urlsFound: 0,
        error: String(
          error.message || 'Sitemap could not be checked'
        ).slice(0, 300),
      });
    }
  }

  return {
    checked: results.length,
    valid: results.filter((item) => item.validXml).length,
    unavailable: results.filter((item) => !item.available).length,
    totalUrlsFound: results.reduce(
      (total, item) => total + item.urlsFound,
      0
    ),
    results,
  };
};

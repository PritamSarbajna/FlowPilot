
import { load } from 'cheerio';

const CATEGORIES = [
  'Metadata',
  'Content',
  'Indexability',
  'Technical',
  'Accessibility',
  'Enhancements',
];

const normalizeText = (value = '') =>
  String(value).replace(/\s+/g, ' ').trim();

const getMetaContent = ($, name) =>
  normalizeText(
    $(`meta[name="${name}" i]`).first().attr('content') || ''
  );

const getPropertyContent = ($, property) =>
  normalizeText(
    $(`meta[property="${property}" i]`).first().attr('content') || ''
  );

const addFinding = (findings, {
  id,
  category,
  title,
  severity,
  deduction,
  message,
  recommendation,
}) => {
  findings.push({
    id,
    category,
    title,
    severity,
    deduction,
    message,
    recommendation,
  });
};

const collectJsonLdTypes = (value, types = new Set()) => {
  if (!value || typeof value !== 'object') {
    return types;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => collectJsonLdTypes(item, types));
    return types;
  }

  const type = value['@type'];

  if (typeof type === 'string') {
    types.add(type);
  } else if (Array.isArray(type)) {
    type.forEach((item) => {
      if (typeof item === 'string') types.add(item);
    });
  }

  Object.values(value).forEach((item) => {
    if (item && typeof item === 'object') {
      collectJsonLdTypes(item, types);
    }
  });

  return types;
};

export const analyzeHtml = (html, pageUrl) => {
  if (typeof html !== 'string' || !html.trim()) {
    throw new Error('HTML content is required for SEO analysis');
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(pageUrl);
  } catch {
    throw new Error('A valid page URL is required for SEO analysis');
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('The page URL must use HTTP or HTTPS');
  }

  const $ = load(html);
  const findings = [];

  // Preserve JSON-LD scripts for structured data analysis.
  $('script:not([type="application/ld+json"]), style, noscript, template').remove();

  // --------------------------------------------------
  // 1. Title
  // --------------------------------------------------

  const title = normalizeText($('title').first().text());
  const titleLength = title.length;

  if (!title) {
    addFinding(findings, {
      id: 'missing-title',
      category: 'Metadata',
      title: 'Missing page title',
      severity: 'critical',
      deduction: 15,
      message: 'This page does not have a title element.',
      recommendation: 'Add a unique, descriptive title element to the page.',
    });
  } else if (titleLength < 30 || titleLength > 60) {
    addFinding(findings, {
      id: 'title-length',
      category: 'Metadata',
      title: 'Title length could be improved',
      severity: 'warning',
      deduction: 5,
      message: `The title contains ${titleLength} characters.`,
      recommendation: 'Aim for a concise, descriptive title. Around 30–60 characters is a useful editorial guideline.',
    });
  }

  // --------------------------------------------------
  // 2. Meta description
  // --------------------------------------------------

  const description = getMetaContent($, 'description');
  const descriptionLength = description.length;

  if (!description) {
    addFinding(findings, {
      id: 'missing-description',
      category: 'Metadata',
      title: 'Missing meta description',
      severity: 'critical',
      deduction: 12,
      message: 'This page does not have a meta description.',
      recommendation: 'Write a unique description that accurately summarizes the page.',
    });
  } else if (descriptionLength < 70 || descriptionLength > 160) {
    addFinding(findings, {
      id: 'description-length',
      category: 'Metadata',
      title: 'Meta description length could be improved',
      severity: 'warning',
      deduction: 4,
      message: `The description contains ${descriptionLength} characters.`,
      recommendation: 'Consider a concise description of roughly 70–160 characters.',
    });
  }

  // --------------------------------------------------
  // 3. Open Graph metadata
  // --------------------------------------------------

  const openGraph = {
    title: getPropertyContent($, 'og:title'),
    description: getPropertyContent($, 'og:description'),
    image: getPropertyContent($, 'og:image'),
    url: getPropertyContent($, 'og:url'),
    type: getPropertyContent($, 'og:type'),
  };

  if (!openGraph.title) {
    addFinding(findings, {
      id: 'missing-og-title',
      category: 'Metadata',
      title: 'Missing Open Graph title',
      severity: 'info',
      deduction: 0,
      message: 'No og:title metadata was found.',
      recommendation: 'Add an Open Graph title to control how the page appears when shared on social platforms.',
    });
  }

  if (!openGraph.description) {
    addFinding(findings, {
      id: 'missing-og-description',
      category: 'Metadata',
      title: 'Missing Open Graph description',
      severity: 'info',
      deduction: 0,
      message: 'No og:description metadata was found.',
      recommendation: 'Add an Open Graph description that summarizes the page for social sharing.',
    });
  }

  if (!openGraph.image) {
    addFinding(findings, {
      id: 'missing-og-image',
      category: 'Metadata',
      title: 'Missing Open Graph image',
      severity: 'info',
      deduction: 0,
      message: 'No og:image metadata was found.',
      recommendation: 'Add a suitable Open Graph image for link previews.',
    });
  }

  // --------------------------------------------------
  // 4. Headings
  // --------------------------------------------------

  const headings = {};

  for (let level = 1; level <= 6; level += 1) {
    headings[`h${level}`] = $(`h${level}`)
      .map((_, element) => normalizeText($(element).text()))
      .get()
      .filter(Boolean);
  }

  const h1Count = headings.h1.length;

  if (h1Count === 0) {
    addFinding(findings, {
      id: 'missing-h1',
      category: 'Content',
      title: 'Missing H1 heading',
      severity: 'critical',
      deduction: 10,
      message: 'No H1 heading was found.',
      recommendation: 'Add a clear primary heading describing the page content.',
    });
  } else if (h1Count > 1) {
    addFinding(findings, {
      id: 'multiple-h1',
      category: 'Content',
      title: 'Multiple H1 headings',
      severity: 'warning',
      deduction: 4,
      message: `Found ${h1Count} H1 headings.`,
      recommendation: 'Review the heading hierarchy and use one clear primary H1 where appropriate.',
    });
  }

  const headingSequence = $('h1, h2, h3, h4, h5, h6')
    .toArray()
    .map((element) => Number(element.tagName.substring(1)));

  let previousHeadingLevel = 0;
  let headingJumpCount = 0;

  for (const level of headingSequence) {
    if (
      previousHeadingLevel > 0 &&
      level > previousHeadingLevel + 1
    ) {
      headingJumpCount += 1;
    }

    previousHeadingLevel = level;
  }

  if (headingJumpCount > 0) {
    addFinding(findings, {
      id: 'heading-hierarchy',
      category: 'Content',
      title: 'Heading hierarchy skips levels',
      severity: 'warning',
      deduction: 3,
      message: `Found ${headingJumpCount} heading level jump(s).`,
      recommendation: 'Organize headings in a logical hierarchy without unnecessarily skipping levels.',
    });
  }

  // --------------------------------------------------
  // 5. Canonical URL
  // --------------------------------------------------

  const canonicalElement = $('link[rel~="canonical"]').first();
  const canonicalHref = normalizeText(canonicalElement.attr('href') || '');

  let canonicalUrl = null;
  let canonicalValid = false;

  if (canonicalHref) {
    try {
      const resolvedCanonical = new URL(canonicalHref, parsedUrl);

      if (['http:', 'https:'].includes(resolvedCanonical.protocol)) {
        canonicalUrl = resolvedCanonical.toString();
        canonicalValid = true;
      }
    } catch {
      canonicalValid = false;
    }
  }

  if (!canonicalHref) {
    addFinding(findings, {
      id: 'missing-canonical',
      category: 'Indexability',
      title: 'Missing canonical URL',
      severity: 'warning',
      deduction: 5,
      message: 'No canonical link element was found.',
      recommendation: 'Add a canonical URL when appropriate to identify the preferred version of this page.',
    });
  } else if (!canonicalValid) {
    addFinding(findings, {
      id: 'invalid-canonical',
      category: 'Indexability',
      title: 'Invalid canonical URL',
      severity: 'warning',
      deduction: 5,
      message: 'The canonical URL could not be interpreted as an HTTP or HTTPS URL.',
      recommendation: 'Check the canonical href and use a valid absolute or relative URL.',
    });
  }

  // --------------------------------------------------
  // 6. Robots directives
  // --------------------------------------------------

  const robots = getMetaContent($, 'robots').toLowerCase();
  const googlebot = getMetaContent($, 'googlebot').toLowerCase();

  const robotsDirectives = `${robots},${googlebot}`
    .split(/[,\s]+/)
    .map((directive) => directive.trim())
    .filter(Boolean);

  const isNoindex = robotsDirectives.includes('noindex');

  if (isNoindex) {
    addFinding(findings, {
      id: 'noindex',
      category: 'Indexability',
      title: 'Page contains a noindex directive',
      severity: 'critical',
      deduction: 20,
      message: 'A robots meta directive tells search engines not to index this page.',
      recommendation: 'If this page should appear in search results, review and remove the noindex directive.',
    });
  }

  // --------------------------------------------------
  // 7. Technical SEO
  // --------------------------------------------------

  const viewport = getMetaContent($, 'viewport');
  const language = normalizeText($('html').first().attr('lang') || '');

  if (!viewport) {
    addFinding(findings, {
      id: 'missing-viewport',
      category: 'Technical',
      title: 'Missing viewport configuration',
      severity: 'warning',
      deduction: 5,
      message: 'No viewport meta tag was found.',
      recommendation: 'Add a responsive viewport meta tag for mobile browsers.',
    });
  }

  if (!language) {
    addFinding(findings, {
      id: 'missing-language',
      category: 'Technical',
      title: 'Missing HTML language',
      severity: 'warning',
      deduction: 3,
      message: 'The HTML element does not declare a language.',
      recommendation: 'Add an appropriate lang attribute to the HTML element.',
    });
  }

  if (parsedUrl.protocol !== 'https:') {
    addFinding(findings, {
      id: 'not-https',
      category: 'Technical',
      title: 'Website is not using HTTPS',
      severity: 'critical',
      deduction: 10,
      message: 'The audited page uses HTTP instead of HTTPS.',
      recommendation: 'Configure HTTPS with a valid TLS certificate and redirect HTTP traffic to HTTPS.',
    });
  }

  // --------------------------------------------------
  // 8. Images and alt attributes
  // --------------------------------------------------

  const images = $('img').toArray().map((element) => {
    const image = $(element);
    const alt = image.attr('alt');

    return {
      src: normalizeText(image.attr('src') || ''),
      alt: alt === undefined ? null : normalizeText(alt),
      hasAlt: alt !== undefined && normalizeText(alt).length > 0,
      decorative: alt === '',
      loading: normalizeText(image.attr('loading') || '') || null,
      width: normalizeText(image.attr('width') || '') || null,
      height: normalizeText(image.attr('height') || '') || null,
    };
  });

  const totalImages = images.length;
  const imagesWithoutAlt = images.filter((image) => image.alt === null);
  const imagesWithEmptyAlt = images.filter((image) => image.decorative);
  const imagesWithoutDimensions = images.filter(
    (image) => !image.width || !image.height
  );

  if (imagesWithoutAlt.length > 0) {
    const deduction = Math.min(10, imagesWithoutAlt.length * 2);

    addFinding(findings, {
      id: 'images-missing-alt',
      category: 'Accessibility',
      title: 'Images missing alt attributes',
      severity: 'warning',
      deduction,
      message: `${imagesWithoutAlt.length} of ${totalImages} images do not have an alt attribute.`,
      recommendation: 'Add meaningful alt text to informative images. Use alt="" for intentionally decorative images.',
    });
  }

  if (imagesWithoutDimensions.length > 0) {
    addFinding(findings, {
      id: 'images-missing-dimensions',
      category: 'Technical',
      title: 'Images missing dimensions',
      severity: 'info',
      deduction: 0,
      message: `${imagesWithoutDimensions.length} image(s) do not declare both width and height attributes.`,
      recommendation: 'Declare image dimensions where practical to help browsers reserve layout space and reduce layout shifts.',
    });
  }

  // --------------------------------------------------
  // 9. Internal and external links
  // --------------------------------------------------

  const links = $('a[href]')
    .toArray()
    .map((element) => {
      const anchor = $(element);
      const href = normalizeText(anchor.attr('href') || '');
      const text = normalizeText(anchor.text());
      const accessibleLabel = normalizeText(
        anchor.attr('aria-label') || anchor.attr('title') || ''
      );

      let resolvedUrl = null;
      let type = 'other';

      try {
        const resolved = new URL(href, parsedUrl);

        if (['http:', 'https:'].includes(resolved.protocol)) {
          resolvedUrl = resolved.toString();

          type =
            resolved.hostname.toLowerCase() === parsedUrl.hostname.toLowerCase()
              ? 'internal'
              : 'external';
        }
      } catch {
        // Invalid and non-web URLs remain classified as "other".
      }

      return {
        href,
        text,
        accessibleLabel,
        url: resolvedUrl,
        type,
      };
    });

  const internalLinks = links.filter((link) => link.type === 'internal');
  const externalLinks = links.filter((link) => link.type === 'external');

  const linksWithoutText = links.filter(
    (link) => !link.text && !link.accessibleLabel
  );

  if (linksWithoutText.length > 0) {
    addFinding(findings, {
      id: 'links-missing-text',
      category: 'Accessibility',
      title: 'Links without accessible names',
      severity: 'warning',
      deduction: Math.min(6, linksWithoutText.length * 2),
      message: `${linksWithoutText.length} link(s) have no visible text, aria-label, or title.`,
      recommendation: 'Give each link meaningful visible text or an accessible label so its purpose can be understood.',
    });
  }

  // --------------------------------------------------
  // 10. Structured data
  // --------------------------------------------------

  const jsonLdElements = $('script[type="application/ld+json"]').toArray();

  let validJsonLdScripts = 0;
  let invalidJsonLdScripts = 0;
  const structuredDataTypes = new Set();

  for (const element of jsonLdElements) {
    const rawJson = $(element).text().trim();

    try {
      const parsedJson = JSON.parse(rawJson);
      validJsonLdScripts += 1;
      collectJsonLdTypes(parsedJson, structuredDataTypes);
    } catch {
      invalidJsonLdScripts += 1;
    }
  }

  if (jsonLdElements.length === 0) {
    addFinding(findings, {
      id: 'missing-structured-data',
      category: 'Enhancements',
      title: 'No JSON-LD structured data found',
      severity: 'info',
      deduction: 0,
      message: 'No JSON-LD structured data script was detected.',
      recommendation: 'Consider adding relevant structured data where it accurately describes the page.',
    });
  }

  if (invalidJsonLdScripts > 0) {
    addFinding(findings, {
      id: 'invalid-structured-data',
      category: 'Enhancements',
      title: 'Invalid JSON-LD structured data',
      severity: 'warning',
      deduction: 5,
      message: `${invalidJsonLdScripts} JSON-LD script(s) contain invalid JSON.`,
      recommendation: 'Validate and correct the JSON syntax in your structured data scripts.',
    });
  }

  // --------------------------------------------------
  // 11. Category-wise and overall scoring
  // --------------------------------------------------

  const categoryScores = {};

  for (const category of CATEGORIES) {
    const categoryFindings = findings.filter(
      (finding) => finding.category === category
    );

    const deductions = categoryFindings.reduce(
      (total, finding) => total + finding.deduction,
      0
    );

    categoryScores[category] = {
      score: Math.max(0, 100 - deductions),
      deductions,
      findings: categoryFindings.length,
    };
  }

  const totalDeduction = findings.reduce(
    (total, finding) => total + finding.deduction,
    0
  );

  const score = Math.max(0, Math.min(100, 100 - totalDeduction));

  const criticalCount = findings.filter(
    (finding) => finding.severity === 'critical'
  ).length;

  const warningCount = findings.filter(
    (finding) => finding.severity === 'warning'
  ).length;

  const infoCount = findings.filter(
    (finding) => finding.severity === 'info'
  ).length;

  // --------------------------------------------------
  // 12. Final report
  // --------------------------------------------------

  return {
    page: {
      url: parsedUrl.toString(),
      hostname: parsedUrl.hostname,
      protocol: parsedUrl.protocol,
      title,
      titleLength,
      description,
      descriptionLength,
      language: language || null,
      viewport: viewport || null,
    },

    metadata: {
      openGraph,
    },

    indexability: {
      robots: robots || null,
      googlebot: googlebot || null,
      noindex: isNoindex,
      canonicalUrl,
      canonicalValid,
    },

    headings,

    images: {
      total: totalImages,
      missingAlt: imagesWithoutAlt.length,
      emptyAlt: imagesWithEmptyAlt.length,
      missingDimensions: imagesWithoutDimensions.length,
      samples: images.slice(0, 50),
    },

    links: {
      total: links.length,
      internal: internalLinks.length,
      external: externalLinks.length,
      other: links.length - internalLinks.length - externalLinks.length,
      missingAccessibleNames: linksWithoutText.length,
      samples: links.slice(0, 100),
    },

    structuredData: {
      jsonLdScripts: jsonLdElements.length,
      validJsonLdScripts,
      invalidJsonLdScripts,
      types: [...structuredDataTypes],
    },

    score: {
      overall: score,
      deductions: totalDeduction,
      categories: categoryScores,
      grade:
        score >= 90 ? 'Excellent' :
        score >= 75 ? 'Good' :
        score >= 50 ? 'Needs improvement' :
        'Poor',
      findings: {
        critical: criticalCount,
        warning: warningCount,
        info: infoCount,
        total: findings.length,
      },
    },

    findings,
  };
};

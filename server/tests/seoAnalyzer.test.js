import test from 'node:test';
import assert from 'node:assert/strict';

import { analyzeHtml } from '../src/services/seoAnalyzer.service.js';

const buildHealthyHtml = () => `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>FlowPilot Website Monitoring and Automated SEO Auditing</title>
    <meta name="description" content="Monitor live websites on a reliable schedule, audit technical SEO signals, and review actionable recommendations in one clean workspace." />
    <link rel="canonical" href="https://example.com/" />
    <meta property="og:title" content="FlowPilot SEO Audits" />
    <meta property="og:description" content="Automated website monitoring and SEO reports." />
    <meta property="og:image" content="https://example.com/og.png" />
    <script type="application/ld+json">
      {"@context":"https://schema.org","@type":"Organization","name":"FlowPilot"}
    </script>
  </head>
  <body>
    <h1>Automated Website SEO Monitoring</h1>
    <h2>Technical Checks</h2>
    <img src="https://example.com/hero.png" alt="FlowPilot dashboard preview" width="800" height="400" />
    <a href="/pricing">Pricing plans</a>
    <a href="https://developer.mozilla.org/">MDN Docs</a>
  </body>
</html>
`;

test('analyzeHtml returns 100 score and structured metadata for well-formed HTTPS page', () => {
  const report = analyzeHtml(buildHealthyHtml(), 'https://example.com/');

  assert.equal(report.score.overall, 100);
  assert.equal(report.score.grade, 'Excellent');
  assert.equal(report.page.protocol, 'https:');
  assert.equal(report.headings.h1.length, 1);
  assert.equal(report.images.total, 1);
  assert.equal(report.images.missingAlt, 0);
  assert.equal(report.links.internal, 1);
  assert.equal(report.links.external, 1);
  assert.equal(report.structuredData.validJsonLdScripts, 1);
  assert.deepEqual(report.structuredData.types, ['Organization']);
  assert.equal(report.findings.length, 0);
});

test('analyzeHtml detects critical and warning issues and deducts category scores', () => {
  const brokenHtml = `
    <html>
      <head>
        <meta name="robots" content="noindex" />
        <script type="application/ld+json">{ invalid json }</script>
      </head>
      <body>
        <h2>Skipped H1</h2>
        <h4>Skipped H3</h4>
        <img src="/logo.png" />
        <a href="/about"></a>
      </body>
    </html>
  `;

  const report = analyzeHtml(brokenHtml, 'http://example.com/page');
  const findingIds = new Set(report.findings.map((item) => item.id));

  for (const expectedId of [
    'missing-title',
    'missing-description',
    'missing-h1',
    'heading-hierarchy',
    'missing-canonical',
    'noindex',
    'missing-viewport',
    'missing-language',
    'not-https',
    'images-missing-alt',
    'links-missing-text',
    'invalid-structured-data',
  ]) {
    assert.ok(findingIds.has(expectedId), `Missing expected finding: ${expectedId}`);
  }

  assert.ok(report.score.overall >= 0 && report.score.overall < 50);
  assert.equal(report.indexability.noindex, true);
  assert.equal(report.structuredData.invalidJsonLdScripts, 1);
});

test('analyzeHtml validates inputs', () => {
  assert.throws(() => analyzeHtml('', 'https://example.com'), /HTML content is required/);
  assert.throws(() => analyzeHtml('<html></html>', 'ftp://example.com'), /HTTP or HTTPS/);
});

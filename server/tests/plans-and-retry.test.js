import test from 'node:test';
import assert from 'node:assert/strict';

import { PLANS, getPlanConfig } from '../src/config/plans.js';
import { AUDIT_RETRY_CONFIG, getRetryDelay } from '../src/config/retry.js';
import {
  normalizeOrigin,
  getAllowedOrigins,
  isAllowedOrigin,
} from '../src/config/cors.js';

test('PLANS enforces assessment tiers and limits', () => {
  assert.equal(PLANS.free.websiteLimit, 1);
  assert.equal(PLANS.free.scheduleMinutes, 1440);
  assert.equal(PLANS.free.aiSuggestions, false);
  assert.equal(PLANS.free.priority, 1);

  assert.equal(PLANS.pro.websiteLimit, 10);
  assert.equal(PLANS.pro.scheduleMinutes, 60);
  assert.equal(PLANS.pro.aiSuggestions, true);
  assert.equal(PLANS.pro.priority, 1);

  assert.equal(PLANS.business.websiteLimit, Infinity);
  assert.equal(PLANS.business.scheduleMinutes, 15);
  assert.equal(PLANS.business.aiSuggestions, true);
  assert.equal(PLANS.business.priority, 2);

  assert.deepEqual(getPlanConfig('pro'), PLANS.pro);
  assert.deepEqual(getPlanConfig('unknown-tier'), PLANS.free);
});

test('AUDIT_RETRY_CONFIG returns exponential backoff delays and null out of bounds', () => {
  assert.equal(AUDIT_RETRY_CONFIG.maxRetries, 3);
  assert.equal(getRetryDelay(1), 60_000);
  assert.equal(getRetryDelay(2), 300_000);
  assert.equal(getRetryDelay(3), 900_000);
  assert.equal(getRetryDelay(0), null);
  assert.equal(getRetryDelay(4), null);
  assert.equal(getRetryDelay(-1), null);
});

test('CORS helpers normalize origins and validate configured client URLs', () => {
  const prevClientUrl = process.env.CLIENT_URL;
  const prevClientUrls = process.env.CLIENT_URLS;

  try {
    process.env.CLIENT_URL = 'https://app.example.com/';
    process.env.CLIENT_URLS = ' https://staging.example.com/// , http://localhost:5173 ';

    assert.equal(normalizeOrigin(' https://example.com/// '), 'https://example.com');
    assert.equal(normalizeOrigin(''), '');

    const origins = getAllowedOrigins();
    assert.ok(origins.includes('https://app.example.com'));
    assert.ok(origins.includes('https://staging.example.com'));
    assert.ok(origins.includes('http://localhost:5173'));

    assert.equal(isAllowedOrigin(undefined), true);
    assert.equal(isAllowedOrigin('https://app.example.com/'), true);
    assert.equal(isAllowedOrigin('https://staging.example.com'), true);
    assert.equal(isAllowedOrigin('https://evil.example.org'), false);
  } finally {
    process.env.CLIENT_URL = prevClientUrl;
    process.env.CLIENT_URLS = prevClientUrls;
  }
});

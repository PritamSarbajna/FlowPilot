import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { z } from 'zod';

process.env.JWT_ACCESS_SECRET = 'test-access-secret-32-chars-minimum-value';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-32-chars-minimum-value';
process.env.RAZORPAY_KEY_ID = 'rzp_test_unit_key';
process.env.RAZORPAY_KEY_SECRET = 'unit_test_secret';
process.env.RAZORPAY_WEBHOOK_SECRET = 'unit_webhook_secret';

const { Website, WebhookEvent } = await import('../src/models/index.js');
const { reconcileUserWebsitesForPlan } = await import(
  '../src/services/subscriptionDowngrade.service.js'
);
const { handleRazorpayWebhook } = await import(
  '../src/controllers/subscription.controller.js'
);
const { verifyOrigin } = await import('../src/middleware/csrf.js');
const { requireAdmin } = await import('../src/middleware/authenticate.js');
const { validate } = await import('../src/middleware/validate.js');

const createMockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

test('verifyOrigin rejects untrusted origin and allows trusted origin', () => {
  const prevClientUrl = process.env.CLIENT_URL;
  process.env.CLIENT_URL = 'https://trusted.example.com';

  try {
    let nextCalled = false;
    const blockedRes = createMockRes();
    verifyOrigin(
      { get: () => 'https://attacker.example.com' },
      blockedRes,
      () => { nextCalled = true; },
    );
    assert.equal(nextCalled, false);
    assert.equal(blockedRes.statusCode, 403);

    const allowedRes = createMockRes();
    verifyOrigin(
      { get: () => 'https://trusted.example.com' },
      allowedRes,
      () => { nextCalled = true; },
    );
    assert.equal(nextCalled, true);
  } finally {
    process.env.CLIENT_URL = prevClientUrl;
  }
});

test('requireAdmin enforces admin role', () => {
  let nextCalled = false;
  const userRes = createMockRes();
  requireAdmin({ user: { role: 'user' } }, userRes, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(userRes.statusCode, 403);

  const adminRes = createMockRes();
  requireAdmin({ user: { role: 'admin' } }, adminRes, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
});

test('validate middleware returns 400 on invalid input and replaces req.body with parsed data', () => {
  const schema = z.object({ name: z.string().trim().min(2) });

  let nextCalled = false;
  const badRes = createMockRes();
  validate(schema)({ body: { name: 'a' } }, badRes, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(badRes.statusCode, 400);

  const req = { body: { name: '  FlowPilot  ' } };
  validate(schema)(req, createMockRes(), () => { nextCalled = true; });
  assert.equal(nextCalled, true);
  assert.deepEqual(req.body, { name: 'FlowPilot' });
});

test('reconcileUserWebsitesForPlan keeps primary website active and pauses excess on downgrade to free', async (t) => {
  const siteDocs = [
    { _id: 'site-1', isActive: true },
    { _id: 'site-2', isActive: true },
    { _id: 'site-3', isActive: true },
  ];

  const updateCalls = [];

  t.mock.method(Website, 'find', () => ({
    select() { return this; },
    sort() { return this; },
    lean: async () => siteDocs,
  }));

  t.mock.method(Website, 'updateMany', async (filter, update) => {
    updateCalls.push({ filter, update });
    return { modifiedCount: filter._id.$in.length };
  });

  const result = await reconcileUserWebsitesForPlan({
    userId: 'user-1',
    plan: 'free',
  });

  assert.deepEqual(result, { keptActive: 1, pausedCount: 2 });
  assert.equal(updateCalls.length, 2);
  assert.deepEqual(updateCalls[0].filter._id.$in, ['site-1']);
  assert.equal(updateCalls[0].update.$set.scheduleMinutes, 1440);
  assert.deepEqual(updateCalls[1].filter._id.$in, ['site-2', 'site-3']);
  assert.equal(updateCalls[1].update.$set.isActive, false);
  assert.equal(updateCalls[1].update.$set.nextRetryAt, null);
});

test('handleRazorpayWebhook rejects invalid signature and acknowledges duplicate processed events', async (t) => {
  const rawBody = Buffer.from(JSON.stringify({ event: 'subscription.charged', created_at: 1700000000 }));

  const badSigRes = createMockRes();
  await handleRazorpayWebhook(
    {
      body: rawBody,
      get: (header) => (header === 'X-Razorpay-Signature' ? 'deadbeef' : 'evt_1'),
    },
    badSigRes,
  );
  assert.equal(badSigRes.statusCode, 400);

  const validSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');

  t.mock.method(WebhookEvent, 'create', async () => {
    const dupErr = new Error('Duplicate key');
    dupErr.code = 11000;
    throw dupErr;
  });

  t.mock.method(WebhookEvent, 'findOne', async () => ({
    eventId: 'evt_dup',
    status: 'processed',
  }));

  const dupRes = createMockRes();
  await handleRazorpayWebhook(
    {
      body: rawBody,
      get: (header) => {
        if (header.toLowerCase() === 'x-razorpay-signature') return validSig;
        if (header.toLowerCase() === 'x-razorpay-event-id') return 'evt_dup';
        return undefined;
      },
    },
    dupRes,
  );

  assert.equal(dupRes.statusCode, 200);
  assert.equal(dupRes.body.success, true);
  assert.match(dupRes.body.message, /already processed/i);
});

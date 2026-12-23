import test from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_ACCESS_SECRET = 'test-access-secret-32-chars-minimum-value';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-32-chars-minimum-value';

const {
  createAccessToken,
  createRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  generateRandomToken,
} = await import('../src/utils/tokens.js');

test('access and refresh tokens carry expected claims and reject wrong secret verification', () => {
  const user = { _id: '507f1f77bcf86cd799439011', role: 'admin' };
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user, 'family-123');

  const accessPayload = verifyAccessToken(accessToken);
  assert.equal(accessPayload.sub, '507f1f77bcf86cd799439011');
  assert.equal(accessPayload.role, 'admin');
  assert.equal(accessPayload.type, 'access');
  assert.equal(accessPayload.iss, 'flowpilot');
  assert.equal(accessPayload.aud, 'flowpilot-client');

  const refreshPayload = verifyRefreshToken(refreshToken);
  assert.equal(refreshPayload.sub, '507f1f77bcf86cd799439011');
  assert.equal(refreshPayload.familyId, 'family-123');
  assert.equal(refreshPayload.type, 'refresh');
  assert.ok(refreshPayload.jti);

  const secondRefresh = createRefreshToken(user, 'family-123');
  assert.notEqual(secondRefresh, refreshToken);

  assert.throws(() => verifyAccessToken(refreshToken));
  assert.throws(() => verifyRefreshToken(accessToken));
});

test('hashToken is deterministic SHA-256 and generateRandomToken yields 64 hex chars', () => {
  const tokenA = generateRandomToken();
  const tokenB = generateRandomToken();

  assert.match(tokenA, /^[a-f0-9]{64}$/);
  assert.match(tokenB, /^[a-f0-9]{64}$/);
  assert.notEqual(tokenA, tokenB);

  const hash1 = hashToken('sample-token');
  const hash2 = hashToken('sample-token');
  assert.match(hash1, /^[a-f0-9]{64}$/);
  assert.equal(hash1, hash2);
});

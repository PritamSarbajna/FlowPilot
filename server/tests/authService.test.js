import test from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_ACCESS_SECRET = 'test-access-secret-32-chars-minimum-value';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-32-chars-minimum-value';

const { User, RefreshToken } = await import('../src/models/index.js');
const { createRefreshToken, hashToken } = await import('../src/utils/tokens.js');
const {
  rotateRefreshToken,
  logoutUser,
} = await import('../src/services/auth.service.js');

test('rotateRefreshToken rotates valid refresh token and issues new access and refresh tokens', async (t) => {
  const userId = '507f1f77bcf86cd799439011';
  const familyId = 'family-abc';
  const userDoc = {
    _id: { toString: () => userId },
    name: 'Test User',
    email: 'test@example.com',
    role: 'user',
    isDisabled: false,
  };

  const initialRefresh = createRefreshToken(userDoc, familyId);
  const initialHash = hashToken(initialRefresh);

  let createdRecord = null;

  t.mock.method(RefreshToken, 'findOne', () => ({
    select: async () => ({
      _id: 'tok-1',
      userId: { toString: () => userId },
      tokenHash: initialHash,
      familyId,
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
    }),
  }));

  t.mock.method(User, 'findById', async () => userDoc);

  t.mock.method(RefreshToken, 'findOneAndUpdate', async () => ({
    _id: 'tok-1',
    revokedAt: new Date(),
  }));

  t.mock.method(RefreshToken, 'create', async (doc) => {
    createdRecord = doc;
    return doc;
  });

  const rotated = await rotateRefreshToken(initialRefresh, 'UnitTestAgent');

  assert.equal(rotated.user.email, 'test@example.com');
  assert.ok(rotated.accessToken);
  assert.ok(rotated.refreshToken);
  assert.notEqual(rotated.refreshToken, initialRefresh);
  assert.equal(createdRecord.familyId, familyId);
  assert.equal(createdRecord.tokenHash, hashToken(rotated.refreshToken));
});

test('rotateRefreshToken revokes entire token family when a previously revoked token is reused', async (t) => {
  const userId = '507f1f77bcf86cd799439011';
  const familyId = 'family-compromised';
  const reusedRefresh = createRefreshToken({ _id: { toString: () => userId } }, familyId);

  let revokedFilter = null;

  t.mock.method(RefreshToken, 'findOne', () => ({
    select: async () => ({
      _id: 'tok-old',
      userId: { toString: () => userId },
      tokenHash: hashToken(reusedRefresh),
      familyId,
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: new Date(Date.now() - 5_000),
    }),
  }));

  t.mock.method(RefreshToken, 'updateMany', async (filter) => {
    revokedFilter = filter;
    return { modifiedCount: 2 };
  });

  await assert.rejects(
    () => rotateRefreshToken(reusedRefresh, 'UnitTestAgent'),
    /reuse detected/i,
  );

  assert.deepEqual(revokedFilter, {
    familyId,
    revokedAt: null,
  });
});

test('logoutUser revokes active refresh token and ignores missing or invalid tokens', async (t) => {
  let updatedQuery = null;

  t.mock.method(RefreshToken, 'updateOne', async (query) => {
    updatedQuery = query;
    return { modifiedCount: 1 };
  });

  await logoutUser(undefined);
  assert.equal(updatedQuery, null);

  await logoutUser('invalid.jwt.token');
  assert.equal(updatedQuery, null);

  const validRefresh = createRefreshToken(
    { _id: { toString: () => '507f1f77bcf86cd799439011' } },
    'family-logout',
  );
  await logoutUser(validRefresh);
  assert.equal(updatedQuery.tokenHash, hashToken(validRefresh));
  assert.equal(updatedQuery.userId, '507f1f77bcf86cd799439011');
  assert.equal(updatedQuery.revokedAt, null);
});


import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

if (!ACCESS_SECRET || !REFRESH_SECRET) {
  throw new Error('JWT secrets are not configured');
}

export const ACCESS_EXPIRES_IN = '15m';
export const REFRESH_EXPIRES_IN = '7d';

export const createAccessToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      type: 'access',
    },
    ACCESS_SECRET,
    {
      expiresIn: ACCESS_EXPIRES_IN,
      issuer: 'flowpilot',
      audience: 'flowpilot-client',
    }
  );
};

export const createRefreshToken = (user, familyId) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      type: 'refresh',
      familyId,
    },
    REFRESH_SECRET,
    {
      expiresIn: REFRESH_EXPIRES_IN,
      issuer: 'flowpilot',
      audience: 'flowpilot-client',
      jwtid: crypto.randomUUID(),
    }
  );
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, ACCESS_SECRET, {
    issuer: 'flowpilot',
    audience: 'flowpilot-client',
  });
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, REFRESH_SECRET, {
    issuer: 'flowpilot',
    audience: 'flowpilot-client',
  });
};

export const hashToken = (token) => {
  return crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
};

export const generateRandomToken = () => {
  return crypto.randomBytes(32).toString('hex');
};
 
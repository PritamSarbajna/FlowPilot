
const isProduction = process.env.NODE_ENV === 'production';

const commonOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
};

export const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie('accessToken', accessToken, {
    ...commonOptions,
    path: '/',
    maxAge: 15 * 60 * 1000,
  });

  res.cookie('refreshToken', refreshToken, {
    ...commonOptions,
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const clearAuthCookies = (res) => {
  res.clearCookie('accessToken', {
    ...commonOptions,
    path: '/',
  });

  res.clearCookie('refreshToken', {
    ...commonOptions,
    path: '/api/auth',
  });
};

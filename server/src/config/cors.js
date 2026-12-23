export const normalizeOrigin = (origin) => {
  if (!origin) return '';

  return origin.trim().replace(/\/+$/, '');
};

export const getAllowedOrigins = () => [
  'https://flow-pilot-sandy.vercel.app',
  process.env.CLIENT_URL,
  ...(process.env.CLIENT_URLS || '')
    .split(',')
    .map((origin) => origin.trim()),
]
  .filter(Boolean)
  .map(normalizeOrigin);

export const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  return getAllowedOrigins().includes(normalizeOrigin(origin));
};

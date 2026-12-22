
export const verifyOrigin = (req, res, next) => {
  const origin = req.get('origin');
  const allowedOrigins = [
    process.env.CLIENT_URL,
    ...(process.env.CLIENT_URLS || '')
      .split(',')
      .map((allowedOrigin) => allowedOrigin.trim()),
  ].filter(Boolean);

  if (!origin || !allowedOrigins.includes(origin)) {
    return res.status(403).json({
      success: false,
      message: 'Untrusted request origin',
    });
  }

  next();
};

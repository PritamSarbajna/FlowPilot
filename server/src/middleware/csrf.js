
import { isAllowedOrigin } from '../config/cors.js';

export const verifyOrigin = (req, res, next) => {
  const origin = req.get('origin');

  if (!isAllowedOrigin(origin)) {
    return res.status(403).json({
      success: false,
      message: 'Untrusted request origin',
    });
  }

  next();
};

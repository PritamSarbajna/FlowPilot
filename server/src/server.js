
import 'dotenv/config';
import './models/index.js';
import authRoutes from './routes/auth.routes.js';
import websiteRoutes from './routes/website.routes.js';
import auditRoutes from './routes/audit.routes.js';
import subscriptionRoutes from './routes/subscription.routes.js';
import adminRoutes from './routes/admin.routes.js';   
import { startAuditScheduler } from './services/auditScheduler.service.js';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { connectDatabase } from './config/database.js';

const app = express();

app.use(helmet());

const allowedOrigins = [
  process.env.CLIENT_URL,
  ...(process.env.CLIENT_URLS || '')
    .split(',')
    .map((origin) => origin.trim()),
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Untrusted CORS origin'));
  },
  credentials: true,
}));

// Preserve the original body for Razorpay webhook signature verification.
app.use(
  '/api/subscriptions/webhook',
  express.raw({ type: 'application/json' })
);

app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/websites', websiteRoutes);
app.use('/api/audits', auditRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'FlowPilot API is running',
    timestamp: new Date().toISOString(),
  });
});


const PORT = process.env.PORT || 5000;

app.use((err, req, res, next) => {
  console.error(err);

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? 'Internal server error'
        : err.message,
  });
});

const startServer = async () => {
  try {
    await connectDatabase();

    startAuditScheduler();

    app.listen(PORT, () => {
      console.log(`FlowPilot API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start FlowPilot server:', error);
    process.exit(1);
  }
};

startServer();

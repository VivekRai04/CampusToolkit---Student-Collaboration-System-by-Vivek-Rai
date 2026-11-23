import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { ENV } from './config/env.js';
import { pool } from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import groupRoutes from './routes/group.routes.js';
import assignmentRoutes from './routes/assignment.routes.js';
import submissionRoutes from './routes/submission.routes.js';

const app = express();

// 1. Security Headers (CSP, HSTS, X-Frame-Options, noSniff)
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// 2. Strict CORS Configuration (Restrict to designated frontend origin)
const allowedOrigins = [
  ENV.CLIENT_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, server-to-server) or from allowed list
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked: Origin ${origin} not permitted.`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 3. Body Parser with Size Limits (prevent payload flooding)
app.use(express.json({ limit: '100kb' }));

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  let dbStatus = 'disconnected';
  try {
    const client = await pool.connect();
    await client.query('SELECT 1');
    client.release();
    dbStatus = 'connected';
  } catch (err: any) {
    dbStatus = 'offline';
    console.error('[Healthcheck DB error]:', err.message);
  }

  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    version: '1.0.0',
  });
});

// 5. Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/submissions', submissionRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// 6. Centralized Error Handling Middleware (No internal stack traces leaked)
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  // Server-side audit log
  console.error('[Unhandled API Exception]:', {
    message: err.message,
    name: err.name,
    stack: ENV.NODE_ENV === 'development' ? err.stack : undefined,
  });

  const statusCode = err.status || 500;
  // Clean client response
  res.status(statusCode).json({
    error: statusCode === 500
      ? 'An internal server error occurred. Please try again later.'
      : err.message || 'Request failed.',
  });
});

app.listen(ENV.PORT, () => {
  console.log(`🛡️ Joineazy Hardened Backend API listening on port ${ENV.PORT} [${ENV.NODE_ENV}]`);
  console.log(`📡 Health Check: http://localhost:${ENV.PORT}/api/health`);
});

export default app;

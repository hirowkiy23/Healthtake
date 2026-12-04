import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { loadEnv } from './config/env.js';
import { createSupabaseClients } from './config/supabase.js';
import { supabaseContext } from './middleware/supabase.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import authRouter from './routes/auth.js';
import healthRouter from './routes/health.js';
import restaurantsRouter from './routes/restaurants.js';
import menuRouter from './routes/menu.js';
import ordersRouter from './routes/orders.js';
import driversRouter from './routes/drivers.js';
import paymentsRouter from './routes/payments.js';
import adminRouter from './routes/admin.js';
import reviewsRouter from './routes/reviews.js';
import { matchPendingOrders } from './services/matching.js';

const env = loadEnv();
const app = express();

// Security headers
app.use(helmet());

// CORS — allow the configured origin plus the restaurant dashboard dev origin.
app.use(
  cors({
    origin: (origin, callback) => {
      const allowed = [
        env.corsOrigin,
        'http://localhost:5174',
        'http://127.0.0.1:5174',
        'http://localhost:5175',
        'http://127.0.0.1:5175',
      ];
      // Allow same-origin / no-origin (curl, server-to-server) and the allowlist.
      if (!origin || allowed.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  }),
);

// Request logging (skip in test mode)
if (env.nodeEnv !== 'test') {
  app.use(morgan(env.nodeEnv === 'development' ? 'dev' : 'combined'));
}

app.use(express.json({ limit: '1mb' }));

// Attach Supabase clients to every request
app.use(supabaseContext({ env }));

// Startup connectivity check (non-fatal)
void (async () => {
  const { anon } = createSupabaseClients(env);
  const { error } = await anon.from('profiles').select('id').limit(1);
  if (error) {
    console.warn(`[startup] Supabase connectivity check failed: ${error.message}`);
  } else {
    console.log('[startup] Supabase connectivity OK');
  }
})();

// Routes
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/restaurants', restaurantsRouter);
app.use('/api/menu', menuRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/drivers', driversRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/admin', adminRouter);
app.use('/api', reviewsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

// Automatic driver matching — periodically broadcast ready orders to the
// nearest available driver and expire/retry stale requests.
const MATCH_INTERVAL_MS = 15_000;
setInterval(() => {
  void matchPendingOrders().catch((err) => {
    console.warn('[matching]', err instanceof Error ? err.message : err);
  });
}, MATCH_INTERVAL_MS);

app.listen(env.port, () => {
  console.log(`[server] Healthtake backend listening on http://localhost:${env.port} (${env.nodeEnv})`);
});

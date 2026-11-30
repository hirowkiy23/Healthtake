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

const env = loadEnv();
const app = express();

// Security headers
app.use(helmet());

// CORS (frontend origin comes from env)
app.use(cors({ origin: env.corsOrigin, credentials: true }));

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

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`[server] Healthtake backend listening on http://localhost:${env.port} (${env.nodeEnv})`);
});

import { Router } from 'express';
import { createSupabaseClients } from '../config/supabase.js';
import { loadEnv } from '../config/env.js';

const router = Router();

/**
 * GET /api/health
 * Basic health check. Verifies the Supabase service-role client can reach the
 * database; reports `degraded` rather than crashing when it cannot.
 */
router.get('/', async (_req, res) => {
  const checks: Record<string, boolean> = { server: true };
  const startedAt = Date.now();

  try {
    const env = loadEnv();
    const { serviceRole } = createSupabaseClients(env);
    const { error } = await serviceRole.from('profiles').select('id').limit(1);
    checks.supabase = !error;
  } catch {
    checks.supabase = false;
  }

  const healthy = Object.values(checks).every(Boolean);
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    checks,
    latencyMs: Date.now() - startedAt,
    timestamp: new Date().toISOString(),
  });
});

export default router;

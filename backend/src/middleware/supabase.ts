import type { SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseClients } from '../config/supabase.js';
import { loadEnv } from '../config/env.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      supabase: SupabaseClient;
      serviceRole: SupabaseClient;
    }
  }
}

/**
 * Creates the anon and service-role Supabase clients and attaches both to the
 * Express request. Route handlers use req.supabase for RLS-respecting queries
 * and req.serviceRole for explicitly privileged operations.
 */
export function supabaseContext(options?: { env?: ReturnType<typeof loadEnv> }) {
  const env = options?.env ?? loadEnv();
  const { anon, serviceRole } = createSupabaseClients(env);

  return (req: import('express').Request, _res: import('express').Response, next: import('express').NextFunction): void => {
    req.supabase = anon;
    req.serviceRole = serviceRole;
    next();
  };
}

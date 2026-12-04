import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Env } from './env.js';

export interface SupabaseClients {
  /** Client for public routes (uses the anon key, respects RLS). */
  anon: SupabaseClient;
  /**
   * Client for privileged backend operations (bypasses RLS).
   * NEVER expose this key or client to a frontend.
   */
  serviceRole: SupabaseClient;
}

export function createSupabaseClients(env: Env): SupabaseClients {
  return {
    anon: createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    }),
    serviceRole: createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    }),
  };
}

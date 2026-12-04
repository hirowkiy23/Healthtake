import type { SupabaseClient } from '@supabase/supabase-js';
import { loadEnv } from '../config/env.js';
import { createSupabaseClients } from '../config/supabase.js';

/**
 * Lists restaurants for the public browse endpoint. Uses the service-role
 * client so the endpoint returns a complete catalogue regardless of the
 * caller's session, then filters to open restaurants for public consumers.
 * The caller has no session context in this service by design.
 */
export async function listRestaurants(): Promise<Record<string, unknown>[]> {
  const env = loadEnv();
  const { serviceRole } = createSupabaseClients(env);
  const client: SupabaseClient = serviceRole;

  const { data, error } = await client
    .from('restaurants')
    .select('*')
    .eq('is_open', true)
    .order('name');

  if (error) {
    throw new Error(`Failed to list restaurants: ${error.message}`);
  }

  return data ?? [];
}

import 'dotenv/config';

/**
 * Centralized environment configuration.
 * All process.env access happens here so invalid or missing variables are
 * surfaced at startup rather than deep inside a route handler.
 */
export interface Env {
  nodeEnv: string;
  port: number;
  corsOrigin: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabaseServiceRoleKey: string;
}

function required(name: string, value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return trimmed;
}

function optional(name: string, value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
}

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  return {
    nodeEnv: optional('NODE_ENV', source.NODE_ENV, 'development'),
    port: Number.parseInt(optional('PORT', source.PORT, '3000'), 10),
    corsOrigin: optional('CORS_ORIGIN', source.CORS_ORIGIN, 'http://localhost:5173'),
    supabaseUrl: required('SUPABASE_URL', source.SUPABASE_URL),
    supabaseAnonKey: required('SUPABASE_ANON_KEY', source.SUPABASE_ANON_KEY),
    supabaseServiceRoleKey: required('SUPABASE_SERVICE_ROLE_KEY', source.SUPABASE_SERVICE_ROLE_KEY),
  };
}

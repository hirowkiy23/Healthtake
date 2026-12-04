import type { SupabaseClient } from '@supabase/supabase-js';
import type { NextFunction, Request, Response } from 'express';
import { AppError } from './error.js';

/**
 * Express request carrying the authenticated user and the Supabase client
 * that owns the session (anon key, so it still respects RLS).
 */
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email?: string;
    role?: string;
    accessToken: string;
  };
  supabase: SupabaseClient;
  serviceRole: SupabaseClient;
}

/**
 * Verifies the Bearer token against Supabase Auth using the anon client.
 * The JWT embedded in the Supabase access token carries `sub` (user id),
 * `email`, and `role` (the authenticated role). The business role lives in
 * public.profiles and is loaded by requireRole when needed.
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authReq = req as AuthRequest;

  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      next(new AppError(401, 'Missing or malformed Authorization header', { code: 'UNAUTHORIZED' }));
      return;
    }

    const token = header.slice('Bearer '.length).trim();
    const { data, error } = await authReq.supabase.auth.getUser(token);
    if (error || !data.user) {
      next(new AppError(401, 'Invalid or expired access token', { code: 'UNAUTHORIZED' }));
      return;
    }

    authReq.user = {
      id: data.user.id,
      email: data.user.email,
      role: data.user.app_metadata?.role as string | undefined,
      accessToken: token,
    };
    next();
  } catch (err) {
    next(err);
  }
}

import type { NextFunction, Request, Response } from 'express';
import { AppError } from './error.js';
import type { AuthRequest } from './auth.js';

export type UserRole = 'customer' | 'driver' | 'restaurant_owner' | 'admin';

const ROLE_QUERY = 'select role from public.profiles where id = $1';

/**
 * Requires the authenticated user to have one of the given business roles.
 * The role is read from public.profiles (never from the client payload or
 * registration metadata).
 */
export function requireRole(...roles: UserRole[]) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      next(new AppError(401, 'Authentication required', { code: 'UNAUTHORIZED' }));
      return;
    }

    try {
      const { data, error } = await authReq.supabase
        .from('profiles')
        .select('role')
        .eq('id', authReq.user.id)
        .setHeader('Authorization', `Bearer ${authReq.user.accessToken}`)
        .single();

      if (error) {
        throw new AppError(500, 'Failed to load user profile', {
          code: 'PROFILE_LOOKUP_FAILED',
          details: error.message,
        });
      }

      const userRole = data?.role as UserRole | undefined;
      if (!userRole || !roles.includes(userRole)) {
        next(new AppError(403, 'Insufficient permissions for this resource', { code: 'FORBIDDEN' }));
        return;
      }

      authReq.user.role = userRole;
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function requireAdmin(_req: Request, _res: Response, next: NextFunction): void {
  const authReq = _req as AuthRequest;
  if (authReq.user?.role !== 'admin') {
    next(new AppError(403, 'Admin access required', { code: 'FORBIDDEN' }));
    return;
  }
  next();
}

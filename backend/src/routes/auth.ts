import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { createSupabaseClients } from '../config/supabase.js';
import { loadEnv } from '../config/env.js';

const router = Router();

/**
 * GET /api/auth/me
 * Returns the authenticated user's id, email, and profile. Requires a valid
 * Supabase access token (RLS restricts the profile to the caller's own row).
 */
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const { supabase, user } = req as AuthRequest;
    if (!user) {
      res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } });
      return;
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .setHeader('Authorization', `Bearer ${user.accessToken}`)
      .single();
    if (error) {
      res.status(500).json({
        error: { code: 'PROFILE_LOOKUP_FAILED', message: error.message },
      });
      return;
    }

    res.json({
      id: user.id,
      email: user.email,
      profile,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/create-customer (backend utility, not part of the public flow)
 * Demonstrates the trusted path for creating a Supabase Auth user followed by
 * a customer profile. The profile insert must go through the service role to
 * bypass RLS; the auth trigger also creates a default customer row.
 * NOTE: unauthenticated by design for local bootstrap; restrict in production.
 */
router.post('/create-customer', async (req, res, next) => {
  try {
    const env = loadEnv();
    const { serviceRole } = createSupabaseClients(env);
    const { email, password, fullName, phone } = req.body as Record<string, unknown>;

    if (typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'email and password are required' } });
      return;
    }

    const { data, error } = await serviceRole.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: typeof fullName === 'string' ? fullName : '',
        phone: typeof phone === 'string' ? phone : '',
      },
    });

    if (error) {
      res.status(400).json({ error: { code: 'AUTH_CREATE_FAILED', message: error.message } });
      return;
    }

    res.status(201).json({
      id: data.user?.id,
      email: data.user?.email,
      message: 'Customer auth user created; public.profiles row created automatically as customer',
    });
  } catch (err) {
    next(err);
  }
});

export default router;

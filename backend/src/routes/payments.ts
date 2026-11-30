import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

/**
 * GET /api/payments
 * Customer reads payments for their own orders (RLS-enforced).
 */
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { supabase, user } = req as AuthRequest;
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .setHeader('Authorization', `Bearer ${user?.accessToken}`);
    if (error) {
      res.status(400).json({ error: { code: 'PAYMENTS_QUERY_FAILED', message: error.message } });
      return;
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/payments/:id
 * Customer reads one payment for their own order (RLS-enforced).
 */
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const { supabase, user } = req as AuthRequest;
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('id', req.params.id)
      .setHeader('Authorization', `Bearer ${user?.accessToken}`)
      .single();
    if (error) {
      res.status(404).json({ error: { code: 'PAYMENT_NOT_FOUND', message: error.message } });
      return;
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// NOTE: no mutation routes here. Payment status is managed only by trusted
// backend logic (Sprint 2+), never by client-submitted values.

export default router;

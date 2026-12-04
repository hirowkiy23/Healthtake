import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/authorize.js';
import { validateBody } from '../middleware/validate.js';
import { AppError } from '../middleware/error.js';
import { z } from 'zod';

const router = Router();

const reviewSchema = z.object({
  restaurant_rating: z.number().int().min(1).max(5),
  driver_rating: z.number().int().min(1).max(5).nullable().optional(),
  comment: z.string().max(1000).optional(),
});

/**
 * POST /api/orders/:id/review
 * Customer rates the restaurant (required) and driver (optional) after a
 * delivered order. One review per order; enforced by the unique order_id.
 */
router.post(
  '/orders/:id/review',
  requireAuth,
  requireRole('customer'),
  validateBody(reviewSchema),
  async (req, res, next) => {
    try {
      const { serviceRole, user } = req as AuthRequest;
      const payload = (req as unknown as { validatedBody: z.infer<typeof reviewSchema> }).validatedBody;

      // Verify the order is delivered and belongs to this customer.
      const { data: order, error } = await serviceRole
        .from('orders')
        .select('id, customer_id, status, restaurant_id')
        .eq('id', req.params.id)
        .single();

      if (error || !order) {
        throw new AppError(404, 'Order not found', { code: 'ORDER_NOT_FOUND', details: error?.message });
      }
      if (order.customer_id !== user!.id) {
        throw new AppError(403, 'You can only review your own orders', { code: 'FORBIDDEN' });
      }
      if (order.status !== 'delivered') {
        throw new AppError(409, 'You can only review delivered orders', { code: 'ORDER_NOT_DELIVERED' });
      }

      const { data: review, error: insertError } = await serviceRole
        .from('reviews')
        .insert({
          order_id: req.params.id,
          customer_id: user!.id,
          restaurant_rating: payload.restaurant_rating,
          driver_rating: payload.driver_rating ?? null,
          comment: payload.comment ?? null,
        })
        .select('id, order_id, restaurant_rating, driver_rating, comment, created_at')
        .single();

      if (insertError) {
        throw new AppError(409, 'A review for this order already exists', {
          code: 'REVIEW_EXISTS',
          details: insertError.message,
        });
      }

      res.status(201).json(review);
    } catch (err) {
      next(err);
    }
  },
);

/**
 * GET /api/restaurants/:id/reviews
 * Public list of reviews for a restaurant, plus the average restaurant rating.
 */
router.get('/restaurants/:id/reviews', async (req, res, next) => {
  try {
    const { serviceRole } = req as AuthRequest;

    const { data: reviews, error } = await serviceRole
      .from('reviews')
      .select('id, restaurant_rating, driver_rating, comment, created_at, orders!reviews_order_id_fkey(restaurant_id)')
      .eq('orders.restaurant_id', req.params.id)
      .order('created_at', { ascending: false });

    if (error) {
      throw new AppError(400, 'Failed to load reviews', { code: 'REVIEWS_QUERY_FAILED', details: error.message });
    }

    const list = reviews ?? [];
    const ratings = list.map((r) => (r as { restaurant_rating: number }).restaurant_rating);
    const average = ratings.length
      ? ratings.reduce((a, b) => a + b, 0) / ratings.length
      : null;

    res.json({
      count: list.length,
      average_rating: average,
      reviews: list,
    });
  } catch (err) {
    next(err);
  }
});

export default router;

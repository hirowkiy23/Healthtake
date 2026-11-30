import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/authorize.js';
import { validateBody } from '../middleware/validate.js';
import { z } from 'zod';
import { listRestaurants } from '../services/restaurants.js';

const router = Router();

const restaurantSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(2000).optional().default(''),
  address: z.string().min(1).max(500),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  image_url: z.string().url().nullable().optional(),
  is_open: z.boolean().optional().default(true),
});

const restaurantUpdateSchema = restaurantSchema.partial();

/**
 * GET /api/restaurants
 * Public: browse open restaurants near the UMN service area.
 */
router.get('/', async (_req, res, next) => {
  try {
    const restaurants = await listRestaurants();
    res.json(restaurants);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/restaurants/:id
 * Public: read one restaurant (RLS enforces open/owner/admin visibility).
 */
router.get('/:id', async (req, res, next) => {
  try {
    const supabase = (req as unknown as AuthRequest).supabase;
    const { data, error } = await supabase.from('restaurants').select('*').eq('id', req.params.id).single();
    if (error) {
      res.status(404).json({ error: { code: 'RESTAURANT_NOT_FOUND', message: error.message } });
      return;
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/restaurants
 * Restaurant owners (and admins) create a restaurant. The service-role client
 * is used so the insert can set owner_id = authenticated user without being
 * blocked by RLS; the role is still verified by requireRole.
 */
router.post(
  '/',
  requireAuth,
  requireRole('restaurant_owner', 'admin'),
  validateBody(restaurantSchema),
  async (req, res, next) => {
    try {
      const { supabase, user } = req as AuthRequest;
      const payload = (req as unknown as { validatedBody: z.infer<typeof restaurantSchema> }).validatedBody;

      const { data, error } = await supabase.from('restaurants').insert({
        ...payload,
        owner_id: user?.id,
      }).select().single();

      if (error) {
        res.status(400).json({ error: { code: 'RESTAURANT_CREATE_FAILED', message: error.message } });
        return;
      }
      res.status(201).json(data);
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PATCH /api/restaurants/:id
 * Owner or admin updates a restaurant. `owner_id` can never be changed by the
 * owner (kept out of the validated schema; admin changes are out of scope here).
 */
router.patch(
  '/:id',
  requireAuth,
  requireRole('restaurant_owner', 'admin'),
  validateBody(restaurantUpdateSchema),
  async (req, res, next) => {
    try {
      const { supabase } = req as AuthRequest;
      const payload = (req as unknown as { validatedBody: z.infer<typeof restaurantUpdateSchema> }).validatedBody;

      const { data, error } = await supabase
        .from('restaurants')
        .update(payload)
        .eq('id', req.params.id)
        .select()
        .single();

      if (error) {
        res.status(400).json({ error: { code: 'RESTAURANT_UPDATE_FAILED', message: error.message } });
        return;
      }
      res.json(data);
    } catch (err) {
      next(err);
    }
  },
);

export default router;

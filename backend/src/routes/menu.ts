import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/authorize.js';
import { validateBody } from '../middleware/validate.js';
import { z } from 'zod';

const router = Router();

const menuItemSchema = z.object({
  restaurant_id: z.string().uuid(),
  name: z.string().min(1).max(120),
  description: z.string().max(2000).optional().default(''),
  price: z.number().positive().max(100_000_000),
  image_url: z.string().url().nullable().optional(),
  is_available: z.boolean().optional().default(true),
});

const menuItemUpdateSchema = menuItemSchema.omit({ restaurant_id: true }).partial();

/**
 * GET /api/menu?restaurant_id=...
 * Public: browse available menu items for an open restaurant.
 */
router.get('/', async (req, res, next) => {
  try {
    const supabase = (req as unknown as AuthRequest).supabase;
    let query = supabase.from('menu_items').select('*');

    const restaurantId = req.query.restaurant_id;
    if (typeof restaurantId === 'string' && restaurantId.length > 0) {
      query = query.eq('restaurant_id', restaurantId);
    }

    const { data, error } = await query;
    if (error) {
      res.status(400).json({ error: { code: 'MENU_QUERY_FAILED', message: error.message } });
      return;
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/menu
 * Restaurant owner creates a menu item for their own restaurant. The anon
 * client is used and RLS validates ownership via public.user_owns_restaurant.
 */
router.post(
  '/',
  requireAuth,
  requireRole('restaurant_owner', 'admin'),
  validateBody(menuItemSchema),
  async (req, res, next) => {
    try {
      const { supabase } = req as AuthRequest;
      const payload = (req as unknown as { validatedBody: z.infer<typeof menuItemSchema> }).validatedBody;

      const { data, error } = await supabase.from('menu_items').insert(payload).select().single();
      if (error) {
        res.status(400).json({ error: { code: 'MENU_ITEM_CREATE_FAILED', message: error.message } });
        return;
      }
      res.status(201).json(data);
    } catch (err) {
      next(err);
    }
  },
);

/**
 * PATCH /api/menu/:id
 * Owner updates their own menu item.
 */
router.patch(
  '/:id',
  requireAuth,
  requireRole('restaurant_owner', 'admin'),
  validateBody(menuItemUpdateSchema),
  async (req, res, next) => {
    try {
      const { supabase } = req as AuthRequest;
      const payload = (req as unknown as { validatedBody: z.infer<typeof menuItemUpdateSchema> }).validatedBody;

      const { data, error } = await supabase.from('menu_items').update(payload).eq('id', req.params.id).select().single();
      if (error) {
        res.status(400).json({ error: { code: 'MENU_ITEM_UPDATE_FAILED', message: error.message } });
        return;
      }
      res.json(data);
    } catch (err) {
      next(err);
    }
  },
);

/**
 * DELETE /api/menu/:id
 * Owner deletes their own menu item.
 */
router.delete('/:id', requireAuth, requireRole('restaurant_owner', 'admin'), async (req, res, next) => {
  try {
    const { supabase } = req as AuthRequest;
    const { error } = await supabase.from('menu_items').delete().eq('id', req.params.id);
    if (error) {
      res.status(400).json({ error: { code: 'MENU_ITEM_DELETE_FAILED', message: error.message } });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;

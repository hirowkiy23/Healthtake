import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/authorize.js';
import { validateBody } from '../middleware/validate.js';
import { AppError } from '../middleware/error.js';
import { z } from 'zod';

const router = Router();

const orderItemSchema = z.object({
  menu_item_id: z.string().uuid(),
  quantity: z.number().int().positive(),
});

const createOrderSchema = z.object({
  restaurant_id: z.string().uuid(),
  items: z.array(orderItemSchema).min(1).max(100),
  delivery_address: z.string().min(1).max(500),
  delivery_latitude: z.number().min(-90).max(90).nullable().optional(),
  delivery_longitude: z.number().min(-180).max(180).nullable().optional(),
  payment_method: z.enum(['cash_on_delivery', 'online']).default('online'),
});

/**
 * GET /api/orders
 * Returns the caller's orders. Role is enforced by RLS on the anon client.
 */
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { supabase, user } = req as AuthRequest;
    const { data, error } = await supabase
      .from('orders')
      .select('*, restaurants(name, image_url), order_items(id, quantity, item_name)')
      .setHeader('Authorization', `Bearer ${user?.accessToken}`);
    if (error) {
      res.status(400).json({ error: { code: 'ORDERS_QUERY_FAILED', message: error.message } });
      return;
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/orders/:id
 * Returns one order if the caller is a participant (RLS-enforced).
 */
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const { supabase, user } = req as AuthRequest;
    const { data, error } = await supabase
      .from('orders')
      .select('*, restaurants(name, image_url), order_items(id, quantity, item_name)')
      .eq('id', req.params.id)
      .setHeader('Authorization', `Bearer ${user?.accessToken}`)
      .single();
    if (error) {
      res.status(404).json({ error: { code: 'ORDER_NOT_FOUND', message: error.message } });
      return;
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/orders
 * Trusted order creation. The service-role client calls the SECURITY DEFINER
 * RPC, which computes prices/totals from live menu data inside a transaction
 * and records order_items + payments. Client-submitted prices are never used.
 */
router.post('/', requireAuth, requireRole('customer'), validateBody(createOrderSchema), async (req, res, next) => {
  try {
    const { serviceRole, user } = req as AuthRequest;
    const payload = (req as unknown as { validatedBody: z.infer<typeof createOrderSchema> }).validatedBody;

    const { data: orderId, error } = await serviceRole.rpc('create_order', {
      p_customer_id: user?.id,
      p_restaurant_id: payload.restaurant_id,
      p_items: payload.items,
      p_delivery_address: payload.delivery_address,
      p_delivery_latitude: payload.delivery_latitude ?? null,
      p_delivery_longitude: payload.delivery_longitude ?? null,
      p_payment_method: payload.payment_method,
    });

    if (error) {
      res.status(400).json({ error: { code: 'ORDER_CREATE_FAILED', message: error.message } });
      return;
    }

    res.status(201).json({ order_id: orderId });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/orders/:id/status
 * Participant updates an order status. RLS restricts the row and the database
 * transition guard rejects illegal jumps. Only the status may be changed here.
 */
router.patch(
  '/:id/status',
  requireAuth,
  requireRole('customer', 'restaurant_owner', 'driver'),
  validateBody(z.object({ status: z.enum(['pending_payment', 'pending', 'accepted', 'preparing', 'ready_for_pickup', 'finding_driver', 'driver_assigned', 'arrived_at_restaurant', 'picked_up', 'on_the_way', 'arrived', 'delivery_failed', 'refund_pending', 'refunded', 'delivered', 'rejected', 'cancelled']), rejection_reason: z.string().max(500).optional() })),
  async (req, res, next) => {
    try {
      const { supabase, user } = req as AuthRequest;
      const payload = (req as unknown as { validatedBody: { status: string; rejection_reason?: string } }).validatedBody;

      const update: Record<string, unknown> = { status: payload.status };
      if (payload.status === 'rejected' && payload.rejection_reason) {
        update.rejection_reason = payload.rejection_reason;
      }

      const { data, error } = await supabase
        .from('orders')
        .update(update)
        .eq('id', req.params.id)
        .setHeader('Authorization', `Bearer ${user?.accessToken}`)
        .select()
        .single();

      if (error) {
        res.status(400).json({ error: { code: 'ORDER_STATUS_UPDATE_FAILED', message: error.message } });
        return;
      }
      res.json(data);
    } catch (err) {
      next(err);
    }
  },
);

/**
 * GET /api/orders/:id/driver-location
 * Customer reads the assigned driver's live location. RLS on `orders` keeps
 * this restricted to the order's customer; the driver's name/phone is never
 * exposed. Returns { latitude, longitude, updated_at } or null when no
 * driver is assigned yet.
 */
router.get('/:id/driver-location', requireAuth, requireRole('customer'), async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const { supabase, user } = authReq;

    // RLS scopes this join to orders the caller participates in.
    const { data, error } = await supabase
      .from('orders')
      .select('driver_id, driver_profiles!orders_driver_id_fkey(latitude, longitude, updated_at)')
      .eq('id', req.params.id)
      .eq('customer_id', user!.id)
      .setHeader('Authorization', `Bearer ${user!.accessToken}`)
      .single();

    if (error) {
      throw new AppError(404, 'Order not found', { code: 'ORDER_NOT_FOUND', details: error.message });
    }

    const row = data as { driver_id: string | null; driver_profiles: unknown } | null;
    if (!row?.driver_id || !row.driver_profiles) {
      res.json(null);
      return;
    }

    res.json(row.driver_profiles);
  } catch (err) {
    next(err);
  }
});

export default router;

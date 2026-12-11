import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/authorize.js';
import { validateBody } from '../middleware/validate.js';
import { AppError } from '../middleware/error.js';
import { priceCustomBowl } from '../services/mealBuilderCatalog.js';
import {
  assignDriverToOrder,
  canSimulateOrder,
  dispatchDriverForOrder,
  etaMinutesForStatus,
  loadOrderForWorkflow,
  simulateNextStep,
  WorkflowError,
} from '../services/orderWorkflow.js';
import { z } from 'zod';

const router = Router();

const DELIVERY_FEE_IDR = 8000;

const standardOrderItemSchema = z.object({
  menu_item_id: z.string().uuid(),
  quantity: z.number().int().positive(),
});

const customBowlOrderItemSchema = z.object({
  custom_option_ids: z.array(z.string().min(1)).min(1).max(12),
  quantity: z.number().int().positive(),
});

const orderItemSchema = z.union([standardOrderItemSchema, customBowlOrderItemSchema]);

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

    const hasCustomBowl = payload.items.some((item) => 'custom_option_ids' in item);

    // Fast path: standard menu items go directly through the atomic SQL RPC.
    if (!hasCustomBowl) {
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

      if (typeof orderId === 'string') {
        await dispatchDriverForOrder(serviceRole, orderId).catch((err) => {
          console.warn('[orders] initial driver dispatch failed:', err instanceof Error ? err.message : err);
        });
      }

      res.status(201).json({ order_id: orderId });
      return;
    }

    // Custom bowl path: validate restaurant, price regular items from live
    // menu_items and custom bowls from the server-authoritative ingredient catalog.
    const { data: restaurant, error: restErr } = await serviceRole
      .from('restaurants')
      .select('id, is_open')
      .eq('id', payload.restaurant_id)
      .single();

    if (restErr || !restaurant?.is_open) {
      res.status(400).json({ error: { code: 'ORDER_CREATE_FAILED', message: 'Restaurant is not available' } });
      return;
    }

    const lineItems: Array<{
      menu_item_id: string | null;
      item_name: string;
      unit_price: number;
      quantity: number;
    }> = [];
    let subtotal = 0;

    for (const item of payload.items) {
      if ('custom_option_ids' in item) {
        let priced: { itemName: string; unitPrice: number };
        try {
          priced = priceCustomBowl(item.custom_option_ids);
        } catch (err) {
          res.status(400).json({
            error: {
              code: 'ORDER_CREATE_FAILED',
              message: err instanceof Error ? err.message : 'Invalid custom bowl',
            },
          });
          return;
        }
        lineItems.push({
          menu_item_id: null,
          item_name: priced.itemName,
          unit_price: priced.unitPrice,
          quantity: item.quantity,
        });
        subtotal += priced.unitPrice * item.quantity;
      } else {
        const { data: menuItem, error: miErr } = await serviceRole
          .from('menu_items')
          .select('id, name, price, is_available, restaurant_id')
          .eq('id', item.menu_item_id)
          .eq('restaurant_id', payload.restaurant_id)
          .eq('is_available', true)
          .single();

        if (miErr || !menuItem) {
          res.status(400).json({
            error: {
              code: 'ORDER_CREATE_FAILED',
              message: `Menu item ${item.menu_item_id} is not available for this restaurant`,
            },
          });
          return;
        }

        const unitPrice = Number(menuItem.price);
        lineItems.push({
          menu_item_id: menuItem.id as string,
          item_name: menuItem.name as string,
          unit_price: unitPrice,
          quantity: item.quantity,
        });
        subtotal += unitPrice * item.quantity;
      }
    }

    const totalAmount = subtotal + DELIVERY_FEE_IDR;

    const { data: order, error: orderErr } = await serviceRole
      .from('orders')
      .insert({
        customer_id: user?.id,
        restaurant_id: payload.restaurant_id,
        status: 'pending',
        subtotal,
        delivery_fee: DELIVERY_FEE_IDR,
        total_amount: totalAmount,
        delivery_address: payload.delivery_address,
        delivery_latitude: payload.delivery_latitude ?? null,
        delivery_longitude: payload.delivery_longitude ?? null,
      })
      .select('id')
      .single();

    if (orderErr || !order) {
      res.status(400).json({ error: { code: 'ORDER_CREATE_FAILED', message: orderErr?.message ?? 'Failed to create order' } });
      return;
    }

    const { error: itemsErr } = await serviceRole.from('order_items').insert(
      lineItems.map((line) => ({
        order_id: order.id,
        ...line,
      })),
    );
    if (itemsErr) {
      await serviceRole.from('orders').delete().eq('id', order.id);
      res.status(400).json({ error: { code: 'ORDER_CREATE_FAILED', message: itemsErr.message } });
      return;
    }

    const { error: paymentErr } = await serviceRole.from('payments').insert({
      order_id: order.id,
      method: payload.payment_method,
      status: 'pending',
      amount: totalAmount,
    });
    if (paymentErr) {
      await serviceRole.from('orders').delete().eq('id', order.id);
      res.status(400).json({ error: { code: 'ORDER_CREATE_FAILED', message: paymentErr.message } });
      return;
    }

    await dispatchDriverForOrder(serviceRole, order.id as string).catch((err) => {
      console.warn('[orders] initial driver dispatch failed:', err instanceof Error ? err.message : err);
    });

    res.status(201).json({ order_id: order.id });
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
      const { supabase, serviceRole, user } = req as AuthRequest;
      const payload = (req as unknown as { validatedBody: { status: string; rejection_reason?: string } }).validatedBody;

      const update: Record<string, unknown> = { status: payload.status };
      if (payload.status === 'rejected' && payload.rejection_reason) {
        update.rejection_reason = payload.rejection_reason;
      }
      const eta = etaMinutesForStatus(payload.status);
      if (eta != null) {
        update.eta_minutes = eta;
      }

      const { data, error } = await supabase
        .from('orders')
        .update(update)
        .eq('id', req.params.id)
        .setHeader('Authorization', `Bearer ${user?.accessToken}`)
        .select('*, restaurants(id, name, address, latitude, longitude, image_url), order_items(id, menu_item_id, item_name, unit_price, quantity, subtotal)')
        .single();

      if (error) {
        res.status(400).json({ error: { code: 'ORDER_STATUS_UPDATE_FAILED', message: error.message } });
        return;
      }

      // If the restaurant just marked the order ready and a driver already
      // accepted while the kitchen was working, promote straight to driver_assigned;
      // otherwise ensure a driver job notification is dispatched.
      if (payload.status === 'ready_for_pickup' && data) {
        const driverId = (data as { driver_id?: string | null }).driver_id;
        if (driverId) {
          await assignDriverToOrder(serviceRole, req.params.id as string, driverId).catch(() => {});
          const { data: promoted } = await serviceRole
            .from('orders')
            .select('*, restaurants(id, name, address, latitude, longitude, image_url), order_items(id, menu_item_id, item_name, unit_price, quantity, subtotal)')
            .eq('id', req.params.id)
            .single();
          res.json(promoted ?? data);
          return;
        }
        await dispatchDriverForOrder(serviceRole, req.params.id as string).catch(() => {});
      }

      res.json(data);
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/orders/:id/simulate-next
 * MVP demo helper: advances an order one lifecycle step via REST so customer,
 * driver, and restaurant views update concurrently.
 */
router.post(
  '/:id/simulate-next',
  requireAuth,
  requireRole('customer', 'restaurant_owner', 'driver', 'admin'),
  async (req, res, next) => {
    try {
      const { serviceRole, user } = req as AuthRequest;
      const orderId = req.params.id as string;
      const order = await loadOrderForWorkflow(serviceRole, orderId);
      if (!order) {
        res.status(404).json({ error: { code: 'ORDER_NOT_FOUND', message: 'Order not found' } });
        return;
      }

      const allowed = await canSimulateOrder(serviceRole, order, user!.id, user!.role ?? '');
      if (!allowed) {
        res.status(403).json({ error: { code: 'FORBIDDEN', message: 'You are not a participant on this order' } });
        return;
      }

      await simulateNextStep(serviceRole, orderId);

      const { data: updated, error } = await serviceRole
        .from('orders')
        .select('*, restaurants(id, name, address, latitude, longitude, image_url), order_items(id, menu_item_id, item_name, unit_price, quantity, subtotal)')
        .eq('id', orderId)
        .single();

      if (error || !updated) {
        res.status(500).json({ error: { code: 'ORDER_LOOKUP_FAILED', message: error?.message ?? 'Failed to reload order' } });
        return;
      }

      res.json(updated);
    } catch (err) {
      if (err instanceof WorkflowError) {
        res.status(err.status).json({ error: { code: err.code, message: err.message } });
        return;
      }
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

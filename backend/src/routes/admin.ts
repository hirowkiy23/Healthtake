import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/authorize.js';
import { validateBody } from '../middleware/validate.js';
import { AppError } from '../middleware/error.js';
import { assignDriverToOrder, etaMinutesForStatus, WorkflowError } from '../services/orderWorkflow.js';
import { z } from 'zod';

const router = Router();

// All admin routes run through the service-role client so RLS does not narrow
// the result set. requireRole('admin') loads the business role from
// public.profiles and rejects everyone else before any handler runs.

router.use(requireAuth, requireRole('admin'));

/**
 * GET /api/admin/users
 * All registered profiles with role and account status. Optional `role` and
 * `search` query params filter by role and name/phone/email.
 */
router.get('/users', async (req, res, next) => {
  try {
    const { serviceRole } = req as AuthRequest;
    const { role, search, status } = req.query as Record<string, string | undefined>;

    let query = serviceRole
      .from('profiles')
      .select('id, full_name, phone, role, account_status, created_at, updated_at')
      .order('created_at', { ascending: false })
      .limit(500);

    if (role) query = query.eq('role', role);
    if (status) query = query.eq('account_status', status);
    if (search) query = query.or(`full_name.ilike.%${search}%,phone.ilike.%${search}%`);

    const { data, error } = await query;
    if (error) {
      throw new AppError(400, 'Failed to list users', { code: 'USERS_QUERY_FAILED', details: error.message });
    }
    res.json(data ?? []);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/users/:id
 * One profile plus their order history (customer-side).
 */
router.get('/users/:id', async (req, res, next) => {
  try {
    const { serviceRole } = req as AuthRequest;

    const { data: profile, error } = await serviceRole
      .from('profiles')
      .select('id, full_name, phone, role, account_status, created_at, updated_at')
      .eq('id', req.params.id)
      .single();

    if (error || !profile) {
      throw new AppError(404, 'User not found', { code: 'USER_NOT_FOUND', details: error?.message });
    }

    const { data: orders, error: ordersError } = await serviceRole
      .from('orders')
      .select('id, status, total_amount, created_at, restaurant_id, restaurants(name)')
      .eq('customer_id', req.params.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (ordersError) {
      throw new AppError(400, 'Failed to load user orders', { code: 'USER_ORDERS_QUERY_FAILED', details: ordersError.message });
    }

    res.json({ ...profile, orders: orders ?? [] });
  } catch (err) {
    next(err);
  }
});

const updateUserSchema = z.object({
  role: z.enum(['customer', 'driver', 'restaurant_owner', 'admin']).optional(),
  account_status: z.enum(['active', 'suspended']).optional(),
});

/**
 * PATCH /api/admin/users/:id
 * Update role and/or account status. Role changes are additionally validated
 * by the database trigger `prevent_role_change` (service role passes it).
 */
router.patch('/users/:id', validateBody(updateUserSchema), async (req, res, next) => {
  try {
    const { serviceRole } = req as AuthRequest;
    const payload = (req as unknown as { validatedBody: z.infer<typeof updateUserSchema> }).validatedBody;

    const { data, error } = await serviceRole
      .from('profiles')
      .update(payload)
      .eq('id', req.params.id)
      .select('id, full_name, phone, role, account_status, updated_at')
      .single();

    if (error || !data) {
      throw new AppError(400, 'Failed to update user', { code: 'USER_UPDATE_FAILED', details: error?.message });
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/drivers
 * All driver profiles joined with their account info.
 */
router.get('/drivers', async (req, res, next) => {
  try {
    const { serviceRole } = req as AuthRequest;

    const { data, error } = await serviceRole
      .from('driver_profiles')
      .select(
        'id, user_id, is_available, approval_status, latitude, longitude, created_at, updated_at, profiles!driver_profiles_user_id_fkey(full_name, phone, account_status)',
      )
      .order('created_at', { ascending: false })
      .limit(500);

    if (error) {
      throw new AppError(400, 'Failed to list drivers', { code: 'DRIVERS_QUERY_FAILED', details: error.message });
    }
    res.json(data ?? []);
  } catch (err) {
    next(err);
  }
});

const updateDriverSchema = z.object({
  is_available: z.boolean().optional(),
  approval_status: z.enum(['pending', 'approved', 'rejected']).optional(),
});

/**
 * PATCH /api/admin/drivers/:id
 * Approve/reject driver applications and toggle availability.
 */
router.patch('/drivers/:id', validateBody(updateDriverSchema), async (req, res, next) => {
  try {
    const { serviceRole } = req as AuthRequest;
    const payload = (req as unknown as { validatedBody: z.infer<typeof updateDriverSchema> }).validatedBody;

    const { data, error } = await serviceRole
      .from('driver_profiles')
      .update(payload)
      .eq('id', req.params.id)
      .select('id, user_id, is_available, approval_status, updated_at')
      .single();

    if (error || !data) {
      throw new AppError(400, 'Failed to update driver', { code: 'DRIVER_UPDATE_FAILED', details: error?.message });
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/orders
 * Every order with customer, restaurant, and driver details.
 */
router.get('/orders', async (req, res, next) => {
  try {
    const { serviceRole } = req as AuthRequest;
    const { status } = req.query as Record<string, string | undefined>;

    let query = serviceRole
      .from('orders')
      .select(
        'id, status, subtotal, delivery_fee, total_amount, delivery_address, created_at, updated_at, customer_id, restaurant_id, driver_id, profiles!orders_customer_id_fkey(full_name, phone), restaurants!orders_restaurant_id_fkey(name), driver_profiles!orders_driver_id_fkey(user_id, profiles!driver_profiles_user_id_fkey(full_name, phone))',
      )
      .order('created_at', { ascending: false })
      .limit(500);

    if (status) query = query.eq('status', status);

    const { data, error } = await query;
    if (error) {
      throw new AppError(400, 'Failed to list orders', { code: 'ORDERS_QUERY_FAILED', details: error.message });
    }
    res.json(data ?? []);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/admin/orders/:id
 * Full order detail: items, status history, customer, restaurant, driver.
 */
router.get('/orders/:id', async (req, res, next) => {
  try {
    const { serviceRole } = req as AuthRequest;

    const { data: order, error } = await serviceRole
      .from('orders')
      .select(
        'id, status, subtotal, delivery_fee, total_amount, delivery_address, delivery_latitude, delivery_longitude, created_at, updated_at, customer_id, restaurant_id, driver_id, profiles!orders_customer_id_fkey(full_name, phone), restaurants!orders_restaurant_id_fkey(name, address), driver_profiles!orders_driver_id_fkey(user_id, profiles!driver_profiles_user_id_fkey(full_name, phone))',
      )
      .eq('id', req.params.id)
      .single();

    if (error || !order) {
      throw new AppError(404, 'Order not found', { code: 'ORDER_NOT_FOUND', details: error?.message });
    }

    const [{ data: items, error: itemsError }, { data: history, error: historyError }] = await Promise.all([
      serviceRole.from('order_items').select('id, menu_item_id, item_name, unit_price, quantity, subtotal, created_at').eq('order_id', req.params.id).order('created_at'),
      serviceRole.from('order_status_history').select('id, status, changed_by, created_at').eq('order_id', req.params.id).order('created_at'),
    ]);

    if (itemsError || historyError) {
      throw new AppError(400, 'Failed to load order details', {
        code: 'ORDER_DETAIL_QUERY_FAILED',
        details: itemsError?.message ?? historyError?.message,
      });
    }

    res.json({ ...order, items: items ?? [], status_history: history ?? [] });
  } catch (err) {
    next(err);
  }
});

const assignDriverSchema = z.object({
  driver_id: z.string().uuid(),
});

/**
 * PATCH /api/admin/orders/:id/assign-driver
 * Assign or reassign a driver to an order. The DB trigger rejects
 * non-approved drivers.
 */
router.patch('/orders/:id/assign-driver', validateBody(assignDriverSchema), async (req, res, next) => {
  try {
    const { serviceRole } = req as AuthRequest;
    const { driver_id } = (req as unknown as { validatedBody: z.infer<typeof assignDriverSchema> }).validatedBody;

    // Try standard workflow assignment first (preserves kitchen statuses and
    // expires pending job offers); if the order already has a different driver
    // (admin reassignment), update driver_id directly.
    const { data: existing } = await serviceRole
      .from('orders')
      .select('id, status, driver_id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!existing) {
      throw new AppError(404, 'Order not found', { code: 'ORDER_NOT_FOUND' });
    }

    if (!existing.driver_id) {
      try {
        const assigned = await assignDriverToOrder(serviceRole, req.params.id as string, driver_id);
        res.json(assigned);
        return;
      } catch (err) {
        if (err instanceof WorkflowError) {
          throw new AppError(err.status, err.message, { code: err.code });
        }
        throw err;
      }
    }

    const { data, error } = await serviceRole
      .from('orders')
      .update({ driver_id })
      .eq('id', req.params.id)
      .select('id, status, driver_id, updated_at')
      .single();

    if (error || !data) {
      throw new AppError(400, 'Failed to assign driver', { code: 'DRIVER_ASSIGN_FAILED', details: error?.message });
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

const adminOrderStatusSchema = z.object({
  status: z.enum([
    'pending_payment',
    'pending',
    'accepted',
    'preparing',
    'ready_for_pickup',
    'finding_driver',
    'driver_assigned',
    'arrived_at_restaurant',
    'picked_up',
    'on_the_way',
    'arrived',
    'delivery_failed',
    'refund_pending',
    'refunded',
    'delivered',
    'rejected',
    'cancelled',
  ]),
});

/**
 * PATCH /api/admin/orders/:id/status
 * Admin override for exceptional scenarios (cancellations, failed delivery).
 * The DB transition guard still applies to reject invalid jumps.
 */
router.patch('/orders/:id/status', validateBody(adminOrderStatusSchema), async (req, res, next) => {
  try {
    const { serviceRole } = req as AuthRequest;
    const { status } = (req as unknown as { validatedBody: z.infer<typeof adminOrderStatusSchema> }).validatedBody;

    const update: Record<string, unknown> = { status };
    const eta = etaMinutesForStatus(status);
    if (eta != null) update.eta_minutes = eta;

    const { data, error } = await serviceRole
      .from('orders')
      .update(update)
      .eq('id', req.params.id)
      .select('id, status, updated_at')
      .single();

    if (error || !data) {
      throw new AppError(400, 'Failed to update order status', { code: 'ORDER_STATUS_UPDATE_FAILED', details: error?.message });
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;

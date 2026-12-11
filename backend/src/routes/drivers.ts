import { Router } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/authorize.js';
import { validateBody } from '../middleware/validate.js';
import { AppError } from '../middleware/error.js';
import {
  assignDriverToOrder,
  DISPATCHABLE_STATUSES,
  dispatchDriverForOrder,
  WorkflowError,
} from '../services/orderWorkflow.js';
import { z } from 'zod';

const router = Router();

const availabilitySchema = z.object({
  is_available: z.boolean(),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
});

const locationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

interface DriverProfileRow {
  id: string;
  user_id: string;
  is_available: boolean;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
}

/**
 * Loads the authenticated driver's driver_profiles row through the anon
 * client with the user's JWT, so RLS confirms the row belongs to them.
 */
async function getDriverProfile(req: AuthRequest): Promise<DriverProfileRow> {
  const { supabase, user } = req;
  const { data, error } = await supabase
    .from('driver_profiles')
    .select('id, user_id, is_available, latitude, longitude, created_at, updated_at')
    .eq('user_id', user!.id)
    .setHeader('Authorization', `Bearer ${user!.accessToken}`)
    .single();

  if (error || !data) {
    throw new AppError(404, 'Driver profile not found', { code: 'DRIVER_PROFILE_NOT_FOUND' });
  }
  return data as DriverProfileRow;
}

/**
 * GET /api/drivers/me
 * Driver profile + availability + completed-delivery count.
 */
router.get('/me', requireAuth, requireRole('driver'), async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const { supabase, user } = authReq;
    const driverProfile = await getDriverProfile(authReq);

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, full_name, phone, role, created_at, updated_at')
      .eq('id', user!.id)
      .setHeader('Authorization', `Bearer ${user!.accessToken}`)
      .single();

    if (profileError) {
      throw new AppError(500, 'Failed to load driver profile', {
        code: 'PROFILE_LOOKUP_FAILED',
        details: profileError.message,
      });
    }

    const { count, error: countError } = await authReq.serviceRole
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('driver_id', driverProfile.id)
      .eq('status', 'delivered');

    if (countError) {
      throw new AppError(500, 'Failed to load delivery history', {
        code: 'DELIVERY_HISTORY_LOOKUP_FAILED',
        details: countError.message,
      });
    }

    res.json({
      profile,
      driver_profile: driverProfile,
      completed_deliveries: count ?? 0,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/drivers/me/availability
 * Driver toggles availability and optionally reports current location.
 */
router.patch(
  '/me/availability',
  requireAuth,
  requireRole('driver'),
  validateBody(availabilitySchema),
  async (req, res, next) => {
    try {
      const authReq = req as AuthRequest;
      const { supabase, user } = authReq;
      const payload = (req as unknown as { validatedBody: z.infer<typeof availabilitySchema> }).validatedBody;

      const { data, error } = await supabase
        .from('driver_profiles')
        .update(payload)
        .eq('user_id', user!.id)
        .setHeader('Authorization', `Bearer ${user!.accessToken}`)
        .select('id, user_id, is_available, latitude, longitude, created_at, updated_at')
        .single();

      if (error) {
        throw new AppError(400, 'Failed to update availability', {
          code: 'DRIVER_UPDATE_FAILED',
          details: error.message,
        });
      }

      res.json(data);
    } catch (err) {
      next(err);
    }
  },
);

/**
 * POST /api/drivers/location
 * Driver reports their current location. RLS restricts the update to their
 * own driver_profiles row.
 */
router.post(
  '/location',
  requireAuth,
  requireRole('driver'),
  validateBody(locationSchema),
  async (req, res, next) => {
    try {
      const authReq = req as AuthRequest;
      const { supabase, user } = authReq;
      const payload = (req as unknown as { validatedBody: z.infer<typeof locationSchema> }).validatedBody;

      const { data, error } = await supabase
        .from('driver_profiles')
        .update({ latitude: payload.latitude, longitude: payload.longitude })
        .eq('user_id', user!.id)
        .setHeader('Authorization', `Bearer ${user!.accessToken}`)
        .select('id, latitude, longitude, updated_at')
        .single();

      if (error) {
        throw new AppError(400, 'Failed to update location', {
          code: 'DRIVER_LOCATION_UPDATE_FAILED',
          details: error.message,
        });
      }

      res.json(data);
    } catch (err) {
      next(err);
    }
  },
);

/**
 * GET /api/drivers/deliveries/available
 * Orders ready for pickup with no assigned driver. Uses the service-role
 * client so drivers can discover work they are not yet a participant of.
 */
router.get('/deliveries/available', requireAuth, requireRole('driver'), async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const { data, error } = await authReq.serviceRole
      .from('orders')
      .select(
        'id, status, subtotal, delivery_fee, total_amount, delivery_address, delivery_latitude, delivery_longitude, created_at, restaurant_id, restaurants(id, name, address, latitude, longitude)',
      )
      .in('status', [...DISPATCHABLE_STATUSES])
      .is('driver_id', null)
      .order('created_at');

    if (error) {
      throw new AppError(400, 'Failed to load available deliveries', {
        code: 'DELIVERIES_QUERY_FAILED',
        details: error.message,
      });
    }

    res.json(data ?? []);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/drivers/deliveries/active
 * The authenticated driver's currently assigned, not-yet-delivered orders.
 */
router.get('/deliveries/active', requireAuth, requireRole('driver'), async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const driverProfile = await getDriverProfile(authReq);

    const { data, error } = await authReq.serviceRole
      .from('orders')
      .select(
        'id, status, subtotal, delivery_fee, total_amount, delivery_address, delivery_latitude, delivery_longitude, created_at, restaurant_id, restaurants(id, name, address, latitude, longitude)',
      )
      .eq('driver_id', driverProfile.id)
      .in('status', [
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
      ])
      .order('created_at');

    if (error) {
      throw new AppError(400, 'Failed to load active delivery', {
        code: 'DELIVERY_QUERY_FAILED',
        details: error.message,
      });
    }

    res.json(data ?? []);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/drivers/deliveries/:orderId/accept
 * Atomically assigns the order to the authenticated driver.
 *
 * Atomicity comes from a single UPDATE statement guarded by
 * `driver_id IS NULL AND status = 'ready_for_pickup'`; Postgres row locking
 * guarantees two concurrent accepts cannot both match the same row.
 */
router.post('/deliveries/:orderId/accept', requireAuth, requireRole('driver'), async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const driverProfile = await getDriverProfile(authReq);

    if (!driverProfile.is_available) {
      throw new AppError(403, 'You must be online to accept deliveries', { code: 'DRIVER_OFFLINE' });
    }

    try {
      await assignDriverToOrder(authReq.serviceRole, req.params.orderId as string, driverProfile.id);
    } catch (err) {
      if (err instanceof WorkflowError) {
        throw new AppError(err.status, err.message, { code: err.code });
      }
      throw err;
    }

    const { data, error } = await authReq.serviceRole
      .from('orders')
      .select(
        'id, status, subtotal, delivery_fee, total_amount, delivery_address, delivery_latitude, delivery_longitude, created_at, restaurant_id, restaurants(id, name, address, latitude, longitude)',
      )
      .eq('id', req.params.orderId)
      .single();

    if (error || !data) {
      throw new AppError(409, 'Delivery is no longer available', {
        code: 'DELIVERY_UNAVAILABLE',
        details: error?.message,
      });
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/drivers/deliveries/:orderId/pickup
 * Confirms the order was picked up from the restaurant. The order must be
 * assigned to this driver and currently `ready_for_pickup`.
 */
router.post('/deliveries/:orderId/pickup', requireAuth, requireRole('driver'), async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const driverProfile = await getDriverProfile(authReq);

    const { data, error } = await authReq.serviceRole
      .from('orders')
      .update({ status: 'picked_up', eta_minutes: 14 })
      .eq('id', req.params.orderId)
      .eq('driver_id', driverProfile.id)
      .in('status', ['driver_assigned', 'arrived_at_restaurant', 'ready_for_pickup'])
      .select(
        'id, status, subtotal, delivery_fee, total_amount, delivery_address, delivery_latitude, delivery_longitude, created_at, restaurant_id, restaurants(id, name, address, latitude, longitude)',
      )
      .single();

    if (error || !data) {
      throw new AppError(409, 'Order is not ready for pickup or not assigned to you', {
        code: 'PICKUP_INVALID',
        details: error?.message,
      });
    }

    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/drivers/deliveries/:orderId/complete
 * Confirms the order was delivered to the customer. The order must be
 * assigned to this driver and currently `picked_up`.
 */
router.post('/deliveries/:orderId/complete', requireAuth, requireRole('driver'), async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const driverProfile = await getDriverProfile(authReq);

    const { data, error } = await authReq.serviceRole
      .from('orders')
      .update({ status: 'delivered', eta_minutes: 0 })
      .eq('id', req.params.orderId)
      .eq('driver_id', driverProfile.id)
      .in('status', ['arrived', 'picked_up'])
      .select(
        'id, status, subtotal, delivery_fee, total_amount, delivery_address, delivery_latitude, delivery_longitude, created_at, restaurant_id, restaurants(id, name, address, latitude, longitude)',
      )
      .single();

    if (error || !data) {
      throw new AppError(409, 'Order cannot be completed in its current state', {
        code: 'COMPLETE_INVALID',
        details: error?.message,
      });
    }

    await authReq.serviceRole
      .from('payments')
      .update({ status: 'paid' })
      .eq('order_id', req.params.orderId)
      .eq('status', 'pending');

    res.json(data);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/drivers/deliveries/history
 * The authenticated driver's completed/rejected/cancelled deliveries.
 */
router.get('/deliveries/history', requireAuth, requireRole('driver'), async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const driverProfile = await getDriverProfile(authReq);

    const { data, error } = await authReq.serviceRole
      .from('orders')
      .select(
        'id, status, subtotal, delivery_fee, total_amount, delivery_address, created_at, updated_at, restaurants(id, name, address, latitude, longitude)',
      )
      .eq('driver_id', driverProfile.id)
      .in('status', ['delivered', 'rejected', 'cancelled', 'delivery_failed', 'refunded'])
      .order('created_at', { ascending: false });

    if (error) {
      throw new AppError(400, 'Failed to load delivery history', {
        code: 'DELIVERY_HISTORY_QUERY_FAILED',
        details: error.message,
      });
    }

    res.json(data ?? []);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/drivers/requests
 * Pending delivery requests broadcast to the authenticated driver.
 */
router.get('/requests', requireAuth, requireRole('driver'), async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const driverProfile = await getDriverProfile(authReq);

    const { data, error } = await authReq.serviceRole
      .from('delivery_requests')
      .select(
        'id, status, created_at, expires_at, order_id, orders!delivery_requests_order_id_fkey(id, status, subtotal, delivery_fee, total_amount, delivery_address, delivery_latitude, delivery_longitude, created_at, restaurant_id, restaurants(id, name, address, latitude, longitude))',
      )
      .eq('driver_id', driverProfile.id)
      .eq('status', 'pending')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false });

    if (error) {
      throw new AppError(400, 'Failed to load requests', { code: 'REQUESTS_QUERY_FAILED', details: error.message });
    }
    res.json(data ?? []);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/drivers/requests/:requestId/accept
 * Atomically claims the request and assigns the order to this driver.
 */
router.post('/requests/:requestId/accept', requireAuth, requireRole('driver'), async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const driverProfile = await getDriverProfile(authReq);

    if (!driverProfile.is_available) {
      throw new AppError(403, 'You must be online to accept deliveries', { code: 'DRIVER_OFFLINE' });
    }

    // 1. Claim the request (atomic on status + driver ownership).
    const { data: claimed, error: claimErr } = await authReq.serviceRole
      .from('delivery_requests')
      .update({ status: 'accepted' })
      .eq('id', req.params.requestId)
      .eq('driver_id', driverProfile.id)
      .eq('status', 'pending')
      .select('order_id')
      .single();

    if (claimErr || !claimed) {
      throw new AppError(409, 'Request is no longer available', { code: 'REQUEST_UNAVAILABLE', details: claimErr?.message });
    }
    const orderId = (claimed as { order_id: string }).order_id;

    // 2. Assign the order (works during kitchen prep as well as ready_for_pickup).
    try {
      await assignDriverToOrder(authReq.serviceRole, orderId, driverProfile.id);
    } catch (err) {
      // Roll the claim back so another driver can be matched.
      await authReq.serviceRole.from('delivery_requests').update({ status: 'pending' }).eq('id', req.params.requestId);
      if (err instanceof WorkflowError) {
        throw new AppError(err.status, err.message, { code: err.code });
      }
      throw err;
    }

    const { data: order, error: lookupErr } = await authReq.serviceRole
      .from('orders')
      .select(
        'id, status, subtotal, delivery_fee, total_amount, delivery_address, delivery_latitude, delivery_longitude, created_at, restaurant_id, restaurants(id, name, address, latitude, longitude)',
      )
      .eq('id', orderId)
      .single();

    if (lookupErr || !order) {
      throw new AppError(500, 'Failed to reload assigned order', { code: 'ORDER_LOOKUP_FAILED', details: lookupErr?.message });
    }

    res.json(order);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/drivers/requests/:requestId/reject
 * Rejects a request; the matcher re-offers the order on the next pass.
 */
router.post('/requests/:requestId/reject', requireAuth, requireRole('driver'), async (req, res, next) => {
  try {
    const authReq = req as AuthRequest;
    const driverProfile = await getDriverProfile(authReq);

    const { data, error } = await authReq.serviceRole
      .from('delivery_requests')
      .update({ status: 'rejected' })
      .eq('id', req.params.requestId)
      .eq('driver_id', driverProfile.id)
      .eq('status', 'pending')
      .select('id, status, order_id, created_at, expires_at')
      .single();

    if (error || !data) {
      throw new AppError(409, 'Request not found or already handled', { code: 'REQUEST_NOT_FOUND', details: error?.message });
    }

    // Immediately re-offer the order to the next available driver.
    const orderId = (data as { order_id: string }).order_id;
    await dispatchDriverForOrder(authReq.serviceRole, orderId).catch(() => {});

    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;

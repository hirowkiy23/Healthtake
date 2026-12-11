import type { SupabaseClient } from '@supabase/supabase-js';
import { haversineKm } from './matching.js';

/**
 * Order workflow coordination shared by checkout, driver dispatch and the MVP
 * "Simulate next step" control. Pure helpers are exported for unit tests; the
 * DB helpers always use the service-role client and guard each write with the
 * order's current status so concurrent updates from the customer app, driver
 * app and restaurant dashboard cannot skip or double-apply a step.
 */

export const DRIVER_REQUEST_TTL_MS = 60_000;

/** Statuses where an order can still be offered to a driver. Drivers are
 *  dispatched right after checkout (GoFood-style) so they can head to the
 *  restaurant while the kitchen works. */
export const DISPATCHABLE_STATUSES = ['pending', 'accepted', 'preparing', 'ready_for_pickup', 'finding_driver'] as const;

/** Kitchen statuses where an accepted driver waits without changing status. */
const KITCHEN_STATUSES = new Set(['pending', 'accepted', 'preparing']);

const NEXT_STATUS: Readonly<Record<string, string>> = {
  pending: 'accepted',
  accepted: 'preparing',
  preparing: 'ready_for_pickup',
  ready_for_pickup: 'driver_assigned',
  finding_driver: 'driver_assigned',
  driver_assigned: 'arrived_at_restaurant',
  arrived_at_restaurant: 'picked_up',
  picked_up: 'on_the_way',
  on_the_way: 'arrived',
  arrived: 'delivered',
};

/** The next lifecycle status for the simulator, or null when finished. */
export function nextSimulatedStatus(status: string): string | null {
  return NEXT_STATUS[status] ?? null;
}

/** True when advancing from `status` requires a driver on the order. */
export function needsDriverForNextStep(status: string): boolean {
  return status === 'ready_for_pickup' || status === 'finding_driver';
}

/**
 * Status an order should hold once a driver accepts the job: kitchen states
 * are preserved (the driver waits for the food), ready orders become
 * `driver_assigned`. Returns null when the order can no longer take a driver.
 */
export function statusAfterDriverAccept(status: string): string | null {
  if (KITCHEN_STATUSES.has(status)) return status;
  if (needsDriverForNextStep(status)) return 'driver_assigned';
  return null;
}

export interface LatLng {
  latitude: number;
  longitude: number;
}

/** Simulated driver position for a delivery status (MVP stand-in for GPS). */
export function simulatedDriverPosition(
  status: string,
  restaurant: LatLng | null,
  destination: LatLng | null,
): LatLng | null {
  if (!restaurant) return null;
  // ~400 m from the restaurant when the customer has no coordinates.
  const target = destination ?? { latitude: restaurant.latitude - 0.003, longitude: restaurant.longitude + 0.002 };

  switch (status) {
    case 'driver_assigned':
      return { latitude: restaurant.latitude + 0.002, longitude: restaurant.longitude - 0.002 };
    case 'arrived_at_restaurant':
    case 'picked_up':
      return { ...restaurant };
    case 'on_the_way':
      return {
        latitude: (restaurant.latitude + target.latitude) / 2,
        longitude: (restaurant.longitude + target.longitude) / 2,
      };
    case 'arrived':
    case 'delivered':
      return { ...target };
    default:
      return null;
  }
}

/** Rough ETA (minutes) shown to the customer for each delivery status. */
export function etaMinutesForStatus(status: string): number | null {
  switch (status) {
    case 'accepted':
      return 35;
    case 'preparing':
      return 30;
    case 'ready_for_pickup':
    case 'finding_driver':
      return 25;
    case 'driver_assigned':
      return 22;
    case 'arrived_at_restaurant':
      return 18;
    case 'picked_up':
      return 14;
    case 'on_the_way':
      return 7;
    case 'arrived':
    case 'delivered':
      return 0;
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// DB helpers
// ---------------------------------------------------------------------------

type Db = SupabaseClient;

interface OrderRow {
  id: string;
  status: string;
  driver_id: string | null;
  customer_id: string;
  restaurant_id: string;
  delivery_latitude: number | null;
  delivery_longitude: number | null;
  restaurants?: { owner_id: string | null; latitude: number | null; longitude: number | null } | null;
}

export class WorkflowError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export async function loadOrderForWorkflow(db: Db, orderId: string): Promise<OrderRow | null> {
  const { data } = await db
    .from('orders')
    .select(
      'id, status, driver_id, customer_id, restaurant_id, delivery_latitude, delivery_longitude, restaurants(owner_id, latitude, longitude)',
    )
    .eq('id', orderId)
    .maybeSingle();
  if (!data) return null;
  const row = data as unknown as OrderRow & { restaurants: OrderRow['restaurants'] | Array<NonNullable<OrderRow['restaurants']>> };
  const restaurants = Array.isArray(row.restaurants) ? row.restaurants[0] ?? null : row.restaurants ?? null;
  return { ...row, restaurants };
}

/**
 * Nearest approved, online, non-suspended driver to the restaurant. Drivers
 * who rejected the order (or hold a live offer) are skipped; drivers whose
 * earlier offer simply expired are re-offered only after never-offered ones.
 */
export async function findNearestAvailableDriver(
  db: Db,
  orderId: string,
  restaurant: { latitude: number | null; longitude: number | null } | null,
  options: { includeAlreadyOffered?: boolean } = {},
): Promise<string | null> {
  const { data: drivers } = await db
    .from('driver_profiles')
    .select('id, latitude, longitude, profiles!driver_profiles_user_id_fkey(account_status)')
    .eq('is_available', true)
    .eq('approval_status', 'approved');

  const { data: offered } = await db.from('delivery_requests').select('driver_id, status').eq('order_id', orderId);
  const offeredIds = new Set<string>();
  const blockedIds = new Set<string>();
  for (const row of (offered ?? []) as Array<{ driver_id: string; status: string }>) {
    offeredIds.add(row.driver_id);
    if (row.status === 'rejected' || row.status === 'pending') blockedIds.add(row.driver_id);
  }

  const rLat = restaurant?.latitude ?? null;
  const rLng = restaurant?.longitude ?? null;

  const candidates = (drivers ?? [])
    .map((d) => d as { id: string; latitude: number | null; longitude: number | null; profiles?: { account_status?: string } | null })
    .filter((d) => d.profiles?.account_status !== 'suspended')
    .filter((d) => options.includeAlreadyOffered || !blockedIds.has(d.id))
    .map((d) => ({
      id: d.id,
      offeredBefore: offeredIds.has(d.id) ? 1 : 0,
      dist:
        rLat != null && rLng != null && d.latitude != null && d.longitude != null
          ? haversineKm(rLat, rLng, d.latitude, d.longitude)
          : Number.POSITIVE_INFINITY,
    }))
    .sort((a, b) => a.offeredBefore - b.offeredBefore || a.dist - b.dist);

  return candidates[0]?.id ?? null;
}

/**
 * Sends a job notification (pending delivery_request) to the nearest driver.
 * No-op when the order already has a driver or an outstanding request.
 * Returns the request id when one was created.
 */
export async function dispatchDriverForOrder(db: Db, orderId: string): Promise<string | null> {
  const order = await loadOrderForWorkflow(db, orderId);
  if (!order || order.driver_id) return null;
  if (!(DISPATCHABLE_STATUSES as readonly string[]).includes(order.status)) return null;

  const { data: existing } = await db
    .from('delivery_requests')
    .select('id')
    .eq('order_id', orderId)
    .eq('status', 'pending')
    .gt('expires_at', new Date().toISOString())
    .limit(1);
  if (existing && existing.length > 0) return null;

  const driverId = await findNearestAvailableDriver(db, orderId, order.restaurants ?? null);
  if (!driverId) return null;

  const { data, error } = await db
    .from('delivery_requests')
    .insert({
      order_id: orderId,
      driver_id: driverId,
      status: 'pending',
      expires_at: new Date(Date.now() + DRIVER_REQUEST_TTL_MS).toISOString(),
    })
    .select('id')
    .single();
  if (error || !data) return null;
  return (data as { id: string }).id;
}

/**
 * Assigns `driverId` to the order, keeping kitchen statuses and promoting
 * ready orders to `driver_assigned`. Atomic: only succeeds while the order is
 * still driverless and in the status we read.
 */
export async function assignDriverToOrder(db: Db, orderId: string, driverId: string) {
  const order = await loadOrderForWorkflow(db, orderId);
  if (!order) throw new WorkflowError(404, 'ORDER_NOT_FOUND', 'Order not found');
  if (order.driver_id && order.driver_id !== driverId) {
    throw new WorkflowError(409, 'ORDER_UNAVAILABLE', 'Order already has a driver');
  }

  const nextStatus = statusAfterDriverAccept(order.status);
  if (!nextStatus) throw new WorkflowError(409, 'ORDER_UNAVAILABLE', 'Order can no longer be assigned');

  const update: Record<string, unknown> = { driver_id: driverId, status: nextStatus };
  if (nextStatus === 'driver_assigned') update.eta_minutes = etaMinutesForStatus(nextStatus);

  let query = db.from('orders').update(update).eq('id', orderId).eq('status', order.status);
  query = order.driver_id ? query.eq('driver_id', driverId) : query.is('driver_id', null);
  const { data, error } = await query.select('id, status, driver_id').single();
  if (error || !data) {
    throw new WorkflowError(409, 'ORDER_UNAVAILABLE', error?.message ?? 'Order changed, try again');
  }

  // Close every other outstanding job offer for this order.
  await db
    .from('delivery_requests')
    .update({ status: 'expired' })
    .eq('order_id', orderId)
    .eq('status', 'pending')
    .neq('driver_id', driverId);
  await db
    .from('delivery_requests')
    .update({ status: 'accepted' })
    .eq('order_id', orderId)
    .eq('driver_id', driverId)
    .eq('status', 'pending');

  if (nextStatus === 'driver_assigned') await moveSimulatedDriver(db, order, driverId, nextStatus);

  return data as { id: string; status: string; driver_id: string };
}

async function moveSimulatedDriver(db: Db, order: OrderRow, driverId: string, status: string) {
  const restaurant =
    order.restaurants?.latitude != null && order.restaurants?.longitude != null
      ? { latitude: order.restaurants.latitude, longitude: order.restaurants.longitude }
      : null;
  const destination =
    order.delivery_latitude != null && order.delivery_longitude != null
      ? { latitude: order.delivery_latitude, longitude: order.delivery_longitude }
      : null;
  const pos = simulatedDriverPosition(status, restaurant, destination);
  if (!pos) return;
  await db.from('driver_profiles').update(pos).eq('id', driverId);
}

/** Who may press "Simulate next step" on an order. */
export async function canSimulateOrder(db: Db, order: OrderRow, userId: string, role: string): Promise<boolean> {
  if (role === 'admin') return true;
  if (role === 'customer') return order.customer_id === userId;
  if (role === 'restaurant_owner') return order.restaurants?.owner_id === userId;
  if (role === 'driver') {
    const { data: dp } = await db.from('driver_profiles').select('id').eq('user_id', userId).maybeSingle();
    const driverProfileId = (dp as { id: string } | null)?.id;
    if (!driverProfileId) return false;
    if (order.driver_id === driverProfileId) return true;
    const { data: req } = await db
      .from('delivery_requests')
      .select('id')
      .eq('order_id', order.id)
      .eq('driver_id', driverProfileId)
      .eq('status', 'pending')
      .limit(1);
    return Boolean(req && req.length > 0);
  }
  return false;
}

/**
 * Advances an order exactly one lifecycle step (MVP simulator). When the next
 * step needs a driver and none is on the order, the driver holding the pending
 * job offer (or else the nearest available driver) is auto-accepted.
 */
export async function simulateNextStep(db: Db, orderId: string) {
  const order = await loadOrderForWorkflow(db, orderId);
  if (!order) throw new WorkflowError(404, 'ORDER_NOT_FOUND', 'Order not found');

  const next = nextSimulatedStatus(order.status);
  if (!next) {
    throw new WorkflowError(409, 'ORDER_FINISHED', `Order is already ${order.status.replace(/_/g, ' ')}`);
  }

  if (needsDriverForNextStep(order.status) && !order.driver_id) {
    const { data: pending } = await db
      .from('delivery_requests')
      .select('driver_id')
      .eq('order_id', orderId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(1);
    const driverId =
      (pending?.[0] as { driver_id: string } | undefined)?.driver_id ??
      (await findNearestAvailableDriver(db, orderId, order.restaurants ?? null, { includeAlreadyOffered: true }));
    if (!driverId) {
      throw new WorkflowError(409, 'NO_DRIVER_AVAILABLE', 'No online drivers are available to take this order');
    }
    return assignDriverToOrder(db, orderId, driverId);
  }

  const update: Record<string, unknown> = { status: next };
  const eta = etaMinutesForStatus(next);
  if (eta != null) update.eta_minutes = eta;

  const { data, error } = await db
    .from('orders')
    .update(update)
    .eq('id', orderId)
    .eq('status', order.status)
    .select('id, status, driver_id')
    .single();
  if (error || !data) {
    throw new WorkflowError(409, 'ORDER_CHANGED', error?.message ?? 'Order was updated by someone else, try again');
  }

  if (next === 'delivered') {
    // COD orders are settled on delivery.
    await db.from('payments').update({ status: 'paid' }).eq('order_id', orderId).eq('status', 'pending');
  }
  if (order.driver_id) await moveSimulatedDriver(db, order, order.driver_id, next);

  // Restaurant marked the food ready and a driver already accepted earlier:
  // hand the order straight to that driver.
  if (next === 'ready_for_pickup' && order.driver_id) {
    return assignDriverToOrder(db, orderId, order.driver_id);
  }

  return data as { id: string; status: string; driver_id: string | null };
}

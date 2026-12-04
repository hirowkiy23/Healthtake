import { createSupabaseClients } from '../config/supabase.js';
import { loadEnv } from '../config/env.js';

const REQUEST_TTL_MS = 60_000; // 60s for a driver to accept before re-match

/** Great-circle distance in kilometres (haversine). */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

interface CandidateDriver {
  id: string;
  latitude: number | null;
  longitude: number | null;
}

interface MatchableOrder {
  id: string;
  status: string;
  restaurant_id: string;
  restaurants?: { latitude: number | null; longitude: number | null } | Array<{ latitude: number | null; longitude: number | null }>;
}

/**
 * One pass of the automatic driver matcher:
 *   1. Expire overdue pending requests.
 *   2. For every driverless order in `ready_for_pickup` / `finding_driver`,
 *      transition it to `finding_driver` and broadcast a request to the
 *      nearest available driver.
 *
 * Rejected/expired requests are re-matched on the next pass. Orders with no
 * eligible driver simply stay in `finding_driver` and are retried later.
 */
export async function matchPendingOrders(): Promise<number> {
  const env = loadEnv();
  const { serviceRole } = createSupabaseClients(env);
  let matched = 0;

  // 1. Expire stale requests.
  await serviceRole
    .from('delivery_requests')
    .update({ status: 'expired' })
    .eq('status', 'pending')
    .lt('expires_at', new Date().toISOString());

  // 2. Orders awaiting a driver.
  const { data: orders } = await serviceRole
    .from('orders')
    .select('id, status, restaurant_id, restaurants(latitude, longitude)')
    .is('driver_id', null)
    .in('status', ['ready_for_pickup', 'finding_driver']);

  for (const order of (orders ?? []) as MatchableOrder[]) {
    // Skip if a request is already pending for this order.
    const { data: existing } = await serviceRole
      .from('delivery_requests')
      .select('id')
      .eq('order_id', order.id)
      .eq('status', 'pending')
      .limit(1);
    if (existing && existing.length > 0) continue;

    // Move ready orders into the matching state.
    if (order.status === 'ready_for_pickup') {
      await serviceRole.from('orders').update({ status: 'finding_driver' }).eq('id', order.id);
    }

    const driver = await nearestAvailableDriver(order);
    if (!driver) continue;

    const { error } = await serviceRole.from('delivery_requests').insert({
      order_id: order.id,
      driver_id: driver.id,
      status: 'pending',
      expires_at: new Date(Date.now() + REQUEST_TTL_MS).toISOString(),
    });
    if (!error) matched += 1;
  }

  return matched;
}

/** Picks the nearest approved, online driver to the order's restaurant,
 *  excluding drivers already offered this order. */
async function nearestAvailableDriver(order: MatchableOrder): Promise<CandidateDriver | null> {
  const env = loadEnv();
  const { serviceRole } = createSupabaseClients(env);

  const { data: drivers } = await serviceRole
    .from('driver_profiles')
    .select('id, latitude, longitude, user_id, profiles!driver_profiles_user_id_fkey(account_status)')
    .eq('is_available', true)
    .eq('approval_status', 'approved');

  // Drivers who have already been offered (any status) this order.
  const { data: offered } = await serviceRole
    .from('delivery_requests')
    .select('driver_id')
    .eq('order_id', order.id);
  const offeredIds = new Set((offered ?? []).map((r) => (r as { driver_id: string }).driver_id));

  const restaurant = Array.isArray(order.restaurants) ? order.restaurants[0] : order.restaurants;
  const rLat = restaurant?.latitude ?? null;
  const rLng = restaurant?.longitude ?? null;

  const candidates = (drivers ?? [])
    .filter((d) => (d as { profiles?: { account_status?: string } }).profiles?.account_status !== 'suspended')
    .filter((d) => d.latitude != null && d.longitude != null)
    .filter((d) => !offeredIds.has(d.id))
    .map((d) => {
      const dist =
        rLat != null && rLng != null && d.latitude != null && d.longitude != null
          ? haversineKm(rLat, rLng, d.latitude, d.longitude)
          : Number.POSITIVE_INFINITY;
      return { driver: d as CandidateDriver, dist };
    })
    .sort((a, b) => a.dist - b.dist);

  return candidates[0]?.driver ?? null;
}

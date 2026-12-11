import { createSupabaseClients } from '../config/supabase.js';
import { loadEnv } from '../config/env.js';
import { DISPATCHABLE_STATUSES, dispatchDriverForOrder } from './orderWorkflow.js';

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

/**
 * One pass of the automatic driver matcher:
 *   1. Expire overdue pending requests.
 *   2. For every driverless active order (from `pending` through `finding_driver`),
 *      broadcast a job request to the nearest available driver.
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
    .select('id, status')
    .is('driver_id', null)
    .in('status', [...DISPATCHABLE_STATUSES]);

  for (const order of (orders ?? []) as Array<{ id: string; status: string }>) {
    if (order.status === 'ready_for_pickup') {
      await serviceRole.from('orders').update({ status: 'finding_driver' }).eq('id', order.id);
    }

    const requestId = await dispatchDriverForOrder(serviceRole, order.id);
    if (requestId) matched += 1;
  }

  return matched;
}

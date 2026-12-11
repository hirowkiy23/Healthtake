import { useCallback, useEffect, useMemo, useState } from 'react';
import { listUsers, listDrivers, listOrders, simulateNextOrderStep } from '../services/adminService';
import { Card, ErrorBanner, StatCard, StatusBadge } from '../components/common/ui';
import { formatIdr } from '../utils/format';

const TERMINAL_STATUSES = new Set(['delivered', 'rejected', 'cancelled', 'delivery_failed', 'refunded']);

export function OverviewPage() {
  const [users, setUsers] = useState<number | null>(null);
  const [drivers, setDrivers] = useState<number | null>(null);
  const [orders, setOrders] = useState<Awaited<ReturnType<typeof listOrders>> | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [u, d, o] = await Promise.all([listUsers(), listDrivers(), listOrders()]);
      setUsers(u.length);
      setDrivers(d.length);
      setOrders(o);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load overview.');
    }
  }, []);

  useEffect(() => {
    void load();
    const intervalId = window.setInterval(() => {
      void load();
    }, 3000);
    return () => window.clearInterval(intervalId);
  }, [load]);

  const simulateNext = async (orderId: string) => {
    setBusyId(orderId);
    try {
      await simulateNextOrderStep(orderId);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to advance order.');
    } finally {
      setBusyId(null);
    }
  };

  const stats = useMemo(() => {
    const o = orders ?? [];
    const active = o.filter((x) => !TERMINAL_STATUSES.has(x.status));
    const delivered = o.filter((x) => x.status === 'delivered');
    const revenue = delivered.reduce((s, x) => s + Number(x.total_amount), 0);
    return { total: o.length, active: active.length, delivered: delivered.length, revenue };
  }, [orders]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
        <p className="text-sm text-ink-muted">Live platform-wide users, drivers, and orders (synced via REST every 3s).</p>
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total users" value={users ?? '—'} />
        <StatCard label="Drivers" value={drivers ?? '—'} />
        <StatCard label="Active orders" value={stats.active} />
        <StatCard label="Revenue (delivered)" value={stats.delivered ? formatIdr(stats.revenue) : '—'} accent />
      </div>

      <Card>
        <h2 className="mb-3 text-base font-semibold">Recent orders</h2>
        {!orders || orders.length === 0 ? (
          <p className="text-sm text-ink-muted">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {orders.slice(0, 8).map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    #{o.id.slice(0, 8).toUpperCase()} · {o.restaurants?.name ?? '—'}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {o.profiles?.full_name ?? '—'}
                    {o.driver_profiles?.profiles?.full_name ? ` · Driver: ${o.driver_profiles.profiles.full_name}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-semibold">{formatIdr(o.total_amount)}</span>
                  <StatusBadge status={o.status} />
                  {!TERMINAL_STATUSES.has(o.status) && (
                    <button
                      type="button"
                      disabled={busyId === o.id}
                      onClick={() => simulateNext(o.id)}
                      className="rounded-md border border-emerald-600 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                    >
                      {busyId === o.id ? 'Updating…' : 'Simulate Next Step'}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

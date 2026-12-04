import { useEffect, useMemo, useState } from 'react';
import { listUsers, listDrivers, listOrders } from '../services/adminService';
import { Card, ErrorBanner, StatCard, StatusBadge } from '../components/common/ui';
import { formatIdr } from '../utils/format';

export function OverviewPage() {
  const [users, setUsers] = useState<number | null>(null);
  const [drivers, setDrivers] = useState<number | null>(null);
  const [orders, setOrders] = useState<Awaited<ReturnType<typeof listOrders>> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([listUsers(), listDrivers(), listOrders()])
      .then(([u, d, o]) => {
        if (!active) return;
        setUsers(u.length);
        setDrivers(d.length);
        setOrders(o);
      })
      .catch((e) => active && setError(e instanceof Error ? e.message : 'Failed to load overview.'));
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const o = orders ?? [];
    const active = o.filter((x) => !['delivered', 'rejected', 'cancelled'].includes(x.status));
    const delivered = o.filter((x) => x.status === 'delivered');
    const revenue = delivered.reduce((s, x) => s + Number(x.total_amount), 0);
    return { total: o.length, active: active.length, delivered: delivered.length, revenue };
  }, [orders]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
        <p className="text-sm text-ink-muted">Platform-wide users, drivers, and orders.</p>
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
              <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    #{o.id.slice(0, 8).toUpperCase()} · {o.restaurants?.name ?? '—'}
                  </p>
                  <p className="truncate text-xs text-ink-muted">{o.profiles?.full_name ?? '—'}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-semibold">{formatIdr(o.total_amount)}</span>
                  <StatusBadge status={o.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

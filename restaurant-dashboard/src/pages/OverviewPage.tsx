import { useMemo } from 'react';
import { useDashboardData } from '../hooks/useDashboardData';
import { Card, EmptyState, ErrorBanner, StatCard, StatusBadge } from '../components/common/ui';
import { formatIdr } from '../utils/format';

export function OverviewPage() {
  const { restaurant, orders, loading, error } = useDashboardData();

  const stats = useMemo(() => {
    const pending = orders.filter((o) => o.status === 'pending');
    const active = orders.filter((o) =>
      ['accepted', 'preparing', 'ready_for_pickup'].includes(o.status),
    );
    const delivered = orders.filter((o) => o.status === 'delivered');
    const revenue = delivered.reduce((sum, o) => sum + Number(o.total_amount), 0);
    return { pending: pending.length, active: active.length, delivered: delivered.length, revenue };
  }, [orders]);

  const recent = useMemo(() => orders.slice(0, 5), [orders]);

  if (loading) {
    return <p className="text-sm text-neutral-500">Loading…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {restaurant?.name ?? 'Restaurant'}
          </h1>
          <p className="text-sm text-neutral-500">
            {restaurant?.is_open ? 'Open and accepting orders' : 'Closed — not accepting orders'}
          </p>
        </div>
        <StatusBadge status={restaurant?.is_open ? 'ready_for_pickup' : 'cancelled'} />
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="New orders" value={stats.pending} />
        <StatCard label="In the kitchen" value={stats.active} />
        <StatCard label="Delivered" value={stats.delivered} />
        <StatCard label="Revenue (delivered)" value={formatIdr(stats.revenue)} accent />
      </div>

      <Card>
        <h2 className="mb-3 text-base font-semibold">Recent orders</h2>
        {recent.length === 0 ? (
          <EmptyState title="No orders yet" message="New customer orders will appear here." />
        ) : (
          <ul className="divide-y divide-neutral-100">
            {recent.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    #{o.id.slice(0, 8).toUpperCase()} · {o.profiles?.full_name ?? 'Customer'}
                  </p>
                  <p className="truncate text-xs text-neutral-500">
                    {o.order_items.map((i) => `${i.quantity}× ${i.item_name}`).join(', ')}
                  </p>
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

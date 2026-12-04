import { useMemo, useState } from 'react';
import type { Order } from '../types/domain';
import { useDashboardData } from '../hooks/useDashboardData';
import { Card, EmptyState, ErrorBanner, StatusBadge } from '../components/common/ui';
import { formatDateTime, formatIdr } from '../utils/format';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'delivery_failed', label: 'Delivery Failed' },
  { value: 'refund_pending', label: 'Refund Pending' },
  { value: 'refunded', label: 'Refunded' },
] as const;

export function OrderHistoryPage() {
  const { orders, loading, error } = useDashboardData();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  const history = useMemo(
    () => orders.filter((o) => ['delivered', 'rejected', 'cancelled', 'delivery_failed', 'refund_pending', 'refunded'].includes(o.status)),
    [orders],
  );

  const filtered = useMemo(() => {
    let list = history;
    if (statusFilter !== 'all') list = list.filter((o) => o.status === statusFilter);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (o) =>
          o.id.toLowerCase().includes(q) ||
          (o.profiles?.full_name ?? '').toLowerCase().includes(q),
      );
    }
    return list;
  }, [history, statusFilter, query]);

  if (loading) return <p className="text-sm text-neutral-500">Loading…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Order History</h1>
        <p className="text-sm text-neutral-500">Completed, rejected, and cancelled orders.</p>
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1 rounded-lg border border-neutral-200 bg-white p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setStatusFilter(f.value)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === f.value
                  ? 'bg-brand-solid text-white'
                  : 'text-neutral-600 hover:bg-neutral-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search order ID or customer…"
          className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm focus:border-brand focus:outline-none"
        />
      </div>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState title="No matching orders" message="Try a different filter or search." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">Items</th>
                  <th className="py-2 pr-3">Total</th>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filtered.map((o) => (
                  <HistoryRow key={o.id} order={o} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function HistoryRow({ order }: { order: Order }) {
  return (
    <tr className="align-top">
      <td className="py-3 pr-3 font-mono text-xs">#{order.id.slice(0, 8).toUpperCase()}</td>
      <td className="py-3 pr-3">{order.profiles?.full_name ?? '—'}</td>
      <td className="max-w-xs py-3 pr-3 text-xs text-neutral-600">
        {order.order_items.map((i) => `${i.quantity}× ${i.item_name}`).join(', ')}
      </td>
      <td className="py-3 pr-3 font-semibold">{formatIdr(order.total_amount)}</td>
      <td className="py-3 pr-3 text-xs text-neutral-500">{formatDateTime(order.created_at)}</td>
      <td className="py-3">
        <StatusBadge status={order.status} />
      </td>
    </tr>
  );
}
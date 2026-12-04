import { useMemo, useState } from 'react';
import type { Order } from '../types/domain';
import { useDashboardData } from '../hooks/useDashboardData';
import {
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  SecondaryButton,
  StatusBadge,
} from '../components/common/ui';
import { formatIdr, formatTime } from '../utils/format';

const ACTIVE_STATUSES = ['pending', 'accepted', 'preparing', 'ready_for_pickup'] as const;

export function OrdersPage() {
  const { orders, loading, error, setOrderStatus } = useDashboardData();
  const [rejecting, setRejecting] = useState<Order | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const active = useMemo(
    () => orders.filter((o) => ACTIVE_STATUSES.includes(o.status as (typeof ACTIVE_STATUSES)[number])),
    [orders],
  );
  const pending = active.filter((o) => o.status === 'pending');
  const kitchen = active.filter((o) => o.status !== 'pending');

  const transition = async (orderId: string, status: string) => {
    setBusyId(orderId);
    try {
      await setOrderStatus(orderId, status);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Order update failed.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <p className="text-sm text-neutral-500">Loading…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
        <p className="text-sm text-neutral-500">
          Accept, prepare, and mark orders ready for driver pickup.
        </p>
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* New orders */}
        <Card>
          <h2 className="mb-3 text-base font-semibold">New orders ({pending.length})</h2>
          {pending.length === 0 ? (
            <EmptyState title="No new orders" message="New orders appear here in real time." />
          ) : (
            <ul className="space-y-3">
              {pending.map((o) => (
                <OrderCard
                  key={o.id}
                  order={o}
                  busy={busyId === o.id}
                  actions={
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => transition(o.id, 'accepted')}
                        className="rounded-lg bg-brand-solid px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-strong disabled:opacity-50"
                      >
                        Accept
                      </button>
                      <SecondaryButton danger onClick={() => setRejecting(o)}>
                        Reject
                      </SecondaryButton>
                    </div>
                  }
                />
              ))}
            </ul>
          )}
        </Card>

        {/* Active kitchen queue */}
        <Card>
          <h2 className="mb-3 text-base font-semibold">Kitchen queue ({kitchen.length})</h2>
          {kitchen.length === 0 ? (
            <EmptyState
              title="Kitchen queue empty"
              message="Accepted orders appear here for preparation updates."
            />
          ) : (
            <ul className="space-y-3">
              {kitchen.map((o) => (
                <OrderCard
                  key={o.id}
                  order={o}
                  busy={busyId === o.id}
                  actions={
                    <div className="flex flex-wrap gap-2">
                      {o.status === 'accepted' && (
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => transition(o.id, 'preparing')}
                          className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          Start preparing
                        </button>
                      )}
                      {o.status === 'preparing' && (
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => transition(o.id, 'ready_for_pickup')}
                          className="rounded-lg bg-brand-solid px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-strong disabled:opacity-50"
                        >
                          Mark ready for pickup
                        </button>
                      )}
                      {o.status === 'ready_for_pickup' && (
                        <span className="text-xs font-medium text-neutral-500">
                          Waiting for driver pickup…
                        </span>
                      )}
                    </div>
                  }
                />
              ))}
            </ul>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={rejecting !== null}
        title="Reject this order?"
        message="The customer will be notified and the order will be marked as rejected. This cannot be undone."
        confirmLabel="Reject order"
        onCancel={() => setRejecting(null)}
        onConfirm={async () => {
          if (rejecting) {
            await transition(rejecting.id, 'rejected');
            setRejecting(null);
          }
        }}
      />
    </div>
  );
}

function OrderCard({
  order,
  actions,
  busy,
}: {
  order: Order;
  actions: React.ReactNode;
  busy: boolean;
}) {
  return (
    <li className="rounded-lg border border-neutral-200 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">
          #{order.id.slice(0, 8).toUpperCase()} · {order.profiles?.full_name ?? 'Customer'}
        </span>
        <StatusBadge status={order.status} />
      </div>
      <ul className="mt-1.5 space-y-0.5 text-xs text-neutral-600">
        {order.order_items.map((i) => (
          <li key={i.id}>
            {i.quantity}× {i.item_name}
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center justify-between text-xs text-neutral-500">
        <span>{formatTime(order.created_at)}</span>
        <span className="text-sm font-semibold text-neutral-800">
          {formatIdr(order.total_amount)}
        </span>
      </div>
      {busy && <p className="mt-2 text-xs text-neutral-400">Updating…</p>}
      <div className="mt-3">{actions}</div>
    </li>
  );
}
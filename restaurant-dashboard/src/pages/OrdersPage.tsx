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

const ACTIVE_STATUSES = [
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
] as const;

const NEXT_STEP_LABELS: Partial<Record<Order['status'], string>> = {
  pending: 'Accept',
  accepted: 'Preparing',
  preparing: 'Ready for Pickup',
  ready_for_pickup: 'Assign Driver',
  finding_driver: 'Assign Driver',
  driver_assigned: 'Driver at Restaurant',
  arrived_at_restaurant: 'Picked Up',
  picked_up: 'On the Way',
  on_the_way: 'Arrived',
  arrived: 'Delivered',
};

function driverStatusText(order: Order): string | null {
  switch (order.status) {
    case 'pending':
    case 'accepted':
    case 'preparing':
      return order.driver_id ? 'Driver accepted job · waiting for kitchen' : 'Searching for nearby driver…';
    case 'ready_for_pickup':
    case 'finding_driver':
      return order.driver_id ? 'Driver assigned · heading to restaurant' : 'Waiting for driver to accept…';
    case 'driver_assigned':
      return 'Driver assigned · heading to restaurant';
    case 'arrived_at_restaurant':
      return 'Driver arrived at restaurant for pickup';
    case 'picked_up':
      return 'Driver picked up order';
    case 'on_the_way':
      return 'Driver is on the way to customer';
    case 'arrived':
      return 'Driver arrived at customer location';
    default:
      return null;
  }
}

export function OrdersPage() {
  const { orders, newOrderAlerts, loading, error, dismissOrderAlert, setOrderStatus, simulateNextStep } =
    useDashboardData();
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

  const simulateNext = async (orderId: string) => {
    setBusyId(orderId);
    try {
      await simulateNextStep(orderId);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Simulate next step failed.');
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
          Accept, prepare, track live driver progress, or simulate the next step.
        </p>
      </div>

      {newOrderAlerts.length > 0 && (
        <div className="space-y-2">
          {newOrderAlerts.map((alertOrder) => (
            <div
              key={alertOrder.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-950 shadow-sm"
            >
              <div>
                <p className="text-sm font-semibold">
                  New Order Notification · #{alertOrder.id.slice(0, 8).toUpperCase()}
                </p>
                <p className="text-xs text-emerald-800">
                  {alertOrder.profiles?.full_name ?? 'Customer'} · {formatIdr(alertOrder.total_amount)} ·{' '}
                  {alertOrder.order_items.map((i) => `${i.quantity}× ${i.item_name}`).join(', ')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === alertOrder.id}
                  onClick={() => transition(alertOrder.id, 'accepted')}
                  className="rounded-lg bg-brand-solid px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-strong disabled:opacity-50"
                >
                  Accept now
                </button>
                <button
                  type="button"
                  onClick={() => dismissOrderAlert(alertOrder.id)}
                  className="rounded-lg border border-emerald-300 px-2.5 py-1.5 text-xs font-medium text-emerald-900 hover:bg-emerald-100"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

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
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => transition(o.id, 'accepted')}
                        className="rounded-lg bg-brand-solid px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-strong disabled:opacity-50"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        disabled={busyId === o.id}
                        onClick={() => simulateNext(o.id)}
                        className="rounded-lg border border-emerald-600 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                      >
                        Simulate Next Step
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

        {/* Active kitchen & delivery queue */}
        <Card>
          <h2 className="mb-3 text-base font-semibold">Active kitchen &amp; delivery ({kitchen.length})</h2>
          {kitchen.length === 0 ? (
            <EmptyState
              title="Queue empty"
              message="Accepted orders and live driver deliveries appear here."
            />
          ) : (
            <ul className="space-y-3">
              {kitchen.map((o) => {
                const nextLabel = NEXT_STEP_LABELS[o.status];
                return (
                  <OrderCard
                    key={o.id}
                    order={o}
                    busy={busyId === o.id}
                    actions={
                      <div className="flex flex-wrap items-center gap-2">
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
                        {nextLabel && (
                          <button
                            type="button"
                            disabled={busyId === o.id}
                            onClick={() => simulateNext(o.id)}
                            className="rounded-lg border border-emerald-600 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                          >
                            Simulate Next Step · {nextLabel}
                          </button>
                        )}
                      </div>
                    }
                  />
                );
              })}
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
  const driverNote = driverStatusText(order);
  return (
    <li className="rounded-lg border border-neutral-200 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">
          #{order.id.slice(0, 8).toUpperCase()} · {order.profiles?.full_name ?? 'Customer'}
        </span>
        <StatusBadge status={order.status} />
      </div>
      {driverNote && (
        <p className="mt-1 text-xs font-medium text-emerald-700">{driverNote}</p>
      )}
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
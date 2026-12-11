import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AdminOrder, AdminOrderDetail, DriverProfile } from '../types/domain';
import {
  assignDriver,
  getOrder,
  listDrivers,
  listOrders,
  setOrderStatus,
  simulateNextOrderStep,
} from '../services/adminService';
import { Card, EmptyState, ErrorBanner, Modal, SecondaryButton, StatusBadge, SuccessBanner } from '../components/common/ui';
import { formatDateTime, formatIdr } from '../utils/format';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'pending_payment', label: 'Pending payment' },
  { value: 'pending', label: 'New' },
  { value: 'accepted', label: 'Confirmed' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready_for_pickup', label: 'Ready' },
  { value: 'finding_driver', label: 'Finding driver' },
  { value: 'driver_assigned', label: 'Assigned' },
  { value: 'arrived_at_restaurant', label: 'At restaurant' },
  { value: 'picked_up', label: 'Picked up' },
  { value: 'on_the_way', label: 'On the way' },
  { value: 'arrived', label: 'Arrived' },
  { value: 'delivery_failed', label: 'Delivery failed' },
  { value: 'refund_pending', label: 'Refund pending' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'cancelled', label: 'Cancelled' },
];

const CANCELABLE = ['pending', 'accepted', 'preparing', 'ready_for_pickup', 'finding_driver', 'driver_assigned', 'arrived_at_restaurant'];
const TERMINAL_STATUSES = new Set(['delivered', 'rejected', 'cancelled', 'delivery_failed', 'refunded']);

export function OrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [newOrderAlerts, setNewOrderAlerts] = useState<AdminOrder[]>([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminOrderDetail | null>(null);
  const [drivers, setDrivers] = useState<DriverProfile[]>([]);
  const [assignTarget, setAssignTarget] = useState<AdminOrder | null>(null);
  const [assignDriverId, setAssignDriverId] = useState('');

  const seenOrderIdsRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);
  const detailIdRef = useRef<string | null>(null);
  detailIdRef.current = detail?.id ?? null;

  const load = useCallback(async () => {
    try {
      const latest = await listOrders(status || undefined);
      setOrders(latest);

      if (initializedRef.current) {
        const newlyPlaced = latest.filter(
          (o) => o.status === 'pending' && !seenOrderIdsRef.current.has(o.id),
        );
        if (newlyPlaced.length > 0) {
          setNewOrderAlerts((prev) => {
            const existing = new Set(prev.map((x) => x.id));
            return [...newlyPlaced.filter((x) => !existing.has(x.id)), ...prev];
          });
        }
      } else {
        initializedRef.current = true;
      }
      for (const o of latest) seenOrderIdsRef.current.add(o.id);

      const pendingIds = new Set(latest.filter((o) => o.status === 'pending').map((o) => o.id));
      setNewOrderAlerts((prev) => prev.filter((x) => pendingIds.has(x.id)));

      if (detailIdRef.current) {
        const refreshedDetail = await getOrder(detailIdRef.current).catch(() => null);
        if (refreshedDetail) setDetail(refreshedDetail);
      }

      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    void load();
    void listDrivers().then(setDrivers).catch(() => {});
    const intervalId = window.setInterval(() => {
      void load();
      void listDrivers().then(setDrivers).catch(() => {});
    }, 3000);
    return () => window.clearInterval(intervalId);
  }, [load]);

  const showToast = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3000);
  };

  const approvedDrivers = useMemo(() => drivers.filter((d) => d.approval_status === 'approved'), [drivers]);

  const openDetail = async (id: string) => {
    try {
      setDetail(await getOrder(id));
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Failed to load order.');
    }
  };

  const cancelOrder = async (o: AdminOrder) => {
    setBusyId(o.id);
    try {
      await setOrderStatus(o.id, 'cancelled');
      showToast(`Order #${o.id.slice(0, 8)} cancelled.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to cancel order.');
    } finally {
      setBusyId(null);
    }
  };

  const simulateNext = async (orderId: string) => {
    setBusyId(orderId);
    try {
      const updated = await simulateNextOrderStep(orderId);
      showToast(`Order #${orderId.slice(0, 8)} → ${updated.status.replace(/_/g, ' ')}.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Simulate next step failed.');
    } finally {
      setBusyId(null);
    }
  };

  const doAssign = async () => {
    if (!assignTarget || !assignDriverId) return;
    setBusyId(assignTarget.id);
    try {
      await assignDriver(assignTarget.id, assignDriverId);
      showToast(`Driver assigned to #${assignTarget.id.slice(0, 8)}.`);
      setAssignTarget(null);
      setAssignDriverId('');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to assign driver.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
        <p className="text-sm text-ink-muted">Live order monitor across customer, restaurant, and driver apps.</p>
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
                  {alertOrder.restaurants?.name ?? 'Restaurant'} · {alertOrder.profiles?.full_name ?? 'Customer'} ·{' '}
                  {formatIdr(alertOrder.total_amount)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === alertOrder.id}
                  onClick={() => simulateNext(alertOrder.id)}
                  className="rounded-lg bg-brand-solid px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-strong disabled:opacity-50"
                >
                  Simulate Next Step
                </button>
                <button
                  type="button"
                  onClick={() => setNewOrderAlerts((prev) => prev.filter((x) => x.id !== alertOrder.id))}
                  className="rounded-lg border border-emerald-300 px-2.5 py-1.5 text-xs font-medium text-emerald-900 hover:bg-emerald-100"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {toast && <SuccessBanner message={toast} />}
      {error && <ErrorBanner message={error} />}

      <div className="flex flex-wrap gap-1 rounded-lg border border-line bg-surface p-1">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setStatus(f.value)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${status === f.value ? 'bg-brand-solid text-white' : 'text-ink-muted hover:bg-canvas'}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <Card>
        {loading ? (
          <p className="text-sm text-ink-muted">Loading…</p>
        ) : orders.length === 0 ? (
          <EmptyState title="No orders" message="Orders appear here as customers place them." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase text-ink-muted">
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Restaurant</th>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">Driver</th>
                  <th className="py-2 pr-3">Total</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-3 font-mono text-xs">#{o.id.slice(0, 8).toUpperCase()}</td>
                    <td className="py-3 pr-3">{o.restaurants?.name ?? '—'}</td>
                    <td className="py-3 pr-3">{o.profiles?.full_name ?? '—'}</td>
                    <td className="py-3 pr-3">{o.driver_profiles?.profiles?.full_name ?? '—'}</td>
                    <td className="py-3 pr-3 font-semibold">{formatIdr(o.total_amount)}</td>
                    <td className="py-3 pr-3"><StatusBadge status={o.status} /></td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-1">
                        {!TERMINAL_STATUSES.has(o.status) && (
                          <button
                            type="button"
                            disabled={busyId === o.id}
                            onClick={() => simulateNext(o.id)}
                            className="rounded-md border border-emerald-600 px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                          >
                            {busyId === o.id ? '…' : 'Simulate Next'}
                          </button>
                        )}
                        <button type="button" onClick={() => openDetail(o.id)} className="rounded-md px-2 py-1 text-xs font-medium text-ink-muted hover:bg-canvas">View</button>
                        <button type="button" onClick={() => { setAssignTarget(o); setAssignDriverId(''); }} className="rounded-md px-2 py-1 text-xs font-medium text-brand-solid hover:bg-canvas">Assign</button>
                        {CANCELABLE.includes(o.status) && (
                          <button type="button" disabled={busyId === o.id} onClick={() => cancelOrder(o)} className="rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-canvas disabled:opacity-50">Cancel</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Order detail */}
      <Modal open={detail !== null} onClose={() => setDetail(null)} title={detail ? `Order #${detail.id.slice(0, 8).toUpperCase()}` : ''}>
        {detail && (
          <div className="space-y-4 text-sm">
            <dl className="grid grid-cols-2 gap-2">
              <div><dt className="text-xs text-ink-muted">Status</dt><dd><StatusBadge status={detail.status} /></dd></div>
              <div><dt className="text-xs text-ink-muted">Total</dt><dd className="font-semibold">{formatIdr(detail.total_amount)}</dd></div>
              <div><dt className="text-xs text-ink-muted">Restaurant</dt><dd className="font-medium">{detail.restaurants?.name}</dd></div>
              <div><dt className="text-xs text-ink-muted">Customer</dt><dd className="font-medium">{detail.profiles?.full_name}</dd></div>
              <div><dt className="text-xs text-ink-muted">Driver</dt><dd className="font-medium">{detail.driver_profiles?.profiles?.full_name ?? 'Unassigned'}</dd></div>
              <div><dt className="text-xs text-ink-muted">Placed</dt><dd className="font-medium">{formatDateTime(detail.created_at)}</dd></div>
            </dl>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase text-ink-muted">Items</h3>
              <ul className="divide-y divide-line">
                {detail.items.map((i) => (
                  <li key={i.id} className="flex justify-between py-1.5">
                    <span>{i.quantity}× {i.item_name}</span>
                    <span className="font-medium">{formatIdr(i.subtotal)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase text-ink-muted">Status history</h3>
              <ul className="space-y-1">
                {detail.status_history.map((h) => (
                  <li key={h.id} className="flex items-center justify-between text-xs">
                    <span className="capitalize">{h.status.replace(/_/g, ' ')}</span>
                    <span className="text-ink-muted">{formatDateTime(h.created_at)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-end gap-2">
              {!TERMINAL_STATUSES.has(detail.status) && (
                <button
                  type="button"
                  disabled={busyId === detail.id}
                  onClick={() => simulateNext(detail.id)}
                  className="rounded-lg bg-brand-solid px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-50"
                >
                  {busyId === detail.id ? 'Updating…' : 'Simulate Next Step'}
                </button>
              )}
              <SecondaryButton onClick={() => setDetail(null)}>Close</SecondaryButton>
            </div>
          </div>
        )}
      </Modal>

      {/* Assign driver */}
      <Modal open={assignTarget !== null} onClose={() => setAssignTarget(null)} title={assignTarget ? `Assign driver — #${assignTarget.id.slice(0, 8)}` : ''}>
        <p className="text-sm text-ink-muted">Choose an approved driver to assign.</p>
        <select value={assignDriverId} onChange={(e) => setAssignDriverId(e.target.value)} className="mt-3 w-full rounded-lg border border-line px-3 py-2 text-sm">
          <option value="">Select driver…</option>
          {approvedDrivers.map((d) => (
            <option key={d.id} value={d.id}>{d.profiles?.full_name ?? d.id.slice(0, 8)}</option>
          ))}
        </select>
        <div className="mt-4 flex justify-end gap-2">
          <SecondaryButton onClick={() => setAssignTarget(null)}>Cancel</SecondaryButton>
          <button type="button" onClick={doAssign} disabled={!assignDriverId} className="rounded-lg bg-brand-solid px-4 py-2 text-sm font-semibold text-white hover:bg-brand-strong disabled:opacity-50">
            Assign
          </button>
        </div>
      </Modal>
    </div>
  );
}

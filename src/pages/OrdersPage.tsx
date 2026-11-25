import {
  Bike,
  CheckCircle2,
  Clock,
  FastForward,
  MapPin,
  Star,
  Store,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ORDER_STATUS_LABELS } from '@/constants/serviceArea';
import { useApp } from '@/context/AppContext';
import { ORDER_STATUS_FLOW, type Order } from '@/types/domain';
import { formatIdr } from '@/utils/format';

function ReviewCard({ order }: { order: Order }) {
  const { submitReview } = useApp();
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState('');

  if (order.reviewed) {
    return (
      <div className="rounded-2xl bg-brand-cream p-4 text-xs font-semibold text-brand-accent">
        ✓ You already rated this meal. Thank you for helping UMN students find great healthy food!
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitReview(order.id, order.restaurantId, rating, comment);
      }}
      className="rounded-2xl border border-brand-primary/25 bg-brand-cream/60 p-4 space-y-3"
    >
      <p className="text-sm font-bold text-brand-ink">
        Rate your meal from {order.restaurantName}
      </p>
      <div className="flex items-center gap-1.5">
        {([1, 2, 3, 4, 5] as const).map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            aria-label={`Rate ${star} stars`}
            className="p-0.5 transition hover:scale-110"
          >
            <Star
              className={`h-6 w-6 ${
                star <= rating
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-neutral-300'
              }`}
            />
          </button>
        ))}
      </div>
      <textarea
        rows={2}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share freshness, taste, or portion feedback..."
        className="w-full rounded-xl bg-white px-3 py-2 text-xs text-brand-ink ring-1 ring-brand-ink/10 focus:ring-2 focus:ring-brand-primary focus:outline-none"
      />
      <button
        type="submit"
        className="rounded-full bg-brand-primary px-5 py-2 text-xs font-bold text-white hover:bg-brand-primary-hover"
      >
        Submit Rating &amp; Review
      </button>
    </form>
  );
}

export function OrdersPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const {
    orders,
    advanceOrderStep,
    cancelOrder,
    switchDemoRole,
  } = useApp();

  const [tab, setTab] = useState<'active' | 'history'>('active');

  const activeOrders = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  );
  const pastOrders = orders.filter(
    (o) => o.status === 'delivered' || o.status === 'cancelled'
  );

  const selectedOrder =
    orders.find((o) => o.id === orderId) ??
    (tab === 'active' ? activeOrders[0] : pastOrders[0]) ??
    orders[0];

  const listToDisplay = tab === 'active' ? activeOrders : pastOrders;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-ink">Orders &amp; Tracking</h1>
          <p className="text-xs text-neutral-500">
            Real-time shared order workflow across Customer, Kitchen Partner, and Driver
          </p>
        </div>

        <div className="flex rounded-full bg-brand-subtle p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`rounded-full px-4 py-1.5 transition ${
              tab === 'active' ? 'bg-brand-ink text-white' : 'text-neutral-600'
            }`}
          >
            Active ({activeOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`rounded-full px-4 py-1.5 transition ${
              tab === 'history' ? 'bg-brand-ink text-white' : 'text-neutral-600'
            }`}
          >
            History ({pastOrders.length})
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Order selector list */}
        <div className="space-y-2.5 lg:col-span-1">
          {listToDisplay.length === 0 ? (
            <div className="rounded-2xl border border-brand-ink/10 bg-white p-6 text-center text-xs text-neutral-500">
              No {tab} orders yet.
              <div className="mt-3">
                <Link
                  to="/browse"
                  className="font-bold text-brand-primary hover:underline"
                >
                  Order a healthy meal →
                </Link>
              </div>
            </div>
          ) : (
            listToDisplay.map((order) => {
              const isSelected = selectedOrder?.id === order.id;
              return (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => navigate(`/orders/${order.id}`)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? 'border-brand-primary bg-white shadow-sm'
                      : 'border-brand-ink/10 bg-white/75 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-brand-ink">
                      #{order.id}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        order.status === 'cancelled'
                          ? 'bg-rose-100 text-rose-700'
                          : order.status === 'delivered'
                            ? 'bg-emerald-100 text-brand-accent'
                            : 'bg-brand-cream text-brand-primary'
                      }`}
                    >
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-neutral-700">
                    {order.restaurantName}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-neutral-500">
                    <span>{order.createdAt}</span>
                    <span className="font-bold text-brand-ink">
                      {formatIdr(order.totalIdr)}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Detailed Live Tracking Panel */}
        <div className="lg:col-span-2">
          {selectedOrder ? (
            <div className="space-y-5 rounded-3xl border border-brand-ink/10 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-brand-ink/10 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                    Order #{selectedOrder.id}
                  </span>
                  <h2 className="mt-0.5 text-xl font-extrabold text-brand-ink">
                    {ORDER_STATUS_LABELS[selectedOrder.status]}
                  </h2>
                  <p className="text-xs text-neutral-500">
                    {selectedOrder.restaurantName} · {selectedOrder.createdAt}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedOrder.status !== 'delivered' &&
                    selectedOrder.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => advanceOrderStep(selectedOrder.id)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-3.5 py-2 text-xs font-bold text-white transition hover:bg-brand-primary-hover"
                      >
                        <FastForward className="h-3.5 w-3.5" />
                        Simulate Next Step
                      </button>
                    )}

                  {selectedOrder.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => cancelOrder(selectedOrder.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {/* 9-step Live Status Timeline */}
              {selectedOrder.status !== 'cancelled' && (
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                    Live Order Progress
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-3">
                    {ORDER_STATUS_FLOW.map((step, idx) => {
                      const currentIdx = ORDER_STATUS_FLOW.indexOf(selectedOrder.status);
                      const completed = idx <= currentIdx;
                      const current = idx === currentIdx;
                      return (
                        <div
                          key={step}
                          className={`flex items-center gap-2 rounded-xl px-2.5 py-2 text-[11px] font-semibold transition ${
                            current
                              ? 'bg-brand-primary text-white shadow-xs'
                              : completed
                                ? 'bg-brand-cream text-brand-accent'
                                : 'bg-brand-subtle text-neutral-400'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{ORDER_STATUS_LABELS[step]}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Driver Info after assigned */}
              {selectedOrder.driverName ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-surface p-4 ring-1 ring-brand-ink/10">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-primary text-white">
                      <Bike className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase text-brand-primary">
                        Assigned Driver
                      </p>
                      <p className="text-sm font-bold text-brand-ink">
                        {selectedOrder.driverName}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {selectedOrder.driverVehicle ?? 'Honda Vario 125'} ·{' '}
                        {selectedOrder.driverPlate ?? 'B 4821 KGS'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      switchDemoRole('driver');
                      navigate('/driver');
                    }}
                    className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-brand-ink ring-1 ring-brand-ink/10 hover:bg-brand-subtle"
                  >
                    Open Driver View
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-brand-subtle px-4 py-3 text-xs text-neutral-600">
                  <span className="inline-flex items-center gap-2">
                    <Clock className="h-4 w-4 text-brand-primary" />
                    Driver will be assigned once {selectedOrder.restaurantName} finishes prepping.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      switchDemoRole('restaurant_partner');
                      navigate('/partner');
                    }}
                    className="inline-flex items-center gap-1 font-bold text-brand-primary hover:underline"
                  >
                    <Store className="h-3.5 w-3.5" />
                    Process in Partner Dashboard
                  </button>
                </div>
              )}

              {/* Delivery & Item Breakdown */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-brand-surface p-4 text-xs">
                  <p className="font-bold text-brand-ink">Delivery Details</p>
                  <p className="mt-1.5 flex items-start gap-1.5 text-neutral-600">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-primary" />
                    {selectedOrder.deliveryAddress}
                  </p>
                  {selectedOrder.notes && (
                    <p className="mt-2 text-neutral-500">
                      Notes: {selectedOrder.notes}
                    </p>
                  )}
                  <p className="mt-2 font-semibold text-brand-ink">
                    Payment: {selectedOrder.paymentMethod}
                  </p>
                </div>

                <div className="rounded-2xl bg-brand-surface p-4 text-xs">
                  <p className="font-bold text-brand-ink">Items Ordered</p>
                  <ul className="mt-2 space-y-1.5">
                    {selectedOrder.items.map((item, idx) => (
                      <li key={idx} className="flex justify-between text-neutral-700">
                        <span>
                          {item.quantity}× {item.name}
                        </span>
                        <span className="font-semibold">
                          {formatIdr(item.unitPriceIdr * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex justify-between border-t border-brand-ink/10 pt-2 text-sm font-extrabold text-brand-ink">
                    <span>Total</span>
                    <span>{formatIdr(selectedOrder.totalIdr)}</span>
                  </div>
                </div>
              </div>

              {/* Rate & Review once delivered */}
              {selectedOrder.status === 'delivered' && (
                <ReviewCard order={selectedOrder} />
              )}
            </div>
          ) : (
            <div className="rounded-3xl bg-white p-10 text-center text-sm text-neutral-500">
              Select an order to inspect live tracking.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import {
  Bike,
  CheckCircle2,
  MapPin,
  Navigation,
  PackageCheck,
  Store,
} from 'lucide-react';
import { ORDER_STATUS_LABELS } from '@/constants/serviceArea';
import { useApp } from '@/context/AppContext';
import { formatIdr } from '@/utils/format';

export function DriverDashboardPage() {
  const {
    driver,
    orders,
    declinedOrderIds,
    toggleDriverOnline,
    acceptDeliveryRequest,
    declineDeliveryRequest,
    updateOrderStatus,
    showToast,
  } = useApp();

  const availableRequests = orders.filter(
    (o) => o.status === 'finding_driver' && !declinedOrderIds.includes(o.id)
  );

  const activeDeliveries = orders.filter((o) =>
    ['driver_assigned', 'picked_up', 'on_the_way'].includes(o.status)
  );

  const completedHistory = orders.filter((o) => o.status === 'delivered');

  return (
    <div className="space-y-6">
      {/* Online / Offline Hero */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-brand-ink/10 bg-brand-cream p-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-primary text-white">
            <Bike className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-brand-primary">
              Driver Dashboard · UMN 1–2 km Zone
            </p>
            <h1 className="text-xl font-bold text-brand-ink">
              {driver.name} (Sample Driver)
            </h1>
            <p className="text-xs text-neutral-600">
              {driver.vehicle} · {driver.plateNumber}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleDriverOnline}
          className={`rounded-full px-6 py-2.5 text-sm font-bold transition ${
            driver.isOnline
              ? 'bg-brand-primary text-white hover:bg-brand-primary-hover'
              : 'bg-neutral-300 text-brand-ink hover:bg-neutral-400'
          }`}
        >
          {driver.isOnline ? '● Online · Receiving Jobs' : '○ Offline'}
        </button>
      </section>

      {/* Earnings & Completed KPIs */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-brand-subtle p-5">
          <p className="text-xs font-medium text-neutral-500">
            Completed Deliveries Today
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-[-.03em] text-brand-ink">
            {driver.completedDeliveries} trips
          </p>
        </div>
        <div className="rounded-2xl bg-brand-subtle p-5">
          <p className="text-xs font-medium text-neutral-500">
            Earnings Today (Sample)
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-[-.03em] text-brand-primary">
            {formatIdr(driver.earningsTodayIdr)}
          </p>
        </div>
      </div>

      {/* Active Delivery */}
      {activeDeliveries.length > 0 && (
        <section className="space-y-3 rounded-3xl border-2 border-brand-primary bg-white p-5">
          <h2 className="text-base font-semibold tracking-[-.015em] text-brand-ink">
            Active Delivery ({activeDeliveries.length})
          </h2>

          {activeDeliveries.map((order) => (
            <div
              key={order.id}
              className="space-y-4 rounded-2xl bg-brand-surface p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-brand-ink">
                  Order #{order.id} · {order.customerName}
                </span>
                <span className="rounded-full bg-brand-primary px-3 py-1 text-xs font-semibold text-white">
                  {ORDER_STATUS_LABELS[order.status]}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-white p-3.5 text-xs">
                  <p className="flex items-center gap-1.5 font-bold text-brand-primary">
                    <Store className="h-3.5 w-3.5" />
                    Pickup Location
                  </p>
                  <p className="mt-1 font-bold text-brand-ink">
                    {order.restaurantName}
                  </p>
                  <p className="text-neutral-500">{order.pickupAddress}</p>
                </div>

                <div className="rounded-xl bg-white p-3.5 text-xs">
                  <p className="flex items-center gap-1.5 font-bold text-brand-accent">
                    <MapPin className="h-3.5 w-3.5" />
                    Customer Drop-off
                  </p>
                  <p className="mt-1 font-bold text-brand-ink">
                    {order.customerName}
                  </p>
                  <p className="text-neutral-500">{order.deliveryAddress}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-brand-primary">
                  Delivery Fee Payout: {formatIdr(order.deliveryFeeIdr)}
                </span>

                <div className="flex gap-2">
                  {order.status === 'driver_assigned' && (
                    <button
                      type="button"
                      onClick={() => {
                        updateOrderStatus(order.id, 'picked_up');
                        showToast(`Picked up #${order.id}`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-primary-hover"
                    >
                      <PackageCheck className="h-4 w-4" />
                      Mark Food Picked Up
                    </button>
                  )}

                  {order.status === 'picked_up' && (
                    <button
                      type="button"
                      onClick={() => {
                        updateOrderStatus(order.id, 'on_the_way');
                        showToast(`On the way to ${order.deliveryAddress}`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-primary-hover"
                    >
                      <Navigation className="h-4 w-4" />
                      Start Delivery (On the Way)
                    </button>
                  )}

                  {order.status === 'on_the_way' && (
                    <button
                      type="button"
                      onClick={() => {
                        updateOrderStatus(order.id, 'delivered');
                        showToast(`Order #${order.id} delivered! Earnings updated.`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-brand-accent px-5 py-2.5 text-xs font-semibold text-white"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Mark Order Delivered
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Incoming Delivery Requests */}
      <section className="rounded-2xl bg-brand-subtle p-5">
        <h2 className="text-base font-semibold tracking-[-.015em] text-brand-ink">
          Available Delivery Requests ({driver.isOnline ? availableRequests.length : 0})
        </h2>

        {!driver.isOnline ? (
          <p className="mt-2 text-xs text-neutral-500">
            Toggle your status to Online above to receive UMN-area delivery requests.
          </p>
        ) : availableRequests.length === 0 ? (
          <p className="mt-2 text-xs text-neutral-500">
            No pending requests right now. Ask a Partner kitchen to request a driver!
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {availableRequests.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-brand-ink/10 bg-brand-surface p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-brand-ink">
                    Order #{order.id}
                  </span>
                  <span className="rounded-full bg-brand-cream px-3 py-1 text-xs font-semibold text-brand-primary">
                    Payout {formatIdr(order.deliveryFeeIdr)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-neutral-700">
                  <strong>Pickup:</strong> {order.restaurantName} ({order.pickupAddress})
                </p>
                <p className="mt-0.5 text-xs text-neutral-700">
                  <strong>Drop-off:</strong> {order.deliveryAddress}
                </p>

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => acceptDeliveryRequest(order.id)}
                    className="flex-1 rounded-full bg-brand-primary py-2.5 text-xs font-semibold text-white hover:bg-brand-primary-hover"
                  >
                    Accept Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => declineDeliveryRequest(order.id)}
                    className="rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-neutral-600 ring-1 ring-brand-ink/10 hover:bg-brand-subtle"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Delivery History */}
      <section className="rounded-2xl bg-brand-subtle p-5">
        <h2 className="text-base font-semibold tracking-[-.015em] text-brand-ink">
          Completed Delivery History ({completedHistory.length})
        </h2>
        <div className="mt-3 space-y-2">
          {completedHistory.map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between rounded-xl bg-brand-surface p-3 text-xs"
            >
              <div>
                <p className="font-bold text-brand-ink">
                  #{order.id} · {order.restaurantName} → {order.deliveryAddress}
                </p>
                <p className="text-neutral-500">{order.createdAt}</p>
              </div>
              <span className="font-bold text-brand-primary">
                +{formatIdr(order.deliveryFeeIdr)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

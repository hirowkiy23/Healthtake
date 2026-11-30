import { Plus } from 'lucide-react';
import { OrderCard } from '@/components/restaurant/OrderCard';
import type { RestaurantOrder } from '@/data/restaurantDashboardData';
import type { OrderStatus } from '@/types/domain';

interface OrdersTabProps {
  orders: RestaurantOrder[];
  onUpdateStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onSimulateOrder: () => void;
}

export function OrdersTab({
  orders,
  onUpdateStatus,
  onSimulateOrder,
}: OrdersTabProps) {
  const incomingOrders = orders.filter((o) => o.status === 'pending');
  const activeOrders = orders.filter((o) =>
    ['preparing', 'ready_for_pickup'].includes(o.status)
  );
  const historyOrders = orders.filter((o) =>
    ['delivered', 'cancelled'].includes(o.status)
  );

  return (
    <div className="space-y-4">
      {/* Demo order simulator bar */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onSimulateOrder}
          className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-brand-ink transition hover:bg-brand-subtle"
        >
          <Plus className="h-3.5 w-3.5" />
          Simulate incoming order
        </button>
        <span className="text-xs text-neutral-500">
          Demo only. In the real system orders come from the mobile app.
        </span>
      </div>

      {/* Incoming + Active Kitchen Queue */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-[20px] bg-brand-subtle p-5">
          <h2 className="mb-3 text-base font-bold text-brand-ink">
            Incoming Orders ({incomingOrders.length})
          </h2>

          {incomingOrders.length === 0 ? (
            <p className="py-3 text-xs text-neutral-500">
              No pending orders right now.
            </p>
          ) : (
            <div className="space-y-2.5">
              {incomingOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onUpdateStatus={onUpdateStatus}
                />
              ))}
            </div>
          )}
        </section>

        <section className="rounded-[20px] bg-brand-subtle p-5">
          <h2 className="mb-3 text-base font-bold text-brand-ink">
            Active Kitchen Queue ({activeOrders.length})
          </h2>

          {activeOrders.length === 0 ? (
            <p className="py-3 text-xs text-neutral-500">
              The kitchen queue is empty.
            </p>
          ) : (
            <div className="space-y-2.5">
              {activeOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onUpdateStatus={onUpdateStatus}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Order History */}
      <section className="rounded-[20px] bg-brand-subtle p-5">
        <h2 className="mb-3 text-base font-bold text-brand-ink">
          Order history ({historyOrders.length})
        </h2>

        {historyOrders.length === 0 ? (
          <p className="py-3 text-xs text-neutral-500">
            No completed or rejected orders yet.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {historyOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onUpdateStatus={onUpdateStatus}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

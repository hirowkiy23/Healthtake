import { Drumstick, Leaf, Salad, Utensils } from 'lucide-react';
import { OrderCard } from '@/components/restaurant/OrderCard';
import type {
  HealthLabel,
  RestaurantMenuItem,
  RestaurantOrder,
} from '@/data/restaurantDashboardData';
import type { OrderStatus } from '@/types/domain';
import { formatIdr } from '@/utils/format';

interface OverviewTabProps {
  orders: RestaurantOrder[];
  menuItems: RestaurantMenuItem[];
  revenueTodayIdr: number;
  rating: number;
  onUpdateStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onOpenOrdersTab: () => void;
}

function HealthLabelIcon({ label }: { label: HealthLabel }) {
  switch (label) {
    case 'High Protein':
      return <Drumstick className="h-4 w-4 text-brand-primary" />;
    case 'Low Calorie':
      return <Salad className="h-4 w-4 text-brand-primary" />;
    case 'Plant-Based':
      return <Leaf className="h-4 w-4 text-brand-primary" />;
    case 'Student Value':
      return <Utensils className="h-4 w-4 text-brand-primary" />;
  }
}

export function OverviewTab({
  orders,
  menuItems,
  revenueTodayIdr,
  rating,
  onUpdateStatus,
  onOpenOrdersTab,
}: OverviewTabProps) {
  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const inKitchenCount = orders.filter((o) =>
    ['preparing', 'ready_for_pickup'].includes(o.status)
  ).length;
  const bestSellers = [...menuItems].sort((a, b) => b.soldCount - a.soldCount);

  return (
    <div className="space-y-4">
      {/* 4 KPI summary cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[20px] bg-brand-subtle p-5">
          <span className="text-xs font-medium text-neutral-500">
            New orders
          </span>
          <strong className="mt-1 block text-2xl font-bold tracking-[-0.02em] text-brand-ink">
            {pendingOrders.length}
          </strong>
        </div>

        <div className="rounded-[20px] bg-brand-subtle p-5">
          <span className="text-xs font-medium text-neutral-500">
            In the kitchen
          </span>
          <strong className="mt-1 block text-2xl font-bold tracking-[-0.02em] text-brand-ink">
            {inKitchenCount}
          </strong>
        </div>

        <div className="rounded-[20px] bg-brand-subtle p-5">
          <span className="text-xs font-medium text-neutral-500">
            Revenue today
          </span>
          <strong className="mt-1 block text-2xl font-bold tracking-[-0.02em] text-brand-primary">
            {formatIdr(revenueTodayIdr)}
          </strong>
        </div>

        <div className="rounded-[20px] bg-brand-subtle p-5">
          <span className="text-xs font-medium text-neutral-500">Rating</span>
          <strong className="mt-1 block text-2xl font-bold tracking-[-0.02em] text-brand-ink">
            {rating.toFixed(1)} ★
          </strong>
        </div>
      </div>

      {/* Attention needed + Best sellers */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-[20px] bg-brand-subtle p-5">
          <h2 className="mb-3 text-base font-bold text-brand-ink">
            Needs your attention
          </h2>

          {pendingOrders.length === 0 ? (
            <p className="py-3 text-xs text-neutral-500">
              All caught up. New orders will show up here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {pendingOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onUpdateStatus={onUpdateStatus}
                />
              ))}
              <button
                type="button"
                onClick={onOpenOrdersTab}
                className="mt-1 rounded-full bg-brand-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
              >
                Open Orders
              </button>
            </div>
          )}
        </section>

        <section className="rounded-[20px] bg-brand-subtle p-5">
          <h2 className="mb-3 text-base font-bold text-brand-ink">
            Best sellers
          </h2>

          {bestSellers.length === 0 ? (
            <p className="py-3 text-xs text-neutral-500">No menu items yet.</p>
          ) : (
            <div className="space-y-2.5">
              {bestSellers.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-[14px] bg-white px-3.5 py-3 text-sm"
                >
                  <span className="flex min-w-0 items-center gap-2.5 font-medium text-brand-ink">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-primary/10">
                      <HealthLabelIcon label={item.healthLabel} />
                    </span>
                    <span className="truncate">{item.name}</span>
                  </span>
                  <strong className="shrink-0 text-xs font-bold text-brand-ink">
                    {item.soldCount} sold
                  </strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

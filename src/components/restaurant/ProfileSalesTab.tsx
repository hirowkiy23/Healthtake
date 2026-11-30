import { ShieldCheck } from 'lucide-react';
import {
  PRIOR_SIX_DAYS_SALES,
  WEEKLY_SALES_LABELS,
  type RestaurantOrder,
  type RestaurantProfile,
} from '@/data/restaurantDashboardData';
import { formatIdr } from '@/utils/format';

interface ProfileSalesTabProps {
  restaurant: RestaurantProfile;
  orders: RestaurantOrder[];
  revenueTodayIdr: number;
}

export function ProfileSalesTab({
  restaurant,
  orders,
  revenueTodayIdr,
}: ProfileSalesTabProps) {
  const weeklyTotals = [...PRIOR_SIX_DAYS_SALES, revenueTodayIdr];
  const maxDaySales = Math.max(...weeklyTotals, 1);
  const weeklySum = weeklyTotals.reduce((acc, value) => acc + value, 0);
  const handledOrdersCount = orders.filter(
    (o) => !['pending', 'cancelled'].includes(o.status)
  ).length;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Restaurant Profile */}
      <section className="rounded-[20px] bg-brand-subtle p-5">
        <h2 className="mb-3 text-base font-bold text-brand-ink">
          Restaurant profile
        </h2>

        <div className="space-y-2.5">
          <div className="grid gap-1 rounded-[14px] bg-white p-3.5">
            <span className="text-xs text-neutral-500">Name</span>
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-sm font-bold text-brand-ink">
                {restaurant.name}
              </strong>
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-subtle px-2.5 py-0.5 text-xs font-semibold text-brand-primary">
                <ShieldCheck className="h-3.5 w-3.5" />
                Healthy Verified
              </span>
            </div>
          </div>

          <div className="grid gap-1 rounded-[14px] bg-white p-3.5">
            <span className="text-xs text-neutral-500">Address (sample)</span>
            <strong className="text-sm font-bold text-brand-ink">
              {restaurant.address}
            </strong>
          </div>

          <div className="grid gap-1 rounded-[14px] bg-white p-3.5">
            <span className="text-xs text-neutral-500">Opening hours</span>
            <strong className="text-sm font-bold text-brand-ink">
              {restaurant.openingHours}
            </strong>
          </div>

          <div className="grid gap-1 rounded-[14px] bg-white p-3.5">
            <span className="text-xs text-neutral-500">Delivery zone</span>
            <strong className="text-sm font-bold text-brand-ink">
              {restaurant.distanceFromUmnKm} km from UMN · fee{' '}
              {formatIdr(restaurant.deliveryFeeIdr)}
            </strong>
          </div>
        </div>
      </section>

      {/* Sales Last 7 Days */}
      <section className="rounded-[20px] bg-brand-subtle p-5">
        <h2 className="mb-3 text-base font-bold text-brand-ink">
          Sales, last 7 days
        </h2>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-neutral-500">Total</span>
          <strong className="text-xl font-bold tracking-[-0.02em] text-brand-primary">
            {formatIdr(weeklySum)}
          </strong>
        </div>

        <div className="mt-4 flex h-44 items-end gap-2.5 rounded-[14px] bg-white p-4">
          {weeklyTotals.map((value, index) => {
            const isToday = index === weeklyTotals.length - 1;
            const heightPercent = Math.max(8, (value / maxDaySales) * 75);

            return (
              <div
                key={WEEKLY_SALES_LABELS[index]}
                className="flex h-full flex-1 flex-col items-center justify-end gap-1.5 text-xs"
              >
                <span className="text-[11px] font-medium text-neutral-500">
                  {Math.round(value / 1000)}k
                </span>
                <div
                  className={`w-full rounded-t-lg bg-brand-primary transition-all ${
                    isToday ? 'opacity-100' : 'opacity-45'
                  }`}
                  style={{ height: `${heightPercent}%` }}
                  title={`${WEEKLY_SALES_LABELS[index]}: ${formatIdr(value)}`}
                />
                <span
                  className={`text-xs ${
                    isToday
                      ? 'font-bold text-brand-ink'
                      : 'font-medium text-neutral-500'
                  }`}
                >
                  {WEEKLY_SALES_LABELS[index]}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-xs text-neutral-500">
          {handledOrdersCount} orders handled so far (today and yesterday).
        </p>
      </section>
    </div>
  );
}

import { Check } from 'lucide-react';
import type { RestaurantOrder } from '@/data/restaurantDashboardData';
import type { OrderStatus } from '@/types/domain';
import { formatIdr } from '@/utils/format';

interface OrderCardProps {
  order: RestaurantOrder;
  onUpdateStatus: (orderId: string, nextStatus: OrderStatus) => void;
}

const STATUS_DISPLAY: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'New',
    badgeClass: 'bg-brand-dot/15 text-brand-dot',
  },
  accepted: {
    label: 'Accepted',
    badgeClass: 'bg-brand-primary/15 text-brand-primary',
  },
  preparing: {
    label: 'Preparing',
    badgeClass: 'bg-brand-primary/15 text-brand-primary',
  },
  ready_for_pickup: {
    label: 'Ready for Pickup',
    badgeClass: 'bg-brand-primary/15 text-brand-primary',
  },
  finding_driver: {
    label: 'Finding Driver',
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  driver_assigned: {
    label: 'Driver Assigned',
    badgeClass: 'bg-brand-primary/15 text-brand-primary',
  },
  picked_up: {
    label: 'Picked Up',
    badgeClass: 'bg-brand-primary/15 text-brand-primary',
  },
  on_the_way: {
    label: 'On the Way',
    badgeClass: 'bg-brand-primary/15 text-brand-primary',
  },
  delivered: {
    label: 'Completed',
    badgeClass: 'bg-brand-subtle text-neutral-600',
  },
  cancelled: {
    label: 'Rejected',
    badgeClass: 'bg-rose-100 text-rose-700',
  },
};

export function OrderCard({ order, onUpdateStatus }: OrderCardProps) {
  const statusMeta = STATUS_DISPLAY[order.status];

  return (
    <article className="grid gap-1.5 rounded-[14px] bg-white p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-brand-ink">
          #{order.id} · {order.customerName}
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
        >
          {statusMeta.label}
        </span>
      </div>

      <p className="text-xs text-neutral-600">
        {order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}
      </p>

      <p className="text-xs text-neutral-500">
        Deliver to {order.deliveryAddress}
        {order.notes ? ` · “${order.notes}”` : ''}
      </p>

      <div className="flex items-center justify-between pt-0.5">
        <span className="text-sm font-bold text-brand-ink">
          {formatIdr(order.subtotalIdr)}
        </span>
        <span className="text-xs text-neutral-500">{order.createdAt}</span>
      </div>

      {order.status === 'pending' && (
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onUpdateStatus(order.id, 'preparing')}
            className="rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-primary-hover"
          >
            Accept order
          </button>
          <button
            type="button"
            onClick={() => onUpdateStatus(order.id, 'cancelled')}
            className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-brand-ink transition hover:bg-brand-subtle"
          >
            Reject
          </button>
        </div>
      )}

      {order.status === 'preparing' && (
        <div className="mt-1.5">
          <button
            type="button"
            onClick={() => onUpdateStatus(order.id, 'ready_for_pickup')}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-primary-hover"
          >
            <Check className="h-3.5 w-3.5" />
            Mark Ready for Pickup
          </button>
        </div>
      )}

      {order.status === 'ready_for_pickup' && (
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <span className="text-xs text-neutral-500">
            Waiting for a driver…
          </span>
          <button
            type="button"
            onClick={() => onUpdateStatus(order.id, 'delivered')}
            className="rounded-full bg-brand-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
          >
            Driver picked up
          </button>
        </div>
      )}
    </article>
  );
}

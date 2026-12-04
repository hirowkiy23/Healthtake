import type { ReactNode } from 'react';
import type { AccountStatus, DriverApprovalStatus, OrderStatus } from '../../types/domain';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-line bg-surface p-5 ${className}`}>{children}</div>
  );
}

export function StatCard({ label, value, accent }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <Card className="py-4">
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <p className={`mt-1 text-2xl font-bold tracking-tight ${accent ? 'text-brand-solid' : ''}`}>{value}</p>
    </Card>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  type = 'button',
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-solid px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  disabled,
  danger,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
        danger
          ? 'border border-red-200 text-red-700 hover:bg-red-50'
          : 'border border-line text-ink hover:bg-canvas'
      }`}
    >
      {children}
    </button>
  );
}

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: 'Pending payment',
  pending: 'New',
  accepted: 'Confirmed',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready',
  finding_driver: 'Finding driver',
  driver_assigned: 'Driver assigned',
  arrived_at_restaurant: 'Driver at restaurant',
  picked_up: 'Picked up',
  on_the_way: 'On the way',
  arrived: 'Arrived at customer',
  delivery_failed: 'Delivery failed',
  refund_pending: 'Refund pending',
  refunded: 'Refunded',
  delivered: 'Delivered',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
};

const STATUS_STYLES: Record<OrderStatus, string> = {
  pending_payment: 'bg-purple-100 text-purple-700',
  pending: 'bg-orange-100 text-orange-700',
  accepted: 'bg-blue-100 text-blue-700',
  preparing: 'bg-amber-100 text-amber-700',
  ready_for_pickup: 'bg-brand-muted text-brand-strong',
  finding_driver: 'bg-orange-100 text-orange-700',
  driver_assigned: 'bg-blue-100 text-blue-700',
  arrived_at_restaurant: 'bg-cyan-100 text-cyan-700',
  picked_up: 'bg-teal-100 text-teal-700',
  on_the_way: 'bg-indigo-100 text-indigo-700',
  arrived: 'bg-cyan-100 text-cyan-700',
  delivery_failed: 'bg-red-100 text-red-700',
  refund_pending: 'bg-amber-100 text-amber-700',
  refunded: 'bg-neutral-200 text-neutral-600',
  delivered: 'bg-neutral-200 text-neutral-600',
  rejected: 'bg-red-100 text-red-700',
  cancelled: 'bg-red-100 text-red-700',
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}

export function ApprovalBadge({ status }: { status: DriverApprovalStatus }) {
  const map = {
    pending: 'bg-amber-100 text-amber-700',
    approved: 'bg-brand-muted text-brand-strong',
    rejected: 'bg-red-100 text-red-700',
  } as const;
  const label = { pending: 'Pending', approved: 'Approved', rejected: 'Rejected' } as const;
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status]}`}>{label[status]}</span>;
}

export function AccountBadge({ status }: { status: AccountStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        status === 'active' ? 'bg-brand-muted text-brand-strong' : 'bg-neutral-200 text-neutral-600'
      }`}
    >
      {status === 'active' ? 'Active' : 'Suspended'}
    </span>
  );
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line p-8 text-center">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm text-ink-muted">{message}</p>
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{message}</div>;
}

export function SuccessBanner({ message }: { message: string }) {
  return <div className="rounded-lg border border-brand-muted bg-brand-subtle px-4 py-3 text-sm font-medium text-brand-strong">{message}</div>;
}

export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-surface p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-ink-faint hover:text-ink">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

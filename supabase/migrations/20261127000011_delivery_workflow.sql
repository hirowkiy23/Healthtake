-- Healthtake Sprint 3 — GoFood-style delivery workflow (part 1)
-- Migration 11: enum values and audit/verification columns.
--
-- Adds the remaining order-lifecycle states, the partially-refunded payment
-- state, and the fields the spec requires for a full audit trail and
-- pickup/delivery verification. Function changes that reference the new enum
-- values live in migration 00012 (ALTER TYPE ... ADD VALUE cannot be used in
-- the same transaction).

-- ============================================================
-- 1. Order status — add the delivery-workflow values.
-- ============================================================
do $$
begin
  if not exists (select 1 from pg_enum where enumlabel = 'pending_payment' and enumtypid = 'public.order_status'::regtype) then
    alter type public.order_status add value 'pending_payment' before 'pending';
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_enum where enumlabel = 'arrived_at_restaurant' and enumtypid = 'public.order_status'::regtype) then
    alter type public.order_status add value 'arrived_at_restaurant' after 'driver_assigned';
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_enum where enumlabel = 'delivery_failed' and enumtypid = 'public.order_status'::regtype) then
    alter type public.order_status add value 'delivery_failed' after 'arrived';
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_enum where enumlabel = 'refund_pending' and enumtypid = 'public.order_status'::regtype) then
    alter type public.order_status add value 'refund_pending' after 'delivery_failed';
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_enum where enumlabel = 'refunded' and enumtypid = 'public.order_status'::regtype) then
    alter type public.order_status add value 'refunded' after 'refund_pending';
  end if;
end $$;

-- ============================================================
-- 2. Payment status — add partially_refunded.
-- ============================================================
do $$
begin
  if not exists (select 1 from pg_enum where enumlabel = 'partially_refunded' and enumtypid = 'public.payment_status'::regtype) then
    alter type public.payment_status add value 'partially_refunded' after 'refunded';
  end if;
end $$;

-- ============================================================
-- 3. Orders — rejection reason, delivery PIN, ETA.
-- ============================================================
alter table public.orders
  add column if not exists rejection_reason text;

alter table public.orders
  add column if not exists delivery_pin text;

alter table public.orders
  add column if not exists eta_minutes integer
  check (eta_minutes is null or eta_minutes >= 0);

-- ============================================================
-- 4. order_status_history — previous status + notes (full audit trail).
-- ============================================================
alter table public.order_status_history
  add column if not exists previous_status public.order_status;

alter table public.order_status_history
  add column if not exists notes text;

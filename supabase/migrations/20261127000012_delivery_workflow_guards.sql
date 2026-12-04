-- Healthtake Sprint 3 — GoFood-style delivery workflow (part 2)
-- Migration 12: transition guard + audit-trigger update.
--
-- References the order_status values added in migration 00011, so it runs in a
-- separate transaction from those ALTER TYPE ... ADD VALUE statements.

-- ============================================================
-- 1. Legal transitions for the full delivery lifecycle.
--    Backward-compatible: every transition legal before this migration is
--    still legal after it.
-- ============================================================
create or replace function public.is_valid_order_status_transition(
  old_status public.order_status,
  new_status public.order_status
)
returns boolean
language sql
immutable
as $$
  select
    new_status = old_status
    or (old_status, new_status) in (
      -- Payment first, then placement
      ('pending_payment', 'pending'),
      ('pending_payment', 'cancelled'),
      ('pending_payment', 'refund_pending'),
      -- Restaurant accepts / rejects a new order
      ('pending', 'accepted'),
      ('pending', 'rejected'),
      ('pending', 'cancelled'),
      ('accepted', 'preparing'),
      ('accepted', 'rejected'),
      ('accepted', 'cancelled'),
      -- Kitchen preparation
      ('preparing', 'ready_for_pickup'),
      ('preparing', 'cancelled'),
      ('preparing', 'rejected'),
      -- Driver search begins
      ('ready_for_pickup', 'finding_driver'),
      ('ready_for_pickup', 'cancelled'),
      -- Driver assignment (also reached directly for the short path)
      ('finding_driver', 'driver_assigned'),
      ('finding_driver', 'ready_for_pickup'),
      ('finding_driver', 'cancelled'),
      ('ready_for_pickup', 'driver_assigned'),
      -- Driver travels to the restaurant and collects the order
      ('driver_assigned', 'arrived_at_restaurant'),
      ('driver_assigned', 'cancelled'),
      ('driver_assigned', 'delivery_failed'),
      ('arrived_at_restaurant', 'picked_up'),
      ('arrived_at_restaurant', 'cancelled'),
      ('arrived_at_restaurant', 'delivery_failed'),
      -- Delivery progress
      ('picked_up', 'on_the_way'),
      ('picked_up', 'arrived'),
      ('picked_up', 'delivered'),   -- short path (driver skips granular updates)
      ('picked_up', 'cancelled'),
      ('picked_up', 'delivery_failed'),
      ('on_the_way', 'arrived'),
      ('on_the_way', 'cancelled'),
      ('on_the_way', 'delivery_failed'),
      ('arrived', 'delivered'),
      ('arrived', 'cancelled'),
      ('arrived', 'delivery_failed'),
      -- Refund flow after a failed delivery
      ('delivery_failed', 'refund_pending'),
      ('refund_pending', 'refunded'),
      ('refund_pending', 'cancelled'),
      -- Legacy short path (no finding_driver/driver_assigned granularity)
      ('ready_for_pickup', 'picked_up')
    );
$$;

-- ============================================================
-- 2. Audit trigger now records previous_status and rejection notes.
-- ============================================================
create or replace function public.record_order_status_history()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.order_status_history
    (order_id, status, previous_status, changed_by, notes)
  values (
    coalesce(new.id, old.id),
    new.status,
    case when tg_op = 'UPDATE' then old.status else null end,
    auth.uid(),
    case when new.status = 'rejected'::public.order_status then new.rejection_reason else null end
  );
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_orders_status_history_update on public.orders;
create trigger trg_orders_status_history_update
  after update of status on public.orders
  for each row
  when (old.status is distinct from new.status)
  execute function public.record_order_status_history();

-- Insert trigger is re-created too so INSERT rows also capture previous_status
-- as NULL and stay consistent with the new column set.
drop trigger if exists trg_orders_status_history_insert on public.orders;
create trigger trg_orders_status_history_insert
  after insert on public.orders
  for each row
  execute function public.record_order_status_history();

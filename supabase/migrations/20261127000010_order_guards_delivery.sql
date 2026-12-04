-- Healthtake Sprint 2 — Delivery tracking + admin management (part 2)
-- Migration 10: Transition guard and driver-approval enforcement.
--
-- References the order_status values added in migration 00009, so it must run
-- in a separate transaction from that ALTER TYPE ... ADD VALUE.

-- ============================================================
-- 1. Legal status transitions for the full delivery lifecycle.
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
      -- Driver search begins
      ('ready_for_pickup', 'finding_driver'),
      ('ready_for_pickup', 'cancelled'),
      -- Driver assignment (also reached directly for the short path)
      ('finding_driver', 'driver_assigned'),
      ('finding_driver', 'ready_for_pickup'),
      ('finding_driver', 'cancelled'),
      ('ready_for_pickup', 'driver_assigned'),
      -- Driver collects the order
      ('driver_assigned', 'picked_up'),
      ('driver_assigned', 'cancelled'),
      -- Delivery progress
      ('picked_up', 'on_the_way'),
      ('picked_up', 'arrived'),
      ('picked_up', 'delivered'),   -- short path (driver skips granular updates)
      ('picked_up', 'cancelled'),
      ('on_the_way', 'arrived'),
      ('on_the_way', 'cancelled'),
      ('arrived', 'delivered'),
      ('arrived', 'cancelled'),
      -- Legacy short path (no finding_driver/driver_assigned granularity)
      ('ready_for_pickup', 'picked_up')
    );
$$;

-- ============================================================
-- 2. Only approved drivers may be assigned to orders (DB-level enforcement).
-- ============================================================
create or replace function public.enforce_driver_approved_on_assign()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.driver_id is distinct from old.driver_id and new.driver_id is not null then
    if exists (
      select 1 from public.driver_profiles dp
      where dp.id = new.driver_id
        and dp.approval_status <> 'approved'::public.driver_approval_status
    ) then
      raise exception 'Only approved drivers can be assigned to orders';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_orders_driver_approved on public.orders;
create trigger trg_orders_driver_approved
  before update of driver_id on public.orders
  for each row
  execute function public.enforce_driver_approved_on_assign();

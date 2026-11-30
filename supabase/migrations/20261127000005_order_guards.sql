-- Healthtake Sprint 1 — Foundation
-- Migration 5: Trusted mutation guards
--
-- These triggers stop clients that DO have update access on a row from
-- changing sensitive columns or jumping across statuses illegally. The
-- backend can still perform privileged transitions with the service-role key
-- because auth.uid() is NULL in that context.

-- Legal status transitions for the Sprint 1 workflow.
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
      ('pending', 'accepted'),
      ('pending', 'rejected'),
      ('pending', 'cancelled'),
      ('accepted', 'preparing'),
      ('accepted', 'rejected'),
      ('accepted', 'cancelled'),
      ('preparing', 'ready_for_pickup'),
      ('preparing', 'cancelled'),
      ('ready_for_pickup', 'picked_up'),
      ('ready_for_pickup', 'cancelled'),
      ('picked_up', 'delivered'),
      ('picked_up', 'cancelled')
    );
$$;

create or replace function public.enforce_order_status_transition()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    if auth.uid() is null then
      return new; -- trusted backend path
    end if;

    if not public.is_valid_order_status_transition(old.status, new.status) then
      raise exception 'Invalid order status transition from % to %', old.status, new.status;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_orders_status_transition on public.orders;
create trigger trg_orders_status_transition
  before update of status on public.orders
  for each row
  execute function public.enforce_order_status_transition();

-- Client sessions may never rewrite amounts, parties, or delivery destination.
-- If these must change, a trusted backend operation must be used.
create or replace function public.enforce_orders_sensitive_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new; -- trusted backend path
  end if;

  if new.customer_id is distinct from old.customer_id
     or new.restaurant_id is distinct from old.restaurant_id
     or new.subtotal is distinct from old.subtotal
     or new.delivery_fee is distinct from old.delivery_fee
     or new.total_amount is distinct from old.total_amount
     or new.delivery_address is distinct from old.delivery_address
     or new.delivery_latitude is distinct from old.delivery_latitude
     or new.delivery_longitude is distinct from old.delivery_longitude then
    raise exception 'Sensitive order columns cannot be modified by client sessions';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_orders_sensitive_columns on public.orders;
create trigger trg_orders_sensitive_columns
  before update on public.orders
  for each row
  execute function public.enforce_orders_sensitive_columns();

-- Payments are backend-owned. Client sessions with row access must not change
-- method, status, amount, or order linkage.
create or replace function public.enforce_payments_sensitive_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new; -- trusted backend path
  end if;

  raise exception 'Payments can only be modified by trusted backend processes';
end;
$$;

drop trigger if exists trg_payments_sensitive_columns on public.payments;
create trigger trg_payments_sensitive_columns
  before update or delete on public.payments
  for each row
  execute function public.enforce_payments_sensitive_columns();

-- Healthtake Sprint 1 — Foundation
-- Migration 4: Helper functions and database triggers
--
-- Helpers are SECURITY DEFINER so RLS policies can look up profile/role data
-- without recursing back into the policies being evaluated.

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'::public.user_role
  );
$$;

create or replace function public.user_owns_restaurant(target_restaurant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.restaurants r
    where r.id = target_restaurant_id
      and r.owner_id = auth.uid()
      and exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and p.role = 'restaurant_owner'::public.user_role
      )
  );
$$;

create or replace function public.user_is_assigned_driver_for_restaurant(target_restaurant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.orders o
    join public.driver_profiles dp on dp.id = o.driver_id
    where o.restaurant_id = target_restaurant_id
      and dp.user_id = auth.uid()
      and exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and p.role = 'driver'::public.user_role
      )
  );
$$;

create or replace function public.user_is_order_customer(target_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.orders o
    where o.id = target_order_id
      and o.customer_id = auth.uid()
  );
$$;

create or replace function public.user_is_order_restaurant_owner(target_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.orders o
    join public.restaurants r on r.id = o.restaurant_id
    where o.id = target_order_id
      and r.owner_id = auth.uid()
      and exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and p.role = 'restaurant_owner'::public.user_role
      )
  );
$$;

create or replace function public.user_is_assigned_driver(target_order_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.orders o
    join public.driver_profiles dp on dp.id = o.driver_id
    where o.id = target_order_id
      and dp.user_id = auth.uid()
      and exists (
        select 1 from public.profiles p
        where p.id = auth.uid()
          and p.role = 'driver'::public.user_role
      )
  );
$$;

-- Keep updated_at fresh.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Public registration always creates a CUSTOMER profile.
-- Role is never read from registration metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), ''),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    'customer'::public.user_role
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Prevent users from changing their own role.
-- auth.uid() is NULL when running under the service-role key or as a trusted
-- database process; that trusted path is allowed to manage roles.
create or replace function public.prevent_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is null then
      return new;
    end if;

    if not public.is_admin() then
      raise exception 'Only administrators can change user roles';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_prevent_role_change on public.profiles;
create trigger trg_prevent_role_change
  before update of role on public.profiles
  for each row
  when (old.role is distinct from new.role)
  execute function public.prevent_role_change();

-- Append-only order status audit trail.
create or replace function public.record_order_status_history()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.order_status_history (order_id, status, changed_by)
  values (coalesce(new.id, old.id), new.status, auth.uid());
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_orders_status_history_insert on public.orders;
create trigger trg_orders_status_history_insert
  after insert on public.orders
  for each row
  execute function public.record_order_status_history();

drop trigger if exists trg_orders_status_history_update on public.orders;
create trigger trg_orders_status_history_update
  after update of status on public.orders
  for each row
  when (old.status is distinct from new.status)
  execute function public.record_order_status_history();

-- updated_at maintenance
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_restaurants_updated_at on public.restaurants;
create trigger trg_restaurants_updated_at
  before update on public.restaurants
  for each row execute function public.set_updated_at();

drop trigger if exists trg_menu_items_updated_at on public.menu_items;
create trigger trg_menu_items_updated_at
  before update on public.menu_items
  for each row execute function public.set_updated_at();

drop trigger if exists trg_driver_profiles_updated_at on public.driver_profiles;
create trigger trg_driver_profiles_updated_at
  before update on public.driver_profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists trg_payments_updated_at on public.payments;
create trigger trg_payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

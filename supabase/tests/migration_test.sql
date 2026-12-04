-- Healthtake Sprint 1 — Migration validation script
--
-- Run after applying migrations to assert schema, RLS, and security
-- invariants. Each assertion raises an exception on failure so the whole
-- script reports PASS only when everything actually passed.

\set ON_ERROR_STOP on

do $$ begin
  -- 1. All eight tables exist
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'profiles') then
    raise exception 'FAIL: profiles table missing';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'restaurants') then
    raise exception 'FAIL: restaurants table missing';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'menu_items') then
    raise exception 'FAIL: menu_items table missing';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'driver_profiles') then
    raise exception 'FAIL: driver_profiles table missing';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'orders') then
    raise exception 'FAIL: orders table missing';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'order_items') then
    raise exception 'FAIL: order_items table missing';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'payments') then
    raise exception 'FAIL: payments table missing';
  end if;
  if not exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'order_status_history') then
    raise exception 'FAIL: order_status_history table missing';
  end if;
end $$;

-- 2. RLS enabled on all eight tables
do $$
declare
  t text;
  missing text := '';
begin
  foreach t in array array['profiles','restaurants','menu_items','driver_profiles','orders','order_items','payments','order_status_history']
  loop
    if not exists (
      select 1 from pg_tables
      where schemaname = 'public' and tablename = t and rowsecurity = true
    ) then
      missing := missing || t || ', ';
    end if;
  end loop;
  if length(missing) > 0 then
    raise exception 'FAIL: RLS not enabled on: %', missing;
  end if;
end $$;

-- 3. Foreign keys exist for the core relationships
do $$
begin
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_schema = 'public' and constraint_name = 'profiles_id_fkey'
  ) then
    raise exception 'FAIL: profiles.id -> auth.users FK missing';
  end if;
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_schema = 'public' and constraint_name = 'restaurants_owner_id_fkey'
  ) then
    raise exception 'FAIL: restaurants.owner_id -> profiles FK missing';
  end if;
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_schema = 'public' and constraint_name = 'menu_items_restaurant_id_fkey'
  ) then
    raise exception 'FAIL: menu_items.restaurant_id -> restaurants FK missing';
  end if;
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_schema = 'public' and constraint_name = 'orders_customer_id_fkey'
  ) then
    raise exception 'FAIL: orders.customer_id -> profiles FK missing';
  end if;
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_schema = 'public' and constraint_name = 'orders_restaurant_id_fkey'
  ) then
    raise exception 'FAIL: orders.restaurant_id -> restaurants FK missing';
  end if;
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_schema = 'public' and constraint_name = 'orders_driver_id_fkey'
  ) then
    raise exception 'FAIL: orders.driver_id -> driver_profiles FK missing';
  end if;
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_schema = 'public' and constraint_name = 'order_items_order_id_fkey'
  ) then
    raise exception 'FAIL: order_items.order_id -> orders FK missing';
  end if;
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_schema = 'public' and constraint_name = 'payments_order_id_fkey'
  ) then
    raise exception 'FAIL: payments.order_id -> orders FK missing';
  end if;
  if not exists (
    select 1 from information_schema.table_constraints
    where constraint_schema = 'public' and constraint_name = 'order_status_history_order_id_fkey'
  ) then
    raise exception 'FAIL: order_status_history.order_id -> orders FK missing';
  end if;
end $$;

-- 4. Generated subtotal column exists
do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'order_items'
      and column_name = 'subtotal' and is_generated = 'ALWAYS'
  ) then
    raise exception 'FAIL: order_items.subtotal is not GENERATED ALWAYS AS STORED';
  end if;
end $$;

-- 5. Realtime publication covers the required tables
do $$
declare
  t text;
  missing text := '';
begin
  foreach t in array array['orders','order_status_history','driver_profiles']
  loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
    ) then
      missing := missing || t || ', ';
    end if;
  end loop;
  if length(missing) > 0 then
    raise exception 'FAIL: supabase_realtime missing tables: %', missing;
  end if;
end $$;

-- 6. Role-change guard exists
do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'trg_prevent_role_change' and not tgisinternal
  ) then
    raise exception 'FAIL: role-change guard trigger missing';
  end if;
end $$;

-- 7. Auth user trigger exists
do $$
begin
  if not exists (
    select 1 from pg_trigger
    where tgname = 'on_auth_user_created' and not tgisinternal
  ) then
    raise exception 'FAIL: on_auth_user_created trigger missing';
  end if;
end $$;

-- 8. Storage buckets exist
do $$
begin
  if not exists (select 1 from storage.buckets where id = 'restaurant-images') then
    raise exception 'FAIL: restaurant-images bucket missing';
  end if;
  if not exists (select 1 from storage.buckets where id = 'food-images') then
    raise exception 'FAIL: food-images bucket missing';
  end if;
  if not exists (select 1 from storage.buckets where id = 'delivery-proofs') then
    raise exception 'FAIL: delivery-proofs bucket missing';
  end if;
end $$;

\echo 'ALL SQL VALIDATION CHECKS PASSED'

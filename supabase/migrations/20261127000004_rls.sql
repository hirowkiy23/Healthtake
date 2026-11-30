-- Healthtake Sprint 1 — Foundation
-- Migration 4: Row Level Security
--
-- Principles:
--   * Helpers are SECURITY DEFINER (see migration 00003) so policies do not
--     recurse and do not leak cross-tenant data.
--   * Direct inserts into orders / order_items / payments / order_status_history
--     are intentionally NOT allowed: those are written through the backend using
--     service-role credentials inside database transactions.
--   * Every table has RLS enabled and every policy denies by default.

alter table public.profiles enable row level security;
alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;
alter table public.driver_profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.order_status_history enable row level security;

-- ============================================================
-- profiles
-- ============================================================
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- No insert/delete policies: profile rows are created by the auth trigger and
-- removed by the auth.users cascade. Role changes are guarded by trigger.

-- ============================================================
-- restaurants
-- ============================================================
drop policy if exists "restaurants_select_public_owner_driver_admin" on public.restaurants;
create policy "restaurants_select_public_owner_driver_admin"
  on public.restaurants for select
  using (
    is_open = true
    or owner_id = auth.uid()
    or public.user_is_assigned_driver_for_restaurant(id)
    or public.is_admin()
  );

drop policy if exists "restaurants_insert_owner_or_admin" on public.restaurants;
create policy "restaurants_insert_owner_or_admin"
  on public.restaurants for insert
  with check (
    (owner_id = auth.uid() and public.current_user_role() = 'restaurant_owner')
    or public.is_admin()
  );

drop policy if exists "restaurants_update_owner_or_admin" on public.restaurants;
create policy "restaurants_update_owner_or_admin"
  on public.restaurants for update
  using (
    (owner_id = auth.uid() and public.current_user_role() = 'restaurant_owner')
    or public.is_admin()
  )
  with check (
    (owner_id = auth.uid() and public.current_user_role() = 'restaurant_owner')
    or public.is_admin()
  );

-- Delete is admin/service-role only; intentionally no delete policy.

-- ============================================================
-- menu_items
-- ============================================================
drop policy if exists "menu_items_select_public_owner_admin" on public.menu_items;
create policy "menu_items_select_public_owner_admin"
  on public.menu_items for select
  using (
    (is_available = true and exists (
      select 1 from public.restaurants r
      where r.id = menu_items.restaurant_id
        and r.is_open = true
    ))
    or public.user_owns_restaurant(restaurant_id)
    or public.is_admin()
  );

drop policy if exists "menu_items_insert_owner_or_admin" on public.menu_items;
create policy "menu_items_insert_owner_or_admin"
  on public.menu_items for insert
  with check (
    public.user_owns_restaurant(restaurant_id)
    or public.is_admin()
  );

drop policy if exists "menu_items_update_owner_or_admin" on public.menu_items;
create policy "menu_items_update_owner_or_admin"
  on public.menu_items for update
  using (
    public.user_owns_restaurant(restaurant_id)
    or public.is_admin()
  )
  with check (
    public.user_owns_restaurant(restaurant_id)
    or public.is_admin()
  );

drop policy if exists "menu_items_delete_owner_or_admin" on public.menu_items;
create policy "menu_items_delete_owner_or_admin"
  on public.menu_items for delete
  using (
    public.user_owns_restaurant(restaurant_id)
    or public.is_admin()
  );

-- ============================================================
-- driver_profiles
-- ============================================================
drop policy if exists "driver_profiles_select_own_or_admin" on public.driver_profiles;
create policy "driver_profiles_select_own_or_admin"
  on public.driver_profiles for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "driver_profiles_insert_own_or_admin" on public.driver_profiles;
create policy "driver_profiles_insert_own_or_admin"
  on public.driver_profiles for insert
  with check (
    (user_id = auth.uid() and public.current_user_role() = 'driver')
    or public.is_admin()
  );

drop policy if exists "driver_profiles_update_own_or_admin" on public.driver_profiles;
create policy "driver_profiles_update_own_or_admin"
  on public.driver_profiles for update
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- ============================================================
-- orders
-- ============================================================
drop policy if exists "orders_select_participant_or_admin" on public.orders;
create policy "orders_select_participant_or_admin"
  on public.orders for select
  using (
    customer_id = auth.uid()
    or public.user_is_order_restaurant_owner(id)
    or public.user_is_assigned_driver(id)
    or public.is_admin()
  );

-- No insert policy: orders are created by the backend inside a transaction
-- (service-role key), so clients can never fabricate totals or statuses.

drop policy if exists "orders_update_participant_or_admin" on public.orders;
create policy "orders_update_participant_or_admin"
  on public.orders for update
  using (
    customer_id = auth.uid()
    or public.user_is_order_restaurant_owner(id)
    or public.user_is_assigned_driver(id)
    or public.is_admin()
  )
  with check (
    customer_id = auth.uid()
    or public.user_is_order_restaurant_owner(id)
    or public.user_is_assigned_driver(id)
    or public.is_admin()
  );

-- ============================================================
-- order_items
-- ============================================================
drop policy if exists "order_items_select_order_participant_or_admin" on public.order_items;
create policy "order_items_select_order_participant_or_admin"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (
          o.customer_id = auth.uid()
          or public.user_is_order_restaurant_owner(o.id)
          or public.user_is_assigned_driver(o.id)
          or public.is_admin()
        )
    )
  );

-- No insert/update/delete policies: line items are written transactionally by
-- the backend, which snapshots item_name and unit_price.

-- ============================================================
-- payments
-- ============================================================
drop policy if exists "payments_select_order_customer_owner_admin" on public.payments;
create policy "payments_select_order_customer_owner_admin"
  on public.payments for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = payments.order_id
        and (
          o.customer_id = auth.uid()
          or public.user_is_order_restaurant_owner(o.id)
          or public.is_admin()
        )
    )
  );

-- No insert/update/delete policies: payment lifecycle is backend-only so
-- clients can never flip their own payment status or fabricate amounts.

-- ============================================================
-- order_status_history
-- ============================================================
drop policy if exists "order_status_history_select_participant_or_admin" on public.order_status_history;
create policy "order_status_history_select_participant_or_admin"
  on public.order_status_history for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_status_history.order_id
        and (
          o.customer_id = auth.uid()
          or public.user_is_order_restaurant_owner(o.id)
          or public.user_is_assigned_driver(o.id)
          or public.is_admin()
        )
    )
  );

-- No insert/update/delete policies: written exclusively by trigger.

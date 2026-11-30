-- Healthtake Sprint 1 — Foundation
-- Migration 3: Indexes

create index if not exists profiles_role_idx
  on public.profiles (role);

create index if not exists restaurants_owner_id_idx
  on public.restaurants (owner_id);

create index if not exists restaurants_is_open_idx
  on public.restaurants (is_open)
  where is_open = true;

create index if not exists menu_items_restaurant_id_idx
  on public.menu_items (restaurant_id);

create index if not exists menu_items_available_idx
  on public.menu_items (restaurant_id, is_available);

create index if not exists driver_profiles_is_available_idx
  on public.driver_profiles (is_available)
  where is_available = true;

create index if not exists orders_customer_id_idx
  on public.orders (customer_id, created_at desc);

create index if not exists orders_restaurant_id_idx
  on public.orders (restaurant_id, created_at desc);

create index if not exists orders_driver_id_idx
  on public.orders (driver_id, created_at desc);

create index if not exists orders_status_idx
  on public.orders (status);

create index if not exists order_items_order_id_idx
  on public.order_items (order_id);

create index if not exists order_items_menu_item_id_idx
  on public.order_items (menu_item_id);

create index if not exists order_status_history_order_id_idx
  on public.order_status_history (order_id, created_at desc);

create index if not exists order_status_history_changed_by_idx
  on public.order_status_history (changed_by);

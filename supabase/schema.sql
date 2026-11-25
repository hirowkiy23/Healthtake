-- Healthtake Supabase Postgres Schema
-- Covers Customer, Restaurant Partner, and Driver workflows around UMN Gading Serpong.

create extension if not exists "pgcrypto";

-- Enums
create type public.user_role as enum (
  'customer',
  'restaurant_partner',
  'driver'
);

create type public.order_status as enum (
  'pending',
  'accepted',
  'preparing',
  'ready_for_pickup',
  'finding_driver',
  'driver_assigned',
  'picked_up',
  'on_the_way',
  'delivered',
  'cancelled'
);

-- Profiles (1:1 with auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'customer',
  full_name text not null,
  phone text,
  default_address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Driver availability & vehicle details
create table public.driver_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  is_online boolean not null default false,
  vehicle_type text not null default 'Motorcycle',
  plate_number text,
  total_earnings_idr integer not null default 0 check (total_earnings_idr >= 0),
  updated_at timestamptz not null default now()
);

-- Healthy restaurants within ~1-2 km of UMN
create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id) on delete set null,
  name text not null,
  description text not null default '',
  category text not null,
  cover_image_url text,
  address text not null,
  distance_from_umn_km numeric(4, 2) not null check (distance_from_umn_km >= 0 and distance_from_umn_km <= 2.5),
  estimated_delivery_minutes integer not null default 20 check (estimated_delivery_minutes > 0),
  minimum_order_idr integer not null default 0 check (minimum_order_idr >= 0),
  is_verified_healthy boolean not null default true,
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);

-- Menu items with optional nutrition metadata
create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  description text not null default '',
  category text not null,
  price_idr integer not null check (price_idr > 0),
  image_url text,
  calories integer check (calories is null or calories >= 0),
  protein_g numeric(5, 1) check (protein_g is null or protein_g >= 0),
  carbs_g numeric(5, 1) check (carbs_g is null or carbs_g >= 0),
  fat_g numeric(5, 1) check (fat_g is null or fat_g >= 0),
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

-- Orders
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete restrict,
  restaurant_id uuid not null references public.restaurants(id) on delete restrict,
  driver_id uuid references public.profiles(id) on delete set null,
  status public.order_status not null default 'pending',
  delivery_address text not null,
  order_notes text,
  payment_method text not null default 'QRIS',
  subtotal_idr integer not null check (subtotal_idr >= 0),
  delivery_fee_idr integer not null default 5000 check (delivery_fee_idr >= 0),
  total_idr integer not null check (total_idr >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Order line items
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  item_name text not null,
  unit_price_idr integer not null check (unit_price_idr > 0),
  quantity integer not null check (quantity > 0)
);

-- Customer ratings & reviews
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.driver_profiles enable row level security;
alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;

-- Starter RLS policies
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Drivers manage own driver profile"
  on public.driver_profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Public can browse open verified restaurants"
  on public.restaurants for select
  using (is_verified_healthy = true);

create policy "Owners manage own restaurants"
  on public.restaurants for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Public can browse menu items"
  on public.menu_items for select
  using (true);

create policy "Owners manage own menu items"
  on public.menu_items for all
  using (
    exists (
      select 1 from public.restaurants r
      where r.id = menu_items.restaurant_id
        and r.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.restaurants r
      where r.id = menu_items.restaurant_id
        and r.owner_id = auth.uid()
    )
  );

create policy "Order participants can read orders"
  on public.orders for select
  using (
    auth.uid() = customer_id
    or auth.uid() = driver_id
    or exists (
      select 1 from public.restaurants r
      where r.id = orders.restaurant_id
        and r.owner_id = auth.uid()
    )
    or (
      status = 'finding_driver'
      and exists (
        select 1 from public.driver_profiles dp
        where dp.id = auth.uid() and dp.is_online = true
      )
    )
  );

create policy "Customers can create own orders"
  on public.orders for insert
  with check (auth.uid() = customer_id);

create policy "Participants can update order status"
  on public.orders for update
  using (
    auth.uid() = customer_id
    or auth.uid() = driver_id
    or exists (
      select 1 from public.restaurants r
      where r.id = orders.restaurant_id
        and r.owner_id = auth.uid()
    )
  );

create policy "Order participants can read order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (
          o.customer_id = auth.uid()
          or o.driver_id = auth.uid()
          or exists (
            select 1 from public.restaurants r
            where r.id = o.restaurant_id and r.owner_id = auth.uid()
          )
        )
    )
  );

create policy "Customers can insert order items for own orders"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.customer_id = auth.uid()
    )
  );

create policy "Public can read reviews"
  on public.reviews for select
  using (true);

create policy "Customers can review delivered orders"
  on public.reviews for insert
  with check (auth.uid() = customer_id);

-- Enable Supabase Realtime for live order tracking
alter publication supabase_realtime add table public.orders;

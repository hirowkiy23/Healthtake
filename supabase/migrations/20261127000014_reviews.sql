-- Healthtake Sprint 3 — post-delivery ratings & reviews
-- Migration 14: reviews table.
--
-- One review per order (unique order_id). Restaurant rating is required;
-- driver rating is optional (no driver for cancelled/pickup orders).

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  restaurant_rating integer not null check (restaurant_rating between 1 and 5),
  driver_rating integer check (driver_rating is null or (driver_rating between 1 and 5)),
  comment text,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_customer on public.reviews (customer_id);

alter table public.reviews enable row level security;

-- Anyone can read reviews (to surface restaurant ratings to browsers).
drop policy if exists "reviews_select_public" on public.reviews;
create policy "reviews_select_public"
  on public.reviews for select
  using (true);

-- A customer writes their own review; enforced via customer_id = auth.uid().
drop policy if exists "reviews_insert_own" on public.reviews;
create policy "reviews_insert_own"
  on public.reviews for insert
  with check (customer_id = auth.uid());

-- Update/delete only by the author or an admin.
drop policy if exists "reviews_update_own_or_admin" on public.reviews;
create policy "reviews_update_own_or_admin"
  on public.reviews for update
  using (customer_id = auth.uid() or public.is_admin())
  with check (customer_id = auth.uid() or public.is_admin());

drop policy if exists "reviews_delete_own_or_admin" on public.reviews;
create policy "reviews_delete_own_or_admin"
  on public.reviews for delete
  using (customer_id = auth.uid() or public.is_admin());

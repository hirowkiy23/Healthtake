-- Healthtake Sprint 3 — automatic driver matching (GoFood-style)
-- Migration 13: delivery request broadcast table.
--
-- When an order becomes ready for pickup, the backend matches it to the
-- nearest available driver and creates a delivery_request. The driver accepts
-- or rejects; rejected/expired requests are re-matched to the next driver.

-- ============================================================
-- 1. Request status enum
-- ============================================================
do $$
begin
  create type public.delivery_request_status as enum ('pending', 'accepted', 'rejected', 'expired');
exception
  when duplicate_object then null;
end $$;

-- ============================================================
-- 2. delivery_requests table
-- ============================================================
create table if not exists public.delivery_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  driver_id uuid not null references public.driver_profiles(id) on delete cascade,
  status public.delivery_request_status not null default 'pending',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '60 seconds'
);

create index if not exists idx_delivery_requests_order on public.delivery_requests (order_id);
create index if not exists idx_delivery_requests_driver_status on public.delivery_requests (driver_id, status);

-- ============================================================
-- 3. RLS — drivers see their own requests; admins see all.
--    Inserts/updates are backend-only (service-role), so no client policies.
-- ============================================================
alter table public.delivery_requests enable row level security;

drop policy if exists "delivery_requests_select_own_or_admin" on public.delivery_requests;
create policy "delivery_requests_select_own_or_admin"
  on public.delivery_requests for select
  using (
    exists (
      select 1 from public.driver_profiles dp
      where dp.id = delivery_requests.driver_id
        and dp.user_id = auth.uid()
    )
    or public.is_admin()
  );

-- ============================================================
-- 4. Realtime — drivers subscribe to their own incoming requests.
-- ============================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'delivery_requests'
  ) then
    alter publication supabase_realtime add table public.delivery_requests;
  end if;
end $$;

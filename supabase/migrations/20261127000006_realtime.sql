-- Healthtake Sprint 1 — Foundation
-- Migration 6: Realtime publication
--
-- Uses DO blocks so each table is only added once; Supabase keeps the
-- existing tables in the publication untouched.

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'order_status_history'
  ) then
    alter publication supabase_realtime add table public.order_status_history;
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'driver_profiles'
  ) then
    alter publication supabase_realtime add table public.driver_profiles;
  end if;
end $$;

-- Privacy note: driver_profiles.realtime events are filtered by RLS at
-- subscription time, so only the driver's own row (and admin) can subscribe.
-- Orders already carry the delivery_address needed by the assigned driver.

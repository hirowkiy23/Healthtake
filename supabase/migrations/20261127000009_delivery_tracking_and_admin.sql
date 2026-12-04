-- Healthtake Sprint 2 — Delivery tracking + admin management (part 1)
-- Migration 9: Enum values and admin-management columns.
--
-- Adds the four missing order statuses for the Gojek-style lifecycle, plus
-- account suspension (profiles) and driver approval (driver_profiles).
--
-- NOTE: `ALTER TYPE ... ADD VALUE` cannot be used in the same transaction that
-- adds it, so the transition-guard function that references these new values
-- lives in the NEXT migration (00010). Each ALTER runs in its own DO block for
-- idempotency.

-- ============================================================
-- 1. Order status enum — add the four delivery-lifecycle values.
-- ============================================================
do $$
begin
  if not exists (select 1 from pg_enum where enumlabel = 'finding_driver' and enumtypid = 'public.order_status'::regtype) then
    alter type public.order_status add value 'finding_driver' after 'ready_for_pickup';
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_enum where enumlabel = 'driver_assigned' and enumtypid = 'public.order_status'::regtype) then
    alter type public.order_status add value 'driver_assigned' after 'finding_driver';
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_enum where enumlabel = 'on_the_way' and enumtypid = 'public.order_status'::regtype) then
    alter type public.order_status add value 'on_the_way' after 'picked_up';
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_enum where enumlabel = 'arrived' and enumtypid = 'public.order_status'::regtype) then
    alter type public.order_status add value 'arrived' after 'on_the_way';
  end if;
end $$;

-- ============================================================
-- 2. Account suspension — profiles.account_status
-- ============================================================
do $$
begin
  create type public.account_status as enum ('active', 'suspended');
exception
  when duplicate_object then null;
end $$;

alter table public.profiles
  add column if not exists account_status public.account_status
  not null default 'active';

create or replace function public.is_account_active()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select account_status = 'active' from public.profiles where id = auth.uid()),
    true
  );
$$;

-- ============================================================
-- 3. Driver approval — driver_profiles.approval_status
-- ============================================================
do $$
begin
  create type public.driver_approval_status as enum ('pending', 'approved', 'rejected');
exception
  when duplicate_object then null;
end $$;

alter table public.driver_profiles
  add column if not exists approval_status public.driver_approval_status
  not null default 'approved';

-- Healthtake Sprint 1 — Foundation
-- Migration 1: Extensions and enum types
-- Target: Supabase PostgreSQL 15+

create extension if not exists pgcrypto;

do $$
begin
  create type public.user_role as enum (
    'customer',
    'driver',
    'restaurant_owner',
    'admin'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.order_status as enum (
    'pending',
    'accepted',
    'preparing',
    'ready_for_pickup',
    'picked_up',
    'delivered',
    'rejected',
    'cancelled'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.payment_method as enum (
    'cash_on_delivery',
    'online'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.payment_status as enum (
    'pending',
    'paid',
    'failed',
    'refunded'
  );
exception
  when duplicate_object then null;
end $$;

-- Healthtake Sprint 1 — Foundation
-- Migration 8: Trusted order-creation RPC
--
-- Orders are created through this SECURITY DEFINER function inside a single
-- database transaction. Prices and totals are computed from the live
-- menu_items table; client-submitted prices/totals are ignored entirely.
-- The function is executable only by the backend (service-role key).

create or replace function public.create_order(
  p_customer_id uuid,
  p_restaurant_id uuid,
  p_items jsonb,
  p_delivery_address text,
  p_delivery_latitude double precision default null,
  p_delivery_longitude double precision default null,
  p_payment_method public.payment_method default 'online'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_subtotal numeric(12,2) := 0;
  v_delivery_fee numeric(12,2) := 8000; -- fixed IDR fee within the UMN service radius
  v_total numeric(12,2);
  v_item record;
begin
  -- Only the trusted backend (service-role key) may invoke this function.
  -- In this Supabase stack, service_role has no JWT subject, so auth.uid()
  -- is NULL; the anon/authenticated roles always carry a sub claim.
  if auth.uid() is not null then
    raise exception 'create_order may only be called by the trusted backend';
  end if;

  if p_customer_id is null then
    raise exception 'customer_id is required';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'At least one order item is required';
  end if;

  -- Validate restaurant.
  perform 1 from public.restaurants r
  where r.id = p_restaurant_id and r.is_open = true;
  if not found then
    raise exception 'Restaurant is not available';
  end if;

  -- Validate customer exists.
  perform 1 from public.profiles p where p.id = p_customer_id;
  if not found then
    raise exception 'Customer not found';
  end if;

  -- Compute the subtotal from live menu prices and validate every item.
  for v_item in
    select
      el ->> 'menu_item_id' as menu_item_id,
      (el ->> 'quantity')::int as quantity
    from jsonb_array_elements(p_items) el
  loop
    declare
      v_menu_item_id uuid;
      v_quantity integer;
      v_unit_price numeric(12,2);
    begin
      v_menu_item_id := nullif(v_item.menu_item_id, '')::uuid;
      v_quantity := v_item.quantity;

      if v_menu_item_id is null then
        raise exception 'menu_item_id is required for every item';
      end if;

      if v_quantity is null or v_quantity <= 0 then
        raise exception 'quantity must be a positive integer';
      end if;

      select mi.price into v_unit_price
      from public.menu_items mi
      where mi.id = v_menu_item_id
        and mi.restaurant_id = p_restaurant_id
        and mi.is_available = true;

      if not found then
        raise exception 'Menu item % is not available for this restaurant', v_menu_item_id;
      end if;

      v_subtotal := v_subtotal + (v_unit_price * v_quantity);
    end;
  end loop;

  v_total := v_subtotal + v_delivery_fee;

  -- Insert order + line items (name/price snapshots) + payment atomically.
  insert into public.orders
    (customer_id, restaurant_id, status, subtotal, delivery_fee, total_amount,
     delivery_address, delivery_latitude, delivery_longitude)
  values
    (p_customer_id, p_restaurant_id, 'pending', v_subtotal, v_delivery_fee, v_total,
     p_delivery_address, p_delivery_latitude, p_delivery_longitude)
  returning id into v_order_id;

  insert into public.order_items (order_id, menu_item_id, item_name, unit_price, quantity)
  select v_order_id, mi.id, mi.name, mi.price, (el ->> 'quantity')::int
  from jsonb_array_elements(p_items) el
  join public.menu_items mi on mi.id = (el ->> 'menu_item_id')::uuid;

  insert into public.payments (order_id, method, status, amount)
  values (v_order_id, p_payment_method, 'pending', v_total);

  return v_order_id;
end;
$$;

revoke all on function public.create_order(uuid, uuid, jsonb, text, double precision, double precision, public.payment_method) from public;
revoke all on function public.create_order(uuid, uuid, jsonb, text, double precision, double precision, public.payment_method) from anon, authenticated;
grant execute on function public.create_order(uuid, uuid, jsonb, text, double precision, double precision, public.payment_method) to service_role;

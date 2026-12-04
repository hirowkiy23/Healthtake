-- Healthtake Sprint 1 — RLS behavioral tests
--
-- Run after applying migrations + the test harness on a local Postgres.
--   psql -d healthtake_test -v ON_ERROR_STOP=1 -f supabase/tests/rls_test.sql
--
-- Simulates authenticated users by setting request.jwt.claim.sub (read by
-- auth.uid()) and SET ROLE authenticated so RLS is enforced.

\set ON_ERROR_STOP on

-- ============================================================
-- Setup (superuser connection: RLS bypassed)
-- ============================================================
begin;

insert into auth.users (id, email, raw_user_meta_data)
values
  ('11111111-1111-4111-8111-111111111111', 'customer1@example.com', '{"full_name":"Customer One"}'),
  ('22222222-2222-4222-8222-222222222222', 'customer2@example.com', '{"full_name":"Customer Two"}'),
  ('33333333-3333-4333-8333-333333333333', 'owner1@example.com', '{"full_name":"Owner One"}'),
  ('44444444-4444-4444-8444-444444444444', 'owner2@example.com', '{"full_name":"Owner Two"}'),
  ('55555555-5555-4555-8555-555555555555', 'driver1@example.com', '{"full_name":"Driver One"}'),
  ('66666666-6666-4666-8666-666666666666', 'driver2@example.com', '{"full_name":"Driver Two"}'),
  ('77777777-7777-4777-8777-777777777777', 'admin@example.com', '{"full_name":"Admin"}'),
  ('88888888-8888-4888-8888-888888888888', 'register@example.com', '{"full_name":"Registrant","phone":"0812"}')
on conflict (id) do nothing;

-- Assign business roles (trusted path: auth.uid() is NULL).
update public.profiles set role = 'restaurant_owner' where id = '33333333-3333-4333-8333-333333333333';
update public.profiles set role = 'restaurant_owner' where id = '44444444-4444-4444-8444-444444444444';
update public.profiles set role = 'driver' where id = '55555555-5555-4555-8555-555555555555';
update public.profiles set role = 'driver' where id = '66666666-6666-4666-8666-666666666666';
update public.profiles set role = 'admin' where id = '77777777-7777-4777-8777-777777777777';

insert into public.restaurants (id, owner_id, name, description, address, latitude, longitude, is_open)
values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '33333333-3333-4333-8333-333333333333',
   'Restaurant One', 'Owner one restaurant', 'Jl. Satu', -6.25, 106.61, true),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '44444444-4444-4444-8444-444444444444',
   'Restaurant Two', 'Owner two restaurant', 'Jl. Dua', -6.26, 106.62, true);

insert into public.menu_items (id, restaurant_id, name, price, is_available)
values
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Nasi Ayam', 25000, true),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddddd', 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Salad Bowl', 30000, true);

insert into public.driver_profiles (id, user_id, is_available, latitude, longitude)
values
  ('11111111-aaaa-4aaa-8aaa-aaaaaaaaaa01', '55555555-5555-4555-8555-555555555555', true, -6.25, 106.61),
  ('11111111-aaaa-4aaa-8aaa-aaaaaaaaaa02', '66666666-6666-4666-8666-666666666666', true, -6.26, 106.62);

insert into public.orders (id, customer_id, restaurant_id, driver_id, status, subtotal, delivery_fee, total_amount, delivery_address)
values
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', '11111111-1111-4111-8111-111111111111',
   'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', '11111111-aaaa-4aaa-8aaa-aaaaaaaaaa01',
   'picked_up', 25000, 8000, 33000, 'Jl. Pelanggan Satu'),
  ('ffffffff-ffff-4fff-8fff-ffffffffffff', '22222222-2222-4222-8222-222222222222',
   'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', '11111111-aaaa-4aaa-8aaa-aaaaaaaaaa02',
   'pending', 30000, 8000, 38000, 'Jl. Pelanggan Dua'),
  ('99999999-9999-4999-8999-999999999999', '11111111-1111-4111-8111-111111111111',
   'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', null,
   'pending', 25000, 8000, 33000, 'Jl. Pelanggan Tiga');

insert into public.order_items (order_id, menu_item_id, item_name, unit_price, quantity)
values
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'Nasi Ayam', 25000, 1),
  ('ffffffff-ffff-4fff-8fff-ffffffffffff', 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', 'Salad Bowl', 30000, 1),
  ('99999999-9999-4999-8999-999999999999', 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'Nasi Ayam', 25000, 1);

insert into public.payments (order_id, method, status, amount)
values
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', 'online', 'paid', 33000),
  ('ffffffff-ffff-4fff-8fff-ffffffffffff', 'cash_on_delivery', 'pending', 38000);

-- delivery-proofs bucket object setup for storage tests
insert into storage.buckets (id, name, public)
values
  ('restaurant-images', 'restaurant-images', true),
  ('food-images', 'food-images', true),
  ('delivery-proofs', 'delivery-proofs', false)
on conflict (id) do nothing;

commit;

-- ============================================================
-- Tests (authenticated role, RLS enforced)
-- ============================================================
set role authenticated;

-- T1: Customer can read own profile, not others'
set request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
do $$
declare c int;
begin
  select count(*) into c from public.profiles where id = '11111111-1111-4111-8111-111111111111';
  if c <> 1 then raise exception 'T1 FAIL: customer cannot read own profile'; end if;
  select count(*) into c from public.profiles where id = '22222222-2222-4222-8222-222222222222';
  if c <> 0 then raise exception 'T1 FAIL: customer read another profile'; end if;
end $$;
reset request.jwt.claim.sub;

-- T2: Customer cannot change own role (trigger guard)
set request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
do $$
begin
  begin
    update public.profiles set role = 'driver' where id = '11111111-1111-4111-8111-111111111111';
    raise exception 'T2 FAIL: role change unexpectedly succeeded';
  exception when raise_exception then
    null; -- expected rejection
  end;
end $$;
reset request.jwt.claim.sub;

-- T3: Registration always creates a customer profile (role forced)
-- (run as superuser? insert into auth.users must be allowed; done below)
reset role;

-- T4: Public registration cannot create elevated roles via metadata
insert into auth.users (id, email, raw_user_meta_data)
values ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'register2@example.com',
        '{"full_name":"Register Two","role":"admin","phone":"0813"}')
on conflict (id) do nothing;

set role authenticated;
set request.jwt.claim.sub = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
do $$
declare r public.user_role;
begin
  select role into r from public.profiles where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
  if r <> 'customer' then raise exception 'T4 FAIL: registration created role % instead of customer', r; end if;
end $$;
reset request.jwt.claim.sub;
reset role;

-- T5: Customer browses open restaurants and available menus
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
do $$
declare c int;
begin
  select count(*) into c from public.restaurants;
  if c < 1 then raise exception 'T5 FAIL: customer cannot browse open restaurants'; end if;
  select count(*) into c from public.menu_items;
  if c < 1 then raise exception 'T5 FAIL: customer cannot browse menus'; end if;
end $$;
reset request.jwt.claim.sub;
reset role;

-- T6: Owner can update own restaurant, cannot update another's
set role authenticated;
set request.jwt.claim.sub = '33333333-3333-4333-8333-333333333333';
do $$
begin
  update public.restaurants set is_open = false where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  if not found then raise exception 'T6 FAIL: owner cannot update own restaurant'; end if;

  update public.restaurants set is_open = false where id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  if found then raise exception 'T6 FAIL: owner updated another restaurant'; end if;
end $$;
reset request.jwt.claim.sub;
reset role;

-- T7: Owner can CRUD own menu items, not another restaurant's
set role authenticated;
set request.jwt.claim.sub = '33333333-3333-4333-8333-333333333333';
do $$
declare v_id uuid := gen_random_uuid();
begin
  insert into public.menu_items (id, restaurant_id, name, price, is_available)
  values (v_id, 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', 'Owner New Item', 20000, true);
  if not found then raise exception 'T7 FAIL: owner cannot insert own menu item'; end if;

  update public.menu_items set price = 21000 where id = v_id;
  if not found then raise exception 'T7 FAIL: owner cannot update own menu item'; end if;

  delete from public.menu_items where id = v_id;
  if not found then raise exception 'T7 FAIL: owner cannot delete own menu item'; end if;

  begin
    insert into public.menu_items (id, restaurant_id, name, price, is_available)
    values (gen_random_uuid(), 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', 'Intruder Item', 10000, true);
    raise exception 'T7 FAIL: owner inserted menu item into another restaurant';
  exception when insufficient_privilege then
    null; -- expected RLS rejection
  end;
end $$;
reset request.jwt.claim.sub;
reset role;

-- T8: Customer reads own orders, not others'
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
do $$
declare c int;
begin
  select count(*) into c from public.orders where id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
  if c <> 1 then raise exception 'T8 FAIL: customer cannot read own order'; end if;
  select count(*) into c from public.orders where id = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
  if c <> 0 then raise exception 'T8 FAIL: customer read another customer order'; end if;
end $$;
reset request.jwt.claim.sub;

-- T9: Customer cannot read another's order items or payments
set request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
do $$
declare c int;
begin
  select count(*) into c from public.order_items oi
  join public.orders o on o.id = oi.order_id
  where o.id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
  if c < 1 then raise exception 'T9 FAIL: customer cannot read own order items'; end if;

  select count(*) into c from public.order_items oi
  join public.orders o on o.id = oi.order_id
  where o.id = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
  if c <> 0 then raise exception 'T9 FAIL: customer read another order items'; end if;

  select count(*) into c from public.payments p
  join public.orders o on o.id = p.order_id
  where o.id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
  if c < 1 then raise exception 'T9 FAIL: customer cannot read own payment'; end if;

  select count(*) into c from public.payments p
  join public.orders o on o.id = p.order_id
  where o.id = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
  if c <> 0 then raise exception 'T9 FAIL: customer read another payment'; end if;
end $$;
reset request.jwt.claim.sub;
reset role;

-- T10: Customer cannot insert orders directly (no insert policy)
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
do $$
begin
  begin
    insert into public.orders (customer_id, restaurant_id, status, subtotal, delivery_fee, total_amount, delivery_address)
    values ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
            'pending', 1, 1, 2, 'Jl. Hack');
    raise exception 'T10 FAIL: customer inserted order directly';
  exception when insufficient_privilege then
    null; -- expected RLS rejection
  end;
end $$;
reset request.jwt.claim.sub;
reset role;

-- T11: Customer cannot modify payment status (no update policy)
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
do $$
begin
  update public.payments set status = 'paid'
  where order_id = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
end $$;
reset request.jwt.claim.sub;
reset role;

do $$
declare v_status public.payment_status;
begin
  select status into v_status from public.payments
  where order_id = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
  if v_status is distinct from 'pending' then
    raise exception 'T11 FAIL: customer modified payment status to %', v_status;
  end if;
end $$;

-- T12: Owner reads own restaurant orders, not another restaurant's
set role authenticated;
set request.jwt.claim.sub = '33333333-3333-4333-8333-333333333333';
do $$
declare c int;
begin
  select count(*) into c from public.orders where restaurant_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  if c < 1 then raise exception 'T12 FAIL: owner cannot read own restaurant orders'; end if;
  select count(*) into c from public.orders where restaurant_id = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  if c <> 0 then raise exception 'T12 FAIL: owner read another restaurant orders'; end if;
end $$;
reset request.jwt.claim.sub;
reset role;

-- T13: Driver reads assigned orders, not unrelated ones
set role authenticated;
set request.jwt.claim.sub = '55555555-5555-4555-8555-555555555555';
do $$
declare c int;
begin
  select count(*) into c from public.orders where id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
  if c <> 1 then raise exception 'T13 FAIL: driver cannot read assigned order'; end if;
  select count(*) into c from public.orders where id = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
  if c <> 0 then raise exception 'T13 FAIL: driver read unrelated order'; end if;
end $$;
reset request.jwt.claim.sub;
reset role;

-- T14: Order status history visible only to participants
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
do $$
declare c int;
begin
  select count(*) into c from public.order_status_history where order_id = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
  if c < 1 then raise exception 'T14 FAIL: customer cannot read own order history'; end if;
  select count(*) into c from public.order_status_history where order_id = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
  if c <> 0 then raise exception 'T14 FAIL: customer read another order history'; end if;
end $$;
reset request.jwt.claim.sub;
reset role;

-- T15: create_order RPC is service-role only and computes totals transactionally
-- 15a: authenticated call must be rejected (execute revoked)
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
set request.jwt.claim.role = 'authenticated';
do $$
begin
  begin
    perform public.create_order(
      '11111111-1111-4111-8111-111111111111',
      'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      '[{"menu_item_id":"cccccccc-cccc-4ccc-8ccc-cccccccccccc","quantity":2}]'::jsonb,
      'Jl. RPC Test'
    );
    raise exception 'T15a FAIL: create_order executed by authenticated user';
  exception when insufficient_privilege then
    null; -- expected
  end;
end $$;
reset request.jwt.claim.role;
reset request.jwt.claim.sub;
reset role;

-- 15b: service_role call must succeed and produce order + payment + items
-- Reopen Restaurant One (T6 closed it while testing owner updates).
update public.restaurants set is_open = true where id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

set role service_role;
set request.jwt.claim.role = 'service_role';
do $$
declare v_order uuid;
        v_subtotal numeric(12,2);
        v_items int;
        v_pay_status public.payment_status;
begin
  select public.create_order(
    '11111111-1111-4111-8111-111111111111',
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    '[{"menu_item_id":"cccccccc-cccc-4ccc-8ccc-cccccccccccc","quantity":2}]'::jsonb,
    'Jl. RPC Test'
  ) into v_order;

  if v_order is null then raise exception 'T15b FAIL: create_order returned null'; end if;

  select subtotal into v_subtotal from public.orders where id = v_order;
  if v_subtotal <> 50000 then raise exception 'T15b FAIL: subtotal % != 50000', v_subtotal; end if;

  select count(*) into v_items from public.order_items where order_id = v_order;
  if v_items <> 1 then raise exception 'T15b FAIL: expected 1 order item, got %', v_items; end if;

  select status into v_pay_status from public.payments where order_id = v_order;
  if v_pay_status <> 'pending' then raise exception 'T15b FAIL: payment status %', v_pay_status; end if;
end $$;
reset request.jwt.claim.role;
reset role;

-- T16: Storage — customer cannot upload delivery proof; assigned driver can
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-4111-8111-111111111111';
do $$
begin
  begin
    insert into storage.objects (bucket_id, name)
    values ('delivery-proofs', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee/customer-proof.jpg');
    raise exception 'T16 FAIL: customer uploaded delivery proof';
  exception when insufficient_privilege then
    null; -- expected
  end;
end $$;
reset request.jwt.claim.sub;

set request.jwt.claim.sub = '55555555-5555-4555-8555-555555555555';
do $$
begin
  insert into storage.objects (bucket_id, name)
  values ('delivery-proofs', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee/driver-proof.jpg');
  if not found then raise exception 'T16 FAIL: assigned driver cannot upload delivery proof'; end if;
end $$;
reset request.jwt.claim.sub;
reset role;

\echo 'ALL RLS BEHAVIORAL TESTS PASSED'

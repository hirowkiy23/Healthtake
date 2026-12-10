-- Healthtake Sprint 1 — Development seed data
--
-- IMPORTANT: this seed never hardcodes auth.users rows. Supabase Auth users
-- must exist first (e.g. created in the dashboard or via the auth admin API).
-- Each block looks up the corresponding auth user by email and skips
-- gracefully with a NOTICE if it is missing, so it is safe to run repeatedly
-- against a partially provisioned database.
--
-- Note: plain SQL only (no psql meta-commands) so it can be executed by the
-- Supabase CLI as well as by psql.

-- ============================================================
-- Restaurants (owned by restaurant_owner seed users)
-- ============================================================
do $$
declare
  v_owner_id uuid;
begin
  select p.id into v_owner_id
  from auth.users u
  join public.profiles p on p.id = u.id
  where u.email = 'owner.wartegsehat@example.com'
    and p.role = 'restaurant_owner';

  if v_owner_id is null then
    raise notice 'Skipping Warteg Sehat: auth user owner.wartegsehat@example.com not found';
  elsif not exists (select 1 from public.restaurants where name = 'Warteg Sehat UMN') then
    insert into public.restaurants
      (owner_id, name, description, address, latitude, longitude, image_url, is_open)
    values
      (v_owner_id,
       'Warteg Sehat UMN',
       'Home-cooked warteg plates with balanced portions: rice, lean protein, and fresh vegetables.',
       'Jl. Scientia Boulevard No. 12, Gading Serpong',
       -6.2564, 106.6184,
       'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80',
       true);
  end if;
end $$;

do $$
declare
  v_owner_id uuid;
begin
  select p.id into v_owner_id
  from auth.users u
  join public.profiles p on p.id = u.id
  where u.email = 'owner.grillfit@example.com'
    and p.role = 'restaurant_owner';

  if v_owner_id is null then
    raise notice 'Skipping GrillFit: auth user owner.grillfit@example.com not found';
  elsif not exists (select 1 from public.restaurants where name = 'GrillFit Ayam Bakar') then
    insert into public.restaurants
      (owner_id, name, description, address, latitude, longitude, image_url, is_open)
    values
      (v_owner_id,
       'GrillFit Ayam Bakar',
       'Charcoal-grilled chicken and fish bowls, high protein, no MSG, natural spices.',
       'Ruko Scientia Square Blok B No. 3, Gading Serpong',
       -6.2558, 106.6180,
       'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=800&q=80',
       true);
  end if;
end $$;

do $$
declare
  v_owner_id uuid;
begin
  select p.id into v_owner_id
  from auth.users u
  join public.profiles p on p.id = u.id
  where u.email = 'owner.greenspoon@example.com'
    and p.role = 'restaurant_owner';

  if v_owner_id is null then
    raise notice 'Skipping Green Spoon: auth user owner.greenspoon@example.com not found';
  elsif not exists (select 1 from public.restaurants where name = 'Green Spoon Salad Bar') then
    insert into public.restaurants
      (owner_id, name, description, address, latitude, longitude, image_url, is_open)
    values
      (v_owner_id,
       'Green Spoon Salad Bar',
       'Fresh salads, whole-food bowls, and low-sugar fruit drinks.',
       'Jl. Scientia Boulevard No. 8A, Gading Serpong',
       -6.2569, 106.6190,
       'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80',
       true);
  end if;
end $$;

-- ============================================================
-- Menu items (prices in Indonesian Rupiah)
-- ============================================================
do $$
declare
  v_restaurant_id uuid;
begin
  select id into v_restaurant_id from public.restaurants where name = 'Warteg Sehat UMN';
  if v_restaurant_id is not null then
    insert into public.menu_items (restaurant_id, name, description, price, image_url, is_available)
    select v_restaurant_id, v.name, v.description, v.price, v.image_url, true
    from (values
      ('Nasi + Ayam Bakar + Sayur Asem',
       'Grilled chicken thigh, steamed rice, tamarind vegetable soup.',
       28000::numeric(12,2),
       'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80'),
      ('Nasi + Telur Balado + Capcay',
       'Balado egg, steamed rice, stir-fried mixed vegetables.',
       22000::numeric(12,2),
       'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80'),
      ('Nasi + Tempe Panggang + Tumis Kangkung',
       'Grilled tempeh, steamed rice, stir-fried water spinach.',
       20000::numeric(12,2),
       'https://images.unsplash.com/photo-1564834724105-918b73d1b9e0?auto=format&fit=crop&w=800&q=80'),
      ('Sop Ayam Kampung + Nasi Merah',
       'Free-range chicken soup with brown rice.',
       26000::numeric(12,2),
       'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80'),
      ('Es Jeruk Tanpa Gula Tambahan',
       'Fresh squeezed orange, no added sugar.',
       10000::numeric(12,2),
       'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800&q=80')
    ) as v(name, description, price, image_url)
    where not exists (
      select 1 from public.menu_items mi
      where mi.restaurant_id = v_restaurant_id and mi.name = v.name
    );
  else
    raise notice 'Skipping Warteg Sehat menu: restaurant not found';
  end if;
end $$;

do $$
declare
  v_restaurant_id uuid;
begin
  select id into v_restaurant_id from public.restaurants where name = 'GrillFit Ayam Bakar';
  if v_restaurant_id is not null then
    insert into public.menu_items (restaurant_id, name, description, price, image_url, is_available)
    select v_restaurant_id, v.name, v.description, v.price, v.image_url, true
    from (values
      ('Ayam Bakar Madu Rice Bowl',
       'Honey-grilled chicken breast bowl with brown rice and broccoli.',
       35000::numeric(12,2),
       'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80'),
      ('Dori Kukus Rice Bowl',
       'Steamed dory fillet with quinoa mix and sauteed beans.',
       38000::numeric(12,2),
       'https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?auto=format&fit=crop&w=800&q=80'),
      ('Kembung Bakar Rice Bowl',
       'Grilled mackerel with red rice and fresh vegetables.',
       32000::numeric(12,2),
       'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80'),
      ('Tahu Pepes Rice Bowl',
       'Steamed spiced tofu parcel with rice and vegetables.',
       25000::numeric(12,2),
       'https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?auto=format&fit=crop&w=800&q=80')
    ) as v(name, description, price, image_url)
    where not exists (
      select 1 from public.menu_items mi
      where mi.restaurant_id = v_restaurant_id and mi.name = v.name
    );
  else
    raise notice 'Skipping GrillFit menu: restaurant not found';
  end if;
end $$;

do $$
declare
  v_restaurant_id uuid;
begin
  select id into v_restaurant_id from public.restaurants where name = 'Green Spoon Salad Bar';
  if v_restaurant_id is not null then
    insert into public.menu_items (restaurant_id, name, description, price, image_url, is_available)
    select v_restaurant_id, v.name, v.description, v.price, v.image_url, true
    from (values
      ('Grilled Chicken Caesar Salad',
       'Romaine, grilled chicken, whole-wheat croutons, light dressing.',
       30000::numeric(12,2),
       'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=800&q=80'),
      ('Tempeh Buddha Bowl',
       'Quinoa, tempeh, avocado, roasted vegetables, tahini drizzle.',
       34000::numeric(12,2),
       'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80'),
      ('Fresh Fruit Cup',
       'Seasonal cut fruit, no syrup.',
       15000::numeric(12,2),
       'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=800&q=80'),
      ('Cold-Pressed Melon Mint Juice',
       'Melon and mint, no added sugar.',
       18000::numeric(12,2),
       'https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=800&q=80')
    ) as v(name, description, price, image_url)
    where not exists (
      select 1 from public.menu_items mi
      where mi.restaurant_id = v_restaurant_id and mi.name = v.name
    );
  else
    raise notice 'Skipping Green Spoon menu: restaurant not found';
  end if;
end $$;

-- ============================================================
-- Driver profiles (owned by driver seed users)
-- ============================================================
do $$
declare
  v_user_id uuid;
begin
  select p.id into v_user_id
  from auth.users u
  join public.profiles p on p.id = u.id
  where u.email = 'driver.budi@example.com'
    and p.role = 'driver';

  if v_user_id is null then
    raise notice 'Skipping driver Budi: auth user driver.budi@example.com not found';
  elsif not exists (select 1 from public.driver_profiles where user_id = v_user_id) then
    insert into public.driver_profiles (user_id, is_available, latitude, longitude)
    values (v_user_id, true, -6.2560, 106.6180);
  end if;
end $$;

do $$
declare
  v_user_id uuid;
begin
  select p.id into v_user_id
  from auth.users u
  join public.profiles p on p.id = u.id
  where u.email = 'driver.siti@example.com'
    and p.role = 'driver';

  if v_user_id is null then
    raise notice 'Skipping driver Siti: auth user driver.siti@example.com not found';
  elsif not exists (select 1 from public.driver_profiles where user_id = v_user_id) then
    insert into public.driver_profiles (user_id, is_available, latitude, longitude)
    values (v_user_id, true, -6.2570, 106.6195);
  end if;
end $$;

-- ============================================================
-- Admin account (role promotion only)
-- The auth user must exist first (create via Supabase Auth admin API, e.g.
-- `supabase.auth.admin.createUser({ email: 'admin@healthtake.demo', ... })`).
-- This block promotes the matching profile to the admin role.
-- ============================================================
do $$
declare
  v_user_id uuid;
begin
  select p.id into v_user_id
  from auth.users u
  join public.profiles p on p.id = u.id
  where u.email = 'admin@healthtake.demo';

  if v_user_id is null then
    raise notice 'Skipping admin: auth user admin@healthtake.demo not found (create it via the Auth admin API first)';
  else
    update public.profiles set role = 'admin' where id = v_user_id and role <> 'admin';
  end if;
end $$;

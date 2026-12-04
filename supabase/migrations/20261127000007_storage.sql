-- Healthtake Sprint 1 — Foundation
-- Migration 7: Storage buckets and policies

insert into storage.buckets (id, name, public)
values ('restaurant-images', 'restaurant-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('food-images', 'food-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('delivery-proofs', 'delivery-proofs', false)
on conflict (id) do nothing;

-- Public read for restaurant and food images.
drop policy if exists "public_read_restaurant_images" on storage.objects;
create policy "public_read_restaurant_images"
  on storage.objects for select
  using (bucket_id = 'restaurant-images');

drop policy if exists "public_read_food_images" on storage.objects;
create policy "public_read_food_images"
  on storage.objects for select
  using (bucket_id = 'food-images');

-- Restaurant owners manage files under {restaurant_id}/ in image buckets.
drop policy if exists "owner_insert_restaurant_images" on storage.objects;
create policy "owner_insert_restaurant_images"
  on storage.objects for insert
  with check (
    bucket_id = 'restaurant-images'
    and public.user_owns_restaurant((storage.foldername(name))[1]::uuid)
  );

drop policy if exists "owner_update_restaurant_images" on storage.objects;
create policy "owner_update_restaurant_images"
  on storage.objects for update
  using (
    bucket_id = 'restaurant-images'
    and public.user_owns_restaurant((storage.foldername(name))[1]::uuid)
  );

drop policy if exists "owner_delete_restaurant_images" on storage.objects;
create policy "owner_delete_restaurant_images"
  on storage.objects for delete
  using (
    bucket_id = 'restaurant-images'
    and public.user_owns_restaurant((storage.foldername(name))[1]::uuid)
  );

drop policy if exists "owner_insert_food_images" on storage.objects;
create policy "owner_insert_food_images"
  on storage.objects for insert
  with check (
    bucket_id = 'food-images'
    and public.user_owns_restaurant((storage.foldername(name))[1]::uuid)
  );

drop policy if exists "owner_update_food_images" on storage.objects;
create policy "owner_update_food_images"
  on storage.objects for update
  using (
    bucket_id = 'food-images'
    and public.user_owns_restaurant((storage.foldername(name))[1]::uuid)
  );

drop policy if exists "owner_delete_food_images" on storage.objects;
create policy "owner_delete_food_images"
  on storage.objects for delete
  using (
    bucket_id = 'food-images'
    and public.user_owns_restaurant((storage.foldername(name))[1]::uuid)
  );

-- Delivery proofs are private. Files live under {order_id}/ and are accessible
-- only to the assigned driver, the order's restaurant owner, the customer, or admin.
drop policy if exists "delivery_proof_select_authorized" on storage.objects;
create policy "delivery_proof_select_authorized"
  on storage.objects for select
  using (
    bucket_id = 'delivery-proofs'
    and (
      public.user_is_assigned_driver((storage.foldername(name))[1]::uuid)
      or public.user_is_order_restaurant_owner((storage.foldername(name))[1]::uuid)
      or public.user_is_order_customer((storage.foldername(name))[1]::uuid)
      or public.is_admin()
    )
  );

drop policy if exists "delivery_proof_insert_authorized" on storage.objects;
create policy "delivery_proof_insert_authorized"
  on storage.objects for insert
  with check (
    bucket_id = 'delivery-proofs'
    and (
      public.user_is_assigned_driver((storage.foldername(name))[1]::uuid)
      or public.is_admin()
    )
  );

drop policy if exists "delivery_proof_update_authorized" on storage.objects;
create policy "delivery_proof_update_authorized"
  on storage.objects for update
  using (
    bucket_id = 'delivery-proofs'
    and (
      public.user_is_assigned_driver((storage.foldername(name))[1]::uuid)
      or public.is_admin()
    )
  );

drop policy if exists "delivery_proof_delete_authorized" on storage.objects;
create policy "delivery_proof_delete_authorized"
  on storage.objects for delete
  using (
    bucket_id = 'delivery-proofs'
    and (
      public.user_is_assigned_driver((storage.foldername(name))[1]::uuid)
      or public.is_admin()
    )
  );

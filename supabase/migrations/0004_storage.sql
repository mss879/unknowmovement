-- ===================================================================
-- 0004 — Storage buckets
--
--   product-images : PUBLIC. Product gallery photos (max 4 per product).
--                    Public because they are rendered by <Image> on every
--                    storefront page and must be CDN-cacheable.
--
--   payment-slips  : PRIVATE. Bank transfer receipts uploaded by
--                    customers. These are financial documents belonging to
--                    a named person — never public. The admin panel views
--                    them through short-lived signed URLs.
--
-- Uploads from the app go through Server Actions using the service role,
-- which bypasses RLS. The policies below are the second line of defence
-- for anything that reaches storage with the anon key.
-- ===================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'payment-slips',
  'payment-slips',
  false,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- -------------------------------------------------------------------
-- product-images
-- -------------------------------------------------------------------
drop policy if exists "public reads product images" on storage.objects;
create policy "public reads product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-images');

drop policy if exists "admins upload product images" on storage.objects;
create policy "admins upload product images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admins update product images" on storage.objects;
create policy "admins update product images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "admins delete product images" on storage.objects;
create policy "admins delete product images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- -------------------------------------------------------------------
-- payment-slips — admins only. Customers never read this bucket back;
-- their upload is proxied by a Server Action.
-- -------------------------------------------------------------------
drop policy if exists "admins read payment slips" on storage.objects;
create policy "admins read payment slips"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'payment-slips' and public.is_admin());

drop policy if exists "admins delete payment slips" on storage.objects;
create policy "admins delete payment slips"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'payment-slips' and public.is_admin());

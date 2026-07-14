-- ===================================================================
-- 0003 — Products, images and size variants
--
-- Money is stored as integer cents (LKR). Rs. 24,500.00 => 2450000.
-- Never floats: 0.1 + 0.2 has no place in an order total.
-- ===================================================================

do $$ begin
  create type public.product_gender as enum ('men', 'women', 'unisex');
exception when duplicate_object then null; end $$;

-- Merchandising label shown on the card ("Limited Drop" / "Coming Soon").
do $$ begin
  create type public.product_status as enum ('drop', 'core', 'coming-soon');
exception when duplicate_object then null; end $$;

-- Publication state. Separate from status on purpose: a product can be a
-- 'drop' that is still a 'draft' and therefore invisible to shoppers.
do $$ begin
  create type public.product_visibility as enum ('draft', 'published', 'archived');
exception when duplicate_object then null; end $$;

-- -------------------------------------------------------------------
-- Products
-- -------------------------------------------------------------------
create table if not exists public.products (
  id                     uuid primary key default gen_random_uuid(),
  slug                   text not null unique,
  name                   text not null,
  gender                 public.product_gender not null default 'unisex',
  category_id            uuid references public.categories (id) on delete restrict,

  price_cents            integer not null default 0 check (price_cents >= 0),
  -- Optional "was" price for sale display. Must beat the live price or
  -- it is a lie, so the check enforces that rather than the UI.
  compare_at_price_cents integer check (compare_at_price_cents is null or compare_at_price_cents > price_cents),

  colorway               text,
  status                 public.product_status not null default 'core',
  visibility             public.product_visibility not null default 'draft',
  drop_tag               text,

  -- One-line PDP top line. Plain text, no markup.
  tagline                text,
  -- The rich text description from the admin editor. Sanitised
  -- server-side on write (lib/sanitize.ts) — never trust it raw.
  description_html       text,

  -- Below-fold accordion rows. Plain text.
  detail_fit             text,
  detail_fabric          text,
  detail_construction    text,
  detail_care            text,

  is_featured            boolean not null default false,
  sort_order             integer not null default 0,

  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),

  constraint products_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

comment on table public.products is 'Storefront catalog. Public reads are limited to visibility = published.';
comment on column public.products.price_cents is 'LKR in integer cents. Rs. 24,500.00 = 2450000.';
comment on column public.products.description_html is 'Sanitised HTML from the admin rich text editor.';

create index if not exists products_visibility_idx  on public.products (visibility);
create index if not exists products_gender_idx      on public.products (gender);
create index if not exists products_category_idx    on public.products (category_id);
create index if not exists products_sort_idx        on public.products (sort_order, created_at desc);

-- Backs /search. pg_trgm gives useful partial matches ("jers" -> Jersey)
-- that plain full-text search misses.
create extension if not exists pg_trgm;
create index if not exists products_search_idx
  on public.products using gin ((name || ' ' || coalesce(tagline, '') || ' ' || coalesce(colorway, '')) gin_trgm_ops);

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- -------------------------------------------------------------------
-- Images — up to 4 per product (admin UI enforces it too; this is the
-- backstop that survives a direct API call).
-- -------------------------------------------------------------------
create table if not exists public.product_images (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products (id) on delete cascade,
  url          text not null,
  -- Path inside the storage bucket, so deleting a row can delete the
  -- underlying object too. Null for the seeded /public/images assets.
  storage_path text,
  alt          text,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now()
);

comment on table public.product_images is 'Gallery images. Maximum 4 per product, enforced by trigger.';

create index if not exists product_images_product_idx
  on public.product_images (product_id, sort_order);

create or replace function public.enforce_max_product_images()
returns trigger
language plpgsql
as $$
declare
  image_count integer;
begin
  select count(*) into image_count
  from public.product_images
  where product_id = new.product_id;

  if image_count >= 4 then
    raise exception 'A product can have at most 4 images (product_id %).', new.product_id
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

drop trigger if exists product_images_max_4 on public.product_images;
create trigger product_images_max_4
  before insert on public.product_images
  for each row execute function public.enforce_max_product_images();

-- -------------------------------------------------------------------
-- Variants — one row per purchasable size.
-- -------------------------------------------------------------------
create table if not exists public.product_variants (
  id             uuid primary key default gen_random_uuid(),
  product_id     uuid not null references public.products (id) on delete cascade,
  size           text not null,
  sku            text unique,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),

  unique (product_id, size)
);

comment on table public.product_variants is 'Purchasable sizes. stock_quantity is decremented atomically by public.create_order().';

create index if not exists product_variants_product_idx
  on public.product_variants (product_id, sort_order);

drop trigger if exists product_variants_set_updated_at on public.product_variants;
create trigger product_variants_set_updated_at
  before update on public.product_variants
  for each row execute function public.set_updated_at();

-- -------------------------------------------------------------------
-- RLS — the public may read published products and their children only.
-- -------------------------------------------------------------------
alter table public.products         enable row level security;
alter table public.product_images   enable row level security;
alter table public.product_variants enable row level security;

drop policy if exists "public reads published products" on public.products;
create policy "public reads published products"
  on public.products for select
  to anon, authenticated
  using (visibility = 'published');

drop policy if exists "admins read all products" on public.products;
create policy "admins read all products"
  on public.products for select
  to authenticated
  using (public.is_admin());

drop policy if exists "admins write products" on public.products;
create policy "admins write products"
  on public.products for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "public reads published product images" on public.product_images;
create policy "public reads published product images"
  on public.product_images for select
  to anon, authenticated
  using (exists (
    select 1 from public.products p
    where p.id = product_images.product_id
      and p.visibility = 'published'
  ));

drop policy if exists "admins write product images" on public.product_images;
create policy "admins write product images"
  on public.product_images for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "public reads published product variants" on public.product_variants;
create policy "public reads published product variants"
  on public.product_variants for select
  to anon, authenticated
  using (exists (
    select 1 from public.products p
    where p.id = product_variants.product_id
      and p.visibility = 'published'
  ));

drop policy if exists "admins write product variants" on public.product_variants;
create policy "admins write product variants"
  on public.product_variants for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

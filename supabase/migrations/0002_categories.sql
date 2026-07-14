-- ===================================================================
-- 0002 — Categories
--
-- Drives /categories, /category/[slug] and the filter chips on
-- /men and /women. Editable at /admin/categories.
-- ===================================================================

create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  description text,
  image_url   text,
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  -- Slugs end up in URLs, so keep them URL-safe at the source rather
  -- than trusting whatever the admin form sends.
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

comment on table public.categories is 'Product categories. Public reads are limited to is_active = true.';

create index if not exists categories_active_sort_idx
  on public.categories (is_active, sort_order, name);

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- -------------------------------------------------------------------
-- RLS
-- -------------------------------------------------------------------
alter table public.categories enable row level security;

drop policy if exists "public reads active categories" on public.categories;
create policy "public reads active categories"
  on public.categories for select
  to anon, authenticated
  using (is_active = true);

drop policy if exists "admins read all categories" on public.categories;
create policy "admins read all categories"
  on public.categories for select
  to authenticated
  using (public.is_admin());

drop policy if exists "admins write categories" on public.categories;
create policy "admins write categories"
  on public.categories for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

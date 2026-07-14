-- ===================================================================
-- 0007 — Drop list subscribers
--
-- Backs the footer signup and the /drops "join the drop list" form.
-- Writes go through a Server Action with the service role, so there is
-- deliberately no anon INSERT policy: an open insert endpoint on the
-- anon key is a spam magnet.
-- ===================================================================

create table if not exists public.subscribers (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,
  -- Where they signed up from: 'footer', 'drops', 'product-notify'.
  source        text,
  -- Set when a 'coming-soon' product notify request came in, so you can
  -- mail the right people when that product lands.
  product_slug  text,
  is_subscribed boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  constraint subscribers_email_format check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

comment on table public.subscribers is 'Drop list emails. Insert via Server Action (service role) only.';

create index if not exists subscribers_created_idx on public.subscribers (created_at desc);

drop trigger if exists subscribers_set_updated_at on public.subscribers;
create trigger subscribers_set_updated_at
  before update on public.subscribers
  for each row execute function public.set_updated_at();

alter table public.subscribers enable row level security;

drop policy if exists "admins manage subscribers" on public.subscribers;
create policy "admins manage subscribers"
  on public.subscribers for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

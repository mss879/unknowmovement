-- ===================================================================
-- 0005 — Store settings
--
-- Two tables, split by who is allowed to read them:
--
--   settings         — shipping rates, payment toggles, announcement bar,
--                      contact details. Public: the storefront renders
--                      these on every page.
--
--   payment_settings — bank transfer account details. Admin only. These
--                      are surfaced to a customer only after they have
--                      placed a bank transfer order (on their order page
--                      and in their email), never to anonymous browsers.
--
-- Both are single-row tables: `id boolean primary key check (id)` allows
-- exactly one row, with `true` as the only legal key.
-- ===================================================================

create table if not exists public.settings (
  id                            boolean primary key default true check (id),

  -- Shipping. Integer cents, LKR.
  shipping_flat_cents           integer not null default 45000 check (shipping_flat_cents >= 0),
  free_shipping_threshold_cents integer check (free_shipping_threshold_cents >= 0),

  -- Payment methods offered at checkout.
  cod_enabled                   boolean not null default true,
  bank_transfer_enabled         boolean not null default true,

  -- Announcement bar (the thin black strip above the header).
  announcement_text             text,
  announcement_href             text,
  announcement_enabled          boolean not null default true,

  -- Contact details shown in the footer and on /contact.
  contact_email                 text,
  contact_phone                 text,
  instagram_url                 text,

  updated_at                    timestamptz not null default now()
);

comment on table public.settings is 'Single-row store configuration. Publicly readable.';
comment on column public.settings.free_shipping_threshold_cents is
  'Order subtotal at or above which shipping is free. NULL disables free shipping.';

drop trigger if exists settings_set_updated_at on public.settings;
create trigger settings_set_updated_at
  before update on public.settings
  for each row execute function public.set_updated_at();

-- Seed the single row with sensible Sri Lanka defaults:
-- Rs. 450 flat shipping, free over Rs. 15,000.
insert into public.settings (
  id, shipping_flat_cents, free_shipping_threshold_cents,
  announcement_text, announcement_href,
  contact_email, instagram_url
)
values (
  true, 45000, 1500000,
  'DROP 01 — FIRST LIGHT · EARLY ACCESS SOON · JOIN THE DROP LIST',
  '/drops',
  'hello@unknownmovement.cc',
  'https://instagram.com'
)
on conflict (id) do nothing;

alter table public.settings enable row level security;

drop policy if exists "public reads settings" on public.settings;
create policy "public reads settings"
  on public.settings for select
  to anon, authenticated
  using (true);

drop policy if exists "admins write settings" on public.settings;
create policy "admins write settings"
  on public.settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -------------------------------------------------------------------
-- Bank transfer details — admin only.
-- -------------------------------------------------------------------
create table if not exists public.payment_settings (
  id                  boolean primary key default true check (id),
  bank_name           text,
  bank_branch         text,
  account_name        text,
  account_number      text,
  -- Free text shown under the account details, e.g. "Please use your
  -- order number as the payment reference."
  transfer_note       text,
  -- Hours before an unpaid bank transfer order is considered stale.
  -- Displayed to the customer as a deadline.
  payment_window_hours integer not null default 48 check (payment_window_hours > 0),
  updated_at          timestamptz not null default now()
);

comment on table public.payment_settings is
  'Bank transfer account details. Admin-only: never expose to the anon role.';

drop trigger if exists payment_settings_set_updated_at on public.payment_settings;
create trigger payment_settings_set_updated_at
  before update on public.payment_settings
  for each row execute function public.set_updated_at();

insert into public.payment_settings (id, transfer_note)
values (true, 'Please use your order number as the payment reference, then upload your receipt on the order page.')
on conflict (id) do nothing;

alter table public.payment_settings enable row level security;

-- No anon policy at all. Admins read/write through the panel; the order
-- confirmation page reads it server-side with the service role.
drop policy if exists "admins manage payment settings" on public.payment_settings;
create policy "admins manage payment settings"
  on public.payment_settings for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

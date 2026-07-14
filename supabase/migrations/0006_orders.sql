-- ===================================================================
-- 0006 — Orders, order items, and atomic order placement
--
-- Payment methods are cash on delivery and bank transfer only. No card
-- data is captured, stored, or transmitted by this application.
--
-- The important part of this file is public.create_order(): it is the
-- ONLY way an order is created. It re-reads every price from the
-- database, locks each variant row, and decrements stock in the same
-- transaction that writes the order. The browser's idea of the price is
-- never trusted, and two shoppers racing for the last item cannot both
-- win.
-- ===================================================================

do $$ begin
  create type public.order_status as enum (
    'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_method as enum ('cod', 'bank_transfer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum (
    'pending', 'awaiting_verification', 'paid', 'failed', 'refunded'
  );
exception when duplicate_object then null; end $$;

-- Human-facing order numbers: UM-2607-1001. A sequence (not a count)
-- so numbers never collide or get reused after a deletion.
create sequence if not exists public.order_number_seq start 1001;

-- -------------------------------------------------------------------
-- Orders
-- -------------------------------------------------------------------
create table if not exists public.orders (
  id                    uuid primary key default gen_random_uuid(),
  order_number          text not null unique,

  -- Unguessable key for the guest order page. Guest checkout has no
  -- login, so this token is what proves "this is my order" from the
  -- confirmation link. 256 bits from two v4 UUIDs.
  access_token          text not null unique,

  status                public.order_status  not null default 'pending',
  payment_method        public.payment_method not null,
  payment_status        public.payment_status not null default 'pending',

  customer_name         text not null,
  customer_email        text not null,
  customer_phone        text not null,

  shipping_line1        text not null,
  shipping_line2        text,
  shipping_city         text not null,
  shipping_district     text not null,
  shipping_postal_code  text,
  shipping_country      text not null default 'LK',

  customer_note         text,
  admin_note            text,

  -- All integer cents, LKR. Written by create_order() from DB prices.
  subtotal_cents        integer not null default 0 check (subtotal_cents >= 0),
  shipping_cents        integer not null default 0 check (shipping_cents >= 0),
  total_cents           integer not null default 0 check (total_cents >= 0),
  currency              text not null default 'LKR',

  -- Bank transfer receipt in the private payment-slips bucket.
  payment_slip_path     text,
  payment_slip_uploaded_at timestamptz,

  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

comment on table public.orders is
  'Guest orders. No public RLS policy: reads are proxied by Server Actions that verify order_number + email, or the access_token.';

create index if not exists orders_created_idx  on public.orders (created_at desc);
create index if not exists orders_status_idx   on public.orders (status);
create index if not exists orders_email_idx    on public.orders (lower(customer_email));
create index if not exists orders_number_idx   on public.orders (order_number);

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- -------------------------------------------------------------------
-- Order items
--
-- Every customer-visible field is SNAPSHOTTED at purchase time. When the
-- admin renames a product or changes its price next month, this order
-- must still show what was actually bought for what was actually paid.
-- That is why product_id is ON DELETE SET NULL rather than CASCADE:
-- deleting a product must never delete financial history.
-- -------------------------------------------------------------------
create table if not exists public.order_items (
  id               uuid primary key default gen_random_uuid(),
  order_id         uuid not null references public.orders (id) on delete cascade,
  product_id       uuid references public.products (id) on delete set null,
  variant_id       uuid references public.product_variants (id) on delete set null,

  product_name     text not null,
  product_slug     text not null,
  size             text,
  image_url        text,

  unit_price_cents integer not null check (unit_price_cents >= 0),
  quantity         integer not null check (quantity > 0),
  line_total_cents integer not null check (line_total_cents >= 0),

  created_at       timestamptz not null default now()
);

create index if not exists order_items_order_idx on public.order_items (order_id);

-- -------------------------------------------------------------------
-- RLS — no anon policies. Guests reach their order through a Server
-- Action; admins through the panel.
-- -------------------------------------------------------------------
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "admins manage orders" on public.orders;
create policy "admins manage orders"
  on public.orders for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admins manage order items" on public.order_items;
create policy "admins manage order items"
  on public.order_items for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ===================================================================
-- create_order — the single, atomic entry point for placing an order.
-- ===================================================================
create or replace function public.create_order(
  p_customer_name        text,
  p_customer_email       text,
  p_customer_phone       text,
  p_shipping_line1       text,
  p_shipping_line2       text,
  p_shipping_city        text,
  p_shipping_district    text,
  p_shipping_postal_code text,
  p_payment_method       public.payment_method,
  p_customer_note        text,
  p_items                jsonb   -- [{ "variant_id": uuid, "quantity": int }, ...]
)
returns table (
  order_id       uuid,
  order_number   text,
  access_token   text,
  subtotal_cents integer,
  shipping_cents integer,
  total_cents    integer
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id     uuid;
  v_order_number text;
  v_access_token text;
  v_subtotal     integer := 0;
  v_shipping     integer := 0;
  v_settings     public.settings%rowtype;
  v_item         jsonb;
  v_variant_id   uuid;
  v_qty          integer;
  v_row          record;
  v_image        text;
  v_count        integer := 0;
begin
  -- ---- validate the envelope ---------------------------------------
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your basket is empty.' using errcode = '22023';
  end if;

  if coalesce(btrim(p_customer_name), '') = '' then
    raise exception 'Full name is required.' using errcode = '22023';
  end if;

  if coalesce(btrim(p_customer_email), '') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'A valid email address is required.' using errcode = '22023';
  end if;

  if coalesce(btrim(p_customer_phone), '') = '' then
    raise exception 'A phone number is required for delivery.' using errcode = '22023';
  end if;

  if coalesce(btrim(p_shipping_line1), '') = ''
     or coalesce(btrim(p_shipping_city), '') = ''
     or coalesce(btrim(p_shipping_district), '') = '' then
    raise exception 'A complete delivery address is required.' using errcode = '22023';
  end if;

  select * into v_settings from public.settings where id = true;

  -- Respect the payment methods the admin has actually switched on.
  if p_payment_method = 'cod' and not coalesce(v_settings.cod_enabled, true) then
    raise exception 'Cash on delivery is not available right now.' using errcode = '22023';
  end if;
  if p_payment_method = 'bank_transfer' and not coalesce(v_settings.bank_transfer_enabled, true) then
    raise exception 'Bank transfer is not available right now.' using errcode = '22023';
  end if;

  -- ---- create the order shell so items have a parent ---------------
  v_order_number := 'UM-' || to_char(now(), 'YYMM') || '-' ||
                    lpad(nextval('public.order_number_seq')::text, 4, '0');
  v_access_token := replace(gen_random_uuid()::text, '-', '') ||
                    replace(gen_random_uuid()::text, '-', '');

  insert into public.orders (
    order_number, access_token, payment_method,
    customer_name, customer_email, customer_phone,
    shipping_line1, shipping_line2, shipping_city,
    shipping_district, shipping_postal_code, customer_note,
    payment_status
  )
  values (
    v_order_number, v_access_token, p_payment_method,
    btrim(p_customer_name), lower(btrim(p_customer_email)), btrim(p_customer_phone),
    btrim(p_shipping_line1), nullif(btrim(coalesce(p_shipping_line2, '')), ''), btrim(p_shipping_city),
    btrim(p_shipping_district), nullif(btrim(coalesce(p_shipping_postal_code, '')), ''),
    nullif(btrim(coalesce(p_customer_note, '')), ''),
    case when p_payment_method = 'bank_transfer' then 'pending'::public.payment_status
         else 'pending'::public.payment_status end
  )
  returning id into v_order_id;

  -- ---- price and reserve every line --------------------------------
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_variant_id := (v_item->>'variant_id')::uuid;
    v_qty        := (v_item->>'quantity')::integer;

    if v_qty is null or v_qty < 1 then
      raise exception 'Invalid quantity for one of your items.' using errcode = '22023';
    end if;
    if v_qty > 20 then
      raise exception 'Maximum 20 of any one size per order.' using errcode = '22023';
    end if;

    -- FOR UPDATE OF v locks just this variant row for the rest of the
    -- transaction. A concurrent create_order() for the same size blocks
    -- here and then re-reads the decremented stock, so the last item can
    -- only be sold once.
    select v.id           as variant_id,
           v.size         as size,
           v.stock_quantity as stock_quantity,
           p.id           as product_id,
           p.name         as name,
           p.slug         as slug,
           p.price_cents  as price_cents,
           p.visibility   as visibility,
           p.status       as status
    into v_row
    from public.product_variants v
    join public.products p on p.id = v.product_id
    where v.id = v_variant_id
    for update of v;

    if not found then
      raise exception 'One of the items in your basket is no longer available.' using errcode = '22023';
    end if;

    if v_row.visibility <> 'published' then
      raise exception '% is no longer available.', v_row.name using errcode = '22023';
    end if;

    if v_row.status = 'coming-soon' then
      raise exception '% has not been released yet.', v_row.name using errcode = '22023';
    end if;

    if v_row.stock_quantity < v_qty then
      if v_row.stock_quantity = 0 then
        raise exception '% (size %) has sold out.', v_row.name, v_row.size using errcode = '22023';
      else
        raise exception 'Only % left of % (size %).', v_row.stock_quantity, v_row.name, v_row.size using errcode = '22023';
      end if;
    end if;

    update public.product_variants
    set stock_quantity = stock_quantity - v_qty
    where id = v_variant_id;

    select url into v_image
    from public.product_images
    where product_id = v_row.product_id
    order by sort_order, created_at
    limit 1;

    insert into public.order_items (
      order_id, product_id, variant_id,
      product_name, product_slug, size, image_url,
      unit_price_cents, quantity, line_total_cents
    )
    values (
      v_order_id, v_row.product_id, v_variant_id,
      v_row.name, v_row.slug, v_row.size, v_image,
      v_row.price_cents, v_qty, v_row.price_cents * v_qty
    );

    v_subtotal := v_subtotal + (v_row.price_cents * v_qty);
    v_count := v_count + 1;
  end loop;

  if v_count = 0 then
    raise exception 'Your basket is empty.' using errcode = '22023';
  end if;

  -- ---- shipping ----------------------------------------------------
  v_shipping := coalesce(v_settings.shipping_flat_cents, 0);
  if v_settings.free_shipping_threshold_cents is not null
     and v_subtotal >= v_settings.free_shipping_threshold_cents then
    v_shipping := 0;
  end if;

  update public.orders
  set subtotal_cents = v_subtotal,
      shipping_cents = v_shipping,
      total_cents    = v_subtotal + v_shipping
  where id = v_order_id;

  return query
  select v_order_id, v_order_number, v_access_token,
         v_subtotal, v_shipping, v_subtotal + v_shipping;
end;
$$;

comment on function public.create_order is
  'Atomically prices, reserves stock for, and writes an order. Prices come from the products table, never from the client.';

-- Only the service role may place orders — the app calls this from a
-- Server Action, which is where validation and rate limiting live.
revoke all on function public.create_order(text, text, text, text, text, text, text, text, public.payment_method, text, jsonb) from public;
revoke all on function public.create_order(text, text, text, text, text, text, text, text, public.payment_method, text, jsonb) from anon;
revoke all on function public.create_order(text, text, text, text, text, text, text, text, public.payment_method, text, jsonb) from authenticated;

-- ===================================================================
-- restock_order — returns reserved stock when an order is cancelled.
-- ===================================================================
create or replace function public.restock_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item record;
begin
  for v_item in
    select variant_id, quantity
    from public.order_items
    where order_id = p_order_id and variant_id is not null
  loop
    update public.product_variants
    set stock_quantity = stock_quantity + v_item.quantity
    where id = v_item.variant_id;
  end loop;
end;
$$;

revoke all on function public.restock_order(uuid) from public;
revoke all on function public.restock_order(uuid) from anon;
revoke all on function public.restock_order(uuid) from authenticated;

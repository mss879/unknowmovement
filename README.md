# Unknown Movement — Storefront

Premium, image-first storefront for **Unknown Movement**, a cycling/endurance
apparel brand. Built to the _Website Redesign Brief V2_ (see `brief/`): minimal,
monochrome, restrained, commerce-first. ASSOS / Pedal Mafia UX behaviour — not
their visual design.

Full store: catalog, basket, checkout, orders, and an admin CMS. Payment is
**cash on delivery** and **bank transfer** only — no card data is ever captured,
stored, or transmitted by this application. Prices are Sri Lankan Rupees;
delivery is within Sri Lanka.

## Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript** · **Tailwind CSS v4**
- **Supabase** — Postgres, Auth (admin only), Storage
- **Tiptap** — rich text editor for product descriptions
- **Resend** — order emails (optional; the store works without it)
- Fonts: **Josefin Sans** (display/UI) + **IBM Plex Mono** (technical labels)

---

## Setup

### 1. Install

```bash
npm install
```

### 2. Create the Supabase project

Go to [supabase.com](https://supabase.com) → New project. Pick a region close to
your customers (Singapore or Mumbai for Sri Lanka).

### 3. Add your keys

```bash
cp .env.example .env.local
```

Fill in `.env.local` from **Supabase → Project Settings → API**. Every key is
documented in `.env.example`. The three that matter to start:

| Key | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project Settings → API → anon / publishable |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API → service_role (**secret**) |

> `.env.local` is gitignored and must never be committed. The `service_role`
> key bypasses all security rules — treat it like a password.

Restart `npm run dev` after editing env files; Next only reads them at boot.

### 4. Run the migrations

In **Supabase → SQL Editor**, run each file in `supabase/migrations/` **in
numerical order**, one at a time:

| File | What it creates |
| --- | --- |
| `0001_admin_and_helpers.sql` | Admin allow-list, `is_admin()`, shared triggers |
| `0002_categories.sql` | Categories |
| `0003_products.sql` | Products, images (max 4), size variants |
| `0004_storage.sql` | `product-images` (public) + `payment-slips` (private) buckets |
| `0005_settings.sql` | Store settings + bank transfer details |
| `0006_orders.sql` | Orders, order items, `create_order()`, `restock_order()` |
| `0007_subscribers.sql` | Drop list |
| `0008_seed_catalog.sql` | The 7 categories + 15 products, priced in LKR |

Every file is idempotent — re-running one changes nothing. `0008` is optional:
skip it if you'd rather start with an empty catalog.

### 5. Create your admin account

1. **Supabase → Authentication → Users → Add user.** Use your email and a strong
   password. Tick **Auto Confirm User**.
2. **SQL Editor:**
   ```sql
   select public.promote_to_admin('you@your-domain.com');
   ```
3. Sign in at [/admin/login](http://localhost:3000/admin/login).

Signing in is not enough on its own — without a row in `admin_users` the account
is rejected and signed straight back out.

### 6. Run it

```bash
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
```

The site builds and runs without Supabase keys — the catalog is simply empty and
a warning is logged. That is deliberate, so a fresh clone never hard-fails.

---

## Managing the store

Everything below is editable at `/admin` — no code changes, no redeploy.

| Page | What you control |
| --- | --- |
| `/admin` | Orders today/month, revenue, low stock, pending payments |
| `/admin/orders` | Every order. Update status, verify bank transfers, view receipts |
| `/admin/products` | Full CRUD. Up to 4 images, rich text description, sizes + stock |
| `/admin/categories` | Categories — these drive the menus, `/categories`, and the filters |
| `/admin/subscribers` | Drop list emails |
| `/admin/settings` | Shipping rates, payment methods, announcement bar, bank details |

**Publishing:** a product is only visible once its **Visibility** is
`Published`. Drafts and archived products are invisible to shoppers and cannot
be bought even by direct link.

**Stock:** decrements automatically when an order is placed, and is returned
automatically if you cancel or refund that order.

**Bank details** (`/admin/settings`) are shown only to customers who chose bank
transfer, after they order — never to anonymous visitors.

---

## How it fits together

```
app/
  (shop)/          storefront — announcement bar, header, footer, smooth scroll
  admin/           CMS — its own chrome, no storefront furniture
  layout.tsx       document shell + CartProvider only
lib/
  db.ts            public catalog reads (cached + tagged)
  admin-db.ts      admin reads (service role, uncached)
  orders.ts        order reads (token- or email-gated)
  actions/         all writes — every one starts with auth + zod
  cache.ts         cache tags and invalidation
  types.ts         view models (client-safe)
  supabase/        clients: public / server / admin
supabase/migrations/   the schema, one file per feature
```

### The rules worth knowing before you change anything

**Money is integer cents.** `Rs. 24,500.00` is `2450000`. It is divided by 100
exactly once, in `formatPrice()`, at the moment of display. Never store floats.

**The browser never sets a price.** Checkout posts only `variant_id` and
`quantity`. `public.create_order()` re-reads every price from the `products`
table, locks each variant row, checks stock, computes shipping, and writes the
order — all in one transaction. A tampered basket in localStorage buys nothing
at a discount, and two shoppers racing for the last item cannot both win.

**Rich text is sanitised on write, not read.** `lib/sanitize.ts` runs in the
product action against a narrow allow-list. That's why the product page can
render it with `dangerouslySetInnerHTML`. If you add another write path to
`products.description_html`, it must sanitise too.

**Server Actions are public POST endpoints.** Every admin action calls
`assertAdmin()` itself. A form only an admin can see proves nothing about who is
calling the action behind it. `proxy.ts` redirects unauthenticated visitors away
from `/admin`, but that is a convenience, not the security boundary.

**Order history is immutable.** `order_items` snapshots the name, price, size
and image at purchase time, and `product_id` is `ON DELETE SET NULL`. Renaming,
repricing, or deleting a product never rewrites what someone already bought.

**Row Level Security is on for every table.** Anonymous visitors can read
published products, active categories, and public settings — and nothing else.
Orders, subscribers, bank details, and the admin list return zero rows to them.

---

## Deploying

1. Push to GitHub, import the repo in [Vercel](https://vercel.com).
2. Add every variable from `.env.example` to the Vercel project.
3. Set `NEXT_PUBLIC_SITE_URL` to your real domain (no trailing slash) — canonical
   URLs, the sitemap, and order email links all read it.
4. In **Supabase → Authentication → URL Configuration**, set the Site URL to the
   same domain.
5. For order emails: verify your sending domain in [Resend](https://resend.com),
   then set `RESEND_API_KEY`, `ORDER_EMAIL_FROM`, `ORDER_NOTIFICATION_EMAIL`.
   Without them, orders still work — the site just skips sending mail.

### Before you take real money

- [ ] Fill in the real bank details at `/admin/settings`.
- [ ] Set the real shipping rate and free-shipping threshold.
- [ ] Have a lawyer read `/policies/*` — they are sensible drafts, not legal advice.
- [ ] Place one test order end-to-end, both COD and bank transfer.
- [ ] Confirm the order email arrives, then cancel the test order and check stock returns.

# Unknown Movement — Storefront (Frontend)

Premium, image-first storefront for **Unknown Movement**, a cycling/endurance
apparel brand. Built to the _Website Redesign Brief V2_ (see `brief/`): minimal,
monochrome, restrained, commerce-first. ASSOS / Pedal Mafia UX behaviour — not
their visual design.

> **Status:** Frontend only. All product/nav/journal content is mock data in
> `lib/`. Imagery is grayscale placeholders. The backend (cart, checkout,
> drop-list capture, CMS) is the next phase — integration points are noted below.

## Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript**
- **Tailwind CSS v4** (tokens defined in `app/globals.css` via `@theme`)
- Fonts: **Archivo** (display/UI) + **IBM Plex Mono** (technical labels) via `next/font`

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Routes

| Route              | Purpose                                                        |
| ------------------ | -------------------------------------------------------------- |
| `/`                | Homepage — 9 sequenced visual sections (brief §4)              |
| `/men`, `/women`   | Collection pages — category filters + product grid **w/ price** |
| `/drops`           | Drop 01 story → product grid → limited-release rules           |
| `/journal`         | Editorial grid (not an SEO blog)                               |
| `/unknown-hour`    | The ritual; endurance extensions shown quietly, cycling leads  |
| `/product/[slug]`  | PDP — gallery + sticky purchase panel + details accordion      |

## Structure

```
app/                     # routes (server components)
components/
  layout/                # AnnouncementBar, Header (mega-menu + mobile drawer), Footer
  home/                  # the 9 homepage sections
  collection/            # shared Men/Women collection view
  product/               # PDP gallery, purchase panel, details accordion
  ui/                    # Button, ProductCard, CategoryTile, icons, Reveal, …
  brand/                 # Logo mark
lib/
  catalog.ts             # products + journal + selectors  ← swap for backend
  site.ts                # nav, mega-menu, announcement, footer
  images.ts              # placeholder image helper        ← swap for CDN
brief/                   # the client brief (docx)
```

## Design rules honoured (from the brief)

- **Pricing:** homepage teasers show name/tag/status/CTA but **never a price**
  (`ProductCard variant="teaser"`). Prices appear only on collection pages, the
  PDP, and inside the drop. See `formatPrice` usage.
- **Nav:** commerce-first — `NEW / MEN / WOMEN / DROPS / JOURNAL` + search/account/cart.
  No "Craft / Philosophy / Manual" labels. Thin clickable announcement bar.
- **Header:** transparent over the homepage hero, turns solid on scroll; slim.
- **Women:** a shop path first, developed "independently, never adapted."
- **Visual system:** black/white/off-white/stone/grey, one warm "dawn" accent
  (`--color-ember`) used sparingly; uppercase mono labels; square-corner buttons;
  grayscale grain image treatment; subtle fade/zoom motion (respects reduced-motion).

## Backend integration points (next phase)

Everything the backend needs to replace is isolated:

1. **`lib/catalog.ts`** — replace the `products` / `journal` arrays (and keep the
   selector function signatures) with real data from your commerce/CMS source.
2. **`lib/images.ts`** — `placeholder()` returns picsum URLs today. Point it at the
   real image CDN; `next.config.ts` `images.remotePatterns` is where you allow the host.
3. **Cart / Add-to-Cart** — `components/product/PurchasePanel.tsx` holds local state
   only. Wire `onAction` to a cart context / API route.
4. **Drop-list signup** — forms in `components/home/DropSignup.tsx` and `Footer.tsx`
   are static; wire submission to an API route / ESP.
5. **Search & Account** — header icons are placeholders for search overlay / auth.

## Imagery note

Placeholders are grayscale [picsum](https://picsum.photos) photos so the whole site
reads as one quiet monochrome film. Per brief §11 Phase 4, replace with campaign
photography (dawn roads, motion blur, fabric close-ups). Only `lib/images.ts`
needs to change.

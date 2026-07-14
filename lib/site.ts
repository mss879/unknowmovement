/**
 * Site-level configuration.
 *
 * What lives here vs. in the database:
 *   - Here: structural things that only change when the code changes —
 *     brand name, route shapes, legal page list.
 *   - Database (`settings` table, edited at /admin/settings): anything the
 *     client should be able to change without a developer — announcement
 *     text, contact email, Instagram URL, shipping rates.
 *
 * The nav is built from live categories, so adding a category in the admin
 * panel puts it in the mega menu automatically.
 */

import type { Category } from "@/lib/types";

export const site = {
  name: "Unknown Movement",
  established: "EST 2025",
  tagline: "Less noise. More intent.",
  /** Fallbacks only — the live values come from the settings table. */
  email: "hello@unknownmovement.cc",
  instagram: "https://instagram.com",
};

/** Public origin, no trailing slash. Used for canonical URLs and emails. */
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export type MegaColumn = { title: string; links: { label: string; href: string }[] };
export type MegaFeature = { label: string; href: string; image: string };

export type NavItem = {
  label: string;
  href: string;
  columns?: MegaColumn[];
  featured?: MegaFeature[];
};

/** Legal + support pages. Single source of truth for the footer and sitemap. */
export const policyPages = [
  { slug: "shipping-policy", title: "Shipping Policy" },
  { slug: "refund-policy", title: "Refund & Returns Policy" },
  { slug: "privacy-policy", title: "Privacy Policy" },
  { slug: "terms-of-service", title: "Terms of Service" },
] as const;

export type PolicySlug = (typeof policyPages)[number]["slug"];

/**
 * Build the header nav from live categories.
 *
 * Splitting at 5 keeps the mega menu to two balanced columns however many
 * categories the client adds.
 */
export function buildNav(categories: Category[]): NavItem[] {
  const shopLinks = (base: string) =>
    categories.map((c) => ({ label: c.name, href: `${base}?category=${c.slug}` }));

  const columnsFor = (base: string, title: string): MegaColumn[] => {
    const links = shopLinks(base);
    return [
      {
        title,
        links: [{ label: `Shop All ${title.replace("Shop ", "")}`, href: base }, ...links.slice(0, 4)],
      },
      { title: "More", links: links.slice(4) },
    ].filter((c) => c.links.length > 0);
  };

  // The three image tiles beside the mega menu links. Categories without
  // an image are skipped rather than rendering an empty tile.
  const featuredFor = (base: string): MegaFeature[] =>
    categories
      .filter((c) => c.imageUrl)
      .slice(0, 3)
      .map((c) => ({
        label: c.name,
        href: `${base}?category=${c.slug}`,
        image: c.imageUrl as string,
      }));

  return [
    {
      label: "New",
      href: "/drops",
      columns: [
        {
          title: "Just In",
          links: [
            { label: "Drop 01 — First Light", href: "/drops" },
            { label: "New Arrivals", href: "/men" },
            { label: "Shop by Category", href: "/categories" },
            { label: "The Unknown Hour", href: "/unknown-hour" },
            { label: "Join Drop List", href: "/drops#join" },
          ],
        },
      ],
    },
    {
      label: "Men",
      href: "/men",
      columns: columnsFor("/men", "Shop Men"),
      featured: featuredFor("/men"),
    },
    {
      label: "Women",
      href: "/women",
      columns: columnsFor("/women", "Shop Women"),
      featured: featuredFor("/women"),
    },
    {
      label: "Drops",
      href: "/drops",
      columns: [
        {
          title: "Drops",
          links: [
            { label: "Current Drop", href: "/drops" },
            { label: "Coming Soon", href: "/drops#coming" },
            { label: "Shop by Category", href: "/categories" },
          ],
        },
      ],
    },
    {
      label: "Journal",
      href: "/journal",
      columns: [
        {
          title: "Journal",
          links: [
            { label: "Notes From The Road", href: "/journal" },
            { label: "Design Notes", href: "/journal" },
            { label: "Rider Stories", href: "/journal" },
            { label: "The Unknown Hour", href: "/unknown-hour" },
          ],
        },
      ],
    },
  ];
}

/** Footer columns. `World` links are static routes; `Shop` is category-driven. */
export function buildFooterColumns(categories: Category[]): MegaColumn[] {
  return [
    {
      title: "Shop",
      links: [
        { label: "Men", href: "/men" },
        { label: "Women", href: "/women" },
        { label: "Drops", href: "/drops" },
        ...categories.slice(0, 3).map((c) => ({ label: c.name, href: `/category/${c.slug}` })),
      ],
    },
    {
      title: "Help",
      links: [
        { label: "Contact", href: "/contact" },
        { label: "Track Your Order", href: "/order-lookup" },
        { label: "Fit Guide", href: "/fit-guide" },
        ...policyPages.map((p) => ({ label: p.title, href: `/policies/${p.slug}` })),
      ],
    },
  ];
}

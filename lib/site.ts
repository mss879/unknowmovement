/**
 * Site-level configuration: navigation, mega-menu, announcement, footer.
 * Kept declarative so the header renders from data and the backend can
 * later drive these from a CMS.
 */

export const site = {
  name: "Unknown Movement",
  established: "EST 2025",
  tagline: "Less noise. More intent.",
  email: "hello@unknownmovement.cc",
  instagram: "https://instagram.com",
};

export const announcement = {
  // Thin black bar, one clickable sentence (brief §3).
  text: "DROP 01 — FIRST LIGHT · EARLY ACCESS SOON · JOIN THE DROP LIST",
  href: "/drops",
};

export type MegaColumn = { title: string; links: { label: string; href: string }[] };
export type MegaFeature = { label: string; href: string; seed: string };

export type NavItem = {
  label: string;
  href: string;
  columns?: MegaColumn[];
  featured?: MegaFeature[];
};

// Simple, commerce-first nav (brief §3). No "Craft / Philosophy / Manual".
export const nav: NavItem[] = [
  {
    label: "New",
    href: "/drops",
    columns: [
      {
        title: "Just In",
        links: [
          { label: "Drop 01 — First Light", href: "/drops" },
          { label: "New Arrivals", href: "/men" },
          { label: "Best Sellers", href: "/men" },
          { label: "The Unknown Hour", href: "/unknown-hour" },
          { label: "Join Drop List", href: "/drops#join" },
        ],
      },
    ],
  },
  {
    label: "Men",
    href: "/men",
    columns: [
      {
        title: "Shop Men",
        links: [
          { label: "Shop All Men", href: "/men" },
          { label: "Jerseys", href: "/men?category=jerseys" },
          { label: "Bib Shorts", href: "/men?category=bib-shorts" },
          { label: "Base Layers", href: "/men?category=base-layers" },
          { label: "Gilets / Vests", href: "/men?category=gilets" },
        ],
      },
      {
        title: "More",
        links: [
          { label: "Socks", href: "/men?category=socks" },
          { label: "Caps", href: "/men?category=caps" },
          { label: "Accessories", href: "/men?category=accessories" },
        ],
      },
    ],
    featured: [
      { label: "First Light", href: "/drops", seed: "um-feat-firstlight" },
      { label: "Core Ride", href: "/men", seed: "um-feat-coreride" },
      { label: "Performance", href: "/men", seed: "um-feat-performance" },
    ],
  },
  {
    label: "Women",
    href: "/women",
    columns: [
      {
        title: "Shop Women",
        links: [
          { label: "Shop All Women", href: "/women" },
          { label: "Jerseys", href: "/women?category=jerseys" },
          { label: "Bib Shorts", href: "/women?category=bib-shorts" },
          { label: "Base Layers", href: "/women?category=base-layers" },
          { label: "Gilets / Vests", href: "/women?category=gilets" },
        ],
      },
      {
        title: "More",
        links: [
          { label: "Socks", href: "/women?category=socks" },
          { label: "Caps", href: "/women?category=caps" },
          { label: "Accessories", href: "/women?category=accessories" },
        ],
      },
    ],
    featured: [
      { label: "First Light Women", href: "/drops", seed: "um-feat-fl-women" },
      { label: "Core Ride", href: "/women", seed: "um-feat-coreride-w" },
      { label: "Performance", href: "/women", seed: "um-feat-performance-w" },
    ],
  },
  {
    label: "Drops",
    href: "/drops",
    columns: [
      {
        title: "Drops",
        links: [
          { label: "Current Drop", href: "/drops" },
          { label: "Drop Archive", href: "/drops#archive" },
          { label: "Coming Soon", href: "/drops#coming" },
          { label: "Limited Release Rules", href: "/drops#rules" },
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

export const footerColumns: MegaColumn[] = [
  {
    title: "Shop",
    links: [
      { label: "Men", href: "/men" },
      { label: "Women", href: "/women" },
      { label: "Drops", href: "/drops" },
      { label: "Journal", href: "/journal" },
    ],
  },
  {
    title: "World",
    links: [
      { label: "The Unknown Hour", href: "/unknown-hour" },
      { label: "Contact", href: "/journal" },
      { label: "Shipping & Returns", href: "/journal" },
      { label: "Fit Guide", href: "/journal" },
    ],
  },
];

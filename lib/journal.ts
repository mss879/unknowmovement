/**
 * Journal entries.
 *
 * Deliberately NOT in the database. The journal is editorial writing, not
 * inventory — it changes when someone writes something, not when stock
 * moves, and it has no checkout, pricing or RLS story. Moving it into the
 * CMS would be a separate decision with its own schema.
 *
 * Product data used to live alongside this in lib/catalog.ts; that file is
 * gone and products now come from Supabase (lib/db.ts).
 */

export type JournalEntry = {
  slug: string;
  kind: "Notes From The Road" | "Design Notes" | "Rider Stories";
  title: string;
  excerpt: string;
  seed: string;
};

export const journal: JournalEntry[] = [
  {
    slug: "the-hour-before",
    kind: "Notes From The Road",
    title: "The Hour Before",
    excerpt: "Why we ride into the dark, and what the road gives back at first light.",
    seed: "um-journal-1",
  },
  {
    slug: "one-block-for-women",
    kind: "Design Notes",
    title: "One Block, Built For Women",
    excerpt: "How the First Light women's fit was drawn from scratch — never scaled down.",
    seed: "um-journal-2",
  },
  {
    slug: "the-weight-of-a-seam",
    kind: "Design Notes",
    title: "The Weight Of A Seam",
    excerpt: "Bonded shoulders, laser hems, and the details you only feel at speed.",
    seed: "um-journal-3",
  },
  {
    slug: "riders-of-the-unknown-hour",
    kind: "Rider Stories",
    title: "Riders Of The Unknown Hour",
    excerpt: "Three riders on the ritual of leaving before the world is awake.",
    seed: "um-journal-4",
  },
];

import "server-only";

import { revalidateTag } from "next/cache";

/**
 * Cache tags and invalidation.
 *
 * The storefront's catalog reads are wrapped in unstable_cache with these
 * tags (lib/db.ts). Anything that mutates the catalog must invalidate the
 * matching tag, or the client edits a product and nothing changes on the
 * site until the 5-minute safety revalidate fires.
 *
 * Next 16 requires a cache-life profile on revalidateTag. 'max' gives
 * stale-while-revalidate with the longest stale window: the next visitor
 * gets the old page instantly while the new one builds behind them. For a
 * storefront that is the right trade — nobody should wait on a render
 * because an admin renamed a product.
 *
 * Admin pages are unaffected either way: they read through the service
 * role and use cookies(), so they are dynamic and always fresh.
 */
export const CACHE_TAGS = {
  products: "products",
  categories: "categories",
  settings: "settings",
} as const;

export function revalidateProducts(): void {
  revalidateTag(CACHE_TAGS.products, "max");
}

export function revalidateCategories(): void {
  // Categories appear inside every product card's meta line, so a rename
  // has to flush both.
  revalidateTag(CACHE_TAGS.categories, "max");
  revalidateTag(CACHE_TAGS.products, "max");
}

export function revalidateSettings(): void {
  revalidateTag(CACHE_TAGS.settings, "max");
}

import "server-only";

import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { warnUnconfigured } from "@/lib/supabase/env";
import { CACHE_TAGS } from "@/lib/cache";
import type { Category, Product, StoreSettings } from "@/lib/types";
import type {
  CategoryRow,
  ProductImageRow,
  ProductRow,
  ProductVariantRow,
  SettingsRow,
} from "@/lib/supabase/types";

/**
 * Public catalog reads.
 *
 * Every query is wrapped in unstable_cache with a tag, so the admin panel
 * can call revalidateTag() after an edit and the storefront updates
 * without a redeploy. The 5-minute `revalidate` is a safety net: if a tag
 * revalidation is ever missed, stale data still self-heals.
 *
 * All of these return empty/default values when Supabase is unconfigured,
 * so `next build` succeeds before the client has pasted their keys in.
 */

const REVALIDATE_SECONDS = 300;

// The nested select used by every product query. Kept in one place so the
// row shape and the mapper can never drift apart.
const PRODUCT_SELECT = `
  *,
  category:categories ( slug, name ),
  images:product_images ( url, alt, sort_order ),
  variants:product_variants ( id, size, stock_quantity, sort_order )
` as const;

type ProductQueryRow = ProductRow & {
  category: Pick<CategoryRow, "slug" | "name"> | Pick<CategoryRow, "slug" | "name">[] | null;
  images: Pick<ProductImageRow, "url" | "alt" | "sort_order">[] | null;
  variants: Pick<ProductVariantRow, "id" | "size" | "stock_quantity" | "sort_order">[] | null;
};

/** Placeholder shown when a product has no images yet. */
const FALLBACK_IMAGE = "/images/hero_dawn_road.png";

function mapProduct(row: ProductQueryRow): Product {
  // PostgREST returns a to-one relation as an object, but returns an array
  // when it can't prove the relation is to-one. Normalise both.
  const category = Array.isArray(row.category) ? (row.category[0] ?? null) : row.category;

  const images = (row.images ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((i) => ({ url: i.url, alt: i.alt }));

  const variants = (row.variants ?? [])
    .slice()
    .sort((a, b) => a.sort_order - b.sort_order || a.size.localeCompare(b.size))
    .map((v) => ({
      id: v.id,
      size: v.size,
      stock: v.stock_quantity,
      inStock: v.stock_quantity > 0,
    }));

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    gender: row.gender,
    categorySlug: category?.slug ?? null,
    categoryName: category?.name ?? null,
    price: row.price_cents,
    compareAtPrice: row.compare_at_price_cents,
    colorway: row.colorway,
    status: row.status,
    dropTag: row.drop_tag,
    tagline: row.tagline,
    descriptionHtml: row.description_html,
    images: images.length ? images : [{ url: FALLBACK_IMAGE, alt: row.name }],
    variants,
    details: {
      fit: row.detail_fit,
      fabric: row.detail_fabric,
      construction: row.detail_construction,
      care: row.detail_care,
    },
    isFeatured: row.is_featured,
    inStock: variants.some((v) => v.inStock),
  };
}

// ---------------------------- categories ----------------------------

export const getCategories = unstable_cache(
  async (): Promise<Category[]> => {
    const supabase = createPublicClient();
    if (!supabase) {
      warnUnconfigured("getCategories");
      return [];
    }

    const { data, error } = await supabase
      .from("categories")
      .select("id, slug, name, description, image_url")
      .eq("is_active", true)
      .order("sort_order")
      .order("name");

    if (error) {
      console.error("[db] getCategories:", error.message);
      return [];
    }

    return (data ?? []).map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      imageUrl: c.image_url,
    }));
  },
  ["categories"],
  { tags: [CACHE_TAGS.categories], revalidate: REVALIDATE_SECONDS },
);

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const all = await getCategories();
  return all.find((c) => c.slug === slug) ?? null;
}

// ---------------------------- products ------------------------------

/** Every published product, richest query, cached once and filtered in memory.
 *
 * A catalog this size (tens, not tens of thousands) is far cheaper to fetch
 * once and filter in JS than to round-trip per filter combination — and it
 * means /men, /women, /categories and the PDP all share a single cache entry.
 * If the catalog ever grows past a few hundred products, split these into
 * per-filter queries with their own cache keys.
 */
export const getAllProducts = unstable_cache(
  async (): Promise<Product[]> => {
    const supabase = createPublicClient();
    if (!supabase) {
      warnUnconfigured("getAllProducts");
      return [];
    }

    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("visibility", "published")
      .order("sort_order")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[db] getAllProducts:", error.message);
      return [];
    }

    return (data as unknown as ProductQueryRow[]).map(mapProduct);
  },
  ["products-all"],
  { tags: [CACHE_TAGS.products], revalidate: REVALIDATE_SECONDS },
);

export async function getProduct(slug: string): Promise<Product | undefined> {
  const all = await getAllProducts();
  return all.find((p) => p.slug === slug);
}

/** Men's/women's pages also show unisex items — an accessory belongs in both. */
export async function productsByGender(gender: Product["gender"]): Promise<Product[]> {
  const all = await getAllProducts();
  return all.filter((p) => p.gender === gender || p.gender === "unisex");
}

export async function productsByCategory(categorySlug: string): Promise<Product[]> {
  const all = await getAllProducts();
  return all.filter((p) => p.categorySlug === categorySlug);
}

export async function dropProducts(): Promise<Product[]> {
  const all = await getAllProducts();
  return all.filter((p) => p.status === "drop");
}

export async function comingSoonProducts(): Promise<Product[]> {
  const all = await getAllProducts();
  return all.filter((p) => p.status === "coming-soon");
}

/**
 * The four homepage teasers.
 *
 * Priority: products the admin has explicitly featured, then the current
 * drop, then core stock to make up the numbers. Deduped, because a
 * featured product is usually also a drop product.
 */
export async function teaserProducts(limit = 4): Promise<Product[]> {
  const all = await getAllProducts();
  const ordered = [
    ...all.filter((p) => p.isFeatured),
    ...all.filter((p) => p.status === "drop"),
    ...all.filter((p) => p.status === "core"),
  ];
  const seen = new Set<string>();
  return ordered.filter((p) => !seen.has(p.slug) && seen.add(p.slug)).slice(0, limit);
}

export async function relatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const pool = await productsByGender(product.gender);
  const sameCategory = pool.filter(
    (p) => p.slug !== product.slug && p.categorySlug === product.categorySlug,
  );
  if (sameCategory.length >= 2) return sameCategory.slice(0, limit);
  return pool.filter((p) => p.slug !== product.slug).slice(0, limit);
}

export async function searchProducts(query: string): Promise<Product[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const all = await getAllProducts();
  return all.filter((p) =>
    [p.name, p.tagline, p.colorway, p.categoryName, p.dropTag]
      .filter(Boolean)
      .some((field) => (field as string).toLowerCase().includes(q)),
  );
}

/** Slugs for generateStaticParams. */
export async function getAllProductSlugs(): Promise<string[]> {
  const all = await getAllProducts();
  return all.map((p) => p.slug);
}

// ---------------------------- settings ------------------------------

export const DEFAULT_SETTINGS: StoreSettings = {
  shippingFlatCents: 45000,
  freeShippingThresholdCents: 1500000,
  codEnabled: true,
  bankTransferEnabled: true,
  announcementText: "DROP 01 — FIRST LIGHT · EARLY ACCESS SOON · JOIN THE DROP LIST",
  announcementHref: "/drops",
  announcementEnabled: true,
  contactEmail: "hello@unknownmovement.cc",
  contactPhone: null,
  instagramUrl: "https://instagram.com",
};

function mapSettings(row: SettingsRow): StoreSettings {
  return {
    shippingFlatCents: row.shipping_flat_cents,
    freeShippingThresholdCents: row.free_shipping_threshold_cents,
    codEnabled: row.cod_enabled,
    bankTransferEnabled: row.bank_transfer_enabled,
    announcementText: row.announcement_text,
    announcementHref: row.announcement_href,
    announcementEnabled: row.announcement_enabled,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone,
    instagramUrl: row.instagram_url,
  };
}

export const getSettings = unstable_cache(
  async (): Promise<StoreSettings> => {
    const supabase = createPublicClient();
    if (!supabase) {
      warnUnconfigured("getSettings");
      return DEFAULT_SETTINGS;
    }

    const { data, error } = await supabase.from("settings").select("*").eq("id", true).maybeSingle();

    if (error || !data) {
      if (error) console.error("[db] getSettings:", error.message);
      return DEFAULT_SETTINGS;
    }

    return mapSettings(data as SettingsRow);
  },
  ["settings"],
  { tags: [CACHE_TAGS.settings], revalidate: REVALIDATE_SECONDS },
);

/** Shipping for a given subtotal, mirroring the logic inside create_order(). */
export function shippingForSubtotal(subtotal: number, settings: StoreSettings): number {
  if (
    settings.freeShippingThresholdCents !== null &&
    subtotal >= settings.freeShippingThresholdCents
  ) {
    return 0;
  }
  return settings.shippingFlatCents;
}

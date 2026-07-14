import type { MetadataRoute } from "next";
import { getAllProducts, getCategories } from "@/lib/db";
import { policyPages, siteUrl } from "@/lib/site";

/**
 * Sitemap.
 *
 * Deliberately excludes anything private or per-customer: /admin,
 * /checkout, /order/*, /order-lookup and /search all carry
 * `robots: noindex` in their own metadata, and none belong in a sitemap.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/men`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/women`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/drops`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/categories`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/journal`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/unknown-hour`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/fit-guide`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${base}/policies`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);

  return [
    ...staticRoutes,
    ...categories.map((c) => ({
      url: `${base}/category/${c.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...products.map((p) => ({
      url: `${base}/product/${p.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...policyPages.map((p) => ({
      url: `${base}/policies/${p.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}

import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The admin panel, the basket, and per-customer order pages. Order
      // pages are already unguessable and noindex'd, but a crawler has no
      // business near any of these.
      disallow: ["/admin", "/admin/", "/checkout", "/order/", "/order-lookup", "/search"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}

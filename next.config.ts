import type { NextConfig } from "next";

// Product images uploaded from /admin are served from Supabase Storage, so
// next/image needs that host allow-listed. Derived from the same env var
// the app uses rather than hardcoded, so it follows the project.
const supabaseHost = (() => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    // A malformed URL shouldn't take the whole build down — storage images
    // just won't optimize until it is fixed.
    console.warn("[next.config] NEXT_PUBLIC_SUPABASE_URL is not a valid URL — ignoring.");
    return null;
  }
})();

const nextConfig: NextConfig = {
  images: {
    // Local campaign assets in /public/images are optimized on demand:
    // resized to the rendered `sizes` and served as AVIF/WebP. This turns
    // the ~800KB source PNGs into ~20–80KB responsive variants.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 365, // 1 year — assets are content-stable
    // Scoped to the public bucket path: the private payment-slips bucket is
    // never served through the image optimizer.
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
};

export default nextConfig;

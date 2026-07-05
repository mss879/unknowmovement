import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Local campaign assets in /public/images are optimized on demand:
    // resized to the rendered `sizes` and served as AVIF/WebP. This turns
    // the ~800KB source PNGs into ~20–80KB responsive variants.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 365, // 1 year — assets are content-stable
  },
};

export default nextConfig;

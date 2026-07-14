import Link from "next/link";
import Image from "next/image";
import { BLUR_STONE } from "@/lib/media";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

/**
 * Product card.
 *  - variant "teaser": homepage. Image-first, NO price, small meta line,
 *    CTA reveals on hover. Entire card clickable (brief §6).
 *  - variant "shop": collection pages. Same card + price (normal ecommerce).
 */
export function ProductCard({
  product,
  variant = "shop",
}: {
  product: Product;
  variant?: "teaser" | "shop";
}) {
  const href = `/product/${product.slug}`;
  const scope = product.gender === "women" ? "Women" : "Cycling";
  const statusLabel =
    product.status === "drop"
      ? "Limited Drop"
      : product.status === "coming-soon"
        ? "Coming Soon"
        : (product.categoryName ?? "Ride");
  const cta = product.status === "coming-soon" ? "Notify Me" : "View Product";

  // "Coming soon" is not the same as "sold out" — an unreleased product has
  // no stock by definition and must not be branded a failure.
  const soldOut = product.status !== "coming-soon" && !product.inStock;
  const image = product.images[0];

  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-stone grain">
        <Image
          src={image.url}
          alt={image.alt ?? product.name}
          fill
          sizes="(max-width:768px) 50vw, 25vw"
          placeholder="blur"
          blurDataURL={BLUR_STONE}
          className="img-quiet img-zoom object-cover"
        />

        {product.dropTag && (
          <span className="label absolute left-3 top-3 bg-ink/85 px-2 py-1 text-[0.6rem] text-white">
            {product.status === "coming-soon" ? "Coming Soon" : "Drop 01"}
          </span>
        )}

        {soldOut && (
          <span className="label absolute right-3 top-3 bg-paper/90 px-2 py-1 text-[0.6rem] text-ink">
            Sold Out
          </span>
        )}

        {/* Hover CTA (teaser) */}
        {variant === "teaser" && (
          <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100">
            <span className="label flex items-center justify-center bg-white/95 py-2.5 text-ink">
              {cta}
            </span>
          </div>
        )}
      </div>

      <div className="pt-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-semibold tracking-tight">{product.name}</h3>
          {variant === "shop" && (
            <span className="flex shrink-0 items-baseline gap-2">
              {product.compareAtPrice && (
                <span className="font-mono text-xs text-fog line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
              <span className="font-mono text-sm text-ink">{formatPrice(product.price)}</span>
            </span>
          )}
        </div>
        <p className="label mt-1.5 text-[0.62rem] text-fog">
          {variant === "teaser"
            ? `${scope} · ${statusLabel}`
            : [product.colorway, product.categoryName].filter(Boolean).join(" · ") || statusLabel}
        </p>
      </div>
    </Link>
  );
}

import Link from "next/link";
import Image from "next/image";
import { placeholder } from "@/lib/images";
import { BLUR_STONE } from "@/lib/media";
import {
  type Product,
  categoryName,
  formatPrice,
} from "@/lib/catalog";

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
        : categoryName(product.category);
  const cta = product.status === "coming-soon" ? "Notify Me" : "View Product";

  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-stone grain">
        <Image
          src={placeholder(product.seeds[0], 640, 800)}
          alt={product.name}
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
            <span className="font-mono text-sm text-ink">
              {formatPrice(product.price)}
            </span>
          )}
        </div>
        <p className="label mt-1.5 text-[0.62rem] text-fog">
          {variant === "teaser"
            ? `${scope} · ${statusLabel}`
            : `${product.colorway} · ${categoryName(product.category)}`}
        </p>
      </div>
    </Link>
  );
}

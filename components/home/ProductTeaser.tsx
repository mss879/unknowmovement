import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { teaserProducts } from "@/lib/catalog";

/**
 * 04 / Product teaser row (brief §6). Max 4 products, NO prices.
 * Product name, drop tag, status, CTA only.
 */
export function ProductTeaser() {
  const items = teaserProducts();
  return (
    <section className="mx-auto max-w-[1600px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <SectionHeading
        eyebrow="A first look"
        title="Drop 01 — First Light"
        link={{ label: "Explore Drop", href: "/drops" }}
      />
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {items.map((p) => (
          <ProductCard key={p.slug} product={p} variant="teaser" />
        ))}
      </div>
    </section>
  );
}

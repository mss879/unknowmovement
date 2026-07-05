import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/product/ProductGallery";
import { PurchasePanel } from "@/components/product/PurchasePanel";
import { DetailsAccordion } from "@/components/product/DetailsAccordion";
import { ProductCard } from "@/components/ui/ProductCard";
import { ArrowIcon } from "@/components/ui/icons";
import { getProduct, products, productsByGender } from "@/lib/catalog";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product" };
  return { title: product.name, description: product.tagline };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const backHref = product.gender === "women" ? "/women" : "/men";
  const related = productsByGender(product.gender)
    .filter((p) => p.slug !== product.slug && p.category === product.category)
    .slice(0, 4);
  const fallback = productsByGender(product.gender)
    .filter((p) => p.slug !== product.slug)
    .slice(0, 4);
  const suggestions = related.length >= 2 ? related : fallback;

  return (
    <div className="pb-24 pt-8 sm:pt-12">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <Link
          href={backHref}
          className="group inline-flex items-center gap-2 label text-fog transition-colors hover:text-ink"
        >
          <ArrowIcon className="rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
          Back to {product.gender === "women" ? "Women" : "Men"}
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <ProductGallery seeds={product.seeds} name={product.name} />

          <div>
            <PurchasePanel product={product} />
            <div className="mt-12">
              <DetailsAccordion product={product} />
            </div>
          </div>
        </div>
      </div>

      {/* You may also like */}
      {suggestions.length > 0 && (
        <div className="mx-auto mt-24 max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <h2 className="display text-2xl sm:text-3xl">You may also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {suggestions.map((p) => (
              <ProductCard key={p.slug} product={p} variant="shop" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

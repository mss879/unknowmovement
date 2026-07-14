import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGallery } from "@/components/product/ProductGallery";
import { PurchasePanel } from "@/components/product/PurchasePanel";
import { DetailsAccordion } from "@/components/product/DetailsAccordion";
import { RichText } from "@/components/product/RichText";
import { ProductCard } from "@/components/ui/ProductCard";
import { ArrowIcon } from "@/components/ui/icons";
import { getAllProductSlugs, getProduct, getSettings, relatedProducts } from "@/lib/db";
import { toPlainText } from "@/lib/sanitize";
import { siteUrl } from "@/lib/site";

export async function generateStaticParams() {
  const slugs = await getAllProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product" };

  const description =
    product.tagline ||
    toPlainText(product.descriptionHtml, 160) ||
    `${product.name} — Unknown Movement.`;

  return {
    title: product.name,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      type: "website",
      images: product.images[0] ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [settings, suggestions] = await Promise.all([getSettings(), relatedProducts(product)]);

  const backHref = product.gender === "women" ? "/women" : "/men";

  // Product structured data. Google reads price and availability from
  // here, so it must agree with what the page says or the listing is
  // penalised for mismatching.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.tagline || toPlainText(product.descriptionHtml, 300),
    image: product.images.map((i) => (i.url.startsWith("http") ? i.url : `${siteUrl()}${i.url}`)),
    sku: product.slug,
    brand: { "@type": "Brand", name: "Unknown Movement" },
    offers: {
      "@type": "Offer",
      url: `${siteUrl()}/product/${product.slug}`,
      priceCurrency: "LKR",
      price: (product.price / 100).toFixed(2),
      availability: product.inStock
        ? "https://schema.org/InStock"
        : product.status === "coming-soon"
          ? "https://schema.org/PreOrder"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="pb-24 pt-8 sm:pt-12">
      <script
        type="application/ld+json"
        // Server-built from our own columns — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2">
          <Link
            href={backHref}
            className="group inline-flex items-center gap-2 label text-fog transition-colors hover:text-ink"
          >
            <ArrowIcon className="rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
            Back to {product.gender === "women" ? "Women" : "Men"}
          </Link>
          {product.categorySlug && product.categoryName && (
            <>
              <span className="label text-ash">/</span>
              <Link
                href={`/category/${product.categorySlug}`}
                className="label text-fog transition-colors hover:text-ink"
              >
                {product.categoryName}
              </Link>
            </>
          )}
        </nav>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <ProductGallery images={product.images} name={product.name} />

          <div>
            <PurchasePanel product={product} settings={settings} />

            {product.descriptionHtml && (
              <div className="mt-12 border-t border-line pt-8">
                <RichText html={product.descriptionHtml} />
              </div>
            )}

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

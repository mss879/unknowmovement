import Link from "next/link";
import { PageIntro } from "@/components/ui/PageIntro";
import { ProductCard } from "@/components/ui/ProductCard";
import { getCategories, productsByGender } from "@/lib/db";
import type { Gender } from "@/lib/types";

/**
 * Shared Men / Women collection page (brief §7). Normal ecommerce:
 * category entry points + product grid WITH prices.
 */
export async function CollectionView({
  gender,
  activeCategory,
  intro,
}: {
  gender: Gender;
  activeCategory?: string;
  intro: { eyebrow: string; title: string; description: string };
}) {
  const base = gender === "men" ? "/men" : "/women";
  const [all, categories] = await Promise.all([productsByGender(gender), getCategories()]);

  // Only surface category chips that actually have products for this
  // gender — an empty filter is a dead end.
  const available = categories.filter((c) => all.some((p) => p.categorySlug === c.slug));
  const active = available.some((c) => c.slug === activeCategory) ? activeCategory : undefined;
  const products = active ? all.filter((p) => p.categorySlug === active) : all;

  return (
    <div className="pb-24 pt-14 sm:pt-20">
      <PageIntro eyebrow={intro.eyebrow} title={intro.title} description={intro.description} />

      {/* Category filter — simple, shopping-led */}
      {available.length > 0 && (
        <div className="mx-auto mt-10 max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2 border-b border-line pb-5">
            <FilterChip href={base} label="All" active={!active} />
            {available.map((c) => (
              <FilterChip
                key={c.slug}
                href={`${base}?category=${c.slug}`}
                label={c.name}
                active={active === c.slug}
              />
            ))}
          </div>
        </div>
      )}

      {/* Product grid */}
      <div className="mx-auto mt-10 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {products.length ? (
          <>
            <p className="label mb-6 text-fog">
              {products.length} {products.length === 1 ? "product" : "products"}
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.slug} product={p} variant="shop" />
              ))}
            </div>
          </>
        ) : (
          <p className="py-16 text-center text-sm text-fog">
            Nothing here yet — check back for the next drop.
          </p>
        )}
      </div>
    </div>
  );
}

function FilterChip({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`label px-3.5 py-2 text-[0.62rem] transition-colors ${
        active
          ? "bg-ink text-paper"
          : "border border-line text-fog hover:border-ink hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );
}

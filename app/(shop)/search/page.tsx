import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { ProductCard } from "@/components/ui/ProductCard";
import { SearchInput } from "@/components/collection/SearchInput";
import { searchProducts } from "@/lib/db";

export const metadata: Metadata = {
  title: "Search",
  description: "Search the Unknown Movement range.",
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const results = query ? await searchProducts(query) : [];

  return (
    <div className="pb-24 pt-14 sm:pt-20">
      <PageIntro
        eyebrow="Search"
        title={query ? `"${query}"` : "Search"}
        description={
          query
            ? `${results.length} ${results.length === 1 ? "result" : "results"}.`
            : "Find a jersey, a bib, a cap. Or just the word 'dawn'."
        }
      />

      <div className="mx-auto mt-8 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <SearchInput defaultValue={query} />
      </div>

      <div className="mx-auto mt-12 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {!query ? null : results.length ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((p) => (
              <ProductCard key={p.slug} product={p} variant="shop" />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="text-sm text-fog">Nothing matched &ldquo;{query}&rdquo;.</p>
            <p className="mt-2 text-sm text-fog">
              Try a category — jerseys, bibs, base layers — or browse the full range.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

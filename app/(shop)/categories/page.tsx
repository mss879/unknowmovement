import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { CategoryTile } from "@/components/ui/CategoryTile";
import { getAllProducts, getCategories } from "@/lib/db";

export const metadata: Metadata = {
  title: "Shop by Category",
  description:
    "Jerseys, bib shorts, base layers, gilets and ride essentials. Every category in the Unknown Movement range.",
  alternates: { canonical: "/categories" },
};

export default async function CategoriesPage() {
  const [categories, products] = await Promise.all([getCategories(), getAllProducts()]);

  const withCounts = categories.map((c) => ({
    category: c,
    count: products.filter((p) => p.categorySlug === c.slug).length,
  }));

  return (
    <div className="pb-24 pt-14 sm:pt-20">
      <PageIntro
        eyebrow="Shop"
        title="Categories"
        description="Everything we make, grouped by what it does. Cycling first. Endurance always."
      />

      <div className="mx-auto mt-12 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {withCounts.length === 0 ? (
          <p className="py-16 text-center text-sm text-fog">
            Categories are being prepared — check back shortly.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
            {withCounts.map(({ category, count }) => (
              <CategoryTile
                key={category.slug}
                href={`/category/${category.slug}`}
                name={category.name}
                image={category.imageUrl}
                meta={count === 1 ? "1 product" : `${count} products`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { CategoryTile } from "@/components/ui/CategoryTile";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getCategories } from "@/lib/db";

/**
 * 05 / Shop by category (brief §4, Phase 2).
 * Driven by whatever categories the client has set up, capped at the four
 * that fit the row.
 */
export async function ShopByCategory() {
  const categories = await getCategories();
  const tiles = categories.slice(0, 4);
  if (tiles.length === 0) return null;

  return (
    <section className="bg-stone/50">
      <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="Shop by category"
          title="Find your kit"
          link={{ label: "All Categories", href: "/categories" }}
        />
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {tiles.map((c) => (
            <CategoryTile
              key={c.slug}
              name={c.name}
              href={`/category/${c.slug}`}
              image={c.imageUrl}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

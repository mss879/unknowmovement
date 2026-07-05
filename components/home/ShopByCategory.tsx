import { CategoryTile } from "@/components/ui/CategoryTile";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

/** 05 / Shop by category (brief §4, Phase 2): jerseys, bibs, base layers, accessories. */
const tiles = [
  { name: "Jerseys", href: "/men?category=jerseys", seed: "um-cat-jerseys" },
  { name: "Bib Shorts", href: "/men?category=bib-shorts", seed: "um-cat-bibs" },
  { name: "Base Layers", href: "/men?category=base-layers", seed: "um-cat-base" },
  { name: "Accessories", href: "/men?category=accessories", seed: "um-cat-acc" },
];

export function ShopByCategory() {
  return (
    <section className="bg-stone/50">
      <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <SectionHeading
          eyebrow="Shop by category"
          title="Find your kit"
          link={{ label: "Shop All", href: "/men" }}
        />
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {tiles.map((t, i) => (
            <Reveal key={t.name} delay={i * 70}>
              <CategoryTile name={t.name} href={t.href} seed={t.seed} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import Image from "next/image";
import { placeholder } from "@/lib/images";
import { BLUR_INK } from "@/lib/media";
import { ArrowIcon } from "@/components/ui/icons";

type Tile = { label: string; line: string; cta: string; href: string; seed: string };

const tiles: Tile[] = [
  {
    label: "Men",
    line: "Jerseys, bibs, base layers, and ride essentials.",
    cta: "Shop Men",
    href: "/men",
    seed: "um-split-men-rider",
  },
  {
    label: "Women",
    line: "Built independently. Never adapted.",
    cta: "Shop Women",
    href: "/women",
    seed: "um-split-women-rider",
  },
];

/** 02 / Men–Women split tiles (brief §4–5). Whole tile clickable. */
export function SplitTiles() {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2">
      {tiles.map((t) => (
        <Link key={t.label} href={t.href} className="group relative block">
          <div className="relative grain aspect-[4/5] overflow-hidden bg-stone md:aspect-[3/4] lg:aspect-[4/3]">
            <Image
              src={placeholder(t.seed, 1000, 800)}
              alt={t.label}
              fill
              sizes="50vw"
              placeholder="blur"
              blurDataURL={BLUR_INK}
              className="img-quiet img-zoom object-cover"
            />
            <div className="absolute inset-0 scrim-b" />
            <div className="absolute inset-x-0 bottom-0 p-8 lg:p-12">
              <h2 className="display text-4xl text-white lg:text-5xl">{t.label}</h2>
              <p className="mt-3 max-w-xs text-sm text-white/80">{t.line}</p>
              <span className="mt-5 inline-flex items-center gap-2 label text-white">
                {t.cta}
                <ArrowIcon className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </Link>
      ))}
    </section>
  );
}

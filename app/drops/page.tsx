import type { Metadata } from "next";
import Image from "next/image";
import { ProductCard } from "@/components/ui/ProductCard";
import { Button } from "@/components/ui/Button";
import { ArrowIcon } from "@/components/ui/icons";
import { CinematicImage } from "@/components/motion/CinematicImage";
import { Reveal } from "@/components/ui/Reveal";
import { placeholder } from "@/lib/images";
import { BLUR_INK } from "@/lib/media";
import { dropProducts, comingSoonProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Drops",
  description:
    "Drop 01 — First Light. Made for the hour before the world wakes. Released once. Never repeated.",
};

const rules = [
  {
    n: "01",
    title: "Released once",
    body: "Each drop is produced in a single, limited run. When it is gone, it is gone.",
  },
  {
    n: "02",
    title: "Never repeated",
    body: "We do not restock a drop. The next release is always something new.",
  },
  {
    n: "03",
    title: "Drop list first",
    body: "Members of the drop list get early access before a release goes public.",
  },
];

export default function DropsPage() {
  const drop = dropProducts();
  const coming = comingSoonProducts();

  return (
    <div className="pb-24">
      {/* Story hero */}
      <section className="relative grain h-[82svh] min-h-[540px] w-full overflow-hidden bg-ink">
        <CinematicImage
          src={placeholder("um-drops-hero-first-light-story", 1920, 1200)}
          alt="Drop 01 — First Light"
          priority
          strength={12}
          blurDataURL={BLUR_INK}
        />
        <div className="absolute inset-0 scrim-full" />
        <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-end px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="max-w-2xl">
            <p className="label text-white/75">Drop 01 · Current Release</p>
            <h1 className="display mt-4 text-white text-[clamp(2.6rem,7vw,5.5rem)]">
              First Light
            </h1>
            <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-white/80">
              Made for the hour before the world wakes. The first pieces from
              Unknown Movement — considered, restrained, and built for the ride
              into the dark.
            </p>
          </div>
        </div>
      </section>

      {/* The drop, in the founder's words */}
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:py-28">
        <Reveal>
          <p className="label text-fog">The story</p>
          <p className="mt-6 text-xl leading-relaxed sm:text-2xl">
            There is an hour before the world wakes. No traffic, no noise, no
            one to perform for. Just the road, the cold, and the quiet
            discipline of showing up. First Light is built for that hour.
          </p>
        </Reveal>
      </section>

      {/* Product grid — prices appear here, inside the drop */}
      <section className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between border-b border-line pb-5">
          <h2 className="display text-2xl sm:text-3xl">The Collection</h2>
          <p className="label text-fog">{drop.length} Pieces</p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {drop.map((p) => (
            <ProductCard key={p.slug} product={p} variant="shop" />
          ))}
        </div>
      </section>

      {/* Limited release rules */}
      <section id="rules" className="mt-24 bg-stone/50">
        <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <p className="label text-fog">Limited release rules</p>
          <div className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-3">
            {rules.map((r) => (
              <div key={r.n}>
                <p className="font-mono text-3xl text-ink/25">{r.n}</p>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">
                  {r.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-fog">{r.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Coming soon */}
      {coming.length > 0 && (
        <section id="coming" className="mx-auto max-w-[1600px] px-4 pt-24 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between border-b border-line pb-5">
            <h2 className="display text-2xl sm:text-3xl">Coming Soon</h2>
            <p className="label text-fog">Drop 02</p>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {coming.map((p) => (
              <ProductCard key={p.slug} product={p} variant="teaser" />
            ))}
          </div>
        </section>
      )}

      {/* Join */}
      <section id="join" className="mx-auto mt-24 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6 bg-ink px-6 py-20 text-center text-paper">
          <p className="label text-paper/60">Don&rsquo;t miss the next one</p>
          <h2 className="display text-white text-[clamp(1.8rem,4vw,3rem)]">
            Join the drop list
          </h2>
          <Button href="/#join" variant="solid-paper" className="mt-2">
            Join <ArrowIcon />
          </Button>
        </div>
      </section>
    </div>
  );
}

import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { placeholder } from "@/lib/images";

/**
 * 01 / Hero (brief §4–5). One full-bleed campaign image, one label, one
 * headline, one short line, two CTAs. Pulled up under the transparent
 * header (-mt-16) so the image sits behind the nav.
 */
export function Hero() {
  return (
    <section className="relative -mt-16 grain h-[92svh] min-h-[620px] w-full overflow-hidden bg-ink">
      <Image
        src={placeholder("um-hero-first-light-dawn-road", 1920, 1280)}
        alt="A rider on an empty road at first light."
        fill
        priority
        sizes="100vw"
        className="img-quiet object-cover"
      />
      <div className="absolute inset-0 scrim-full" />

      <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-end px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24">
        <div className="max-w-2xl reveal">
          <p className="label text-white/80">Cycling first. Endurance always.</p>
          <h1 className="display mt-5 text-white text-[clamp(2.6rem,7vw,5.5rem)]">
            Less noise.
            <br />
            More intent.
          </h1>
          <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-white/80">
            Minimal cycling wear for riders who believe performance should look
            as considered as the bike beneath them.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/men" variant="solid-paper">
              Shop Men
            </Button>
            <Button href="/women" variant="outline-paper">
              Shop Women
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

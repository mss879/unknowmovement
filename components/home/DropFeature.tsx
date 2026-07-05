import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { placeholder } from "@/lib/images";

/** 03 / Drop 01 feature (brief §4–5). Make the release feel like a moment. */
export function DropFeature() {
  return (
    <section className="relative grain h-[86svh] min-h-[560px] w-full overflow-hidden bg-ink">
      <Image
        src={placeholder("um-drop01-first-light-feature", 1920, 1280)}
        alt="Drop 01 — First Light"
        fill
        sizes="100vw"
        className="img-quiet object-cover"
      />
      <div className="absolute inset-0 scrim-full" />

      <div className="relative mx-auto flex h-full max-w-[1600px] flex-col items-center justify-center px-4 text-center">
        <Reveal className="flex flex-col items-center">
          <p className="label text-white/75">Drop 01</p>
          <h2 className="display mt-4 text-white text-[clamp(2.8rem,8vw,6rem)]">
            First Light
          </h2>
          <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-white/80">
            Made for the hour before the world wakes. Released once. Never
            repeated.
          </p>
          <div className="mt-8">
            <Button href="/drops" variant="solid-paper">
              Explore Drop
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

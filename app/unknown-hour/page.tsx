import type { Metadata } from "next";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { CinematicImage } from "@/components/motion/CinematicImage";
import { placeholder } from "@/lib/images";
import { BLUR_INK, BLUR_STONE } from "@/lib/media";

export const metadata: Metadata = {
  title: "The Unknown Hour",
  description:
    "The hour before the world wakes — where cycling, run, swim and training meet. A ritual, not a product.",
};

// Cycling leads; the endurance extensions enter quietly (brief §9).
const disciplines = [
  {
    name: "Cycling",
    note: "The front door. Where the ritual begins.",
    tag: "Core",
    seed: "um-hour-cycling",
  },
  {
    name: "Run",
    note: "Shoes at the door before the light.",
    tag: "Extension",
    seed: "um-hour-run",
  },
  {
    name: "Swim",
    note: "A single lane before sunrise.",
    tag: "Extension",
    seed: "um-hour-swim",
  },
  {
    name: "Train",
    note: "The quiet work no one sees.",
    tag: "Extension",
    seed: "um-hour-train",
  },
];

export default function UnknownHourPage() {
  return (
    <div className="pb-24">
      {/* Hero */}
      <section className="relative grain h-[86svh] min-h-[560px] w-full overflow-hidden bg-ink">
        <CinematicImage
          src={placeholder("um-unknown-hour-page-dawn", 1920, 1280)}
          alt="The hour before sunrise."
          priority
          strength={12}
          blurDataURL={BLUR_INK}
        />
        <div className="absolute inset-0 scrim-full" />
        <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-end px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="max-w-2xl">
            <p className="label text-white/70">The ritual</p>
            <h1 className="display mt-4 text-white text-[clamp(2.6rem,7vw,5.5rem)]">
              The Unknown Hour
            </h1>
            <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-white/80">
              Not a product. A discipline. The hour before the world wakes,
              when the only thing asked of you is to show up.
            </p>
          </div>
        </div>
      </section>

      {/* Manifesto */}
      <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:py-28">
        <Reveal>
          <p className="text-xl leading-relaxed sm:text-2xl">
            Endurance is not one sport. It is a way of meeting the day before it
            begins. Cycling is our front door — but the hour belongs to anyone
            who rides, runs, swims, or simply refuses to stay in bed.
          </p>
        </Reveal>
      </section>

      {/* Disciplines — cycling leads */}
      <section className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {disciplines.map((d, i) => (
            <Reveal key={d.name} delay={i * 80} className="group block">
              <div className="relative grain aspect-[3/4] overflow-hidden bg-stone">
                <Image
                  src={placeholder(d.seed, 500, 640)}
                  alt={d.name}
                  fill
                  sizes="(max-width:768px) 50vw, 25vw"
                  placeholder="blur"
                  blurDataURL={BLUR_STONE}
                  className="img-quiet img-zoom object-cover"
                />
                <div className="absolute inset-0 scrim-b" />
                <span className="label absolute right-3 top-3 text-white/80">
                  {d.tag}
                </span>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="display text-2xl text-white">{d.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-white/75">
                    {d.note}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Join */}
      <section className="mx-auto mt-24 max-w-3xl px-4 text-center sm:px-6">
        <Reveal className="flex flex-col items-center">
          <p className="label text-fog">Keep the ritual</p>
          <h2 className="display mt-4 text-[clamp(1.8rem,4vw,3rem)]">
            Join The Unknown Hour
          </h2>
          <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-fog">
            Early access to drops, ritual objects, and notes from riders who
            leave before the world is awake.
          </p>
          <div className="mt-8">
            <Button href="/#join" variant="solid-ink">
              Join The Drop List
            </Button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

import { Button } from "@/components/ui/Button";
import { AmbientVideo } from "@/components/motion/AmbientVideo";

/**
 * 07 / The Unknown Hour (brief §4). Introduce endurance beyond cycling
 * through ritual — quietly. Cycling stays the visual lead.
 */
export function UnknownHour() {
  return (
    <section className="relative grain h-[80svh] min-h-[520px] w-full overflow-hidden bg-ink">
      <AmbientVideo
        src="/The Quiet Side of Cycling  What It Means to Be a Rider - Unknown Movement (1080p, h264).mp4"
        className="absolute inset-0 h-full w-full object-cover img-quiet"
      />
      <div className="absolute inset-0 scrim-full" />

      <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg">
          <p className="label text-white/70">The ritual</p>
          <h2 className="display mt-4 text-white text-[clamp(2.4rem,6vw,4.5rem)]">
            The Unknown Hour
          </h2>
          <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-white/80">
            The hour before the world wakes — where cycling, run, swim and
            training meet. Not a product. A discipline.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/unknown-hour" variant="solid-paper">
              Read The Ritual
            </Button>
            <Button href="/drops#join" variant="outline-paper">
              Join
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}


import { Reveal } from "@/components/ui/Reveal";
import { ArrowIcon } from "@/components/ui/icons";

/**
 * 09 / Drop list signup (brief §4). Capture email for launch.
 * Frontend-only for now — the backend wires up submission next.
 */
export function DropSignup() {
  return (
    <section id="join" className="bg-ink text-paper">
      <div className="mx-auto max-w-[1600px] px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="label text-paper/60">Drop 01 — First Light</p>
          <h2 className="display mt-4 text-white text-[clamp(2rem,5vw,3.5rem)]">
            Join the drop list
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[0.95rem] leading-relaxed text-paper/70">
            Released once. Never repeated. Be first through the door when First
            Light goes live.
          </p>

          <form
            className="mx-auto mt-9 flex max-w-md items-center border-b border-line-inv focus-within:border-paper"
            aria-label="Join the drop list"
          >
            <input
              type="email"
              required
              placeholder="Email address"
              className="w-full bg-transparent py-3 text-center text-sm text-paper placeholder:text-paper/40 focus:outline-none sm:text-left"
            />
            <button
              type="submit"
              className="flex shrink-0 items-center gap-2 label px-2 py-3 text-paper/80 transition-colors hover:text-paper"
            >
              Join
              <ArrowIcon />
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}

import { SubscribeForm } from "@/components/marketing/SubscribeForm";

/**
 * 09 / Drop list signup (brief §4). Capture email for launch.
 * Submits through lib/actions/subscribe.ts into the subscribers table.
 */
export function DropSignup() {
  return (
    <section id="join" className="bg-ink text-paper">
      <div className="mx-auto max-w-[1600px] px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <div className="mx-auto max-w-2xl text-center">
          <p className="label text-paper/60">Drop 01 — First Light</p>
          <h2 className="display mt-4 text-white text-[clamp(2rem,5vw,3.5rem)]">
            Join the drop list
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[0.95rem] leading-relaxed text-paper/70">
            Released once. Never repeated. Be first through the door when First
            Light goes live.
          </p>

          <SubscribeForm
            source="homepage"
            tone="dark"
            label="Join the drop list"
            className="mx-auto mt-9 max-w-md text-left"
          />
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

const VIDEO_ID = "e1-QIyoB58E";
const WATCH_URL = `https://www.youtube.com/watch?v=${VIDEO_ID}`;

/**
 * 08 / The Film. The full campaign film, streamed from YouTube. The
 * player mounts only as the section approaches the viewport, so it
 * autoplays (muted, looping) right as the visitor arrives — sound is
 * a deliberate opt-in. Reduced-motion visitors get a paused player
 * with native controls instead of autoplay.
 */
export function TheFilm() {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [active, setActive] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [muted, setMuted] = useState(true);

  const command = (func: string) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args: "" }),
      "*",
    );
  };

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(reduce);

    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            // First hit mounts the player (its URL autoplays); later
            // hits resume it after a scroll-away paused it.
            setActive(true);
            if (!reduce) command("playVideo");
          } else if (!reduce) {
            // Off-screen playback is pure wasted decode — pause until
            // the visitor comes back.
            command("pauseVideo");
          }
        });
      },
      // Mount a little early so the player is rolling by the time
      // the frame is actually on screen.
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggleSound = () => {
    command(muted ? "unMute" : "mute");
    setMuted((m) => !m);
  };

  const src = reduced
    ? `https://www.youtube-nocookie.com/embed/${VIDEO_ID}?rel=0&playsinline=1`
    : `https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&mute=1&loop=1&playlist=${VIDEO_ID}&controls=0&rel=0&playsinline=1&iv_load_policy=3&disablekb=1&enablejsapi=1`;

  return (
    <section id="film" className="bg-ink">
      <div className="mx-auto max-w-[1600px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="max-w-lg">
          <p className="label text-white/70">The film</p>
          <h2 className="display mt-4 text-white text-[clamp(2.4rem,6vw,4.5rem)]">
            The Quiet Side of Cycling
          </h2>
          <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-white/80">
            What it means to be a rider — the full film.
          </p>
        </div>

        <div
          ref={frameRef}
          className="relative grain mt-10 aspect-video w-full overflow-hidden bg-ink-soft"
        >
          {active && (
            <iframe
              ref={iframeRef}
              src={src}
              title="The Quiet Side of Cycling — What It Means to Be a Rider"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className={`absolute inset-0 h-full w-full ${
                reduced ? "" : "pointer-events-none"
              }`}
            />
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {!reduced && (
            <button
              type="button"
              onClick={toggleSound}
              className="label inline-flex items-center gap-2 border border-white/70 px-6 py-3.5 text-white transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white hover:text-ink"
            >
              {muted ? "Sound on" : "Sound off"}
            </button>
          )}
          <a
            href={WATCH_URL}
            target="_blank"
            rel="noreferrer"
            className="label text-white/70 transition-colors duration-300 hover:text-white"
          >
            Watch on YouTube ↗
          </a>
        </div>
      </div>
    </section>
  );
}

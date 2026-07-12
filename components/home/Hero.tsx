"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";
import { preloadHeroVideo, heroVideoSrc } from "@/lib/heroVideo";
import { Button } from "@/components/ui/Button";

/**
 * 01 / Hero — scroll-scrubbed campaign film. The section pins for ~4
 * viewports while scroll drives the 10s ride through the fog frame by
 * frame; the type lockup builds on the same timeline, so each beat of
 * copy lands on an exact moment in the footage. Sources in /media are
 * re-encoded all-intra (every frame a keyframe) so seeks are instant,
 * and the clip is fetched as a blob up front so scrubbing never waits
 * on the network. Reduced-motion → static poster with the full lockup.
 */

// Exact source timing (ffprobe): 240 frames @ 24fps = 10.000s.
const FPS = 24;
const FRAMES = 240;
const LAST_FRAME = (FRAMES - 1) / FPS; // 9.9583s — never seek past the end
const HOLD = 0.6; // beat on the final frame before the pin releases
const PIN_DISTANCE = "+=400%"; // ~38vh of scroll per film second

const POSTER = "/media/hero-poster.jpg";

export function Hero() {
  const section = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const lineARef = useRef<HTMLSpanElement>(null);
  const lineBRef = useRef<HTMLSpanElement>(null);
  const paraRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  // Split only after fonts have loaded so line-wrapping is measured on
  // the real faces. Gating with state (instead of building inside the
  // promise) keeps every GSAP object inside one synchronous context —
  // async builds leak into an already-reverted context under Strict
  // Mode's double-mount and leave a dead, half-pinned trigger behind.
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (mounted) setFontsReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Wire the clip to the element from the shared blob the preloader has
  // (usually) already fetched — every seek is then served locally, so
  // scrubbing stays smooth even on a cold cache. If the hero mounts
  // without a preloader, this starts the same download itself. Until it
  // lands, the poster (frame 0) holds the frame; streaming is the fallback.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    preloadHeroVideo()
      .then((url) => {
        if (!cancelled) video.src = url;
      })
      .catch(() => {
        if (!cancelled) video.src = heroVideoSrc();
      });

    // iOS won't paint seeked frames until playback has been "blessed"
    // by a gesture — a muted play/pause on first touch unlocks it.
    const unlock = () => {
      video
        .play()
        .then(() => video.pause())
        .catch(() => {});
    };
    window.addEventListener("touchstart", unlock, { once: true, passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener("touchstart", unlock);
    };
  }, []);

  useGSAP(
    () => {
      const video = videoRef.current;
      const lineA = lineARef.current;
      const lineB = lineBRef.current;
      if (!video || !lineA || !lineB) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Hide the lockup before first paint; the scrub timeline reveals it.
      gsap.set(headRef.current, { autoAlpha: 0 });
      gsap.set([labelRef.current, paraRef.current], { autoAlpha: 0, y: 28 });
      if (ctaRef.current) gsap.set(ctaRef.current.children, { autoAlpha: 0, y: 24 });

      if (!fontsReady) return;

      // Frame-quantized seeking with one seek in flight at a time — if
      // the decoder is mid-seek (or the blob hasn't landed), remember
      // the latest target and apply it as soon as the video can.
      let pending = -1;
      let lastSought = -1;
      let lastSeekTime = 0;

      const flush = () => {
        if (pending < 0) return;
        const t = pending;
        pending = -1;
        lastSought = t;
        lastSeekTime = performance.now();
        video.currentTime = t;
      };

      const seek = (time: number) => {
        const now = performance.now();
        // Bypass lock if seek has been stalled or suspended for > 250ms
        const isStalled = video.seeking && (now - lastSeekTime > 250);

        if ((video.seeking && !isStalled) || video.readyState < 2) {
          pending = time;
          return;
        }
        pending = -1;
        lastSeekTime = now;
        lastSought = time;
        video.currentTime = time;
      };

      video.addEventListener("seeked", flush);
      video.addEventListener("loadeddata", flush);
      video.addEventListener("canplay", flush);

      const playhead = { time: 0 };
      const counter = counterRef.current;
      // The scrub ticks every animation frame, but the film only has 24
      // frames per second of it — skip ticks that land on the same frame
      // so idle-ish scroll costs no seeks and no DOM writes.
      let lastFrame = -1;
      const applyFrame = () => {
        const frame = Math.min(Math.round(playhead.time * FPS), FRAMES - 1);
        if (frame === lastFrame) return;
        lastFrame = frame;
        const t = frame / FPS;
        if (t !== lastSought) seek(t);
        if (counter) {
          counter.textContent = `${String(frame + 1).padStart(3, "0")} / ${FRAMES}`;
        }
      };

      const splitA = SplitText.create(lineA, { type: "lines", mask: "lines", linesClass: "split-line" });
      const splitB = SplitText.create(lineB, { type: "lines", mask: "lines", linesClass: "split-line" });
      gsap.set([...splitA.lines, ...splitB.lines], { yPercent: 120 });
      gsap.set(headRef.current, { autoAlpha: 1 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: PIN_DISTANCE,
          pin: true,
          scrub: true,
          anticipatePin: 1,
        },
      });

      // 0–10: scroll drives the film, quantized to its 24fps grid.
      tl.to(playhead, { time: LAST_FRAME, duration: 10, ease: "none", onUpdate: applyFrame }, 0);

      // A slow push-in that settles exactly as the ride ends.
      tl.fromTo(video, { scale: 1.08 }, { scale: 1, duration: 10 + HOLD, ease: "none" }, 0);

      // The lockup builds on the film's beats.
      tl.to(hintRef.current, { autoAlpha: 0, duration: 0.4, ease: "none" }, 0.1);
      tl.to(labelRef.current, { autoAlpha: 1, y: 0, duration: 1.1, ease: "power2.out" }, 0.35);
      tl.to(splitA.lines, { yPercent: 0, duration: 1.7, stagger: 0.15, ease: "power4.out" }, 0.6);
      tl.to(splitB.lines, { yPercent: 0, duration: 1.7, stagger: 0.15, ease: "power4.out" }, 4.2);
      tl.to(paraRef.current, { autoAlpha: 1, y: 0, duration: 1.3, ease: "power2.out" }, 7.0);
      if (ctaRef.current) {
        tl.to(ctaRef.current.children, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.18, ease: "power2.out" }, 7.8);
      }

      // Hold the last frame for a beat before the pin releases.
      tl.to({}, { duration: HOLD }, 10);

      // The pin spacer changes the page's height — re-measure every
      // trigger below us that may have been created first.
      ScrollTrigger.refresh();

      return () => {
        video.removeEventListener("seeked", flush);
        video.removeEventListener("loadeddata", flush);
        video.removeEventListener("canplay", flush);
        splitA.revert();
        splitB.revert();
      };
    },
    { scope: section, dependencies: [fontsReady], revertOnUpdate: true },
  );

  return (
    <section
      ref={section}
      className="relative -mt-16 grain h-[100svh] min-h-[620px] w-full overflow-hidden bg-ink"
    >
      {/* Film layer — src is attached in-effect once the blob is local. */}
      <video
        ref={videoRef}
        poster={POSTER}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 h-full w-full object-cover will-change-transform"
      />
      <div className="absolute inset-0 scrim-full" />

      <div className="relative mx-auto flex h-full max-w-[1600px] flex-col justify-end px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24">
        <div className="max-w-2xl">
          <p ref={labelRef} className="label text-white/80">
            Cycling first. Endurance always.
          </p>
          <h1
            ref={headRef}
            className="display mt-5 text-white text-[clamp(2.6rem,7vw,5.5rem)]"
          >
            <span ref={lineARef} className="block">
              Less noise.
            </span>
            <span ref={lineBRef} className="block">
              More intent.
            </span>
          </h1>
          <p
            ref={paraRef}
            className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-white/80"
          >
            Minimal cycling wear for riders who believe performance should look
            as considered as the bike beneath them.
          </p>
          <div ref={ctaRef} className="mt-8 flex flex-wrap gap-3">
            <Button href="/men" variant="solid-paper">
              Shop Men
            </Button>
            <Button href="/women" variant="outline-paper">
              Shop Women
            </Button>
          </div>
        </div>
      </div>

      {/* Frame counter — the film's timecode, driven by the same scrub. */}
      <span
        ref={counterRef}
        aria-hidden="true"
        className="label pointer-events-none absolute bottom-6 right-4 text-white/50 tabular-nums sm:right-6"
      >
        001 / {FRAMES}
      </span>

      {/* Scroll hint — fades as soon as the film starts moving. */}
      <div
        ref={hintRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3"
      >
        <span className="label text-white/70">Scroll</span>
        <span className="hint-line block h-8 w-px bg-white/60" />
      </div>
    </section>
  );
}

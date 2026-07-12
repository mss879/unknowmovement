"use client";

import { useEffect, useRef } from "react";

/**
 * Looping ambient background video that only decodes while near the
 * viewport. `preload="metadata"` keeps the file off the critical path
 * (it no longer competes with the hero scrub download), and an
 * IntersectionObserver starts playback just before the section enters
 * and pauses it once it has left — an off-screen 1080p loop otherwise
 * burns decode budget for the whole session. Reduced-motion → holds
 * the first frame, no playback.
 */
export function AmbientVideo({
  src,
  className = "",
}: {
  src: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Nudge off t=0 so browsers that lazy-decode still paint a frame.
      const showFrame = () => {
        video.currentTime = 0.001;
      };
      if (video.readyState >= 1) showFrame();
      else video.addEventListener("loadedmetadata", showFrame, { once: true });
      return () => video.removeEventListener("loadedmetadata", showFrame);
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        });
      },
      // Roll a little early so the loop is already moving on entry.
      { rootMargin: "300px 0px" },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="metadata"
      className={className}
    />
  );
}

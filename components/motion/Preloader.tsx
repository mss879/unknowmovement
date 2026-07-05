"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { preloadHeroVideo } from "@/lib/heroVideo";

const MIN_MS = 2500; // Floor duration for readability of the brand
const MAX_MS = 5500; // Safety ceiling to prevent blocking users on slow network
const POSTER = "/media/hero-poster.jpg";

export function Preloader() {
  const pathname = usePathname();
  const [done, setDone] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const topTextRef = useRef<HTMLDivElement>(null);
  const bottomTextRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let cancelled = false;
    let finished = false;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isHome = pathname === "/";

    // Lock page scroll at the top
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);

    const unlock = () => {
      document.body.style.overflow = prevOverflow;
      ScrollTrigger.refresh();
    };

    const state = { progress: 0 };
    const paint = () => {
      const pct = Math.round(state.progress * 100);
      if (countRef.current) countRef.current.textContent = String(pct).padStart(3, "0");
    };

    // Preload assets for the hero
    const fontsReady = (document.fonts?.ready ?? Promise.resolve()).then(() => {}).catch(() => {});
    const posterReady = new Promise<void>((res) => {
      const img = new Image();
      img.onload = () => res();
      img.onerror = () => res();
      img.src = POSTER;
    });
    const videoReady = isHome
      ? preloadHeroVideo().then(() => {}).catch(() => {})
      : Promise.resolve();

    const assetsReady = Promise.all([fontsReady, posterReady, videoReady]).then(() => {});
    const minTime = new Promise<void>((res) => setTimeout(res, MIN_MS));

    const finish = () => {
      if (finished || cancelled) return;
      finished = true;
      root.style.pointerEvents = "none";

      const exit = gsap.timeline({
        onComplete: () => {
          if (cancelled) return;
          unlock();
          setDone(true);
        },
      });

      exit
        // Snap progress to 100%
        .to(state, { progress: 1, duration: 0.35, ease: "power2.out", onUpdate: paint }, 0)
        // Fade out details inside the slit
        .to([countRef.current, infoRef.current], { autoAlpha: 0, duration: 0.25, ease: "power2.in" }, 0)
        // Scale down the horizontal slit line
        .to(lineRef.current, { scaleX: 0, duration: 0.35, ease: "power3.inOut" }, 0.05)
        // Slam top half up and bottom half down (camera shutter opening)
        .to(topTextRef.current, { y: "-100vh", duration: 0.8, ease: "power4.inOut" }, 0.1)
        .to(bottomTextRef.current, { y: "100vh", duration: 0.8, ease: "power4.inOut" }, 0.1)
        // Smoothly fade out the root overlay
        .to(root, { autoAlpha: 0, duration: 0.8, ease: "power3.inOut" }, 0.15);
    };

    // Reduced motion support: skip animations, simple fade out
    if (reduce) {
      state.progress = 1;
      paint();
      Promise.all([assetsReady, new Promise((r) => setTimeout(r, 900))]).then(() => {
        if (cancelled) return;
        gsap.to(root, {
          autoAlpha: 0,
          duration: 0.5,
          onComplete: () => {
            if (cancelled) return;
            unlock();
            setDone(true);
          },
        });
      });
      return () => {
        cancelled = true;
        document.body.style.overflow = prevOverflow;
      };
    }

    // ---- Entrance & Loading Animation ----
    gsap.set([topTextRef.current, bottomTextRef.current], { y: 0 });
    gsap.set(lineRef.current, { scaleX: 0 });
    gsap.set([countRef.current, infoRef.current], { autoAlpha: 0, y: 4 });

    const intro = gsap.timeline();
    intro
      // Animate split line in
      .to(lineRef.current, { scaleX: 1, duration: 1.0, ease: "power3.inOut" }, 0.15)
      // Open the shutter gap slightly
      .to(topTextRef.current, { y: "-1.5vw", duration: 1.2, ease: "power4.out" }, 0.35)
      .to(bottomTextRef.current, { y: "1.5vw", duration: 1.2, ease: "power4.out" }, 0.35)
      // Reveal tagline and loading counter inside the slit
      .to([countRef.current, infoRef.current], { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out" }, 0.65);

    // Crawl progress to 90% while assets load
    gsap.to(state, {
      progress: 0.9,
      duration: (MIN_MS / 1000) * 0.9,
      ease: "power1.inOut",
      onUpdate: paint,
    });

    // Complete loading when assets are ready and minimum time has passed
    Promise.all([assetsReady, minTime]).then(finish);
    const cap = setTimeout(finish, MAX_MS);

    return () => {
      cancelled = true;
      clearTimeout(cap);
      document.body.style.overflow = prevOverflow;
    };
  }, [pathname]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[100] bg-ink text-paper select-none overflow-hidden flex flex-col items-center justify-center"
    >
      <div className="relative w-full flex flex-col items-center justify-center">
        
        {/* Invisible Text Spacer to establish vertical/horizontal layout size */}
        <div className="display text-center text-transparent text-[clamp(2rem,7vw,5.5rem)] leading-none py-2 pointer-events-none select-none">
          Unknown Movement
        </div>

        {/* Top Shutter Half */}
        <div 
          ref={topTextRef}
          className="absolute inset-0 flex items-center justify-center select-none"
          style={{ clipPath: "inset(0 0 50% 0)" }}
        >
          <div className="display text-center text-paper text-[clamp(2rem,7vw,5.5rem)] leading-none py-2">
            Unknown Movement
          </div>
        </div>

        {/* Slit Elements */}
        <div className="absolute w-full max-w-[85vw] md:max-w-[65vw] h-8 flex items-center justify-between px-6 z-20 pointer-events-none">
          {/* Split Line */}
          <div 
            ref={lineRef}
            className="absolute inset-x-0 top-1/2 h-[1px] bg-ember/60 origin-center scale-x-0" 
          />

          {/* Left: Tagline */}
          <div 
            ref={infoRef}
            className="label text-ember opacity-0 text-[9px] md:text-[10px] tracking-[0.25em] bg-ink px-3 select-none"
          >
            Less noise. More intent.
          </div>

          {/* Right: Counter */}
          <span 
            ref={countRef} 
            className="label text-ember opacity-0 font-mono text-[9px] md:text-[10px] tracking-[0.25em] tabular-nums bg-ink px-3 select-none"
          >
            000
          </span>
        </div>

        {/* Bottom Shutter Half */}
        <div 
          ref={bottomTextRef}
          className="absolute inset-0 flex items-center justify-center select-none"
          style={{ clipPath: "inset(50% 0 0 0)" }}
        >
          <div className="display text-center text-paper text-[clamp(2rem,7vw,5.5rem)] leading-none py-2">
            Unknown Movement
          </div>
        </div>

      </div>
    </div>
  );
}


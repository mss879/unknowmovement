"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { placeholder } from "@/lib/images";
import { BLUR_INK } from "@/lib/media";

type Frame = { seed: string; label: string; tag: string };

const frames: Frame[] = [
  { seed: "um-hero-first-light-dawn-road", label: "First Light", tag: "The Road" },
  { seed: "um-split-men-rider", label: "Men", tag: "Cycling" },
  { seed: "um-women-independent-rider", label: "Women", tag: "Independent" },
  { seed: "um-craft-detail", label: "The Craft", tag: "Detail" },
  { seed: "um-hour-run", label: "The Unknown Hour", tag: "Ritual" },
];

/**
 * Signature moment: a pinned section that scrolls horizontally through
 * campaign frames as you scroll down (brief §8 — "a campaign film frozen
 * into frames"). Desktop = pinned + scrubbed; mobile = native swipe;
 * reduced-motion = native horizontal scroll, no pin.
 */
export function HorizontalGallery() {
  const section = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const el = track.current!;
        const pinEl = pin.current!;
        pinEl.style.overflowX = "hidden";

        const getDistance = () => el.scrollWidth - window.innerWidth;

        const tween = gsap.to(el, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => "+=" + getDistance(),
            scrub: 1,
            pin: pinEl,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        return () => {
          pinEl.style.overflowX = "";
          tween.scrollTrigger?.kill();
          tween.kill();
          gsap.set(el, { x: 0 });
        };
      });
    },
    { scope: section },
  );

  return (
    <section ref={section} className="relative bg-ink text-paper">
      <div
        ref={pin}
        className="no-scrollbar h-[100svh] overflow-x-auto overflow-y-hidden"
      >
        <div
          ref={track}
          className="flex h-full w-max items-center gap-4 px-4 sm:gap-6 sm:px-6 lg:px-8"
        >
          {/* Intro panel */}
          <div className="flex h-[72vh] w-[78vw] shrink-0 flex-col justify-end sm:w-[52vw] lg:w-[34vw]">
            <p className="label text-paper/60">The Campaign</p>
            <h2 className="display mt-4 text-white text-[clamp(2.2rem,4vw,3.4rem)]">
              A film,
              <br />
              frozen into frames.
            </h2>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-paper/70">
              Scroll through the world of First Light — the road, the riders,
              the ritual.
            </p>
          </div>

          {frames.map((f) => (
            <figure
              key={f.seed}
              className="relative grain h-[72vh] w-[82vw] shrink-0 overflow-hidden bg-ink-soft sm:w-[56vw] lg:w-[40vw]"
            >
              <Image
                src={placeholder(f.seed, 900, 1100)}
                alt={f.label}
                fill
                sizes="(max-width:1024px) 82vw, 40vw"
                placeholder="blur"
                blurDataURL={BLUR_INK}
                className="img-quiet object-cover"
              />
              <div className="absolute inset-0 scrim-b" />
              <figcaption className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                <span className="display text-3xl text-white lg:text-4xl">
                  {f.label}
                </span>
                <span className="label text-white/70">{f.tag}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

/**
 * Full-bleed hero image with three scroll-driven moves:
 *  1. a clip-path "opening" reveal + fade on first enter,
 *  2. a scrubbed vertical parallax as the section passes through,
 *  3. a held base zoom so the parallax never exposes an edge.
 * Drop inside a `relative overflow-hidden` section. Reduced-motion → static.
 */
export function CinematicImage({
  src,
  alt,
  priority = false,
  sizes = "100vw",
  blurDataURL,
  strength = 10,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  sizes?: string;
  blurDataURL?: string;
  strength?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        gsap.set(inner.current, { scale: 1.02 });
        return;
      }

      gsap.set(inner.current, { scale: 1.3, transformOrigin: "50% 50%" });

      // 1 + 3: reveal the frame (clip + fade), once on enter.
      gsap.fromTo(
        inner.current,
        { clipPath: "inset(14% 18% 14% 18%)", autoAlpha: 0.35 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          autoAlpha: 1,
          duration: 1.4,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, start: "top 90%", once: true },
        },
      );

      // 2: scrubbed parallax drift through the viewport.
      gsap.fromTo(
        inner.current,
        { yPercent: -strength },
        {
          yPercent: strength,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    },
    { scope: root },
  );

  return (
    <div ref={root} className="absolute inset-0 overflow-hidden">
      <div ref={inner} className="absolute inset-0 will-change-transform">
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          placeholder={blurDataURL ? "blur" : undefined}
          blurDataURL={blurDataURL}
          className="img-quiet object-cover"
        />
      </div>
    </div>
  );
}

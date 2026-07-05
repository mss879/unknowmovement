"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText } from "@/lib/gsap";

/**
 * Masked line/word reveal for headings (SplitText). Lines rise up from
 * behind a clip mask with a stagger on enter — the editorial "high-end"
 * heading move. Splits after fonts load so line-wrapping is correct.
 * Reduced-motion → text shown as-is.
 */
export function RevealText({
  children,
  as: Tag = "h2",
  className = "",
  type = "lines",
  stagger = 0.12,
  y = 115,
  duration = 1,
  start = "top 85%",
  delay = 0,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  type?: "lines" | "words" | "lines,words";
  stagger?: number;
  y?: number;
  duration?: number;
  start?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      let split: InstanceType<typeof SplitText> | null = null;

      const run = () => {
        split = SplitText.create(el, {
          type,
          mask: type.includes("lines") ? "lines" : "words",
          linesClass: "split-line",
        });
        const targets = type.includes("lines") ? split.lines : split.words;
        gsap.set(el, { autoAlpha: 1 });
        gsap.from(targets, {
          yPercent: y,
          opacity: 0,
          duration,
          ease: "power4.out",
          stagger,
          delay,
          scrollTrigger: { trigger: el, start, once: true },
        });
      };

      // Hide until split to avoid a flash of un-masked text.
      gsap.set(el, { autoAlpha: 0 });
      if (document.fonts?.ready) {
        document.fonts.ready.then(run);
      } else {
        run();
      }

      return () => split?.revert();
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}

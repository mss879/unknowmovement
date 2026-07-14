"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Subtle fade + rise when a section enters the viewport (brief §10:
 * "subtle fade, slow image zoom" — no heavy parallax). Honors
 * prefers-reduced-motion by rendering fully visible immediately.
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: React.ElementType;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);
  // Once the entrance has played, drop the will-change hint — keeping
  // dozens of settled blocks layer-promoted wastes GPU memory and adds
  // compositing work on every scrolled frame.
  const [settled, setSettled] = useState(false);

  // matchMedia is a browser-only API, so the reduced-motion check cannot
  // happen during render — reading it in an effect and settling state is the
  // intended shape here, not a cascading render.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      /* eslint-disable react-hooks/set-state-in-effect */
      setShown(true);
      setSettled(true);
      /* eslint-enable react-hooks/set-state-in-effect */
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setShown(true);
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={className}
      onTransitionEnd={(e: React.TransitionEvent) => {
        if (e.target === ref.current && e.propertyName === "transform") {
          setSettled(true);
        }
      }}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "translateY(0)" : "translateY(16px)",
        transition: `opacity 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform 0.9s cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
        willChange: settled ? "auto" : "opacity, transform",
      }}
    >
      {children}
    </Tag>
  );
}

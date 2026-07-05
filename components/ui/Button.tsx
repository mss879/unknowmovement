import Link from "next/link";
import type { ComponentProps } from "react";

/**
 * CTA — square corners, no glow (brief §10). Outline or solid,
 * on light or dark grounds. Renders as a Link.
 */
type Variant = "solid-ink" | "outline-ink" | "solid-paper" | "outline-paper";

const base =
  "inline-flex items-center justify-center gap-2 label px-6 py-3.5 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]";

const variants: Record<Variant, string> = {
  "solid-ink": "bg-ink text-paper hover:bg-ink-soft",
  "outline-ink":
    "border border-ink/70 text-ink hover:bg-ink hover:text-paper",
  "solid-paper": "bg-white text-ink hover:bg-stone",
  "outline-paper":
    "border border-white/70 text-white hover:bg-white hover:text-ink",
};

export function Button({
  href,
  children,
  variant = "solid-ink",
  className = "",
  ...rest
}: {
  href: string;
  variant?: Variant;
} & ComponentProps<typeof Link>) {
  return (
    <Link
      href={href}
      className={`${base} ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </Link>
  );
}

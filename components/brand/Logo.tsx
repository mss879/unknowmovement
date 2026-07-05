import Link from "next/link";

/**
 * Unknown Movement mark.
 * Circle = continuity / community. Rising bars = climb + cadence,
 * the measured discipline behind endurance (brief §10, "Logo meaning").
 * Drawn with currentColor so it inherits ink/paper from context.
 */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      aria-hidden="true"
      role="presentation"
    >
      <circle cx="20" cy="20" r="18.5" stroke="currentColor" strokeWidth="1.5" />
      {/* Rising cadence bars */}
      <g fill="currentColor">
        <rect x="11" y="24" width="2.6" height="6" />
        <rect x="15.4" y="20" width="2.6" height="10" />
        <rect x="19.8" y="15" width="2.6" height="15" />
        <rect x="24.2" y="10" width="2.6" height="20" />
      </g>
    </svg>
  );
}

export function Logo({
  className = "",
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="Unknown Movement — home"
      className={`inline-flex items-center gap-2.5 ${className}`}
    >
      <LogoMark className="h-6 w-6 shrink-0" />
      {showWordmark && (
        <span className="font-josefin font-bold uppercase text-[0.98rem] leading-none tracking-[0.14em]">
          Unknown&nbsp;Movement
        </span>
      )}
    </Link>
  );
}

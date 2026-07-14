"use client";

import Link from "next/link";
import { useEffect } from "react";

/**
 * Route-level error boundary.
 *
 * Shows a human sentence and a retry, never the raw error: a thrown
 * message can carry a query, a path, or a key fragment, and this page is
 * seen by shoppers. The real detail goes to the server logs, and `digest`
 * is the id that ties this screen to that log line.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[unknown-movement] route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <p className="label text-fog">Something broke</p>
      <h1 className="display mt-4 text-[clamp(1.8rem,5vw,3rem)]">A mechanical, mid-ride</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-fog">
        This page failed to load. Try again — if it keeps happening, get in touch and we&apos;ll
        sort it.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="label bg-ink px-6 py-3.5 text-paper transition-colors hover:bg-ink-soft"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="label border border-ink/70 px-6 py-3.5 transition-colors hover:bg-ink hover:text-paper"
        >
          Back Home
        </Link>
      </div>

      {error.digest && (
        <p className="mt-8 font-mono text-[0.68rem] text-ash">Reference: {error.digest}</p>
      )}
    </div>
  );
}

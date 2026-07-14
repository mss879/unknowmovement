import Link from "next/link";

/**
 * Root 404. Lives at the app root rather than inside (shop) so that a
 * missing /admin route gets it too — but it renders its own minimal
 * chrome, since a route group's layout can't wrap the root not-found.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="label text-fog">404</p>
      <h1 className="display mt-4 text-[clamp(2rem,6vw,3.5rem)]">This road goes nowhere</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-fog">
        The page you were looking for has moved, sold out, or never existed. The ride continues
        elsewhere.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="label bg-ink px-6 py-3.5 text-paper transition-colors hover:bg-ink-soft"
        >
          Back Home
        </Link>
        <Link
          href="/categories"
          className="label border border-ink/70 px-6 py-3.5 transition-colors hover:bg-ink hover:text-paper"
        >
          Shop the Range
        </Link>
      </div>
    </div>
  );
}

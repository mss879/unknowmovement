/**
 * Single source of truth for the hero scrub clip. The preloader kicks
 * this off up front so the multi-MB file is already a local blob by the
 * time the hero needs to scrub it; the hero then reuses the very same
 * promise instead of fetching again. The object URL lives for the whole
 * session (the hero is always on the home route), so it is intentionally
 * never revoked — one blob, created once.
 */

const SRC_DESKTOP = "/media/hero-scrub-900.mp4";
const SRC_MOBILE = "/media/hero-scrub-540.mp4";

let urlPromise: Promise<string> | null = null;

/** The source the current viewport should use (mobile gets the lighter file). */
export function heroVideoSrc(): string {
  return typeof window !== "undefined" &&
    window.matchMedia("(max-width: 767px)").matches
    ? SRC_MOBILE
    : SRC_DESKTOP;
}

/**
 * Fetch the clip once and resolve to a local blob URL. Shared across the
 * preloader and the hero — the first caller starts the download, every
 * later caller awaits the same result. Rejects if the fetch fails so
 * callers can fall back to streaming the file by its plain URL.
 */
export function preloadHeroVideo(): Promise<string> {
  if (urlPromise) return urlPromise;
  if (typeof window === "undefined") {
    return Promise.reject(new Error("preloadHeroVideo is client-only"));
  }
  urlPromise = fetch(heroVideoSrc())
    .then((res) => (res.ok ? res.blob() : Promise.reject(new Error("hero video fetch failed"))))
    .then((blob) => URL.createObjectURL(blob));
  return urlPromise;
}

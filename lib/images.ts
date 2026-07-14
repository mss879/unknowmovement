/**
 * Editorial image sourcing.
 *
 * Maps a stable "seed" to a campaign asset in /public/images, so editorial
 * pages (journal, unknown-hour, homepage bands) name an image by intent
 * rather than by filename.
 *
 * PRODUCT imagery no longer comes through here. It lives in the database
 * (product_images) and is uploaded from /admin, so a product's photos are
 * the client's to change without a deploy. This helper covers only the
 * fixed editorial furniture of the site.
 *
 * The `w`/`h` arguments are advisory — next/image resizes from the `sizes`
 * attribute at each call site. They stay in the signature because they
 * document the intended aspect where the helper is used.
 */
const EDITORIAL: Record<string, string> = {
  // Homepage
  "um-hero-first-light-dawn-road": "/images/hero_dawn_road.png",
  "um-split-men-rider": "/images/cyclist_men_dawn.png",
  "um-split-women-rider": "/images/cyclist_women_dawn.png",
  "um-women-independent-rider": "/images/cyclist_women_dawn.png",
  "um-drop01-first-light-feature": "/images/jersey_graphite_detail.png",
  "um-craft-detail": "/images/jersey_graphite_detail.png",

  // The Unknown Hour
  "um-unknown-hour-page-dawn": "/images/hero_dawn_road.png",
  "um-hour-cycling": "/images/cyclist_men_dawn.png",
  "um-hour-run": "/images/runner_dawn.png",
  "um-hour-swim": "/images/swimmer_dawn.png",
  "um-hour-train": "/images/athlete_train_dawn.png",

  // Journal
  "um-journal-1": "/images/cyclist_men_dawn.png",
  "um-journal-2": "/images/jersey_graphite_detail.png",
  "um-journal-3": "/images/jersey_graphite_detail.png",
  "um-journal-4": "/images/cyclist_men_dawn.png",
};

const FALLBACK = "/images/hero_dawn_road.png";

export function placeholder(seed: string, w: number, h: number): string {
  void w;
  void h;
  return EDITORIAL[seed.toLowerCase()] ?? FALLBACK;
}

/**
 * Placeholder image sourcing for the frontend phase.
 *
 * All imagery flows through this helper so that when real campaign
 * photography (or a CDN) is ready, only this file changes — every
 * component keeps calling `placeholder(seed, w, h)`.
 *
 * We use grayscale picsum seeds so the whole site reads as one quiet,
 * monochrome "campaign film" per the brand's image direction.
 */
export function placeholder(seed: string, w: number, h: number): string {
  // Map seed prefixes or specific seeds to our premium local assets
  const key = seed.toLowerCase();
  
  if (key.includes("flj-1") || key.includes("flwj-1")) return "/images/jersey_graphite_studio.png";
  if (key.includes("flj-2") || key.includes("flwj-2")) return "/images/jersey_graphite_detail.png";
  if (key.includes("flj-3") || key.includes("flwj-3")) return "/images/cyclist_women_dawn.png";
  
  if (key.includes("flb-") || key.includes("flwb-") || key.includes("crb-") || key.includes("crbw-")) {
    return "/images/bib_short_black_studio.png";
  }
  
  if (key.includes("crj-") || key.includes("crjw-")) return "/images/jersey_stone_studio.png";
  if (key.includes("base") || key.includes("basew")) return "/images/base_layer_offwhite.png";
  if (key.includes("gilet")) return "/images/gilet_graphite_studio.png";
  if (key.includes("jacket")) return "/images/jacket_graphite_studio.png";
  if (key.includes("sock")) return "/images/socks_offwhite_studio.png";
  if (key.includes("cap")) return "/images/cap_black_studio.png";
  if (key.includes("musette")) return "/images/musette_stone_studio.png";
  
  // Editorial and Categories
  if (key.includes("cat-jerseys")) return "/images/jersey_graphite_studio.png";
  if (key.includes("cat-bibs")) return "/images/bib_short_black_studio.png";
  if (key.includes("cat-base")) return "/images/base_layer_offwhite.png";
  if (key.includes("cat-gilets")) return "/images/gilet_graphite_studio.png";
  if (key.includes("cat-socks")) return "/images/socks_offwhite_studio.png";
  if (key.includes("cat-caps")) return "/images/cap_black_studio.png";
  if (key.includes("cat-acc")) return "/images/musette_stone_studio.png";
  
  if (key.includes("hero") || key.includes("dawn") || key.includes("drops-hero")) return "/images/hero_dawn_road.png";
  if (key.includes("split-men") || key.includes("feat-coreride") || key.includes("feat-performance")) return "/images/cyclist_men_dawn.png";
  if (key.includes("split-women") || key.includes("feat-fl-women") || key.includes("women-independent") || key.includes("feat-performance-w") || key.includes("feat-coreride-w")) return "/images/cyclist_women_dawn.png";
  
  if (key.includes("hour-cycling") || key.includes("journal-1") || key.includes("journal-4")) return "/images/cyclist_men_dawn.png";
  if (key.includes("hour-run")) return "/images/runner_dawn.png";
  if (key.includes("hour-swim")) return "/images/swimmer_dawn.png";
  if (key.includes("hour-train")) return "/images/athlete_train_dawn.png";
  
  if (key.includes("journal-2")) return "/images/jersey_graphite_detail.png";
  if (key.includes("journal-3")) return "/images/jersey_graphite_detail.png";
  
  return "/images/hero_dawn_road.png"; // fallback
}

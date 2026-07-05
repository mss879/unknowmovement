/**
 * Product catalog + journal content.
 *
 * This is the single source of truth for the storefront during the
 * frontend phase. Every component reads products through the selectors
 * at the bottom (getProduct, productsByGender, teaserProducts, …) so the
 * backend can later replace the `products` array with a real data source
 * without touching any UI.
 *
 * Pricing rule (brief §6): prices live on the product objects, but the
 * homepage teaser components deliberately never render them.
 */

export type Gender = "men" | "women" | "unisex";

export type CategorySlug =
  | "jerseys"
  | "bib-shorts"
  | "base-layers"
  | "gilets"
  | "socks"
  | "caps"
  | "accessories";

export type ProductStatus = "drop" | "core" | "coming-soon";

export type Product = {
  slug: string;
  name: string;
  gender: Gender;
  category: CategorySlug;
  price: number; // GBP. Shown on collection + product pages, never on homepage.
  colorway: string;
  status: ProductStatus;
  dropTag?: string; // e.g. "Drop 01 — First Light"
  tagline: string; // one-line emotional description (brief: PDP top line)
  seeds: string[]; // gallery image seeds → placeholder()
  sizes: string[];
  details: {
    fit: string;
    fabric: string;
    construction: string;
    care: string;
  };
};

export const categories: { slug: CategorySlug; name: string; seed: string }[] = [
  { slug: "jerseys", name: "Jerseys", seed: "um-cat-jerseys" },
  { slug: "bib-shorts", name: "Bib Shorts", seed: "um-cat-bibs" },
  { slug: "base-layers", name: "Base Layers", seed: "um-cat-base" },
  { slug: "gilets", name: "Gilets / Vests", seed: "um-cat-gilets" },
  { slug: "socks", name: "Socks", seed: "um-cat-socks" },
  { slug: "caps", name: "Caps", seed: "um-cat-caps" },
  { slug: "accessories", name: "Accessories", seed: "um-cat-acc" },
];

export const categoryName = (slug: CategorySlug): string =>
  categories.find((c) => c.slug === slug)?.name ?? slug;

const RIDE_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const ACC_SIZES = ["One Size"];

const firstLightFit =
  "Race fit. Cut close through the chest and sleeve to sit still at speed. Size up one for a club fit.";
const gripperNote =
  "Laser-cut leg hems with a low-profile silicone gripper that holds without marking the skin.";

export const products: Product[] = [
  // ---- DROP 01 — FIRST LIGHT (the four homepage teasers) ----
  {
    slug: "first-light-jersey",
    name: "First Light Jersey",
    gender: "men",
    category: "jerseys",
    price: 185,
    colorway: "Graphite",
    status: "drop",
    dropTag: "Drop 01 — First Light",
    tagline: "Made for the hour before the world wakes.",
    seeds: ["um-flj-1", "um-flj-2", "um-flj-3"],
    sizes: RIDE_SIZES,
    details: {
      fit: firstLightFit,
      fabric:
        "Italian-milled 135gsm performance knit with a matte, light-drinking finish. Four-way stretch, fast-wicking, quiet against the wind.",
      construction:
        "Bonded seams through the shoulder, three rear cargo pockets with a secure zip valuables pocket, full-length YKK camlock zip.",
      care: "Cold wash inside out with like colours. Do not tumble dry. Do not iron graphics.",
    },
  },
  {
    slug: "first-light-bib-short",
    name: "First Light Bib Short",
    gender: "men",
    category: "bib-shorts",
    price: 210,
    colorway: "Black",
    status: "drop",
    dropTag: "Drop 01 — First Light",
    tagline: "Hours disappear. The fit does not.",
    seeds: ["um-flb-1", "um-flb-2", "um-flb-3"],
    sizes: RIDE_SIZES,
    details: {
      fit: firstLightFit,
      fabric:
        "Compressive Lycra power-band fabric with a soft brushed interior. Engineered zones for support without bulk.",
      construction: `Multi-density endurance chamois rated for long days. ${gripperNote}`,
      care: "Cold wash inside out. Do not tumble dry. Do not iron the chamois.",
    },
  },
  {
    slug: "first-light-womens-jersey",
    name: "First Light Women's Jersey",
    gender: "women",
    category: "jerseys",
    price: 185,
    colorway: "Graphite",
    status: "drop",
    dropTag: "Drop 01 — First Light",
    tagline: "Built independently. Never adapted.",
    seeds: ["um-flwj-1", "um-flwj-2", "um-flwj-3"],
    sizes: RIDE_SIZES,
    details: {
      fit: "Women's race fit developed on its own block — not a scaled men's pattern. Close through the waist, longer in the sleeve.",
      fabric:
        "Italian-milled 135gsm performance knit with a matte finish. Four-way stretch and fast-wicking.",
      construction:
        "Bonded shoulder seams, three rear cargo pockets with zip valuables pocket, full-length YKK camlock zip.",
      care: "Cold wash inside out with like colours. Do not tumble dry.",
    },
  },
  {
    slug: "first-light-womens-bib-short",
    name: "First Light Women's Bib Short",
    gender: "women",
    category: "bib-shorts",
    price: 210,
    colorway: "Black",
    status: "drop",
    dropTag: "Drop 01 — First Light",
    tagline: "The quiet confidence of a fit that was made for you.",
    seeds: ["um-flwb-1", "um-flwb-2", "um-flwb-3"],
    sizes: RIDE_SIZES,
    details: {
      fit: "Women's specific bib architecture with a comfort halter back for easy stops. Independent block, not adapted.",
      fabric:
        "Compressive power-band Lycra with a brushed interior for warmth on cold starts.",
      construction: `Women's endurance chamois with anatomic support. ${gripperNote}`,
      care: "Cold wash inside out. Do not tumble dry. Do not iron the chamois.",
    },
  },

  // ---- CORE RIDE (men) ----
  {
    slug: "core-ride-jersey-mens",
    name: "Core Ride Jersey",
    gender: "men",
    category: "jerseys",
    price: 155,
    colorway: "Stone",
    status: "core",
    tagline: "The everyday jersey you stop thinking about.",
    seeds: ["um-crj-1", "um-crj-2"],
    sizes: RIDE_SIZES,
    details: {
      fit: "Club fit. A touch more room than race for all-day comfort.",
      fabric: "Breathable 145gsm knit with UPF protection for long summer miles.",
      construction: "Three rear pockets, reflective rear tab, full-length zip.",
      care: "Cold wash inside out. Do not tumble dry.",
    },
  },
  {
    slug: "core-ride-bib-mens",
    name: "Core Ride Bib Short",
    gender: "men",
    category: "bib-shorts",
    price: 175,
    colorway: "Black",
    status: "core",
    tagline: "Comfort that earns its place on every ride.",
    seeds: ["um-crb-1", "um-crb-2"],
    sizes: RIDE_SIZES,
    details: {
      fit: "Club fit with a supportive waist and soft leg grippers.",
      fabric: "Durable compressive fabric with a brushed interior.",
      construction: `All-day chamois with pressure-relief channels. ${gripperNote}`,
      care: "Cold wash inside out. Do not tumble dry.",
    },
  },
  {
    slug: "thermal-base-layer-mens",
    name: "Dawn Base Layer",
    gender: "men",
    category: "base-layers",
    price: 75,
    colorway: "Off White",
    status: "core",
    tagline: "The first layer for the coldest starts.",
    seeds: ["um-base-1", "um-base-2"],
    sizes: RIDE_SIZES,
    details: {
      fit: "Second-skin fit to trap warmth without adding bulk under a jersey.",
      fabric: "Merino-blend grid fleece that regulates across changing temperatures.",
      construction: "Flatlock seams, tagless neck, dropped rear hem.",
      care: "Cold wash. Do not tumble dry. Do not bleach.",
    },
  },
  {
    slug: "shadow-gilet-mens",
    name: "Shadow Gilet",
    gender: "men",
    category: "gilets",
    price: 130,
    colorway: "Graphite",
    status: "core",
    tagline: "Cut the wind. Keep the intent.",
    seeds: ["um-gilet-1", "um-gilet-2"],
    sizes: RIDE_SIZES,
    details: {
      fit: "Aero fit designed to sit flat over a jersey with no flap.",
      fabric: "Windproof front panel with a breathable mesh back.",
      construction: "Packs into its own rear pocket, full zip, reflective trim.",
      care: "Cold wash. Do not tumble dry.",
    },
  },

  // ---- CORE RIDE (women) ----
  {
    slug: "core-ride-jersey-womens",
    name: "Core Ride Jersey",
    gender: "women",
    category: "jerseys",
    price: 155,
    colorway: "Stone",
    status: "core",
    tagline: "Your everyday jersey, on its own terms.",
    seeds: ["um-crjw-1", "um-crjw-2"],
    sizes: RIDE_SIZES,
    details: {
      fit: "Women's club fit developed on its own block.",
      fabric: "Breathable 145gsm knit with UPF protection.",
      construction: "Three rear pockets, reflective rear tab, full-length zip.",
      care: "Cold wash inside out. Do not tumble dry.",
    },
  },
  {
    slug: "core-ride-bib-womens",
    name: "Core Ride Bib Short",
    gender: "women",
    category: "bib-shorts",
    price: 175,
    colorway: "Black",
    status: "core",
    tagline: "All-day comfort, built for you from the start.",
    seeds: ["um-crbw-1", "um-crbw-2"],
    sizes: RIDE_SIZES,
    details: {
      fit: "Women's club fit with comfort halter back.",
      fabric: "Compressive fabric with a brushed interior.",
      construction: `Women's all-day chamois with pressure relief. ${gripperNote}`,
      care: "Cold wash inside out. Do not tumble dry.",
    },
  },
  {
    slug: "dawn-base-layer-womens",
    name: "Dawn Base Layer",
    gender: "women",
    category: "base-layers",
    price: 75,
    colorway: "Off White",
    status: "core",
    tagline: "Warmth that starts before sunrise.",
    seeds: ["um-basew-1", "um-basew-2"],
    sizes: RIDE_SIZES,
    details: {
      fit: "Women's second-skin fit.",
      fabric: "Merino-blend grid fleece for temperature regulation.",
      construction: "Flatlock seams, tagless neck, dropped rear hem.",
      care: "Cold wash. Do not tumble dry.",
    },
  },

  // ---- ACCESSORIES (unisex) ----
  {
    slug: "cadence-sock",
    name: "Cadence Sock",
    gender: "unisex",
    category: "socks",
    price: 22,
    colorway: "Off White",
    status: "core",
    tagline: "The measure of a considered kit.",
    seeds: ["um-sock-1", "um-sock-2"],
    sizes: ["S/M", "L/XL"],
    details: {
      fit: "Compressive 15cm cuff with a left/right anatomic footbed.",
      fabric: "Breathable mesh instep with a cushioned sole.",
      construction: "Seamless toe, arch support band.",
      care: "Cold wash. Do not tumble dry.",
    },
  },
  {
    slug: "unknown-hour-cap",
    name: "Unknown Hour Cap",
    gender: "unisex",
    category: "caps",
    price: 32,
    colorway: "Black",
    status: "core",
    tagline: "The quiet signal, worn under every helmet.",
    seeds: ["um-cap-1", "um-cap-2"],
    sizes: ACC_SIZES,
    details: {
      fit: "Classic three-panel fit with a short brim.",
      fabric: "Lightweight cotton-blend with a moisture band.",
      construction: "Embroidered mark, elastic rear.",
      care: "Hand wash. Reshape and air dry.",
    },
  },
  {
    slug: "ritual-musette",
    name: "Ritual Musette",
    gender: "unisex",
    category: "accessories",
    price: 28,
    colorway: "Stone",
    status: "core",
    tagline: "Carry the essentials. Leave the noise.",
    seeds: ["um-musette-1", "um-musette-2"],
    sizes: ACC_SIZES,
    details: {
      fit: "Single-strap musette sized for a cafe stop.",
      fabric: "Heavy organic cotton canvas.",
      construction: "Reinforced strap, internal pocket, screen-printed mark.",
      care: "Cold wash. Air dry.",
    },
  },

  // ---- COMING SOON ----
  {
    slug: "first-light-thermal-jacket",
    name: "First Light Thermal Jacket",
    gender: "men",
    category: "gilets",
    price: 260,
    colorway: "Graphite",
    status: "coming-soon",
    dropTag: "Drop 02 — Coming Soon",
    tagline: "The next chapter of the dawn.",
    seeds: ["um-jacket-1", "um-jacket-2"],
    sizes: RIDE_SIZES,
    details: {
      fit: "Aero thermal fit for cold, fast rides.",
      fabric: "Wind- and water-resistant softshell with a thermal grid interior.",
      construction: "Storm flap, three rear pockets, reflective detailing.",
      care: "Cold wash. Do not tumble dry.",
    },
  },
];

// ---------------------------- selectors ----------------------------

export const getProduct = (slug: string): Product | undefined =>
  products.find((p) => p.slug === slug);

export const productsByGender = (gender: Gender): Product[] =>
  products.filter((p) => p.gender === gender || p.gender === "unisex");

export const teaserProducts = (): Product[] =>
  products.filter((p) => p.dropTag?.startsWith("Drop 01")).slice(0, 4);

export const dropProducts = (): Product[] =>
  products.filter((p) => p.status === "drop");

export const comingSoonProducts = (): Product[] =>
  products.filter((p) => p.status === "coming-soon");

export const formatPrice = (price: number): string =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: 0,
  }).format(price);

export const genderLabel = (gender: Gender): string =>
  gender === "men" ? "Men" : gender === "women" ? "Women" : "Unisex";

// --------------------------- journal ------------------------------

export type JournalEntry = {
  slug: string;
  kind: "Notes From The Road" | "Design Notes" | "Rider Stories";
  title: string;
  excerpt: string;
  seed: string;
};

export const journal: JournalEntry[] = [
  {
    slug: "the-hour-before",
    kind: "Notes From The Road",
    title: "The Hour Before",
    excerpt: "Why we ride into the dark, and what the road gives back at first light.",
    seed: "um-journal-1",
  },
  {
    slug: "one-block-for-women",
    kind: "Design Notes",
    title: "One Block, Built For Women",
    excerpt: "How the First Light women's fit was drawn from scratch — never scaled down.",
    seed: "um-journal-2",
  },
  {
    slug: "the-weight-of-a-seam",
    kind: "Design Notes",
    title: "The Weight Of A Seam",
    excerpt: "Bonded shoulders, laser hems, and the details you only feel at speed.",
    seed: "um-journal-3",
  },
  {
    slug: "riders-of-the-unknown-hour",
    kind: "Rider Stories",
    title: "Riders Of The Unknown Hour",
    excerpt: "Three riders on the ritual of leaving before the world is awake.",
    seed: "um-journal-4",
  },
];

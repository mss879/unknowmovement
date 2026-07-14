/**
 * Sri Lanka delivery geography. Client-safe.
 *
 * All 25 administrative districts, grouped by province. The checkout uses
 * a select rather than a free-text field so that admin order filtering and
 * any future courier rate-card stay on a fixed vocabulary.
 */

export const SRI_LANKA_DISTRICTS = [
  // Western
  "Colombo",
  "Gampaha",
  "Kalutara",
  // Central
  "Kandy",
  "Matale",
  "Nuwara Eliya",
  // Southern
  "Galle",
  "Matara",
  "Hambantota",
  // Northern
  "Jaffna",
  "Kilinochchi",
  "Mannar",
  "Vavuniya",
  "Mullaitivu",
  // Eastern
  "Batticaloa",
  "Ampara",
  "Trincomalee",
  // North Western
  "Kurunegala",
  "Puttalam",
  // North Central
  "Anuradhapura",
  "Polonnaruwa",
  // Uva
  "Badulla",
  "Monaragala",
  // Sabaragamuwa
  "Ratnapura",
  "Kegalle",
] as const;

export type District = (typeof SRI_LANKA_DISTRICTS)[number];

export function isDistrict(value: string): value is District {
  return (SRI_LANKA_DISTRICTS as readonly string[]).includes(value);
}

/**
 * Sri Lankan mobile and landline numbers.
 * Accepts 0771234567, 077 123 4567, +94771234567, 0094771234567.
 */
export function isValidPhone(value: string): boolean {
  const digits = value.replace(/[\s()-]/g, "");
  return /^(?:\+94|0094|94|0)?[1-9]\d{8}$/.test(digits);
}

/** Normalise any accepted form to local 0XXXXXXXXX for the admin/courier. */
export function normalizePhone(value: string): string {
  const digits = value.replace(/[\s()-]/g, "").replace(/^(?:\+94|0094|94)/, "");
  return digits.startsWith("0") ? digits : `0${digits}`;
}

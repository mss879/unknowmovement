/**
 * Formatting helpers. Pure and client-safe — imported by both Server and
 * Client Components.
 *
 * Money is handled as integer cents everywhere in this codebase. It is
 * only ever divided by 100 at the moment of display, here.
 */

import type { Gender, OrderStatus, PaymentMethod, PaymentStatus } from "@/lib/types";

export const CURRENCY_CODE = "LKR";

/**
 * Rs. 24,500 — Sri Lankan rupees.
 *
 * Deliberately hand-formatted rather than Intl.NumberFormat("en-LK"):
 * the currency symbol ICU picks for LKR varies by platform and Node ICU
 * build, and a server/client disagreement here is a hydration error on
 * every price on the site. Grouping is western (24,500), which matches
 * Sri Lankan retail convention.
 *
 * Whole rupees print without decimals; anything with cents prints both.
 */
export function formatPrice(cents: number): string {
  const rupees = Math.round(cents) / 100;
  const hasFraction = Math.round(cents) % 100 !== 0;
  return `Rs. ${rupees.toLocaleString("en-US", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function genderLabel(gender: Gender): string {
  return gender === "men" ? "Men" : gender === "women" ? "Women" : "Unisex";
}

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  cod: "Cash on Delivery",
  bank_transfer: "Bank Transfer",
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  pending: "Payment pending",
  awaiting_verification: "Awaiting verification",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

/** 14 July 2026 — unambiguous, and stable across server and client. */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Colombo",
  });
}

/** 14 Jul 2026, 15:04 */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Colombo",
  });
}

/**
 * "First Light Jersey" -> "first-light-jersey".
 * Mirrors the `^[a-z0-9]+(-[a-z0-9]+)*$` check constraint on
 * products.slug and categories.slug, so the admin form can't submit a
 * slug the database will reject.
 */
export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip combining accents
    .toLowerCase()
    .replace(/['’]/g, "") // women's -> womens, not women-s
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Rs. 24,500 -> 2450000. Accepts "24500", "24,500", "24500.50". */
export function rupeesToCents(input: string): number {
  const cleaned = input.replace(/[^0-9.]/g, "");
  const value = Number.parseFloat(cleaned);
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value * 100);
}

/** 2450000 -> "24500.00". For prefilling a number input in the admin. */
export function centsToRupeeInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

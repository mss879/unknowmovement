"use client";

import { useEffect } from "react";
import { useCart } from "@/components/cart/CartProvider";

/**
 * Empties the basket once the order is confirmed.
 *
 * Deliberately here and not in the checkout action: the action redirects,
 * and clearing localStorage from the server is impossible anyway. Clearing
 * on arrival at the confirmation page means the basket only empties once
 * the order genuinely exists — if placing it failed, the shopper still has
 * their items.
 */
export function ClearCartOnMount() {
  const { clear, ready } = useCart();

  useEffect(() => {
    if (ready) clear();
  }, [ready, clear]);

  return null;
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

/**
 * Basket state.
 *
 * Lives in localStorage, keyed by variant (product + size) — that is the
 * unit you actually buy. Guest checkout means there is no server-side cart
 * to sync with, which is fine: the prices held here are for DISPLAY ONLY.
 * public.create_order() re-reads every price from the database when the
 * order is placed, so a tampered localStorage buys nothing at a discount.
 *
 * `maxStock` is likewise a hint for the quantity stepper, not a guarantee —
 * the database holds the real lock.
 */

export type CartItem = {
  variantId: string;
  productId: string;
  slug: string;
  name: string;
  size: string;
  /** Integer cents. Display only — the server is the source of truth. */
  price: number;
  image: string | null;
  quantity: number;
  maxStock: number;
};

type CartContextValue = {
  items: CartItem[];
  /** True once localStorage has been read — guards against SSR mismatch. */
  ready: boolean;
  isOpen: boolean;
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  remove: (variantId: string) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
};

const STORAGE_KEY = "um-cart-v1";
const MAX_PER_LINE = 20; // matches the guard inside create_order()

const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Anything could be in localStorage — a stale schema, a hand-edit.
    // Keep only entries that still look like cart items.
    return parsed.filter(
      (i): i is CartItem =>
        typeof i === "object" &&
        i !== null &&
        typeof (i as CartItem).variantId === "string" &&
        typeof (i as CartItem).quantity === "number" &&
        (i as CartItem).quantity > 0,
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Read after mount, never during render: the server has no localStorage,
  // so reading it during render would produce different HTML on each side and
  // React would throw a hydration error. The lint rule flags setState in an
  // effect as a cascading-render risk; here it is the one-time hydration of an
  // external store, which is exactly what it is for.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setItems(readStorage());
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Private mode / quota. The cart still works for this session.
    }
  }, [items, ready]);

  // Keep two open tabs in agreement.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setItems(readStorage());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback((item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.variantId === item.variantId);
      const ceiling = Math.min(item.maxStock || MAX_PER_LINE, MAX_PER_LINE);

      if (existing) {
        return prev.map((i) =>
          i.variantId === item.variantId
            ? { ...i, ...item, quantity: Math.min(i.quantity + quantity, ceiling) }
            : i,
        );
      }
      return [...prev, { ...item, quantity: Math.min(quantity, ceiling) }];
    });
    setIsOpen(true);
  }, []);

  const remove = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.variantId !== variantId)
        : prev.map((i) =>
            i.variantId === variantId
              ? {
                  ...i,
                  quantity: Math.min(quantity, Math.min(i.maxStock || MAX_PER_LINE, MAX_PER_LINE)),
                }
              : i,
          ),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return {
      items,
      ready,
      isOpen,
      count,
      subtotal,
      add,
      remove,
      setQuantity,
      clear,
      openCart,
      closeCart,
    };
  }, [items, ready, isOpen, add, remove, setQuantity, clear, openCart, closeCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>.");
  return ctx;
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { CloseIcon } from "@/components/ui/icons";
import { formatPrice } from "@/lib/format";
import { BLUR_STONE } from "@/lib/media";

/**
 * Slide-in basket. Same body-overflow lock the mobile drawer uses —
 * Lenis only smooths wheel events, so `overflow: hidden` still holds it.
 */
export function CartDrawer() {
  const { items, isOpen, closeCart, setQuantity, remove, subtotal, count } = useCart();
  const pathname = usePathname();

  useEffect(() => {
    closeCart();
  }, [pathname, closeCart]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, closeCart]);

  return (
    <div
      className={`fixed inset-0 z-[70] ${isOpen ? "" : "pointer-events-none"}`}
      aria-hidden={!isOpen}
    >
      <div
        onClick={closeCart}
        className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside
        role="dialog"
        aria-label="Basket"
        aria-modal={isOpen}
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-2xl transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
          <p className="label">
            Basket{count > 0 ? ` (${count})` : ""}
          </p>
          <button type="button" aria-label="Close basket" onClick={closeCart}>
            <CloseIcon className="h-6 w-6" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <p className="text-sm text-fog">Your basket is empty.</p>
            <Link
              href="/men"
              onClick={closeCart}
              className="label border border-ink/70 px-6 py-3 transition-colors hover:bg-ink hover:text-paper"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-5 py-5">
              {items.map((item) => (
                <li key={item.variantId} className="flex gap-4 border-b border-line py-4 first:pt-0">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={closeCart}
                    className="relative h-28 w-[5.5rem] shrink-0 overflow-hidden bg-stone"
                  >
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="88px"
                        placeholder="blur"
                        blurDataURL={BLUR_STONE}
                        className="img-quiet object-cover"
                      />
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="text-sm font-semibold leading-snug tracking-tight hover:underline underline-offset-4"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(item.variantId)}
                        aria-label={`Remove ${item.name} from basket`}
                        className="shrink-0 text-fog transition-colors hover:text-ink"
                      >
                        <CloseIcon className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="label mt-1 text-[0.6rem] text-fog">Size {item.size}</p>

                    <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                      <div className="flex items-center border border-line">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => setQuantity(item.variantId, item.quantity - 1)}
                          className="px-2.5 py-1 text-fog transition-colors hover:text-ink"
                        >
                          –
                        </button>
                        <span className="min-w-8 text-center font-mono text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={item.quantity >= item.maxStock}
                          onClick={() => setQuantity(item.variantId, item.quantity + 1)}
                          className="px-2.5 py-1 text-fog transition-colors hover:text-ink disabled:opacity-30"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-mono text-sm">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>

                    {item.quantity >= item.maxStock && (
                      <p className="mt-1.5 text-[0.68rem] text-ember">
                        Only {item.maxStock} left in this size.
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <footer className="shrink-0 border-t border-line px-5 py-5">
              <div className="flex items-baseline justify-between">
                <span className="label">Subtotal</span>
                <span className="font-mono text-lg">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1.5 text-xs text-fog">
                Shipping calculated at checkout.
              </p>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="mt-4 flex w-full items-center justify-center bg-ink px-6 py-4 label text-paper transition-colors hover:bg-ink-soft"
              >
                Checkout
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

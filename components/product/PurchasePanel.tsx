"use client";

import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { formatPrice, categoryName, genderLabel } from "@/lib/catalog";

/**
 * Sticky purchase panel (brief §6). Name, one-line description, price,
 * size selector, add to cart / notify. Frontend-only — the backend
 * wires cart + notify submission next.
 */
export function PurchasePanel({ product }: { product: Product }) {
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const notifyOnly = product.status === "coming-soon";
  const needsSize = product.sizes.length > 1;

  const onAction = () => {
    if (notifyOnly) {
      setAdded(true);
      return;
    }
    if (needsSize && !size) return;
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="lg:sticky lg:top-24">
      <p className="label text-fog">
        {genderLabel(product.gender)} · {categoryName(product.category)}
      </p>
      <h1 className="display mt-3 text-3xl sm:text-4xl">{product.name}</h1>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">
        {product.tagline}
      </p>

      <p className="mt-6 font-mono text-xl">{formatPrice(product.price)}</p>
      {product.dropTag && (
        <p className="label mt-3 text-ember">{product.dropTag}</p>
      )}

      {/* Size selector */}
      {needsSize && (
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <p className="label text-ink">Size</p>
            <button type="button" className="label text-fog underline-offset-4 hover:underline">
              Fit Guide
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`min-w-12 border px-4 py-2.5 text-sm transition-colors ${
                  size === s
                    ? "border-ink bg-ink text-paper"
                    : "border-line text-ink hover:border-ink"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          {!size && (
            <p className="mt-2 text-xs text-fog">Select a size to continue.</p>
          )}
        </div>
      )}

      {/* Action */}
      <button
        type="button"
        onClick={onAction}
        disabled={needsSize && !size && !notifyOnly}
        className="mt-8 w-full bg-ink px-6 py-4 label text-paper transition-colors hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
      >
        {added
          ? notifyOnly
            ? "You're on the list"
            : "Added to cart"
          : notifyOnly
            ? "Notify Me"
            : "Add to Cart"}
      </button>

      <ul className="mt-6 space-y-1.5 text-xs text-fog">
        <li>Free shipping over £150 · 30-day returns.</li>
        <li>Released once. Never repeated.</li>
      </ul>
    </div>
  );
}

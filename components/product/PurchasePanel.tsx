"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { SubscribeForm } from "@/components/marketing/SubscribeForm";
import { formatPrice, genderLabel } from "@/lib/format";
import type { Product, StoreSettings } from "@/lib/types";

/**
 * Sticky purchase panel (brief §6). Name, one-line description, price,
 * size selector, add to basket / notify.
 *
 * Sold-out sizes stay visible but unselectable — a shopper needs to see
 * that their size exists and is gone, not silently wonder if it was ever
 * made.
 */
export function PurchasePanel({
  product,
  settings,
}: {
  product: Product;
  settings: StoreSettings;
}) {
  const { add } = useCart();
  const [variantId, setVariantId] = useState<string | null>(() => {
    // Pre-select when there is only one real choice (One Size accessories).
    const available = product.variants.filter((v) => v.inStock);
    return available.length === 1 && product.variants.length === 1 ? available[0].id : null;
  });

  const notifyOnly = product.status === "coming-soon";
  const soldOut = !notifyOnly && !product.inStock;
  const selected = product.variants.find((v) => v.id === variantId) ?? null;

  const onAdd = () => {
    if (!selected || !selected.inStock) return;
    add({
      variantId: selected.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      size: selected.size,
      price: product.price,
      image: product.images[0]?.url ?? null,
      maxStock: selected.stock,
    });
  };

  return (
    <div className="lg:sticky lg:top-24">
      <p className="label text-fog">
        {genderLabel(product.gender)}
        {product.categoryName ? ` · ${product.categoryName}` : ""}
      </p>
      <h1 className="display mt-3 text-3xl sm:text-4xl">{product.name}</h1>
      {product.tagline && (
        <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">{product.tagline}</p>
      )}

      <p className="mt-6 flex items-baseline gap-3">
        <span className="font-mono text-xl">{formatPrice(product.price)}</span>
        {product.compareAtPrice && (
          <span className="font-mono text-sm text-fog line-through">
            {formatPrice(product.compareAtPrice)}
          </span>
        )}
      </p>
      {product.dropTag && <p className="label mt-3 text-ember">{product.dropTag}</p>}

      {notifyOnly ? (
        <div className="mt-8 border-t border-line pt-8">
          <SubscribeForm
            source="product-notify"
            productSlug={product.slug}
            tone="light"
            label="Tell me when it lands"
          />
        </div>
      ) : (
        <>
          {/* Size selector */}
          {product.variants.length > 0 && (
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between">
                <p className="label text-ink">Size</p>
                <Link
                  href="/fit-guide"
                  className="label text-fog underline-offset-4 hover:text-ink hover:underline"
                >
                  Fit Guide
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariantId(v.id)}
                    disabled={!v.inStock}
                    aria-pressed={variantId === v.id}
                    title={v.inStock ? undefined : `${v.size} — sold out`}
                    className={`relative min-w-12 border px-4 py-2.5 text-sm transition-colors ${
                      variantId === v.id
                        ? "border-ink bg-ink text-paper"
                        : v.inStock
                          ? "border-line text-ink hover:border-ink"
                          : "cursor-not-allowed border-line/60 text-ash line-through"
                    }`}
                  >
                    {v.size}
                  </button>
                ))}
              </div>

              {selected && selected.stock <= 3 && selected.inStock && (
                <p className="mt-2.5 text-xs text-ember">
                  Only {selected.stock} left in size {selected.size}.
                </p>
              )}
              {!variantId && !soldOut && (
                <p className="mt-2.5 text-xs text-fog">Select a size to continue.</p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onAdd}
            disabled={soldOut || !selected}
            className="mt-8 w-full bg-ink px-6 py-4 label text-paper transition-colors hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            {soldOut ? "Sold Out" : "Add to Basket"}
          </button>

          {soldOut && (
            <div className="mt-6 border-t border-line pt-6">
              <SubscribeForm
                source="product-notify"
                productSlug={product.slug}
                tone="light"
                label="Tell me when it's back"
              />
            </div>
          )}
        </>
      )}

      <ul className="mt-6 space-y-1.5 text-xs text-fog">
        <li>
          {settings.freeShippingThresholdCents !== null
            ? `Free shipping over ${formatPrice(settings.freeShippingThresholdCents)} · 14-day returns.`
            : "14-day returns on unworn items."}
        </li>
        <li>Cash on delivery or bank transfer.</li>
        {product.status === "drop" && <li>Released once. Never repeated.</li>}
      </ul>
    </div>
  );
}

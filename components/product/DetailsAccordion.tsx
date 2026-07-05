"use client";

import { useState } from "react";
import type { Product } from "@/lib/catalog";

type Row = { title: string; body: string };

/** Below-fold technical details (brief §6). Useful, not poetic. */
export function DetailsAccordion({ product }: { product: Product }) {
  const rows: Row[] = [
    { title: "Fit", body: product.details.fit },
    { title: "Fabric", body: product.details.fabric },
    { title: "Construction", body: product.details.construction },
    { title: "Care", body: product.details.care },
    {
      title: "Shipping & Returns",
      body: "Free standard shipping on UK orders over £150. Express options at checkout. 30-day returns on unworn items with tags attached.",
    },
  ];
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="border-t border-line">
      {rows.map((row, i) => {
        const isOpen = open === i;
        return (
          <div key={row.title} className="border-b border-line">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between py-5 text-left"
            >
              <span className="label text-ink">{row.title}</span>
              <span className="text-lg leading-none text-fog">
                {isOpen ? "–" : "+"}
              </span>
            </button>
            <div
              className="grid transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                gridTemplateRows: isOpen ? "1fr" : "0fr",
                opacity: isOpen ? 1 : 0,
              }}
            >
              <div className="overflow-hidden">
                <p className="pb-6 pr-8 text-sm leading-relaxed text-fog">
                  {row.body}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

"use client";

import Image from "next/image";
import { useState } from "react";
import { BLUR_STONE } from "@/lib/media";
import type { ProductImage } from "@/lib/types";

/** PDP gallery — large main image with a thumbnail strip (brief §6). */
export function ProductGallery({
  images,
  name,
}: {
  images: ProductImage[];
  name: string;
}) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row">
      {/* A single image needs no picker. */}
      {images.length > 1 && (
        <div className="flex gap-3 lg:flex-col">
          {images.map((image, i) => (
            <button
              key={`${image.url}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1} of ${images.length}`}
              aria-current={active === i}
              className={`relative h-20 w-16 overflow-hidden bg-stone transition-opacity lg:h-24 lg:w-20 ${
                active === i ? "opacity-100 ring-1 ring-ink" : "opacity-60 hover:opacity-100"
              }`}
            >
              <Image src={image.url} alt="" fill sizes="80px" className="img-quiet object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Main */}
      <div className="relative grain aspect-[4/5] flex-1 overflow-hidden bg-stone">
        <Image
          key={current.url}
          src={current.url}
          alt={current.alt ?? name}
          fill
          priority
          sizes="(max-width:1024px) 100vw, 55vw"
          placeholder="blur"
          blurDataURL={BLUR_STONE}
          className="img-quiet object-cover"
        />
      </div>
    </div>
  );
}

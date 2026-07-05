"use client";

import Image from "next/image";
import { useState } from "react";
import { placeholder } from "@/lib/images";
import { BLUR_STONE } from "@/lib/media";

/** PDP gallery — large main image with a thumbnail strip (brief §6). */
export function ProductGallery({
  seeds,
  name,
}: {
  seeds: string[];
  name: string;
}) {
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row">
      {/* Thumbnails */}
      <div className="flex gap-3 lg:flex-col">
        {seeds.map((seed, i) => (
          <button
            key={seed}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`View image ${i + 1}`}
            className={`relative h-20 w-16 overflow-hidden bg-stone transition-opacity lg:h-24 lg:w-20 ${
              active === i ? "opacity-100 ring-1 ring-ink" : "opacity-60 hover:opacity-100"
            }`}
          >
            <Image
              src={placeholder(seed, 160, 200)}
              alt=""
              fill
              sizes="80px"
              className="img-quiet object-cover"
            />
          </button>
        ))}
      </div>

      {/* Main */}
      <div className="relative grain aspect-[4/5] flex-1 overflow-hidden bg-stone">
        <Image
          key={seeds[active]}
          src={placeholder(seeds[active], 1000, 1250)}
          alt={name}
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

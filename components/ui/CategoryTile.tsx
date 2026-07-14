import Link from "next/link";
import Image from "next/image";
import { BLUR_INK } from "@/lib/media";

/** Clickable category tile — image with a quiet label overlay. */
export function CategoryTile({
  name,
  href,
  image,
  meta,
  ratio = "aspect-[3/4]",
}: {
  name: string;
  href: string;
  image: string | null;
  /** Small line under the name, e.g. "6 products". */
  meta?: string;
  ratio?: string;
}) {
  return (
    <Link href={href} className="group block">
      <div className={`relative ${ratio} overflow-hidden bg-stone grain`}>
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            sizes="(max-width:768px) 50vw, 25vw"
            placeholder="blur"
            blurDataURL={BLUR_INK}
            className="img-quiet img-zoom object-cover"
          />
        ) : (
          // A category with no image yet still needs to be shoppable —
          // fall back to the ground tone rather than a broken frame.
          <div className="absolute inset-0 bg-ink/85" />
        )}
        <div className="absolute inset-0 scrim-b" />
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2">
          <span>
            <span className="label block text-white">{name}</span>
            {meta && <span className="label mt-1 block text-[0.58rem] text-white/60">{meta}</span>}
          </span>
          <span className="label shrink-0 text-white/0 transition-colors duration-300 group-hover:text-white">
            Shop
          </span>
        </div>
      </div>
    </Link>
  );
}

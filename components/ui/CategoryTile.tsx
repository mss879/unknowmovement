import Link from "next/link";
import Image from "next/image";
import { placeholder } from "@/lib/images";
import { BLUR_INK } from "@/lib/media";

/** Clickable category tile — image with a quiet label overlay. */
export function CategoryTile({
  name,
  href,
  seed,
  ratio = "aspect-[3/4]",
}: {
  name: string;
  href: string;
  seed: string;
  ratio?: string;
}) {
  return (
    <Link href={href} className="group block">
      <div className={`relative ${ratio} overflow-hidden bg-stone grain`}>
        <Image
          src={placeholder(seed, 500, 640)}
          alt={name}
          fill
          sizes="(max-width:768px) 50vw, 25vw"
          placeholder="blur"
          blurDataURL={BLUR_INK}
          className="img-quiet img-zoom object-cover"
        />
        <div className="absolute inset-0 scrim-b" />
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
          <span className="label text-white">{name}</span>
          <span className="label text-white/0 transition-colors duration-300 group-hover:text-white">
            Shop
          </span>
        </div>
      </div>
    </Link>
  );
}

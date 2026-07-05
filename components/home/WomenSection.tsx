import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { placeholder } from "@/lib/images";
import { BLUR_STONE } from "@/lib/media";

/** 06 / Women built independently (brief §4). Women as core, not secondary. */
export function WomenSection() {
  return (
    <section className="mx-auto grid max-w-[1600px] grid-cols-1 items-stretch gap-0 lg:grid-cols-2">
      <Link href="/women" className="group order-2 block lg:order-1">
        <div className="relative grain aspect-[4/3] overflow-hidden bg-stone lg:aspect-auto lg:h-full lg:min-h-[560px]">
          <Image
            src={placeholder("um-women-independent-rider", 1100, 1200)}
            alt="Women's cycling, built independently."
            fill
            sizes="50vw"
            placeholder="blur"
            blurDataURL={BLUR_STONE}
            className="img-quiet img-zoom object-cover"
          />
        </div>
      </Link>

      <div className="order-1 flex items-center bg-paper px-6 py-16 lg:order-2 lg:px-16 lg:py-24">
        <div className="max-w-md">
          <p className="label text-fog">Women</p>
          <h2 className="display mt-4 text-3xl sm:text-4xl">
            Built independently.
            <br />
            Never adapted.
          </h2>
          <p className="mt-5 text-[0.95rem] leading-relaxed text-fog">
            A women&rsquo;s range drawn on its own block — fit, chamois and cut
            developed from the ground up. Equal weight. Its own identity.
          </p>
          <div className="mt-8">
            <Button href="/women" variant="outline-ink">
              Explore Women
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

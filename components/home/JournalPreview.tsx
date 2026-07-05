import Link from "next/link";
import Image from "next/image";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { placeholder } from "@/lib/images";
import { journal } from "@/lib/catalog";

/** 08 / Journal preview (brief §4). Culture depth without clutter. */
export function JournalPreview() {
  const items = journal.slice(0, 3);
  return (
    <section className="mx-auto max-w-[1600px] px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <SectionHeading
        eyebrow="Journal"
        title="Notes from the road"
        link={{ label: "Read All", href: "/journal" }}
      />
      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
        {items.map((entry, i) => (
          <Reveal key={entry.slug} delay={i * 70}>
            <Link href="/journal" className="group block">
              <div className="relative grain aspect-[3/2] overflow-hidden bg-stone">
                <Image
                  src={placeholder(entry.seed, 720, 480)}
                  alt={entry.title}
                  fill
                  sizes="(max-width:768px) 100vw, 33vw"
                  className="img-quiet img-zoom object-cover"
                />
              </div>
              <p className="label mt-4 text-fog">{entry.kind}</p>
              <h3 className="mt-2 text-lg font-semibold tracking-tight">
                {entry.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-fog">
                {entry.excerpt}
              </p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

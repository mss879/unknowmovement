import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PageIntro } from "@/components/ui/PageIntro";
import { placeholder } from "@/lib/images";
import { journal } from "@/lib/journal";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Notes from the road, design notes and rider stories from Unknown Movement.",
};

export default function JournalPage() {
  const [lead, ...rest] = journal;

  return (
    <div className="pb-24 pt-14 sm:pt-20">
      <PageIntro
        eyebrow="Journal"
        title="Notes from the road"
        description="Design notes, rider stories and reflections from the hour before the world wakes."
      />

      {/* Lead feature */}
      <div className="mx-auto mt-12 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <Link href="/journal" className="group block">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center">
            <div className="relative grain aspect-[16/10] overflow-hidden bg-stone">
              <Image
                src={placeholder(lead.seed, 1000, 640)}
                alt={lead.title}
                fill
                priority
                sizes="(max-width:1024px) 100vw, 50vw"
                className="img-quiet img-zoom object-cover"
              />
            </div>
            <div>
              <p className="label text-fog">{lead.kind}</p>
              <h2 className="display mt-3 text-3xl sm:text-4xl">{lead.title}</h2>
              <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-fog">
                {lead.excerpt}
              </p>
              <span className="mt-6 inline-block label text-ink underline-offset-4 group-hover:underline">
                Read
              </span>
            </div>
          </div>
        </Link>
      </div>

      {/* Grid */}
      <div className="mx-auto mt-20 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((entry) => (
            <Link key={entry.slug} href="/journal" className="group block">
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
          ))}
        </div>
      </div>
    </div>
  );
}

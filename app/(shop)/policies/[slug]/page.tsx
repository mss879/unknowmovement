import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/ui/PageIntro";
import { policies, type Policy } from "@/lib/policies";
import { policyPages, site } from "@/lib/site";

/**
 * Hardcoded, never new Date().
 *
 * This date is a legal claim about when the terms last changed. Deriving it
 * from the clock would silently re-date every policy on each deploy.
 */
const LAST_UPDATED = "Last updated: 14 July 2026";

export function generateStaticParams() {
  return policyPages.map((p) => ({ slug: p.slug }));
}

// Scans rather than indexing: an arbitrary slug off the URL is not a
// PolicySlug, and indexing the Record would type the miss as a Policy.
function findPolicy(slug: string): Policy | undefined {
  return Object.values(policies).find((p) => p.slug === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const policy = findPolicy(slug);
  if (!policy) return { title: "Policy" };
  return { title: policy.title, description: policy.intro };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = findPolicy(slug);
  if (!policy) notFound();

  return (
    <div className="pb-24 pt-14 sm:pt-20">
      <PageIntro eyebrow="Legal" title={policy.title} description={policy.intro} />

      <div className="mx-auto mt-10 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <p className="label text-ash">{LAST_UPDATED}</p>

        <div className="mt-10 max-w-2xl border-t border-line">
          {policy.sections.map((section) => (
            <section key={section.heading} className="border-b border-line py-10">
              <h2 className="display text-xl sm:text-2xl">{section.heading}</h2>

              {section.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-4 text-[0.95rem] leading-relaxed text-fog"
                >
                  {paragraph}
                </p>
              ))}

              {section.bullets && (
                <ul className="mt-5 space-y-2.5">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex gap-3 text-[0.95rem] leading-relaxed text-fog"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[0.65em] h-px w-3 shrink-0 bg-line"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <p className="mt-10 max-w-2xl text-[0.95rem] leading-relaxed text-fog">
          Anything here unclear? Email{" "}
          <a
            href={`mailto:${site.email}`}
            className="text-ink underline underline-offset-4"
          >
            {site.email}
          </a>{" "}
          and we will answer in plain words.
        </p>
      </div>
    </div>
  );
}

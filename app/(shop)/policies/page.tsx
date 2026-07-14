import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui/PageIntro";
import { policies } from "@/lib/policies";
import { policyPages } from "@/lib/site";

export const metadata: Metadata = {
  title: "Policies",
  description:
    "Shipping, returns, privacy and the terms you buy under at Unknown Movement.",
};

export default function PoliciesPage() {
  return (
    <div className="pb-24 pt-14 sm:pt-20">
      <PageIntro
        eyebrow="Legal"
        title="Policies"
        description="How we ship, how returns work, what we do with your data, and the terms you buy under."
      />

      <div className="mx-auto mt-12 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <ul className="max-w-2xl border-t border-line">
          {policyPages.map((page) => (
            <li key={page.slug}>
              <Link
                href={`/policies/${page.slug}`}
                className="group flex items-baseline justify-between gap-6 border-b border-line py-6"
              >
                <span>
                  <span className="text-base underline-offset-4 group-hover:underline">
                    {page.title}
                  </span>
                  <span className="mt-1.5 block max-w-md text-sm leading-relaxed text-fog">
                    {policies[page.slug].intro}
                  </span>
                </span>
                <span className="label shrink-0 text-fog transition-colors group-hover:text-ink">
                  Read
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

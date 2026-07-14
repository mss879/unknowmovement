import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/ui/PageIntro";
import { getSettings } from "@/lib/db";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach Unknown Movement. Order questions, returns, fit advice and everything else.",
};

function ContactRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-line py-6 sm:flex-row sm:items-baseline sm:gap-8">
      <p className="label shrink-0 text-fog sm:w-32">{label}</p>
      <div className="text-base">{children}</div>
    </div>
  );
}

export default async function ContactPage() {
  const settings = await getSettings();

  // Settings are client-editable and nullable; site.* is the shipped fallback.
  const email = settings.contactEmail ?? site.email;
  const instagram = settings.instagramUrl ?? site.instagram;
  const phone = settings.contactPhone;

  const instagramLabel = instagram.replace(/^https?:\/\//, "").replace(/\/+$/, "");

  return (
    <div className="pb-24 pt-14 sm:pt-20">
      <PageIntro
        eyebrow="Contact"
        title="Talk to us"
        description="One inbox, read by the people who make the kit. We reply within one to two working days."
      />

      <div className="mx-auto mt-12 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl border-t border-line">
          <ContactRow label="Email">
            <a
              href={`mailto:${email}`}
              className="underline-offset-4 hover:underline"
            >
              {email}
            </a>
          </ContactRow>

          {phone && (
            <ContactRow label="Phone">
              <a
                href={`tel:${phone.replace(/\s+/g, "")}`}
                className="font-mono text-sm underline-offset-4 hover:underline"
              >
                {phone}
              </a>
            </ContactRow>
          )}

          <ContactRow label="Instagram">
            <a
              href={instagram}
              target="_blank"
              rel="noreferrer noopener"
              className="underline-offset-4 hover:underline"
            >
              {instagramLabel}
            </a>
          </ContactRow>
        </div>

        <div className="mt-14 max-w-2xl">
          <p className="label text-fog">Order questions</p>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-fog">
            Quote your order number in the subject line. It is the difference
            between an answer today and an answer once we have found you.
          </p>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-fog">
            For status, dispatch and delivery, check the order first — it is
            usually faster than we are.
          </p>
          <Link
            href="/order-lookup"
            className="label mt-6 inline-block text-ink underline underline-offset-4"
          >
            Track your order
          </Link>
        </div>
      </div>
    </div>
  );
}

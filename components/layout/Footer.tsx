import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { site, buildFooterColumns } from "@/lib/site";
import { SubscribeForm } from "@/components/marketing/SubscribeForm";
import type { Category, StoreSettings } from "@/lib/types";

export function Footer({
  settings,
  categories,
}: {
  settings: StoreSettings;
  categories: Category[];
}) {
  const columns = buildFooterColumns(categories);
  const email = settings.contactEmail ?? site.email;
  const instagram = settings.instagramUrl ?? site.instagram;

  // Rendered at build time on a static page, so this is the year the page
  // was generated. Pages revalidate well within a year, so it stays honest.
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-[1600px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Brand + signup */}
          <div>
            <div className="flex items-center gap-2.5 text-paper">
              <LogoMark className="h-6 w-6" />
              <span className="display text-[0.98rem] tracking-[0.14em]">
                Unknown&nbsp;Movement
              </span>
            </div>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-paper/60">
              Cycling first. Endurance always. Join the drop list for early
              access to Drop 01 — First Light.
            </p>

            <SubscribeForm source="footer" className="mt-6 max-w-xs" />
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="label mb-5 text-paper/40">{col.title}</p>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={`${col.title}-${l.label}`}>
                    <Link
                      href={l.href}
                      className="text-sm text-paper/70 transition-colors hover:text-paper"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Connect */}
          <div>
            <p className="label mb-5 text-paper/40">Connect</p>
            <ul className="space-y-3">
              <li>
                <a
                  href={instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-paper/70 transition-colors hover:text-paper"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  className="text-sm text-paper/70 transition-colors hover:text-paper"
                >
                  {email}
                </a>
              </li>
              {settings.contactPhone && (
                <li>
                  <a
                    href={`tel:${settings.contactPhone.replace(/\s/g, "")}`}
                    className="text-sm text-paper/70 transition-colors hover:text-paper"
                  >
                    {settings.contactPhone}
                  </a>
                </li>
              )}
            </ul>

            <p className="label mt-8 mb-3 text-paper/40">Payment</p>
            <p className="text-xs leading-relaxed text-paper/50">
              Cash on Delivery · Bank Transfer
              <br />
              Delivered across Sri Lanka.
            </p>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-line-inv pt-8 sm:flex-row sm:items-center">
          <p className="label text-paper/40">
            {site.name} — {site.established}
          </p>
          <p className="label text-paper/40">{site.tagline}</p>
          <p className="text-xs text-paper/30">
            © {year} {site.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

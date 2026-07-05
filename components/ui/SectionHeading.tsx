import Link from "next/link";
import { ArrowIcon } from "@/components/ui/icons";

/** Consistent section header: eyebrow + heading + optional inline link. */
export function SectionHeading({
  eyebrow,
  title,
  link,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  link?: { label: string; href: string };
  className?: string;
}) {
  return (
    <div className={`flex items-end justify-between gap-6 ${className}`}>
      <div>
        {eyebrow && <p className="label mb-3 text-fog">{eyebrow}</p>}
        <h2 className="display text-2xl sm:text-3xl">{title}</h2>
      </div>
      {link && (
        <Link
          href={link.href}
          className="group hidden shrink-0 items-center gap-2 label text-ink/70 transition-colors hover:text-ink sm:flex"
        >
          {link.label}
          <ArrowIcon className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

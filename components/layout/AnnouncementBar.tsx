import Link from "next/link";
import { announcement } from "@/lib/site";

/** Thin black bar, one clickable sentence (brief §3). */
export function AnnouncementBar() {
  return (
    <Link
      href={announcement.href}
      className="group block bg-ink text-paper"
    >
      <div className="mx-auto flex h-9 max-w-[1600px] items-center justify-center px-4">
        <span className="label text-[0.66rem] text-paper/85 transition-colors group-hover:text-paper">
          {announcement.text}
        </span>
      </div>
    </Link>
  );
}

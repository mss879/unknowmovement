import Link from "next/link";
import type { StoreSettings } from "@/lib/types";

/**
 * Thin black bar, one clickable sentence (brief §3).
 * Text, link and on/off are all controlled from /admin/settings.
 */
export function AnnouncementBar({ settings }: { settings: StoreSettings }) {
  if (!settings.announcementEnabled || !settings.announcementText) return null;

  const content = (
    <div className="mx-auto flex h-9 max-w-[1600px] items-center justify-center px-4">
      <span className="label text-center text-[0.66rem] text-paper/85 transition-colors group-hover:text-paper">
        {settings.announcementText}
      </span>
    </div>
  );

  // An announcement with nowhere to go shouldn't render as a link — no
  // pointer cursor, no empty href.
  if (!settings.announcementHref) {
    return <div className="bg-ink text-paper">{content}</div>;
  }

  return (
    <Link href={settings.announcementHref} className="group block bg-ink text-paper">
      {content}
    </Link>
  );
}

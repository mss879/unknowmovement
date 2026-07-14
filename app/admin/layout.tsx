import type { Metadata } from "next";
import { AdminNav } from "@/components/admin/AdminNav";
import { getAdminSession } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s — Unknown Movement Admin" },
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Never prerender, never cache — applies to every page under /admin.
 *
 * Without this the admin is static whenever the build runs without
 * Supabase keys: getAdminSession() returns early before touching cookies(),
 * Next sees no dynamic API, and bakes the "not connected" screen into HTML
 * that a later deploy WITH keys would still serve. Admin pages show live
 * orders and per-session state; they must be rendered per request.
 */
export const dynamic = "force-dynamic";

/**
 * Admin chrome. Deliberately outside the (shop) group — no announcement
 * bar, no smooth scroll, no preloader, no storefront footer.
 *
 * This layout renders the nav only for a verified admin. It does NOT
 * enforce access on its own: /admin/login lives underneath it and must
 * stay reachable, and a layout is not a reliable authorization boundary
 * for Server Actions anyway. Each page calls requireAdmin(), and so does
 * every action.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();

  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6">
        <h1 className="text-xl font-semibold tracking-tight">Supabase isn&apos;t connected yet</h1>
        <p className="mt-3 text-sm leading-relaxed text-fog">
          Add <code className="font-mono text-ink">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="font-mono text-ink">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
          <code className="font-mono text-ink">.env.local</code>, then restart the dev server.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-fog">
          See <code className="font-mono text-ink">.env.example</code> for the full list of keys and{" "}
          <code className="font-mono text-ink">README.md</code> for the setup steps.
        </p>
      </div>
    );
  }

  // Not signed in: render the page bare (this is /admin/login).
  if (!session) return <div className="min-h-screen bg-paper">{children}</div>;

  return (
    <div className="min-h-screen bg-stone/25">
      <AdminNav email={session.email} />
      <main className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}

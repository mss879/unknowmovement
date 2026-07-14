/**
 * Supabase environment access.
 *
 * The keys live in `.env.local` (see `.env.example`). Everything here is
 * deliberately tolerant of *missing* keys: the site must still build and
 * render — with empty collections and a clear warning — before the
 * client has pasted their credentials in. `isSupabaseConfigured()` is the
 * switch every data function checks first.
 *
 * Keys that are present but wrong are a different story: those fail loudly
 * at request time, which is what you want.
 */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

let warned = false;

/** Warn once per process rather than once per query. */
export function warnUnconfigured(context: string): void {
  if (warned) return;
  warned = true;
  console.warn(
    `[unknown-movement] Supabase is not configured — "${context}" returned empty. ` +
      `Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local and restart the dev server.`,
  );
}

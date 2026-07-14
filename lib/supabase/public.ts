import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Anonymous, session-less Supabase client for public catalog reads.
 *
 * Distinct from lib/supabase/server.ts on purpose: that one reads
 * cookies(), which forces every route that touches it to render
 * dynamically. The storefront's product pages should stay static, so they
 * read through this client instead — no cookies, no session, RLS
 * restricting it to published rows.
 */
let cached: SupabaseClient<Database> | null = null;

export function createPublicClient(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured()) return null;
  if (cached) return cached;

  cached = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}

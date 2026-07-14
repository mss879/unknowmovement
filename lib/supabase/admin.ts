import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";
import { SUPABASE_URL } from "@/lib/supabase/env";

/**
 * Service-role Supabase client — BYPASSES Row Level Security.
 *
 * `server-only` above makes importing this from a Client Component a build
 * error, which is the guard that keeps the secret key out of the browser
 * bundle.
 *
 * Every caller must authorise the request itself. For admin work that means
 * `requireAdmin()` (lib/auth.ts) *before* touching this client. For guest
 * checkout it means the write is one the public is allowed to make (placing
 * an order) and the payload has been validated and re-priced from the
 * database first.
 */
let cached: SupabaseClient<Database> | null = null;

export function createAdminClient(): SupabaseClient<Database> {
  if (cached) return cached;

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  if (!SUPABASE_URL || !serviceKey) {
    throw new Error(
      "Supabase admin client requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.",
    );
  }

  cached = createClient<Database>(SUPABASE_URL, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}

/** True when the service role key is present — lets callers fail politely. */
export function isAdminConfigured(): boolean {
  return Boolean(SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

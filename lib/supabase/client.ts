"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/supabase/types";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";

/**
 * Browser Supabase client — anon key only, subject to Row Level Security.
 *
 * Used by the admin login form (Supabase Auth needs to run in the browser
 * so it can persist the session cookie). Storefront data is read on the
 * server, so this client is intentionally not used for the catalog.
 */
export function createClient() {
  return createBrowserClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY);
}

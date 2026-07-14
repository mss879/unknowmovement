import "server-only";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/lib/supabase/types";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";

/**
 * Request-scoped Supabase client — anon key, RLS enforced, reads the
 * caller's auth session from cookies. This is the client that knows
 * "who is logged in", so it backs `requireAdmin()`.
 *
 * Note: `cookies()` makes any route that calls this dynamic. Public
 * catalog reads deliberately use the anonymous client in `lib/db.ts`
 * instead, so product pages stay static.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // setAll throws when called from a Server Component render.
          // Session refresh is handled in proxy.ts, so this is safe to
          // swallow — the refreshed cookie is written there instead.
        }
      },
    },
  });
}

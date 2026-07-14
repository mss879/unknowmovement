import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Proxy (Next 16's rename of Middleware).
 *
 * Two jobs, both cheap:
 *
 *  1. Refresh the Supabase auth session cookie. Server Components cannot
 *     write cookies during render, so without this an admin's session
 *     would silently expire mid-session.
 *
 *  2. An OPTIMISTIC redirect away from /admin when there is no session at
 *     all. This is a UX shortcut, NOT the security boundary — the docs are
 *     explicit that Proxy must not be used as an authorization solution.
 *     The real check is requireAdmin() in the admin layout and inside
 *     every admin Server Action, which verifies the token with the auth
 *     server and looks up the admin_users row.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Without keys there is no session to refresh and nothing to protect —
  // the admin pages render their own "not configured" state.
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Refreshes the session and rewrites the cookie via setAll above.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  if (!user && pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const target = request.nextUrl.clone();
    target.pathname = "/admin/login";
    // Send them back where they were headed once they sign in.
    target.searchParams.set("next", pathname);
    return NextResponse.redirect(target);
  }

  if (user && pathname === "/admin/login") {
    const target = request.nextUrl.clone();
    target.pathname = "/admin";
    target.search = "";
    return NextResponse.redirect(target);
  }

  return response;
}

export const config = {
  // Only run where a session matters. Static assets and images would just
  // pay the auth round-trip for nothing.
  matcher: ["/admin/:path*"],
};

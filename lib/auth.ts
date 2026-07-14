import "server-only";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type AdminSession = {
  userId: string;
  email: string;
};

/**
 * Who is logged in, and are they an admin?
 *
 * Uses getUser() rather than getSession(): getSession() reads the cookie
 * and trusts it, while getUser() revalidates the token with the Supabase
 * auth server. For an authorization decision, only the verified answer
 * counts — a cookie is attacker-supplied data.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  // RLS on admin_users only returns a row to an admin, so a row coming
  // back IS the authorization check.
  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("id, email")
    .eq("id", user.id)
    .maybeSingle();

  if (!adminRow) return null;

  return { userId: user.id, email: adminRow.email };
}

/**
 * Gate for admin pages and every admin Server Action.
 *
 * Server Actions are reachable by direct POST, not just through the UI —
 * so this must be called inside each action, not merely in the layout that
 * renders the form.
 */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

/**
 * Same check, but for actions that should report a failure rather than
 * redirect (redirect() throws, which is wrong inside a try/catch that
 * reports errors to a form).
 */
export async function assertAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) throw new Error("Not authorised.");
  return session;
}

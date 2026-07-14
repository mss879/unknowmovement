"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

import type { LoginState } from "@/lib/action-state";

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
  next: z.string().optional(),
});

/**
 * Admin sign-in.
 *
 * Two gates, both required:
 *   1. Supabase Auth verifies the credentials.
 *   2. The user must have a row in admin_users.
 *
 * A valid Supabase user who is NOT an admin is signed straight back out.
 * Otherwise any account in the project's auth table — including one made
 * through some future customer signup — would hold a session cookie the
 * admin area might later trust.
 *
 * Failures are deliberately vague ("Incorrect email or password"): saying
 * which half was wrong tells an attacker which addresses exist.
 */
export async function signInAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });

  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check your details." };
  }

  if (!isSupabaseConfigured()) {
    return { status: "error", message: "Supabase is not configured. See .env.example." };
  }

  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { status: "error", message: "Incorrect email or password." };
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!adminRow) {
    await supabase.auth.signOut();
    return {
      status: "error",
      message: "That account does not have admin access.",
    };
  }

  // Only accept a relative path — an open redirect would let a phishing
  // link bounce a freshly-authenticated admin to an attacker's page.
  const next = parsed.data.next;
  const target = next && next.startsWith("/") && !next.startsWith("//") ? next : "/admin";

  redirect(target);
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

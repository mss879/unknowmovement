"use client";

import { useActionState } from "react";
import { signInAction } from "@/lib/actions/admin-auth";
import { LOGIN_INITIAL } from "@/lib/action-state";
import { AdminButton, Field, inputClass } from "@/components/admin/ui";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signInAction, LOGIN_INITIAL);

  return (
    <form action={action} className="mt-8 space-y-5">
      {next && <input type="hidden" name="next" value={next} />}

      <Field label="Email" htmlFor="email" required>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          autoFocus
          className={inputClass}
        />
      </Field>

      <Field label="Password" htmlFor="password" required>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </Field>

      {state.status === "error" && (
        <p role="alert" className="text-xs text-ember">
          {state.message}
        </p>
      )}

      <AdminButton type="submit" disabled={pending} className="w-full py-3">
        {pending ? "Signing in…" : "Sign In"}
      </AdminButton>

      <p className="text-xs leading-relaxed text-fog">
        First time? Create the user in Supabase → Authentication → Users, then run{" "}
        <code className="font-mono text-ink">select public.promote_to_admin(&apos;you@example.com&apos;);</code>{" "}
        in the SQL editor.
      </p>
    </form>
  );
}

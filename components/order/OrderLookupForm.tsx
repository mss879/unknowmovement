"use client";

import Link from "next/link";
import { useActionState } from "react";
import { lookupOrderAction } from "@/lib/actions/order";
import { LOOKUP_INITIAL } from "@/lib/action-state";

export function OrderLookupForm() {
  const [state, action, pending] = useActionState(lookupOrderAction, LOOKUP_INITIAL);

  return (
    <div className="max-w-md">
      <form action={action} className="space-y-5">
        <div>
          <label htmlFor="orderNumber" className="label mb-2 block text-fog">
            Order number
          </label>
          <input
            id="orderNumber"
            name="orderNumber"
            required
            placeholder="UM-2607-1001"
            autoComplete="off"
            className="w-full border border-line bg-white px-3 py-2.5 text-sm font-mono focus:border-ink focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="email" className="label mb-2 block text-fog">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full border border-line bg-white px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
          />
        </div>

        {state.status === "error" && (
          <p className="text-xs text-ember" role="alert">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full bg-ink px-6 py-3.5 label text-paper transition-colors hover:bg-ink-soft disabled:opacity-40"
        >
          {pending ? "Looking…" : "Find My Order"}
        </button>
      </form>

      <p className="mt-6 text-xs leading-relaxed text-fog">
        Can&apos;t find your order number?{" "}
        <Link href="/contact" className="underline underline-offset-2 hover:text-ink">
          Contact us
        </Link>{" "}
        and we&apos;ll help.
      </p>
    </div>
  );
}

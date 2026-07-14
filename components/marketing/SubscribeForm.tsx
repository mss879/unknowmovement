"use client";

import { useActionState } from "react";
import { subscribeAction } from "@/lib/actions/subscribe";
import { SUBSCRIBE_INITIAL } from "@/lib/action-state";
import { ArrowIcon } from "@/components/ui/icons";

/**
 * Drop list signup. `tone` matches the ground it sits on — the footer is
 * ink, the /drops band is paper.
 */
export function SubscribeForm({
  source,
  productSlug,
  className = "",
  tone = "dark",
  label = "Join the drop list",
}: {
  source: string;
  productSlug?: string;
  className?: string;
  tone?: "dark" | "light";
  label?: string;
}) {
  const [state, action, pending] = useActionState(subscribeAction, SUBSCRIBE_INITIAL);

  const onDark = tone === "dark";
  const id = `subscribe-${source}`;

  if (state.status === "success") {
    return (
      <div className={className} role="status">
        <p className={`label ${onDark ? "text-paper" : "text-ink"}`}>{state.message}</p>
        <p className={`mt-2 text-xs ${onDark ? "text-paper/50" : "text-fog"}`}>
          We only write when there is something worth saying.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className={className} aria-label={label}>
      <label htmlFor={id} className={`label mb-2 block ${onDark ? "text-paper/50" : "text-fog"}`}>
        {label}
      </label>

      <input type="hidden" name="source" value={source} />
      {productSlug && <input type="hidden" name="productSlug" value={productSlug} />}

      <div
        className={`flex items-center border-b ${
          onDark ? "border-line-inv focus-within:border-paper" : "border-line focus-within:border-ink"
        }`}
      >
        <input
          id={id}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Email address"
          aria-invalid={state.status === "error"}
          className={`w-full bg-transparent py-2 text-sm focus:outline-none ${
            onDark ? "text-paper placeholder:text-paper/40" : "text-ink placeholder:text-fog"
          }`}
        />
        <button
          type="submit"
          disabled={pending}
          aria-label="Subscribe"
          className={`p-2 transition-colors disabled:opacity-40 ${
            onDark ? "text-paper/70 hover:text-paper" : "text-fog hover:text-ink"
          }`}
        >
          <ArrowIcon />
        </button>
      </div>

      {state.status === "error" && (
        <p className="mt-2 text-xs text-ember" role="alert">
          {state.message}
        </p>
      )}
    </form>
  );
}

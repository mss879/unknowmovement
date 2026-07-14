"use server";

import { z } from "zod";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";

import type { SubscribeState } from "@/lib/action-state";

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  source: z.string().trim().max(40).optional(),
  productSlug: z.string().trim().max(120).optional(),
});

/**
 * Drop list signup.
 *
 * Uses the service role because `subscribers` has no anon INSERT policy —
 * an open insert endpoint on the anon key is a spam magnet. Routing it
 * through here means the email is validated before it reaches the table.
 *
 * An email that is already on the list reports success rather than "you
 * are already subscribed": that would turn the form into an oracle for
 * checking whether a given address shops here.
 */
export async function subscribeAction(
  _prev: SubscribeState,
  formData: FormData,
): Promise<SubscribeState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    source: formData.get("source") ?? undefined,
    productSlug: formData.get("productSlug") ?? undefined,
  });

  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Enter a valid email." };
  }

  if (!isAdminConfigured()) {
    console.warn("[subscribe] Supabase service role not configured — signup dropped.");
    return { status: "error", message: "Signups are not available right now. Please try again later." };
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("subscribers").upsert(
    {
      email: parsed.data.email,
      source: parsed.data.source ?? "footer",
      product_slug: parsed.data.productSlug ?? null,
      is_subscribed: true,
    },
    { onConflict: "email", ignoreDuplicates: true },
  );

  if (error) {
    console.error("[subscribe]", error.message);
    return { status: "error", message: "Something went wrong. Please try again." };
  }

  return { status: "success", message: "You're on the list." };
}

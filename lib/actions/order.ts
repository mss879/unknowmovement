"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";
import { getOrderByEmail, getOrderByToken } from "@/lib/orders";
import type { LookupState, SlipUploadState } from "@/lib/action-state";

/* ------------------------------------------------------------------ *
 * Payment slip upload (bank transfer)
 * ------------------------------------------------------------------ */

const MAX_BYTES = 5 * 1024 * 1024; // mirrors the bucket's file_size_limit
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

/**
 * Attach a bank transfer receipt to an order.
 *
 * The access token is the credential: it proves the uploader is the person
 * who placed this order, without a login. It is re-verified here rather
 * than trusted from the form, because a Server Action is reachable by
 * direct POST — the fact that the page rendered is not proof of anything.
 *
 * The file lands in the PRIVATE payment-slips bucket. It is a financial
 * document with a named person on it and must never be publicly readable.
 */
export async function uploadPaymentSlipAction(
  _prev: SlipUploadState,
  formData: FormData,
): Promise<SlipUploadState> {
  const orderNumber = String(formData.get("orderNumber") ?? "");
  const token = String(formData.get("token") ?? "");
  const file = formData.get("slip");

  const order = await getOrderByToken(orderNumber, token);
  if (!order) return { status: "error", message: "We could not verify this order." };

  if (order.paymentMethod !== "bank_transfer") {
    return { status: "error", message: "This order is not paying by bank transfer." };
  }

  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", message: "Choose a receipt image or PDF to upload." };
  }
  if (file.size > MAX_BYTES) {
    return { status: "error", message: "That file is larger than 5MB. Please upload a smaller image." };
  }
  if (!ALLOWED.includes(file.type)) {
    return { status: "error", message: "Upload a JPG, PNG, WEBP or PDF." };
  }

  const supabase = createAdminClient();
  // Path is derived from the order id, never from the user-supplied
  // filename — that keeps traversal and collisions off the table entirely.
  const path = `${order.id}/receipt-${Date.now()}.${EXTENSION[file.type]}`;

  const { error: uploadError } = await supabase.storage
    .from("payment-slips")
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    console.error("[order] slip upload:", uploadError.message);
    return { status: "error", message: "Upload failed. Please try again." };
  }

  const { error: updateError } = await supabase
    .from("orders")
    .update({
      payment_slip_path: path,
      payment_slip_uploaded_at: new Date().toISOString(),
      payment_status: "awaiting_verification",
    })
    .eq("id", order.id);

  if (updateError) {
    console.error("[order] slip record:", updateError.message);
    return { status: "error", message: "Upload failed. Please try again." };
  }

  revalidatePath(`/order/${order.orderNumber}`);
  revalidatePath(`/admin/orders/${order.id}`);

  return { status: "success", message: "Receipt received. We'll confirm your order shortly." };
}

/* ------------------------------------------------------------------ *
 * Guest order lookup
 * ------------------------------------------------------------------ */

const lookupSchema = z.object({
  orderNumber: z.string().trim().min(4, "Enter your order number.").max(40),
  email: z.string().trim().toLowerCase().email("Enter the email you ordered with."),
});

/**
 * Find an order from its number + email.
 *
 * Deliberately gives the same message whether the order does not exist or
 * the email does not match: distinguishing them would let someone probe
 * which order numbers are real, and which address placed them.
 */
export async function lookupOrderAction(
  _prev: LookupState,
  formData: FormData,
): Promise<LookupState> {
  const parsed = lookupSchema.safeParse({
    orderNumber: formData.get("orderNumber"),
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check your details." };
  }

  if (!isAdminConfigured()) {
    return { status: "error", message: "Order lookup is unavailable right now." };
  }

  const order = await getOrderByEmail(parsed.data.orderNumber, parsed.data.email);
  if (!order) {
    return {
      status: "error",
      message: "We could not find an order with that number and email address.",
    };
  }

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("orders")
    .select("access_token")
    .eq("id", order.id)
    .maybeSingle();

  if (!data?.access_token) {
    return { status: "error", message: "We could not open that order. Please contact us." };
  }

  redirect(
    `/order/${encodeURIComponent(order.orderNumber)}?token=${encodeURIComponent(data.access_token)}`,
  );
}

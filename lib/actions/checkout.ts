"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";
import { revalidateProducts } from "@/lib/cache";
import { getOrderByToken, getBankDetails } from "@/lib/orders";
import { sendAdminOrderAlert, sendOrderConfirmation } from "@/lib/email";
import { isDistrict, isValidPhone, normalizePhone } from "@/lib/sri-lanka";
import type { CreateOrderResult } from "@/lib/supabase/types";

import type { CheckoutState } from "@/lib/action-state";

const itemSchema = z.object({
  variant_id: z.string().uuid(),
  quantity: z.number().int().min(1).max(20),
});

const schema = z.object({
  customerName: z.string().trim().min(2, "Enter your full name.").max(120),
  customerEmail: z.string().trim().toLowerCase().email("Enter a valid email address."),
  customerPhone: z
    .string()
    .trim()
    .refine(isValidPhone, "Enter a valid Sri Lankan phone number, e.g. 077 123 4567."),
  line1: z.string().trim().min(4, "Enter your street address.").max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(2, "Enter your city or town.").max(120),
  district: z.string().trim().refine(isDistrict, "Choose your delivery district."),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
  paymentMethod: z.enum(["cod", "bank_transfer"], {
    message: "Choose how you would like to pay.",
  }),
  customerNote: z.string().trim().max(500).optional().or(z.literal("")),
  // The basket is posted as JSON from the client. Only IDs and quantities
  // cross the wire — deliberately no prices. See below.
  items: z
    .string()
    .transform((raw, ctx) => {
      try {
        return JSON.parse(raw) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "Your basket could not be read." });
        return z.NEVER;
      }
    })
    .pipe(z.array(itemSchema).min(1, "Your basket is empty.").max(50)),
});

/**
 * Place an order.
 *
 * The security-critical detail: the client sends only `variant_id` and
 * `quantity`. Prices, stock checks, shipping and totals are all computed
 * inside public.create_order() from the products table, in one
 * transaction that locks each variant row. There is no code path where a
 * number from the browser reaches an order total, so a tampered basket in
 * localStorage buys nothing at a discount.
 */
export async function placeOrderAction(
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const parsed = schema.safeParse({
    customerName: formData.get("customerName"),
    customerEmail: formData.get("customerEmail"),
    customerPhone: formData.get("customerPhone"),
    line1: formData.get("line1"),
    line2: formData.get("line2") ?? "",
    city: formData.get("city"),
    district: formData.get("district"),
    postalCode: formData.get("postalCode") ?? "",
    paymentMethod: formData.get("paymentMethod"),
    customerNote: formData.get("customerNote") ?? "",
    items: formData.get("items") ?? "[]",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      status: "error",
      message: fieldErrors.items ?? "Please check the highlighted fields.",
      fieldErrors,
    };
  }

  if (!isAdminConfigured()) {
    return {
      status: "error",
      message:
        "The store is not connected to its database yet. Add your Supabase keys to .env.local and restart.",
      fieldErrors: {},
    };
  }

  const d = parsed.data;
  const supabase = createAdminClient();

  const { data, error } = await supabase.rpc("create_order", {
    p_customer_name: d.customerName,
    p_customer_email: d.customerEmail,
    p_customer_phone: normalizePhone(d.customerPhone),
    p_shipping_line1: d.line1,
    p_shipping_line2: d.line2 || null,
    p_shipping_city: d.city,
    p_shipping_district: d.district,
    p_shipping_postal_code: d.postalCode || null,
    p_payment_method: d.paymentMethod,
    p_customer_note: d.customerNote || null,
    p_items: d.items,
  });

  if (error) {
    // create_order() raises errcode 22023 for anything the shopper can act
    // on ("Only 2 left of…", "…has sold out"). Those messages are written
    // for them, so pass them straight through. Anything else is ours.
    const shopperFacing = error.code === "22023" || /sold out|only \d+ left|no longer available|not been released/i.test(error.message);
    if (!shopperFacing) console.error("[checkout] create_order:", error);

    return {
      status: "error",
      message: shopperFacing
        ? error.message
        : "We could not place your order. Please try again in a moment.",
      fieldErrors: {},
    };
  }

  const result = (Array.isArray(data) ? data[0] : data) as CreateOrderResult | undefined;
  if (!result) {
    console.error("[checkout] create_order returned no row");
    return {
      status: "error",
      message: "We could not place your order. Please try again in a moment.",
      fieldErrors: {},
    };
  }

  // Stock moved, so the cached catalog is now stale.
  revalidateProducts();

  // Email is best-effort — the order is already committed, and the
  // confirmation page shows the same bank details the mail would.
  const order = await getOrderByToken(result.order_number, result.access_token);
  if (order) {
    const bank = d.paymentMethod === "bank_transfer" ? await getBankDetails() : null;
    await Promise.all([sendOrderConfirmation(order, result.access_token, bank), sendAdminOrderAlert(order)]);
  }

  // redirect() throws a control-flow signal, so it must sit outside any
  // try/catch and after all the work above.
  redirect(`/order/${encodeURIComponent(result.order_number)}?token=${encodeURIComponent(result.access_token)}&new=1`);
}

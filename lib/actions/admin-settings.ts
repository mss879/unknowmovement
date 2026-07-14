"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidateSettings } from "@/lib/cache";

import type { SettingsState } from "@/lib/action-state";

/** The form talks rupees; the database stores integer cents. */
function toCents(rupees: number): number {
  return Math.round(rupees * 100);
}

const text = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

const settingsSchema = z.object({
  shippingFlatRupees: z.coerce
    .number()
    .min(0, "Shipping cannot be negative.")
    .max(1_000_000, "That shipping rate looks wrong."),
  // Blank means "no free shipping at all", which is a real setting and not
  // the same as a threshold of zero (free for everyone).
  freeShippingThresholdRupees: z
    .union([z.literal(""), z.coerce.number().min(0).max(100_000_000)])
    .optional(),
  codEnabled: z.coerce.boolean(),
  bankTransferEnabled: z.coerce.boolean(),
  announcementText: text(200),
  announcementHref: text(300),
  announcementEnabled: z.coerce.boolean(),
  contactEmail: z.union([z.literal(""), z.email("Enter a valid contact email.")]).optional(),
  contactPhone: text(40),
  instagramUrl: text(300),
});

export async function saveSettingsAction(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  try {
    await assertAdmin();
  } catch {
    return { status: "error", message: "Your session expired. Sign in again." };
  }

  const parsed = settingsSchema.safeParse({
    shippingFlatRupees: formData.get("shippingFlatRupees") || 0,
    freeShippingThresholdRupees: String(formData.get("freeShippingThresholdRupees") ?? "").trim(),
    codEnabled: formData.get("codEnabled") === "on",
    bankTransferEnabled: formData.get("bankTransferEnabled") === "on",
    announcementText: formData.get("announcementText") ?? "",
    announcementHref: formData.get("announcementHref") ?? "",
    announcementEnabled: formData.get("announcementEnabled") === "on",
    contactEmail: String(formData.get("contactEmail") ?? "").trim(),
    contactPhone: formData.get("contactPhone") ?? "",
    instagramUrl: formData.get("instagramUrl") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Please check the values and try again.",
    };
  }

  const d = parsed.data;

  if (!d.codEnabled && !d.bankTransferEnabled) {
    return {
      status: "error",
      message: "Leave at least one payment method on, or nobody can check out.",
    };
  }

  const supabase = createAdminClient();

  const { error } = await supabase
    .from("settings")
    .update({
      shipping_flat_cents: toCents(d.shippingFlatRupees),
      free_shipping_threshold_cents:
        d.freeShippingThresholdRupees === "" || d.freeShippingThresholdRupees === undefined
          ? null
          : toCents(d.freeShippingThresholdRupees),
      cod_enabled: d.codEnabled,
      bank_transfer_enabled: d.bankTransferEnabled,
      announcement_text: d.announcementText || null,
      announcement_href: d.announcementHref || null,
      announcement_enabled: d.announcementEnabled,
      contact_email: d.contactEmail || null,
      contact_phone: d.contactPhone || null,
      instagram_url: d.instagramUrl || null,
    })
    .eq("id", true); // single-row table — `true` is the only legal key

  if (error) {
    console.error("[admin-settings]", error.message);
    return { status: "error", message: "Could not save the settings. Try again." };
  }

  revalidateSettings();
  // The announcement bar and the footer are rendered by the shop layout,
  // so a tag flush alone would leave them stale.
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");

  return { status: "success", message: "Store settings saved." };
}

const paymentSchema = z.object({
  bankName: text(120),
  bankBranch: text(120),
  accountName: text(120),
  accountNumber: text(60),
  transferNote: text(500),
  paymentWindowHours: z.coerce
    .number()
    .int("Use a whole number of hours.")
    .min(1, "The payment window must be at least 1 hour.")
    .max(720, "Keep the payment window under 30 days."),
});

export async function savePaymentSettingsAction(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  try {
    await assertAdmin();
  } catch {
    return { status: "error", message: "Your session expired. Sign in again." };
  }

  const parsed = paymentSchema.safeParse({
    bankName: formData.get("bankName") ?? "",
    bankBranch: formData.get("bankBranch") ?? "",
    accountName: formData.get("accountName") ?? "",
    accountNumber: formData.get("accountNumber") ?? "",
    transferNote: formData.get("transferNote") ?? "",
    paymentWindowHours: formData.get("paymentWindowHours") || 48,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Please check the values and try again.",
    };
  }

  const d = parsed.data;
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("payment_settings")
    .update({
      bank_name: d.bankName || null,
      bank_branch: d.bankBranch || null,
      account_name: d.accountName || null,
      account_number: d.accountNumber || null,
      transfer_note: d.transferNote || null,
      payment_window_hours: d.paymentWindowHours,
    })
    .eq("id", true);

  if (error) {
    console.error("[admin-settings] payment:", error.message);
    return { status: "error", message: "Could not save the bank details. Try again." };
  }

  // Not revalidateSettings(): these details are read per-order with the
  // service role, never from the cached storefront settings.
  revalidatePath("/admin/settings");

  return { status: "success", message: "Bank transfer details saved." };
}

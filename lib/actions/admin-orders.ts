"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidateProducts } from "@/lib/cache";
import { getAdminOrder } from "@/lib/admin-db";
import { getAccessToken } from "@/lib/orders";
import { sendOrderShipped } from "@/lib/email";

import type { OrderStatusState } from "@/lib/action-state";

const schema = z.object({
  orderId: z.string().uuid(),
  status: z.enum([
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
    "refunded",
  ]),
  paymentStatus: z.enum(["pending", "awaiting_verification", "paid", "failed", "refunded"]),
  adminNote: z.string().trim().max(1000, "Keep the note under 1000 characters.").optional().or(z.literal("")),
});

/** Statuses that mean the goods are coming back to the shelf. */
const RETURNS_STOCK = ["cancelled", "refunded"] as const;
type ReturningStatus = (typeof RETURNS_STOCK)[number];

function returnsStock(status: string): status is ReturningStatus {
  return (RETURNS_STOCK as readonly string[]).includes(status);
}

/**
 * Move an order through its lifecycle.
 *
 * The stock accounting is the delicate part. create_order() decrements
 * stock at purchase time, so cancelling has to put it back — but exactly
 * once. The current status is read first and compared, because an admin
 * saving the same cancelled order twice (or just editing the note on it)
 * must not restock the same items again.
 */
export async function updateOrderStatusAction(
  _prev: OrderStatusState,
  formData: FormData,
): Promise<OrderStatusState> {
  try {
    await assertAdmin();
  } catch {
    return { status: "error", message: "Your session expired. Sign in again." };
  }

  const parsed = schema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
    paymentStatus: formData.get("paymentStatus"),
    adminNote: formData.get("adminNote") ?? "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Those values could not be saved.",
    };
  }

  const { orderId, status, paymentStatus, adminNote } = parsed.data;

  const current = await getAdminOrder(orderId);
  if (!current) return { status: "error", message: "That order no longer exists." };

  const supabase = createAdminClient();

  const { error } = await supabase
    .from("orders")
    .update({
      status,
      payment_status: paymentStatus,
      admin_note: adminNote || null,
    })
    .eq("id", orderId);

  if (error) {
    console.error("[admin-orders]", error.message);
    return { status: "error", message: "Could not save the order. Try again." };
  }

  let message = "Order updated.";

  // Restock after the write, not before: if this fails we can tell the
  // admin the truth ("status saved, stock wasn't returned") instead of
  // leaving stock inflated by a status change that never landed.
  const shouldRestock = returnsStock(status) && !returnsStock(current.status);
  if (shouldRestock) {
    const { error: rpcError } = await supabase.rpc("restock_order", { p_order_id: orderId });
    if (rpcError) {
      console.error("[admin-orders] restock_order:", rpcError.message);
      revalidatePath(`/admin/orders/${orderId}`);
      revalidatePath("/admin/orders");
      return {
        status: "error",
        message:
          "The status was saved, but stock could not be returned automatically. Adjust the sizes on the product by hand.",
      };
    }
    revalidateProducts();
    message = "Order updated and stock returned to the shelf.";
  }

  if (status === "shipped" && current.status !== "shipped") {
    // Best-effort: the order is already saved, and a mail provider having
    // a bad minute must not make the admin think the save failed.
    try {
      const token = await getAccessToken(orderId);
      if (token) {
        await sendOrderShipped(current, token);
        message = "Order updated. The customer has been emailed.";
      }
    } catch (err) {
      console.error("[admin-orders] shipped email:", err);
    }
  }

  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");

  return { status: "success", message };
}

/**
 * Order history is normally kept forever — it is financial record, and
 * order_items snapshot what was actually sold. This exists to clear test
 * orders out of a fresh install, not as routine housekeeping.
 */
export async function deleteOrderAction(formData: FormData): Promise<void> {
  await assertAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = createAdminClient();
  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) throw new Error(`Could not delete order: ${error.message}`);

  revalidatePath("/admin/orders");
  redirect("/admin/orders?deleted=1");
}

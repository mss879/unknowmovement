import "server-only";

import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";
import type { BankDetails, Order, OrderItem } from "@/lib/types";
import type { OrderItemRow, OrderRow, PaymentSettingsRow } from "@/lib/supabase/types";

/**
 * Order reads.
 *
 * `orders` has no anon RLS policy at all, so every read here goes through
 * the service role — which means authorisation is this file's job, not the
 * database's. There are exactly two ways to reach an order:
 *
 *   1. the unguessable access_token from the confirmation link, or
 *   2. order number + the email address the order was placed with.
 *
 * Both are enforced as part of the SQL query rather than checked after
 * fetching, so a mismatch returns no row rather than a row we then decide
 * to hide.
 */

type OrderWithItems = OrderRow & { items: OrderItemRow[] | null };

const ORDER_SELECT = "*, items:order_items(*)" as const;

function mapItem(row: OrderItemRow): OrderItem {
  return {
    id: row.id,
    productName: row.product_name,
    productSlug: row.product_slug,
    size: row.size,
    imageUrl: row.image_url,
    unitPrice: row.unit_price_cents,
    quantity: row.quantity,
    lineTotal: row.line_total_cents,
  };
}

export function mapOrder(row: OrderWithItems): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    status: row.status,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    shipping: {
      line1: row.shipping_line1,
      line2: row.shipping_line2,
      city: row.shipping_city,
      district: row.shipping_district,
      postalCode: row.shipping_postal_code,
      country: row.shipping_country,
    },
    customerNote: row.customer_note,
    adminNote: row.admin_note,
    subtotal: row.subtotal_cents,
    shippingCost: row.shipping_cents,
    total: row.total_cents,
    paymentSlipPath: row.payment_slip_path,
    createdAt: row.created_at,
    items: (row.items ?? [])
      .slice()
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map(mapItem),
  };
}

/** Confirmation-link access. The token is the credential. */
export async function getOrderByToken(orderNumber: string, token: string): Promise<Order | null> {
  if (!isAdminConfigured() || !token) return null;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .eq("order_number", orderNumber)
    .eq("access_token", token)
    .maybeSingle();

  if (error || !data) return null;
  return mapOrder(data as unknown as OrderWithItems);
}

/** /order-lookup access. Order number + the email it was placed with. */
export async function getOrderByEmail(orderNumber: string, email: string): Promise<Order | null> {
  if (!isAdminConfigured()) return null;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .eq("order_number", orderNumber.trim().toUpperCase())
    .eq("customer_email", email.trim().toLowerCase())
    .maybeSingle();

  if (error || !data) return null;
  return mapOrder(data as unknown as OrderWithItems);
}

/** The access token for an order — needed to build "view your order" links. */
export async function getAccessToken(orderId: string): Promise<string | null> {
  if (!isAdminConfigured()) return null;
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("orders")
    .select("access_token")
    .eq("id", orderId)
    .maybeSingle();
  return data?.access_token ?? null;
}

function mapBank(row: PaymentSettingsRow): BankDetails {
  return {
    bankName: row.bank_name,
    bankBranch: row.bank_branch,
    accountName: row.account_name,
    accountNumber: row.account_number,
    transferNote: row.transfer_note,
    paymentWindowHours: row.payment_window_hours,
  };
}

/**
 * Bank transfer details.
 *
 * Admin-only at the RLS level. Only ever called from a context that has
 * already established the caller owns a bank transfer order, or is an
 * admin — never rendered to an anonymous browser.
 */
export async function getBankDetails(): Promise<BankDetails | null> {
  if (!isAdminConfigured()) return null;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("payment_settings")
    .select("*")
    .eq("id", true)
    .maybeSingle();

  if (error || !data) return null;
  return mapBank(data as PaymentSettingsRow);
}

/** True when the client has actually filled the bank details in. */
export function hasBankDetails(bank: BankDetails | null): boolean {
  return Boolean(bank?.accountNumber && bank?.accountName && bank?.bankName);
}

/** Short-lived signed URL for a private payment slip. Admin views only. */
export async function signPaymentSlipUrl(path: string, expiresInSeconds = 300): Promise<string | null> {
  if (!isAdminConfigured()) return null;
  const supabase = createAdminClient();
  const { data, error } = await supabase.storage
    .from("payment-slips")
    .createSignedUrl(path, expiresInSeconds);
  if (error) {
    console.error("[orders] signPaymentSlipUrl:", error.message);
    return null;
  }
  return data?.signedUrl ?? null;
}

import "server-only";

import { Resend } from "resend";
import { formatPrice, PAYMENT_METHOD_LABEL } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import type { BankDetails, Order } from "@/lib/types";

/**
 * Transactional email via Resend.
 *
 * Every function here is best-effort and never throws: an order that is
 * already committed to the database must not appear to fail because a
 * mail provider had a bad minute. Failures are logged and swallowed, and
 * the customer still sees their confirmation page — which shows the same
 * bank details the email would have.
 *
 * With RESEND_API_KEY unset (the default until the client adds it), this
 * quietly no-ops.
 */

function client(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

function from(): string {
  return process.env.ORDER_EMAIL_FROM || "Unknown Movement <onboarding@resend.dev>";
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Inline styles only: email clients strip <style> blocks and know nothing
// about our design tokens.
const wrap = (body: string) => `
<!doctype html>
<html><body style="margin:0;padding:0;background:#f5f3ef;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3ef;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;">
        <tr><td style="background:#0b0b0b;padding:20px 28px;">
          <span style="font-family:Helvetica,Arial,sans-serif;font-size:13px;letter-spacing:.22em;text-transform:uppercase;color:#f5f3ef;">Unknown Movement</span>
        </td></tr>
        <tr><td style="padding:28px;font-family:Helvetica,Arial,sans-serif;color:#0b0b0b;font-size:14px;line-height:1.6;">
          ${body}
        </td></tr>
        <tr><td style="padding:20px 28px;border-top:1px solid #e7e2d9;font-family:Helvetica,Arial,sans-serif;font-size:11px;color:#6d6a63;">
          Less noise. More intent. · <a href="${siteUrl()}" style="color:#6d6a63;">unknownmovement.cc</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

function itemsTable(order: Order): string {
  const rows = order.items
    .map(
      (i) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #e7e2d9;">
        ${esc(i.productName)}${i.size ? `<br><span style="color:#6d6a63;font-size:12px;">Size ${esc(i.size)}</span>` : ""}
      </td>
      <td style="padding:10px 0;border-bottom:1px solid #e7e2d9;text-align:center;color:#6d6a63;">×${i.quantity}</td>
      <td style="padding:10px 0;border-bottom:1px solid #e7e2d9;text-align:right;white-space:nowrap;">${formatPrice(i.lineTotal)}</td>
    </tr>`,
    )
    .join("");

  return `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;font-size:14px;">
    ${rows}
    <tr>
      <td colspan="2" style="padding:10px 0 2px;color:#6d6a63;">Subtotal</td>
      <td style="padding:10px 0 2px;text-align:right;">${formatPrice(order.subtotal)}</td>
    </tr>
    <tr>
      <td colspan="2" style="padding:2px 0;color:#6d6a63;">Shipping</td>
      <td style="padding:2px 0;text-align:right;">${order.shippingCost === 0 ? "Free" : formatPrice(order.shippingCost)}</td>
    </tr>
    <tr>
      <td colspan="2" style="padding:10px 0;border-top:1px solid #0b0b0b;font-weight:bold;">Total</td>
      <td style="padding:10px 0;border-top:1px solid #0b0b0b;text-align:right;font-weight:bold;">${formatPrice(order.total)}</td>
    </tr>
  </table>`;
}

function bankBlock(bank: BankDetails, order: Order): string {
  const line = (k: string, v: string | null) =>
    v ? `<tr><td style="padding:3px 0;color:#6d6a63;width:130px;">${k}</td><td style="padding:3px 0;">${esc(v)}</td></tr>` : "";

  return `
  <div style="background:#f5f3ef;padding:18px;margin:20px 0;">
    <p style="margin:0 0 12px;font-size:12px;letter-spacing:.18em;text-transform:uppercase;">Bank Transfer Details</p>
    <table role="presentation" cellpadding="0" cellspacing="0" style="font-size:13px;">
      ${line("Bank", bank.bankName)}
      ${line("Branch", bank.bankBranch)}
      ${line("Account name", bank.accountName)}
      ${line("Account number", bank.accountNumber)}
      <tr><td style="padding:3px 0;color:#6d6a63;">Amount</td><td style="padding:3px 0;font-weight:bold;">${formatPrice(order.total)}</td></tr>
      <tr><td style="padding:3px 0;color:#6d6a63;">Reference</td><td style="padding:3px 0;font-weight:bold;">${esc(order.orderNumber)}</td></tr>
    </table>
    ${bank.transferNote ? `<p style="margin:12px 0 0;font-size:12px;color:#6d6a63;">${esc(bank.transferNote)}</p>` : ""}
    <p style="margin:12px 0 0;font-size:12px;color:#6d6a63;">Please complete the transfer within ${bank.paymentWindowHours} hours so we can hold your size.</p>
  </div>`;
}

export function orderUrl(order: Order, accessToken: string): string {
  return `${siteUrl()}/order/${encodeURIComponent(order.orderNumber)}?token=${encodeURIComponent(accessToken)}`;
}

export async function sendOrderConfirmation(
  order: Order,
  accessToken: string,
  bank: BankDetails | null,
): Promise<void> {
  const resend = client();
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY unset — skipped confirmation for ${order.orderNumber}`);
    return;
  }

  const link = orderUrl(order, accessToken);
  const isBank = order.paymentMethod === "bank_transfer";

  const body = `
    <p style="margin:0 0 4px;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#6d6a63;">Order ${esc(order.orderNumber)}</p>
    <h1 style="margin:0 0 16px;font-size:24px;font-weight:bold;text-transform:uppercase;letter-spacing:-0.01em;">Thank you, ${esc(order.customerName.split(" ")[0])}.</h1>
    <p style="margin:0 0 8px;">We have your order. ${
      isBank
        ? "It will be confirmed as soon as your transfer lands."
        : "You will pay in cash when it arrives."
    }</p>
    ${itemsTable(order)}
    ${isBank && bank ? bankBlock(bank, order) : ""}
    <p style="margin:16px 0 6px;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#6d6a63;">Delivering to</p>
    <p style="margin:0 0 20px;color:#6d6a63;">
      ${esc(order.customerName)}<br>
      ${esc(order.shipping.line1)}<br>
      ${order.shipping.line2 ? `${esc(order.shipping.line2)}<br>` : ""}
      ${esc(order.shipping.city)}, ${esc(order.shipping.district)}${order.shipping.postalCode ? ` ${esc(order.shipping.postalCode)}` : ""}<br>
      ${esc(order.customerPhone)}
    </p>
    <p style="margin:0 0 20px;">Payment method: <strong>${PAYMENT_METHOD_LABEL[order.paymentMethod]}</strong></p>
    <a href="${link}" style="display:inline-block;background:#0b0b0b;color:#f5f3ef;padding:14px 28px;text-decoration:none;font-size:12px;letter-spacing:.22em;text-transform:uppercase;">View your order</a>
    <p style="margin:20px 0 0;font-size:12px;color:#6d6a63;">Keep this link — it is the only way back to your order.</p>`;

  try {
    await resend.emails.send({
      from: from(),
      to: order.customerEmail,
      subject: `Order ${order.orderNumber} — Unknown Movement`,
      html: wrap(body),
    });
  } catch (err) {
    // The order is already committed. Log and move on.
    console.error(`[email] confirmation failed for ${order.orderNumber}:`, err);
  }
}

export async function sendAdminOrderAlert(order: Order): Promise<void> {
  const resend = client();
  const to = process.env.ORDER_NOTIFICATION_EMAIL;
  if (!resend || !to) return;

  const body = `
    <h1 style="margin:0 0 16px;font-size:20px;font-weight:bold;text-transform:uppercase;">New order ${esc(order.orderNumber)}</h1>
    <p style="margin:0 0 4px;">${esc(order.customerName)} · ${esc(order.customerPhone)}</p>
    <p style="margin:0 0 16px;color:#6d6a63;">${esc(order.customerEmail)}</p>
    <p style="margin:0 0 4px;"><strong>${PAYMENT_METHOD_LABEL[order.paymentMethod]}</strong> · ${formatPrice(order.total)}</p>
    <p style="margin:0 0 16px;color:#6d6a63;">${esc(order.shipping.city)}, ${esc(order.shipping.district)}</p>
    ${itemsTable(order)}
    ${order.customerNote ? `<p style="margin:0 0 16px;color:#6d6a63;">Note: ${esc(order.customerNote)}</p>` : ""}
    <a href="${siteUrl()}/admin/orders/${order.id}" style="display:inline-block;background:#0b0b0b;color:#f5f3ef;padding:12px 24px;text-decoration:none;font-size:12px;letter-spacing:.22em;text-transform:uppercase;">Open in admin</a>`;

  try {
    await resend.emails.send({
      from: from(),
      to,
      subject: `New order ${order.orderNumber} — ${formatPrice(order.total)}`,
      html: wrap(body),
    });
  } catch (err) {
    console.error(`[email] admin alert failed for ${order.orderNumber}:`, err);
  }
}

/** Told when the admin marks an order shipped. */
export async function sendOrderShipped(order: Order, accessToken: string): Promise<void> {
  const resend = client();
  if (!resend) return;

  const body = `
    <p style="margin:0 0 4px;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#6d6a63;">Order ${esc(order.orderNumber)}</p>
    <h1 style="margin:0 0 16px;font-size:24px;font-weight:bold;text-transform:uppercase;">On its way.</h1>
    <p style="margin:0 0 20px;">Your order has left us and is heading to ${esc(order.shipping.city)}.</p>
    ${itemsTable(order)}
    <a href="${orderUrl(order, accessToken)}" style="display:inline-block;background:#0b0b0b;color:#f5f3ef;padding:14px 28px;text-decoration:none;font-size:12px;letter-spacing:.22em;text-transform:uppercase;">View your order</a>`;

  try {
    await resend.emails.send({
      from: from(),
      to: order.customerEmail,
      subject: `Order ${order.orderNumber} has shipped`,
      html: wrap(body),
    });
  } catch (err) {
    console.error(`[email] shipped notice failed for ${order.orderNumber}:`, err);
  }
}

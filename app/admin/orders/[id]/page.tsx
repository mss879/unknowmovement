import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminOrder } from "@/lib/admin-db";
import { signPaymentSlipUrl } from "@/lib/orders";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";
import { deleteOrderAction } from "@/lib/actions/admin-orders";
import { AdminButton, AdminPageHeader, Card, PaymentPill, StatusPill } from "@/components/admin/ui";
import {
  formatPrice,
  formatDateTime,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
} from "@/lib/format";

export const metadata: Metadata = { title: "Order" };

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;
  const order = await getAdminOrder(id);
  if (!order) notFound();

  // Short-lived signed URL: the payment-slips bucket is private, so there
  // is no public link to render — this one expires in minutes and is
  // minted fresh on every view.
  const slipUrl = order.paymentSlipPath ? await signPaymentSlipUrl(order.paymentSlipPath) : null;

  const rows: [string, string][] = [
    ["Subtotal", formatPrice(order.subtotal)],
    ["Shipping", order.shippingCost === 0 ? "Free" : formatPrice(order.shippingCost)],
  ];

  return (
    <>
      <AdminPageHeader
        title={order.orderNumber}
        description={`Placed ${formatDateTime(order.createdAt)}`}
        action={
          <div className="flex items-center gap-2">
            <StatusPill status={order.status} label={ORDER_STATUS_LABEL[order.status]} />
            <PaymentPill
              status={order.paymentStatus}
              label={PAYMENT_STATUS_LABEL[order.paymentStatus]}
            />
          </div>
        }
      />

      <Link href="/admin/orders" className="mb-6 inline-block text-xs text-fog hover:text-ink">
        ← All orders
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card title="Items">
            <ul className="divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-stone">
                    {item.imageUrl && (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{item.productName}</p>
                    <p className="mt-1 text-xs text-fog">
                      {item.size ? `Size ${item.size} · ` : ""}
                      {formatPrice(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm">{formatPrice(item.lineTotal)}</p>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-1.5 border-t border-line pt-4 text-sm">
              {rows.map(([label, value]) => (
                <div key={label} className="flex justify-between">
                  <dt className="text-fog">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-ink pt-2 font-semibold">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </Card>

          <Card title="Customer">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-fog">Name</dt>
                <dd className="mt-0.5">{order.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-fog">Email</dt>
                <dd className="mt-0.5">
                  <a href={`mailto:${order.customerEmail}`} className="hover:text-ember">
                    {order.customerEmail}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-fog">Phone</dt>
                <dd className="mt-0.5">
                  <a href={`tel:${order.customerPhone}`} className="hover:text-ember">
                    {order.customerPhone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-fog">Delivering to</dt>
                <dd className="mt-0.5 leading-relaxed">
                  {order.shipping.line1}
                  <br />
                  {order.shipping.line2 && (
                    <>
                      {order.shipping.line2}
                      <br />
                    </>
                  )}
                  {order.shipping.city}, {order.shipping.district}
                  {order.shipping.postalCode ? ` ${order.shipping.postalCode}` : ""}
                  <br />
                  {order.shipping.country}
                </dd>
              </div>
              {order.customerNote && (
                <div>
                  <dt className="text-xs text-fog">Customer note</dt>
                  <dd className="mt-0.5 border-l-2 border-line pl-3 leading-relaxed text-ash">
                    {order.customerNote}
                  </dd>
                </div>
              )}
            </dl>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Payment">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-fog">Method</dt>
                <dd className="mt-0.5">{PAYMENT_METHOD_LABEL[order.paymentMethod]}</dd>
              </div>
              <div>
                <dt className="text-xs text-fog">Status</dt>
                <dd className="mt-0.5">{PAYMENT_STATUS_LABEL[order.paymentStatus]}</dd>
              </div>
              <div>
                <dt className="text-xs text-fog">Receipt</dt>
                <dd className="mt-0.5">
                  {slipUrl ? (
                    <a
                      href={slipUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-ember hover:underline"
                    >
                      View payment receipt ↗
                    </a>
                  ) : order.paymentSlipPath ? (
                    <span className="text-fog">Uploaded, but the link could not be signed.</span>
                  ) : (
                    <span className="text-fog">None uploaded.</span>
                  )}
                </dd>
              </div>
            </dl>
          </Card>

          <Card title="Update">
            <OrderStatusForm order={order} />
          </Card>

          <Card title="Danger zone">
            <p className="mb-4 text-xs leading-relaxed text-fog">
              Deleting removes this order and its items for good. Order history is normally kept —
              use this for test orders only.
            </p>
            <form action={deleteOrderAction}>
              <input type="hidden" name="id" value={order.id} />
              <AdminButton type="submit" variant="danger" className="w-full">
                Delete order
              </AdminButton>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}

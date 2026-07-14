import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { listAdminOrders } from "@/lib/admin-db";
import {
  AdminButton,
  AdminPageHeader,
  Banner,
  EmptyState,
  PaymentPill,
  Pill,
  StatusPill,
  inputClass,
} from "@/components/admin/ui";
import {
  formatPrice,
  formatDate,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
} from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Orders" };

const STATUSES = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];

function asStatus(value: string | undefined): OrderStatus | undefined {
  return value && (STATUSES as string[]).includes(value) ? (value as OrderStatus) : undefined;
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; deleted?: string }>;
}) {
  await requireAdmin();

  const params = await searchParams;
  const status = asStatus(params.status);
  const search = params.q?.trim() ?? "";

  const orders = await listAdminOrders({ status, search: search || undefined });

  const chipHref = (s?: OrderStatus) => {
    const qs = new URLSearchParams();
    if (s) qs.set("status", s);
    if (search) qs.set("q", search);
    const str = qs.toString();
    return str ? `/admin/orders?${str}` : "/admin/orders";
  };

  const chipClass = (active: boolean) =>
    `px-3 py-1.5 text-xs font-medium transition-colors ${
      active ? "bg-ink text-paper" : "border border-line text-fog hover:border-ink hover:text-ink"
    }`;

  return (
    <>
      <AdminPageHeader
        title="Orders"
        description={`${orders.length} order${orders.length === 1 ? "" : "s"}${
          status ? ` · ${ORDER_STATUS_LABEL[status]}` : ""
        }${search ? ` · matching “${search}”` : ""}`}
      />

      {params.deleted && <Banner status="success" message="Order deleted." />}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          <Link href={chipHref()} className={chipClass(!status)}>
            All
          </Link>
          {STATUSES.map((s) => (
            <Link key={s} href={chipHref(s)} className={chipClass(status === s)}>
              {ORDER_STATUS_LABEL[s]}
            </Link>
          ))}
        </div>

        {/* A plain GET form — the URL is the state, so no client JS. */}
        <form action="/admin/orders" method="get" className="flex gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <input
            type="search"
            name="q"
            defaultValue={search}
            placeholder="Order no., name, email, phone"
            aria-label="Search orders"
            className={`${inputClass} w-64`}
          />
          <AdminButton type="submit" variant="secondary">
            Search
          </AdminButton>
        </form>
      </div>

      {orders.length === 0 ? (
        <EmptyState
          title={search || status ? "Nothing matches that" : "No orders yet"}
          description={
            search || status
              ? "Try a different search, or clear the filter."
              : "When the first order lands it will show up here."
          }
          action={
            search || status ? (
              <Link href="/admin/orders" className="text-xs text-ember hover:underline">
                Clear filters
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[900px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[0.62rem] uppercase tracking-[0.14em] text-fog">
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-line last:border-0 hover:bg-stone/30">
                  <td className="whitespace-nowrap px-4 py-3">
                    <Link href={`/admin/orders/${order.id}`} className="font-mono text-xs hover:text-ember">
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-fog">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs">{order.customerName}</p>
                    <p className="mt-0.5 text-xs text-ash">{order.customerEmail}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs">{formatPrice(order.total)}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="text-xs text-fog">{PAYMENT_METHOD_LABEL[order.paymentMethod]}</span>
                    {order.paymentSlipPath && (
                      <span className="mt-1 block">
                        <Pill className="bg-stone text-ink">Receipt</Pill>
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusPill status={order.status} label={ORDER_STATUS_LABEL[order.status]} />
                  </td>
                  <td className="px-4 py-3">
                    <PaymentPill
                      status={order.paymentStatus}
                      label={PAYMENT_STATUS_LABEL[order.paymentStatus]}
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <Link href={`/admin/orders/${order.id}`} className="text-xs text-fog hover:text-ink">
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

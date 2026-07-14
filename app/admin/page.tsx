import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getDashboardStats } from "@/lib/admin-db";
import {
  AdminLinkButton,
  AdminPageHeader,
  Card,
  EmptyState,
  PaymentPill,
  StatusPill,
} from "@/components/admin/ui";
import {
  formatPrice,
  formatDate,
  ORDER_STATUS_LABEL,
  PAYMENT_STATUS_LABEL,
} from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

function Stat({ label, value, href }: { label: string; value: string; href?: string }) {
  const body = (
    <>
      <p className="text-[0.62rem] font-medium uppercase tracking-[0.14em] text-fog">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
    </>
  );

  return href ? (
    <Link href={href} className="border border-line bg-white p-5 transition-colors hover:border-ink">
      {body}
    </Link>
  ) : (
    <div className="border border-line bg-white p-5">{body}</div>
  );
}

export default async function AdminDashboardPage() {
  await requireAdmin();
  const stats = await getDashboardStats();

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        description="Today at a glance."
        action={
          <AdminLinkButton href="/admin/orders" variant="secondary">
            All orders
          </AdminLinkButton>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Orders today" value={String(stats.ordersToday)} href="/admin/orders" />
        <Stat label="Orders this month" value={String(stats.ordersThisMonth)} href="/admin/orders" />
        <Stat label="Revenue this month" value={formatPrice(stats.revenueThisMonth)} />
        <Stat
          label="Pending orders"
          value={String(stats.pendingOrders)}
          href="/admin/orders?status=pending"
        />
        <Stat label="Awaiting payment check" value={String(stats.awaitingPayment)} href="/admin/orders" />
        <Stat label="Live products" value={String(stats.liveProducts)} href="/admin/products" />
        <Stat label="Draft products" value={String(stats.draftProducts)} href="/admin/products" />
        <Stat label="Drop list" value={String(stats.subscribers)} href="/admin/subscribers" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card title="Recent orders">
          {stats.recentOrders.length === 0 ? (
            <EmptyState
              title="No orders yet"
              description="When the first order lands it will show up here."
            />
          ) : (
            <div className="-mx-5 overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-[0.62rem] uppercase tracking-[0.14em] text-fog">
                    <th className="px-5 py-2.5 font-medium">Order</th>
                    <th className="px-5 py-2.5 font-medium">Customer</th>
                    <th className="px-5 py-2.5 font-medium">Total</th>
                    <th className="px-5 py-2.5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-line last:border-0">
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-mono text-xs hover:text-ember"
                        >
                          {order.orderNumber}
                        </Link>
                        <p className="mt-0.5 text-xs text-fog">{formatDate(order.createdAt)}</p>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-xs">{order.customerName}</p>
                        <p className="mt-0.5 text-xs text-ash">{order.customerEmail}</p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-xs">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-col items-start gap-1">
                          <StatusPill status={order.status} label={ORDER_STATUS_LABEL[order.status]} />
                          <PaymentPill
                            status={order.paymentStatus}
                            label={PAYMENT_STATUS_LABEL[order.paymentStatus]}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Low stock" description="Three or fewer left.">
          {stats.lowStock.length === 0 ? (
            <EmptyState title="Nothing running low" description="Every size has stock to spare." />
          ) : (
            <ul className="divide-y divide-line">
              {stats.lowStock.map((item) => (
                <li key={`${item.productId}-${item.size}`}>
                  <Link
                    href={`/admin/products/${item.productId}`}
                    className="flex items-center justify-between gap-3 py-3 transition-colors hover:text-ember"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-medium">{item.name}</span>
                      <span className="mt-0.5 block text-xs text-fog">Size {item.size}</span>
                    </span>
                    <span
                      className={`shrink-0 text-xs font-semibold ${
                        item.stock === 0 ? "text-ember" : "text-ink"
                      }`}
                    >
                      {item.stock === 0 ? "Sold out" : `${item.stock} left`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getBankDetails, getOrderByToken, hasBankDetails } from "@/lib/orders";
import { ClearCartOnMount } from "@/components/order/ClearCartOnMount";
import { PaymentSlipUpload } from "@/components/order/PaymentSlipUpload";
import {
  formatDate,
  formatPrice,
  ORDER_STATUS_LABEL,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_LABEL,
} from "@/lib/format";
import { BLUR_STONE } from "@/lib/media";

// An order page is per-customer and reachable only with a token; it must
// never be prerendered, cached or indexed.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Order",
  robots: { index: false, follow: false, nocache: true },
};

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ token?: string; new?: string }>;
}) {
  const { orderNumber } = await params;
  const { token = "", new: isNew } = await searchParams;

  const order = await getOrderByToken(decodeURIComponent(orderNumber), token);

  if (!order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-32 text-center sm:px-6">
        <p className="label text-fog">Order not found</p>
        <h1 className="display mt-3 text-3xl">We couldn&apos;t open that order</h1>
        <p className="mt-4 text-sm leading-relaxed text-fog">
          The link may be incomplete or expired. You can find your order again using its number
          and the email address you ordered with.
        </p>
        <Link
          href="/order-lookup"
          className="mt-8 inline-flex bg-ink px-6 py-3.5 label text-paper transition-colors hover:bg-ink-soft"
        >
          Find My Order
        </Link>
      </div>
    );
  }

  const isBank = order.paymentMethod === "bank_transfer";
  const bank = isBank ? await getBankDetails() : null;
  const showBank = isBank && hasBankDetails(bank) && order.paymentStatus !== "paid";

  return (
    <div className="pb-24 pt-10 sm:pt-14">
      {isNew === "1" && <ClearCartOnMount />}

      <div className="mx-auto max-w-[900px] px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <p className="label text-fog">Order {order.orderNumber}</p>
        <h1 className="display mt-3 text-[clamp(1.9rem,4vw,2.75rem)]">
          {isNew === "1" ? `Thank you, ${order.customerName.split(" ")[0]}.` : "Your order"}
        </h1>
        <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-fog">
          {isNew === "1"
            ? isBank
              ? "We have your order. It will be confirmed as soon as your transfer lands."
              : "We have your order. You'll pay in cash when it arrives."
            : `Placed on ${formatDate(order.createdAt)}.`}
        </p>

        {/* Status strip */}
        <dl className="mt-8 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
          <Cell label="Placed" value={formatDate(order.createdAt)} />
          <Cell label="Status" value={ORDER_STATUS_LABEL[order.status]} />
          <Cell label="Payment" value={PAYMENT_METHOD_LABEL[order.paymentMethod]} />
          <Cell label="Payment status" value={PAYMENT_STATUS_LABEL[order.paymentStatus]} />
        </dl>

        {/* Bank transfer instructions */}
        {showBank && bank && (
          <section className="mt-10 border-l-2 border-ember bg-white p-6">
            <h2 className="label">Complete your bank transfer</h2>
            <p className="mt-3 text-sm leading-relaxed text-fog">
              Transfer {formatPrice(order.total)} using{" "}
              <strong className="text-ink">{order.orderNumber}</strong> as the reference. We&apos;ll
              confirm your order once it clears
              {bank.paymentWindowHours ? `, ideally within ${bank.paymentWindowHours} hours` : ""}.
            </p>

            <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-3 border-t border-line pt-5 sm:grid-cols-2">
              <BankRow label="Bank" value={bank.bankName} />
              <BankRow label="Branch" value={bank.bankBranch} />
              <BankRow label="Account name" value={bank.accountName} />
              <BankRow label="Account number" value={bank.accountNumber} mono />
              <BankRow label="Amount" value={formatPrice(order.total)} mono />
              <BankRow label="Reference" value={order.orderNumber} mono />
            </dl>

            {bank.transferNote && (
              <p className="mt-5 text-xs leading-relaxed text-fog">{bank.transferNote}</p>
            )}
          </section>
        )}

        {isBank && !hasBankDetails(bank) && (
          <p className="mt-10 border-l-2 border-ember bg-white p-6 text-sm text-fog">
            We&apos;ll email you our bank details shortly. Your order is saved under{" "}
            <strong className="text-ink">{order.orderNumber}</strong>.
          </p>
        )}

        {isBank && order.paymentStatus !== "paid" && (
          <div className="mt-6">
            <PaymentSlipUpload
              orderNumber={order.orderNumber}
              token={token}
              alreadyUploaded={Boolean(order.paymentSlipPath)}
            />
          </div>
        )}

        {/* Items */}
        <section className="mt-12">
          <h2 className="label mb-5">Items</h2>
          <ul className="border-t border-line">
            {order.items.map((item) => (
              <li key={item.id} className="flex gap-4 border-b border-line py-5">
                <Link
                  href={`/product/${item.productSlug}`}
                  className="relative h-24 w-20 shrink-0 overflow-hidden bg-stone"
                >
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={item.productName}
                      fill
                      sizes="80px"
                      placeholder="blur"
                      blurDataURL={BLUR_STONE}
                      className="img-quiet object-cover"
                    />
                  )}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <Link
                    href={`/product/${item.productSlug}`}
                    className="text-sm font-semibold tracking-tight hover:underline underline-offset-4"
                  >
                    {item.productName}
                  </Link>
                  <p className="label mt-1.5 text-[0.6rem] text-fog">
                    {item.size ? `Size ${item.size} · ` : ""}Qty {item.quantity}
                  </p>
                </div>
                <span className="self-center font-mono text-sm">{formatPrice(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <dl className="ml-auto mt-5 max-w-xs space-y-2 text-sm">
            <TotalRow label="Subtotal" value={formatPrice(order.subtotal)} />
            <TotalRow
              label="Shipping"
              value={order.shippingCost === 0 ? "Free" : formatPrice(order.shippingCost)}
            />
            <div className="flex items-baseline justify-between border-t border-ink pt-3">
              <dt className="label">Total</dt>
              <dd className="font-mono text-lg">{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </section>

        {/* Delivery */}
        <section className="mt-12 grid grid-cols-1 gap-8 border-t border-line pt-8 sm:grid-cols-2">
          <div>
            <h2 className="label mb-4">Delivering to</h2>
            <address className="text-sm not-italic leading-relaxed text-fog">
              <span className="text-ink">{order.customerName}</span>
              <br />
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
              {order.customerPhone}
              <br />
              {order.customerEmail}
            </address>
          </div>

          <div>
            <h2 className="label mb-4">Need help?</h2>
            <p className="text-sm leading-relaxed text-fog">
              Quote <strong className="text-ink">{order.orderNumber}</strong> and we&apos;ll pick it
              up from there.
            </p>
            <Link
              href="/contact"
              className="mt-4 inline-flex label border border-ink/70 px-5 py-2.5 transition-colors hover:bg-ink hover:text-paper"
            >
              Contact Us
            </Link>
            {order.customerNote && (
              <>
                <h2 className="label mb-2 mt-8">Your note</h2>
                <p className="text-sm leading-relaxed text-fog">{order.customerNote}</p>
              </>
            )}
          </div>
        </section>

        <p className="mt-12 border-t border-line pt-6 text-xs text-fog">
          Bookmark this page — the link in your email is the way back to this order.
        </p>
      </div>
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-paper p-4">
      <dt className="label text-[0.58rem] text-fog">{label}</dt>
      <dd className="mt-1.5 text-sm tracking-tight">{value}</dd>
    </div>
  );
}

function BankRow({ label, value, mono }: { label: string; value: string | null; mono?: boolean }) {
  if (!value) return null;
  return (
    <div className="flex items-baseline justify-between gap-4 sm:block">
      <dt className="label text-[0.58rem] text-fog">{label}</dt>
      <dd className={`mt-1 text-sm ${mono ? "font-mono" : ""}`}>{value}</dd>
    </div>
  );
}

function TotalRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <dt className="text-fog">{label}</dt>
      <dd className="font-mono">{value}</dd>
    </div>
  );
}

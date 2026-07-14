"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { placeOrderAction } from "@/lib/actions/checkout";
import { CHECKOUT_INITIAL } from "@/lib/action-state";
import { formatPrice } from "@/lib/format";
import { SRI_LANKA_DISTRICTS } from "@/lib/sri-lanka";
import type { StoreSettings } from "@/lib/types";
import { BLUR_STONE } from "@/lib/media";

/**
 * Checkout.
 *
 * The basket is posted as a JSON list of { variant_id, quantity } — no
 * prices. Everything shown here is a preview; create_order() recomputes
 * the real numbers from the database. If they ever disagree, the database
 * is right.
 */
export function CheckoutForm({ settings }: { settings: StoreSettings }) {
  const { items, ready, subtotal, clear } = useCart();
  const [state, action, pending] = useActionState(placeOrderAction, CHECKOUT_INITIAL);
  const [method, setMethod] = useState<"cod" | "bank_transfer">(
    settings.codEnabled ? "cod" : "bank_transfer",
  );

  const shipping = useMemo(() => {
    if (
      settings.freeShippingThresholdCents !== null &&
      subtotal >= settings.freeShippingThresholdCents
    ) {
      return 0;
    }
    return settings.shippingFlatCents;
  }, [subtotal, settings]);

  const total = subtotal + shipping;

  const itemsPayload = useMemo(
    () => JSON.stringify(items.map((i) => ({ variant_id: i.variantId, quantity: i.quantity }))),
    [items],
  );

  // The action redirects on success, so reaching this component again with
  // an empty error state after a submit means the order went through in a
  // previous render tree. Clearing on unmount is unreliable; instead the
  // order confirmation page clears the cart.
  useEffect(() => {
    if (state.status === "error" && state.message) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [state]);

  if (!ready) {
    return <div className="py-24 text-center text-sm text-fog">Loading your basket…</div>;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 py-24 text-center">
        <p className="text-sm text-fog">Your basket is empty.</p>
        <Link
          href="/men"
          className="label border border-ink/70 px-6 py-3 transition-colors hover:bg-ink hover:text-paper"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  const err = (field: string) => state.fieldErrors[field];

  return (
    <form action={action} className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
      <input type="hidden" name="items" value={itemsPayload} />

      <div>
        {state.status === "error" && state.message && (
          <p
            role="alert"
            className="mb-8 border-l-2 border-ember bg-ember/5 px-4 py-3 text-sm text-ink"
          >
            {state.message}
          </p>
        )}

        {/* ---- Contact ---- */}
        <Section title="Contact">
          <Field label="Full name" name="customerName" autoComplete="name" error={err("customerName")} required />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Email"
              name="customerEmail"
              type="email"
              autoComplete="email"
              error={err("customerEmail")}
              hint="Your order confirmation goes here."
              required
            />
            <Field
              label="Phone"
              name="customerPhone"
              type="tel"
              autoComplete="tel"
              placeholder="077 123 4567"
              error={err("customerPhone")}
              hint="For delivery updates."
              required
            />
          </div>
        </Section>

        {/* ---- Delivery ---- */}
        <Section title="Delivery address">
          <Field label="Street address" name="line1" autoComplete="address-line1" error={err("line1")} required />
          <Field
            label="Apartment, floor (optional)"
            name="line2"
            autoComplete="address-line2"
            error={err("line2")}
          />
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="City / town" name="city" autoComplete="address-level2" error={err("city")} required />
            <div>
              <label htmlFor="district" className="label mb-2 block text-fog">
                District <span className="text-ember">*</span>
              </label>
              <select
                id="district"
                name="district"
                required
                defaultValue=""
                aria-invalid={Boolean(err("district"))}
                className="w-full border border-line bg-white px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
              >
                <option value="" disabled>
                  Choose…
                </option>
                {SRI_LANKA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              {err("district") && <p className="mt-1.5 text-xs text-ember">{err("district")}</p>}
            </div>
            <Field label="Postal code" name="postalCode" autoComplete="postal-code" error={err("postalCode")} />
          </div>
          <p className="text-xs text-fog">We currently deliver within Sri Lanka only.</p>
        </Section>

        {/* ---- Payment ---- */}
        <Section title="Payment">
          <div className="space-y-3">
            {settings.codEnabled && (
              <PaymentOption
                value="cod"
                checked={method === "cod"}
                onChange={() => setMethod("cod")}
                title="Cash on Delivery"
                description="Pay the courier in cash when your order arrives. Please have the exact amount ready."
              />
            )}
            {settings.bankTransferEnabled && (
              <PaymentOption
                value="bank_transfer"
                checked={method === "bank_transfer"}
                onChange={() => setMethod("bank_transfer")}
                title="Bank Transfer"
                description="We'll show you our account details next. Your order ships once the transfer clears."
              />
            )}
            {!settings.codEnabled && !settings.bankTransferEnabled && (
              <p className="text-sm text-ember">
                No payment methods are available right now. Please contact us.
              </p>
            )}
          </div>
          {err("paymentMethod") && <p className="mt-2 text-xs text-ember">{err("paymentMethod")}</p>}
        </Section>

        {/* ---- Note ---- */}
        <Section title="Order note (optional)">
          <textarea
            name="customerNote"
            rows={3}
            maxLength={500}
            placeholder="Landmarks, delivery instructions, anything we should know."
            className="w-full border border-line bg-white px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
          />
        </Section>
      </div>

      {/* ---- Summary ---- */}
      <aside className="lg:sticky lg:top-24 lg:h-fit">
        <div className="border border-line bg-white p-6">
          <p className="label">Your order</p>

          <ul className="mt-5 space-y-4">
            {items.map((i) => (
              <li key={i.variantId} className="flex gap-3">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-stone">
                  {i.image && (
                    <Image
                      src={i.image}
                      alt={i.name}
                      fill
                      sizes="64px"
                      placeholder="blur"
                      blurDataURL={BLUR_STONE}
                      className="img-quiet object-cover"
                    />
                  )}
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 font-mono text-[0.6rem] text-paper">
                    {i.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-snug tracking-tight">{i.name}</p>
                  <p className="label mt-1 text-[0.58rem] text-fog">Size {i.size}</p>
                </div>
                <span className="font-mono text-sm">{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
            <Row label="Subtotal" value={formatPrice(subtotal)} />
            <Row label="Shipping" value={shipping === 0 ? "Free" : formatPrice(shipping)} />
          </dl>

          <div className="mt-4 flex items-baseline justify-between border-t border-ink pt-4">
            <span className="label">Total</span>
            <span className="font-mono text-xl">{formatPrice(total)}</span>
          </div>

          {settings.freeShippingThresholdCents !== null && shipping > 0 && (
            <p className="mt-3 text-xs text-fog">
              Spend {formatPrice(settings.freeShippingThresholdCents - subtotal)} more for free
              shipping.
            </p>
          )}

          <button
            type="submit"
            disabled={pending || (!settings.codEnabled && !settings.bankTransferEnabled)}
            className="mt-6 w-full bg-ink px-6 py-4 label text-paper transition-colors hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pending ? "Placing order…" : "Place Order"}
          </button>

          <p className="mt-4 text-center text-[0.68rem] leading-relaxed text-fog">
            By placing this order you agree to our{" "}
            <Link href="/policies/terms-of-service" className="underline underline-offset-2 hover:text-ink">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/policies/refund-policy" className="underline underline-offset-2 hover:text-ink">
              Refund Policy
            </Link>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={clear}
          className="mt-4 w-full text-center text-xs text-fog underline-offset-4 hover:text-ink hover:underline"
        >
          Empty basket
        </button>
      </aside>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10 border-t border-line pt-6 first:border-t-0 first:pt-0">
      <h2 className="label mb-5">{title}</h2>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  placeholder,
  error,
  hint,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  error?: string;
  hint?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="label mb-2 block text-fog">
        {label} {required && <span className="text-ember">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
        className="w-full border border-line bg-white px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
      />
      {error ? (
        <p id={`${name}-error`} className="mt-1.5 text-xs text-ember">
          {error}
        </p>
      ) : hint ? (
        <p id={`${name}-hint`} className="mt-1.5 text-xs text-fog">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function PaymentOption({
  value,
  checked,
  onChange,
  title,
  description,
}: {
  value: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  description: string;
}) {
  return (
    <label
      className={`flex cursor-pointer gap-3 border p-4 transition-colors ${
        checked ? "border-ink bg-white" : "border-line hover:border-ink/50"
      }`}
    >
      <input
        type="radio"
        name="paymentMethod"
        value={value}
        checked={checked}
        onChange={onChange}
        className="mt-1 accent-ink"
      />
      <span>
        <span className="block text-sm font-semibold tracking-tight">{title}</span>
        <span className="mt-1 block text-xs leading-relaxed text-fog">{description}</span>
      </span>
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <dt className="text-fog">{label}</dt>
      <dd className="font-mono">{value}</dd>
    </div>
  );
}

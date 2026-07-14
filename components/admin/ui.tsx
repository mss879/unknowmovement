import Link from "next/link";
import type { ComponentProps } from "react";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

/**
 * Admin UI kit.
 *
 * The storefront is a campaign; the admin is a tool. Same tokens — ink,
 * paper, line, ember — but denser, plainer, and optimised for scanning a
 * table rather than feeling something. No grain, no reveals, no zoom.
 */

export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-fog">{description}</p>}
      </div>
      {action}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "danger";

const buttonStyles: Record<ButtonVariant, string> = {
  primary: "bg-ink text-paper hover:bg-ink-soft",
  secondary: "border border-line text-ink hover:border-ink",
  danger: "border border-ember/60 text-ember hover:bg-ember hover:text-paper",
};

const buttonBase =
  "inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-40";

export function AdminButton({
  variant = "primary",
  className = "",
  ...rest
}: { variant?: ButtonVariant } & ComponentProps<"button">) {
  return <button className={`${buttonBase} ${buttonStyles[variant]} ${className}`} {...rest} />;
}

export function AdminLinkButton({
  variant = "secondary",
  className = "",
  ...rest
}: { variant?: ButtonVariant } & ComponentProps<typeof Link>) {
  return <Link className={`${buttonBase} ${buttonStyles[variant]} ${className}`} {...rest} />;
}

export function Card({
  title,
  description,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`border border-line bg-white ${className}`}>
      {title && (
        <header className="border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
          {description && <p className="mt-1 text-xs text-fog">{description}</p>}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Field({
  label,
  hint,
  error,
  required,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-ink">
        {label} {required && <span className="text-ember">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs text-ember">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-fog">{hint}</p>
      ) : null}
    </div>
  );
}

export const inputClass =
  "w-full border border-line bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none disabled:bg-stone/40";

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="border border-dashed border-line px-6 py-16 text-center">
      <p className="text-sm font-medium">{title}</p>
      {description && <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-fog">{description}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

/**
 * Status pill. Colour carries meaning here — the one place the admin
 * breaks the monochrome rule, because "cancelled" and "delivered" must be
 * distinguishable at a glance in a long table.
 */
const orderStatusTone: Record<OrderStatus, string> = {
  pending: "bg-stone text-fog",
  confirmed: "bg-ink text-paper",
  processing: "bg-ink/80 text-paper",
  shipped: "bg-ink/60 text-paper",
  delivered: "bg-emerald-700 text-white",
  cancelled: "bg-ember/15 text-ember",
  refunded: "bg-ember/15 text-ember",
};

const paymentStatusTone: Record<PaymentStatus, string> = {
  pending: "bg-stone text-fog",
  awaiting_verification: "bg-amber-500/20 text-amber-800",
  paid: "bg-emerald-700 text-white",
  failed: "bg-ember/15 text-ember",
  refunded: "bg-ember/15 text-ember",
};

export function StatusPill({ status, label }: { status: OrderStatus; label: string }) {
  return <Pill className={orderStatusTone[status]}>{label}</Pill>;
}

export function PaymentPill({ status, label }: { status: PaymentStatus; label: string }) {
  return <Pill className={paymentStatusTone[status]}>{label}</Pill>;
}

export function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap px-2 py-1 text-[0.62rem] font-medium uppercase tracking-[0.14em] ${className}`}
    >
      {children}
    </span>
  );
}

/** Success / error banner for form actions. */
export function Banner({ status, message }: { status: "success" | "error"; message: string }) {
  if (!message) return null;
  return (
    <p
      role={status === "error" ? "alert" : "status"}
      className={`mb-6 border-l-2 px-4 py-3 text-sm ${
        status === "error" ? "border-ember bg-ember/5 text-ink" : "border-emerald-700 bg-emerald-700/5 text-ink"
      }`}
    >
      {message}
    </p>
  );
}

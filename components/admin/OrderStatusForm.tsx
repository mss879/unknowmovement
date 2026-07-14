"use client";

import { useActionState, useState } from "react";
import { updateOrderStatusAction } from "@/lib/actions/admin-orders";
import { ORDER_STATUS_INITIAL } from "@/lib/action-state";
import { AdminButton, Banner, Field, inputClass } from "@/components/admin/ui";
import { ORDER_STATUS_LABEL, PAYMENT_STATUS_LABEL } from "@/lib/format";
import type { Order, OrderStatus, PaymentStatus } from "@/lib/types";

const ORDER_STATUSES = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];
const PAYMENT_STATUSES = Object.keys(PAYMENT_STATUS_LABEL) as PaymentStatus[];

export function OrderStatusForm({ order }: { order: Order }) {
  const [state, action, pending] = useActionState(updateOrderStatusAction, ORDER_STATUS_INITIAL);
  const [status, setStatus] = useState<OrderStatus>(order.status);

  const alreadyReturned = order.status === "cancelled" || order.status === "refunded";
  const willRestock = (status === "cancelled" || status === "refunded") && !alreadyReturned;

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="orderId" value={order.id} />

      {state.status !== "idle" && (
        <Banner status={state.status === "success" ? "success" : "error"} message={state.message} />
      )}

      <Field label="Order status" htmlFor="status">
        <select
          id="status"
          name="status"
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus)}
          className={inputClass}
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </Field>

      {willRestock && (
        <p className="border-l-2 border-ember bg-ember/5 px-4 py-3 text-xs leading-relaxed text-ink">
          Saving this will return every item on this order to stock. Do it once — marking it
          cancelled again later will not restock twice.
        </p>
      )}

      {status === "shipped" && order.status !== "shipped" && (
        <p className="border-l-2 border-line bg-stone/40 px-4 py-3 text-xs leading-relaxed text-fog">
          The customer will be emailed a shipping notice when you save.
        </p>
      )}

      <Field label="Payment status" htmlFor="paymentStatus">
        <select
          id="paymentStatus"
          name="paymentStatus"
          defaultValue={order.paymentStatus}
          className={inputClass}
        >
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {PAYMENT_STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </Field>

      <Field
        label="Admin note"
        htmlFor="adminNote"
        hint="Internal only — the customer never sees this."
      >
        <textarea
          id="adminNote"
          name="adminNote"
          rows={4}
          maxLength={1000}
          defaultValue={order.adminNote ?? ""}
          className={inputClass}
        />
      </Field>

      <AdminButton type="submit" disabled={pending} className="w-full">
        {pending ? "Saving…" : "Save changes"}
      </AdminButton>
    </form>
  );
}

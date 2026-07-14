"use client";

import { useActionState } from "react";
import { savePaymentSettingsAction } from "@/lib/actions/admin-settings";
import { PAYMENT_SETTINGS_INITIAL } from "@/lib/action-state";
import { AdminButton, Banner, Field, inputClass } from "@/components/admin/ui";
import type { PaymentSettingsRow } from "@/lib/supabase/types";

export function PaymentSettingsForm({ payment }: { payment: PaymentSettingsRow | null }) {
  const [state, action, pending] = useActionState(
    savePaymentSettingsAction,
    PAYMENT_SETTINGS_INITIAL,
  );

  return (
    <form action={action} className="space-y-5">
      {state.status !== "idle" && (
        <Banner status={state.status === "success" ? "success" : "error"} message={state.message} />
      )}

      <Field label="Bank" htmlFor="bankName">
        <input
          id="bankName"
          name="bankName"
          type="text"
          maxLength={120}
          defaultValue={payment?.bank_name ?? ""}
          className={inputClass}
        />
      </Field>

      <Field label="Branch" htmlFor="bankBranch">
        <input
          id="bankBranch"
          name="bankBranch"
          type="text"
          maxLength={120}
          defaultValue={payment?.bank_branch ?? ""}
          className={inputClass}
        />
      </Field>

      <Field label="Account name" htmlFor="accountName">
        <input
          id="accountName"
          name="accountName"
          type="text"
          maxLength={120}
          defaultValue={payment?.account_name ?? ""}
          className={inputClass}
        />
      </Field>

      <Field label="Account number" htmlFor="accountNumber">
        <input
          id="accountNumber"
          name="accountNumber"
          type="text"
          maxLength={60}
          defaultValue={payment?.account_number ?? ""}
          className={`${inputClass} font-mono`}
        />
      </Field>

      <Field
        label="Transfer note"
        htmlFor="transferNote"
        hint="Shown under the account details on the order page and in the email."
      >
        <textarea
          id="transferNote"
          name="transferNote"
          rows={3}
          maxLength={500}
          defaultValue={payment?.transfer_note ?? ""}
          className={inputClass}
        />
      </Field>

      <Field
        label="Payment window (hours)"
        htmlFor="paymentWindowHours"
        hint="How long a customer has to transfer before the order goes stale."
        required
      >
        <input
          id="paymentWindowHours"
          name="paymentWindowHours"
          type="number"
          min={1}
          step={1}
          required
          defaultValue={payment?.payment_window_hours ?? 48}
          className={inputClass}
        />
      </Field>

      <AdminButton type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save bank details"}
      </AdminButton>
    </form>
  );
}

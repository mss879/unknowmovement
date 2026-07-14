"use client";

import { useActionState } from "react";
import { uploadPaymentSlipAction } from "@/lib/actions/order";
import { SLIP_INITIAL } from "@/lib/action-state";

/**
 * Bank transfer receipt upload.
 *
 * The token travels in a hidden field, but the action re-verifies it —
 * this form is a convenience, not the security boundary.
 */
export function PaymentSlipUpload({
  orderNumber,
  token,
  alreadyUploaded,
}: {
  orderNumber: string;
  token: string;
  alreadyUploaded: boolean;
}) {
  const [state, action, pending] = useActionState(uploadPaymentSlipAction, SLIP_INITIAL);

  if (state.status === "success" || (alreadyUploaded && state.status === "idle")) {
    return (
      <div className="border border-line bg-paper p-5" role="status">
        <p className="label">Receipt received</p>
        <p className="mt-2 text-sm leading-relaxed text-fog">
          {state.status === "success"
            ? state.message
            : "We have your receipt and are verifying the transfer. You'll hear from us shortly."}
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="border border-line bg-paper p-5">
      <input type="hidden" name="orderNumber" value={orderNumber} />
      <input type="hidden" name="token" value={token} />

      <label htmlFor="slip" className="label block">
        Upload your transfer receipt
      </label>
      <p className="mt-2 text-xs leading-relaxed text-fog">
        A photo or screenshot is fine. JPG, PNG, WEBP or PDF, up to 5MB. This speeds up
        confirmation — but if you&apos;d rather not, we&apos;ll match your payment by the order
        number.
      </p>

      <input
        id="slip"
        name="slip"
        type="file"
        required
        accept="image/jpeg,image/png,image/webp,application/pdf"
        className="mt-4 block w-full text-xs text-fog file:mr-4 file:cursor-pointer file:border file:border-ink/70 file:bg-transparent file:px-4 file:py-2 file:label file:text-ink hover:file:bg-ink hover:file:text-paper"
      />

      {state.status === "error" && (
        <p className="mt-3 text-xs text-ember" role="alert">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-4 w-full bg-ink px-6 py-3 label text-paper transition-colors hover:bg-ink-soft disabled:opacity-40 sm:w-auto"
      >
        {pending ? "Uploading…" : "Send Receipt"}
      </button>
    </form>
  );
}

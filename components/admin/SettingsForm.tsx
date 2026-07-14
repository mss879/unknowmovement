"use client";

import { useActionState } from "react";
import { saveSettingsAction } from "@/lib/actions/admin-settings";
import { SETTINGS_INITIAL } from "@/lib/action-state";
import { AdminButton, Banner, Field, inputClass } from "@/components/admin/ui";
import { centsToRupeeInput } from "@/lib/format";
import type { SettingsRow } from "@/lib/supabase/types";

export function SettingsForm({ settings }: { settings: SettingsRow | null }) {
  const [state, action, pending] = useActionState(saveSettingsAction, SETTINGS_INITIAL);

  return (
    <form action={action} className="space-y-5">
      {state.status !== "idle" && (
        <Banner status={state.status === "success" ? "success" : "error"} message={state.message} />
      )}

      <Field label="Flat shipping rate (Rs.)" htmlFor="shippingFlatRupees" required>
        <input
          id="shippingFlatRupees"
          name="shippingFlatRupees"
          type="number"
          min={0}
          step="0.01"
          required
          defaultValue={centsToRupeeInput(settings?.shipping_flat_cents ?? 0)}
          className={inputClass}
        />
      </Field>

      <Field
        label="Free shipping over (Rs.)"
        htmlFor="freeShippingThresholdRupees"
        hint="Leave blank to charge shipping on every order."
      >
        <input
          id="freeShippingThresholdRupees"
          name="freeShippingThresholdRupees"
          type="number"
          min={0}
          step="0.01"
          defaultValue={
            settings?.free_shipping_threshold_cents == null
              ? ""
              : centsToRupeeInput(settings.free_shipping_threshold_cents)
          }
          className={inputClass}
        />
      </Field>

      <fieldset className="border-t border-line pt-5">
        <legend className="sr-only">Payment methods</legend>
        <p className="mb-3 text-xs font-medium text-ink">Payment methods at checkout</p>
        <div className="space-y-2.5">
          <label className="flex items-center gap-2.5 text-xs text-ink">
            <input
              type="checkbox"
              name="codEnabled"
              defaultChecked={settings?.cod_enabled ?? true}
              className="h-4 w-4 accent-ink"
            />
            Cash on delivery
          </label>
          <label className="flex items-center gap-2.5 text-xs text-ink">
            <input
              type="checkbox"
              name="bankTransferEnabled"
              defaultChecked={settings?.bank_transfer_enabled ?? true}
              className="h-4 w-4 accent-ink"
            />
            Bank transfer
          </label>
        </div>
      </fieldset>

      <fieldset className="border-t border-line pt-5">
        <legend className="sr-only">Announcement bar</legend>
        <p className="mb-3 text-xs font-medium text-ink">Announcement bar</p>

        <div className="space-y-5">
          <Field label="Text" htmlFor="announcementText">
            <input
              id="announcementText"
              name="announcementText"
              type="text"
              maxLength={200}
              defaultValue={settings?.announcement_text ?? ""}
              className={inputClass}
            />
          </Field>

          <Field label="Link" htmlFor="announcementHref" hint="A path like /drops, or a full URL.">
            <input
              id="announcementHref"
              name="announcementHref"
              type="text"
              maxLength={300}
              defaultValue={settings?.announcement_href ?? ""}
              className={inputClass}
            />
          </Field>

          <label className="flex items-center gap-2.5 text-xs text-ink">
            <input
              type="checkbox"
              name="announcementEnabled"
              defaultChecked={settings?.announcement_enabled ?? true}
              className="h-4 w-4 accent-ink"
            />
            Show the announcement bar
          </label>
        </div>
      </fieldset>

      <fieldset className="space-y-5 border-t border-line pt-5">
        <legend className="sr-only">Contact</legend>
        <p className="text-xs font-medium text-ink">Contact details in the footer</p>

        <Field label="Contact email" htmlFor="contactEmail">
          <input
            id="contactEmail"
            name="contactEmail"
            type="email"
            maxLength={200}
            defaultValue={settings?.contact_email ?? ""}
            className={inputClass}
          />
        </Field>

        <Field label="Contact phone" htmlFor="contactPhone">
          <input
            id="contactPhone"
            name="contactPhone"
            type="text"
            maxLength={40}
            defaultValue={settings?.contact_phone ?? ""}
            className={inputClass}
          />
        </Field>

        <Field label="Instagram URL" htmlFor="instagramUrl">
          <input
            id="instagramUrl"
            name="instagramUrl"
            type="text"
            maxLength={300}
            defaultValue={settings?.instagram_url ?? ""}
            placeholder="https://instagram.com/…"
            className={inputClass}
          />
        </Field>
      </fieldset>

      <AdminButton type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save settings"}
      </AdminButton>
    </form>
  );
}

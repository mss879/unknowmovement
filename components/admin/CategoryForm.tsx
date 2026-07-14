"use client";

import { useActionState } from "react";
import { saveCategoryAction } from "@/lib/actions/admin-categories";
import { CATEGORY_FORM_INITIAL } from "@/lib/action-state";
import { AdminButton, Banner, Field, inputClass } from "@/components/admin/ui";
import type { CategoryRow } from "@/lib/supabase/types";

export function CategoryForm({ category }: { category?: CategoryRow }) {
  const [state, action, pending] = useActionState(saveCategoryAction, CATEGORY_FORM_INITIAL);
  const err = state.fieldErrors;

  return (
    <form action={action} className="space-y-5">
      {category && <input type="hidden" name="id" value={category.id} />}

      {state.status === "error" && state.message && <Banner status="error" message={state.message} />}

      <Field label="Name" htmlFor="name" error={err.name} required>
        <input
          id="name"
          name="name"
          type="text"
          required
          maxLength={80}
          defaultValue={category?.name ?? ""}
          className={inputClass}
        />
      </Field>

      <Field
        label="URL slug"
        htmlFor="slug"
        error={err.slug}
        hint="Leave blank to build it from the name. Changing this breaks existing links."
      >
        <input
          id="slug"
          name="slug"
          type="text"
          maxLength={80}
          defaultValue={category?.slug ?? ""}
          placeholder="tees-and-tops"
          className={`${inputClass} font-mono`}
        />
      </Field>

      <Field label="Description" htmlFor="description" error={err.description}>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={500}
          defaultValue={category?.description ?? ""}
          className={inputClass}
        />
      </Field>

      <Field
        label="Image URL"
        htmlFor="imageUrl"
        error={err.imageUrl}
        hint="A link to an image already online — paste it in full."
      >
        <input
          id="imageUrl"
          name="imageUrl"
          type="text"
          maxLength={500}
          defaultValue={category?.image_url ?? ""}
          placeholder="https://…"
          className={inputClass}
        />
      </Field>

      <Field
        label="Sort order"
        htmlFor="sortOrder"
        error={err.sortOrder}
        hint="Lower numbers come first."
      >
        <input
          id="sortOrder"
          name="sortOrder"
          type="number"
          min={0}
          step={1}
          defaultValue={category?.sort_order ?? 0}
          className={inputClass}
        />
      </Field>

      <label className="flex items-center gap-2.5 text-xs text-ink">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={category?.is_active ?? true}
          className="h-4 w-4 accent-ink"
        />
        Show this category on the storefront
      </label>

      <AdminButton type="submit" disabled={pending}>
        {pending ? "Saving…" : category ? "Save category" : "Create category"}
      </AdminButton>
    </form>
  );
}

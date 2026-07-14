"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidateCategories } from "@/lib/cache";
import { categoryProductCounts } from "@/lib/admin-db";
import { slugify } from "@/lib/format";

import type { CategoryFormState } from "@/lib/action-state";

/** Mirrors the categories_slug_format check constraint. */
const SLUG_FORMAT = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const schema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Give the category a name.").max(80),
  slug: z.string().trim().max(80).optional().or(z.literal("")),
  description: z.string().trim().max(500, "Keep the description under 500 characters.").optional().or(z.literal("")),
  imageUrl: z.string().trim().max(500).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).max(10000),
  isActive: z.coerce.boolean(),
});

export async function saveCategoryAction(
  _prev: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  try {
    await assertAdmin();
  } catch {
    return { status: "error", message: "Your session expired. Sign in again.", fieldErrors: {} };
  }

  const parsed = schema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug") ?? "",
    description: formData.get("description") ?? "",
    imageUrl: formData.get("imageUrl") ?? "",
    sortOrder: formData.get("sortOrder") || 0,
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors };
  }

  const d = parsed.data;

  // A typed slug is honoured as-is so an existing URL can't be silently
  // rewritten; only a blank one is derived from the name.
  const slug = d.slug ? d.slug.toLowerCase() : slugify(d.name);

  if (!slug) {
    return {
      status: "error",
      message: "",
      fieldErrors: { slug: "This name produces an empty URL. Add a slug manually." },
    };
  }

  if (!SLUG_FORMAT.test(slug)) {
    return {
      status: "error",
      message: "",
      fieldErrors: {
        slug: "The slug may only contain lowercase letters, numbers and single hyphens between them.",
      },
    };
  }

  const supabase = createAdminClient();

  const payload = {
    slug,
    name: d.name,
    description: d.description || null,
    image_url: d.imageUrl || null,
    sort_order: d.sortOrder,
    is_active: d.isActive,
  };

  if (d.id) {
    const { error } = await supabase.from("categories").update(payload).eq("id", d.id);
    if (error) return dbError(error.message);
  } else {
    const { error } = await supabase.from("categories").insert(payload);
    if (error) return dbError(error.message);
  }

  revalidateCategories();
  revalidatePath("/admin/categories");
  redirect("/admin/categories?saved=1");
}

function dbError(message: string): CategoryFormState {
  const friendly = /duplicate key|already exists/i.test(message)
    ? "That URL slug is already taken. Try another."
    : /violates check constraint "categories_slug_format"/i.test(message)
      ? "The slug may only contain lowercase letters, numbers and hyphens."
      : message;

  console.error("[admin-categories]", message);
  return { status: "error", message: "", fieldErrors: { slug: friendly } };
}

/**
 * products.category_id is ON DELETE RESTRICT, so Postgres would reject
 * this with a foreign key message no shopkeeper should ever have to read.
 * Counting first turns it into an instruction.
 */
export async function deleteCategoryAction(formData: FormData): Promise<void> {
  await assertAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const counts = await categoryProductCounts();
  const inUse = counts[id] ?? 0;
  if (inUse > 0) {
    throw new Error(
      `This category still holds ${inUse} product${inUse === 1 ? "" : "s"}. Move ${
        inUse === 1 ? "it" : "them"
      } to another category first, then delete this one.`,
    );
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw new Error(`Could not delete category: ${error.message}`);

  revalidateCategories();
  revalidatePath("/admin/categories");
  redirect("/admin/categories?deleted=1");
}

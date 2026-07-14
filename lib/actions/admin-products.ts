"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidateProducts } from "@/lib/cache";
import { sanitizeRichText } from "@/lib/sanitize";
import { slugify } from "@/lib/format";

import type { ProductFormState } from "@/lib/action-state";

const MAX_IMAGES = 4; // mirrors the product_images trigger
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const IMAGE_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const variantSchema = z.object({
  id: z.string().uuid().optional(),
  size: z.string().trim().min(1).max(20),
  stock: z.coerce.number().int().min(0).max(100000),
});

const schema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Give the product a name.").max(160),
  slug: z
    .string()
    .trim()
    .max(160)
    .optional()
    .or(z.literal("")),
  gender: z.enum(["men", "women", "unisex"]),
  categoryId: z.string().uuid("Choose a category.").optional().or(z.literal("")),
  // The form collects rupees; the database stores cents.
  priceRupees: z.coerce.number().min(0, "Price cannot be negative.").max(100_000_000),
  compareAtRupees: z.coerce.number().min(0).max(100_000_000).optional(),
  colorway: z.string().trim().max(80).optional().or(z.literal("")),
  status: z.enum(["drop", "core", "coming-soon"]),
  visibility: z.enum(["draft", "published", "archived"]),
  dropTag: z.string().trim().max(80).optional().or(z.literal("")),
  tagline: z.string().trim().max(200).optional().or(z.literal("")),
  descriptionHtml: z.string().max(50_000).optional().or(z.literal("")),
  detailFit: z.string().trim().max(2000).optional().or(z.literal("")),
  detailFabric: z.string().trim().max(2000).optional().or(z.literal("")),
  detailConstruction: z.string().trim().max(2000).optional().or(z.literal("")),
  detailCare: z.string().trim().max(2000).optional().or(z.literal("")),
  isFeatured: z.coerce.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(10000),
  variants: z.string().transform((raw, ctx) => {
    try {
      return z.array(variantSchema).max(30).parse(JSON.parse(raw));
    } catch {
      ctx.addIssue({ code: "custom", message: "Sizes could not be read." });
      return z.NEVER;
    }
  }),
  // JSON list of existing images to keep, in order: [{ id, alt }]
  existingImages: z.string().transform((raw, ctx) => {
    try {
      return z
        .array(z.object({ id: z.string().uuid(), alt: z.string().max(200).nullable() }))
        .max(MAX_IMAGES)
        .parse(JSON.parse(raw));
    } catch {
      ctx.addIssue({ code: "custom", message: "Images could not be read." });
      return z.NEVER;
    }
  }),
});

function toCents(rupees: number): number {
  return Math.round(rupees * 100);
}

/**
 * Create or update a product.
 *
 * assertAdmin() first, always: a Server Action is a public POST endpoint,
 * and the fact that only an admin can see the form proves nothing about
 * who is calling it.
 */
export async function saveProductAction(
  _prev: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  try {
    await assertAdmin();
  } catch {
    return { status: "error", message: "Your session expired. Sign in again.", fieldErrors: {} };
  }

  const parsed = schema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug") ?? "",
    gender: formData.get("gender"),
    categoryId: formData.get("categoryId") ?? "",
    priceRupees: formData.get("priceRupees"),
    compareAtRupees: formData.get("compareAtRupees") || undefined,
    colorway: formData.get("colorway") ?? "",
    status: formData.get("status"),
    visibility: formData.get("visibility"),
    dropTag: formData.get("dropTag") ?? "",
    tagline: formData.get("tagline") ?? "",
    descriptionHtml: formData.get("descriptionHtml") ?? "",
    detailFit: formData.get("detailFit") ?? "",
    detailFabric: formData.get("detailFabric") ?? "",
    detailConstruction: formData.get("detailConstruction") ?? "",
    detailCare: formData.get("detailCare") ?? "",
    isFeatured: formData.get("isFeatured") === "on",
    sortOrder: formData.get("sortOrder") || 0,
    variants: formData.get("variants") ?? "[]",
    existingImages: formData.get("existingImages") ?? "[]",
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
  const supabase = createAdminClient();

  const slug = slugify(d.slug || d.name);
  if (!slug) {
    return {
      status: "error",
      message: "",
      fieldErrors: { slug: "This name produces an empty URL. Add a slug manually." },
    };
  }

  const priceCents = toCents(d.priceRupees);
  const compareCents = d.compareAtRupees ? toCents(d.compareAtRupees) : null;

  // The DB has a check constraint for this; catching it here gives a field
  // error instead of a raw Postgres message.
  if (compareCents !== null && compareCents <= priceCents) {
    return {
      status: "error",
      message: "",
      fieldErrors: { compareAtRupees: "The 'was' price must be higher than the current price." },
    };
  }

  if (new Set(d.variants.map((v) => v.size.toUpperCase())).size !== d.variants.length) {
    return { status: "error", message: "", fieldErrors: { variants: "Each size can only be listed once." } };
  }

  const payload = {
    slug,
    name: d.name,
    gender: d.gender,
    category_id: d.categoryId || null,
    price_cents: priceCents,
    compare_at_price_cents: compareCents,
    colorway: d.colorway || null,
    status: d.status,
    visibility: d.visibility,
    drop_tag: d.dropTag || null,
    tagline: d.tagline || null,
    // Sanitised on the way in, so every read path can trust this column.
    description_html: sanitizeRichText(d.descriptionHtml),
    detail_fit: d.detailFit || null,
    detail_fabric: d.detailFabric || null,
    detail_construction: d.detailConstruction || null,
    detail_care: d.detailCare || null,
    is_featured: d.isFeatured,
    sort_order: d.sortOrder,
  };

  let productId = d.id;

  if (productId) {
    const { error } = await supabase.from("products").update(payload).eq("id", productId);
    if (error) return dbError(error.message, "slug" in payload ? "slug" : "form");
  } else {
    const { data, error } = await supabase.from("products").insert(payload).select("id").single();
    if (error || !data) return dbError(error?.message ?? "Could not create the product.", "slug");
    productId = data.id;
  }

  // ---- variants -------------------------------------------------------
  // Delete removed sizes first. A size that has been ordered is referenced
  // by order_items with ON DELETE SET NULL, so history survives this.
  const keepIds = d.variants.map((v) => v.id).filter(Boolean) as string[];
  const delQuery = supabase.from("product_variants").delete().eq("product_id", productId);
  const { error: delErr } = keepIds.length
    ? await delQuery.not("id", "in", `(${keepIds.join(",")})`)
    : await delQuery;
  if (delErr) return dbError(delErr.message, "variants");

  for (const [i, v] of d.variants.entries()) {
    const row = {
      product_id: productId,
      size: v.size,
      stock_quantity: v.stock,
      sort_order: i,
    };
    const { error } = v.id
      ? await supabase.from("product_variants").update(row).eq("id", v.id)
      : await supabase.from("product_variants").upsert(row, { onConflict: "product_id,size" });
    if (error) return dbError(error.message, "variants");
  }

  // ---- images ---------------------------------------------------------
  const imageResult = await syncImages(productId, d.existingImages, formData);
  if (imageResult) return imageResult;

  revalidateProducts();
  revalidatePath("/admin/products");
  redirect(`/admin/products/${productId}?saved=1`);
}

/**
 * Reconcile the gallery: drop removed images (from the bucket too), renumber
 * the keepers, then upload the new files.
 */
async function syncImages(
  productId: string,
  keep: { id: string; alt: string | null }[],
  formData: FormData,
): Promise<ProductFormState | null> {
  const supabase = createAdminClient();

  const { data: current } = await supabase
    .from("product_images")
    .select("id, storage_path")
    .eq("product_id", productId);

  const keepIds = new Set(keep.map((k) => k.id));
  const remove = (current ?? []).filter((img) => !keepIds.has(img.id));

  if (remove.length) {
    await supabase
      .from("product_images")
      .delete()
      .in(
        "id",
        remove.map((r) => r.id),
      );

    // Only delete objects we own. Seeded rows point at /public/images and
    // have a null storage_path — removing those files would break the repo.
    const paths = remove.map((r) => r.storage_path).filter((p): p is string => Boolean(p));
    if (paths.length) await supabase.storage.from("product-images").remove(paths);
  }

  for (const [i, img] of keep.entries()) {
    await supabase
      .from("product_images")
      .update({ sort_order: i, alt: img.alt })
      .eq("id", img.id);
  }

  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return null;

  if (keep.length + files.length > MAX_IMAGES) {
    return {
      status: "error",
      message: "",
      fieldErrors: {
        images: `A product can have at most ${MAX_IMAGES} images. Remove one first.`,
      },
    };
  }

  for (const [i, file] of files.entries()) {
    if (file.size > MAX_IMAGE_BYTES) {
      return { status: "error", message: "", fieldErrors: { images: `"${file.name}" is over 5MB.` } };
    }
    if (!IMAGE_TYPES.includes(file.type)) {
      return {
        status: "error",
        message: "",
        fieldErrors: { images: `"${file.name}" must be a JPG, PNG, WEBP or AVIF.` },
      };
    }

    // Path derived from the product id and a timestamp, never the uploaded
    // filename — no traversal, no collisions, no odd characters.
    const path = `${productId}/${Date.now()}-${i}.${IMAGE_EXT[file.type]}`;

    const { error: upErr } = await supabase.storage
      .from("product-images")
      .upload(path, file, { contentType: file.type, upsert: false });

    if (upErr) return dbError(`Image upload failed: ${upErr.message}`, "images");

    const {
      data: { publicUrl },
    } = supabase.storage.from("product-images").getPublicUrl(path);

    const { error: rowErr } = await supabase.from("product_images").insert({
      product_id: productId,
      url: publicUrl,
      storage_path: path,
      alt: null,
      sort_order: keep.length + i,
    });

    if (rowErr) {
      // Don't leave an orphan object in the bucket paying for storage.
      await supabase.storage.from("product-images").remove([path]);
      return dbError(rowErr.message, "images");
    }
  }

  return null;
}

function dbError(message: string, field: string): ProductFormState {
  // Postgres unique violations are the one DB error a user can actually
  // act on; everything else is ours to fix, not theirs to read.
  const friendly = /duplicate key|already exists/i.test(message)
    ? "That URL slug is already taken. Try another."
    : /violates check constraint "products_slug_format"/i.test(message)
      ? "The slug may only contain lowercase letters, numbers and hyphens."
      : message;

  console.error("[admin-products]", message);
  return { status: "error", message: "", fieldErrors: { [field]: friendly } };
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await assertAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = createAdminClient();

  // Clear the bucket first — deleting the product cascades the rows away
  // and we'd lose the paths.
  const { data: images } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", id);

  const paths = (images ?? []).map((i) => i.storage_path).filter((p): p is string => Boolean(p));
  if (paths.length) await supabase.storage.from("product-images").remove(paths);

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(`Could not delete product: ${error.message}`);

  revalidateProducts();
  revalidatePath("/admin/products");
  redirect("/admin/products?deleted=1");
}

/** Publish / unpublish from the list without opening the product. */
export async function toggleVisibilityAction(formData: FormData): Promise<void> {
  await assertAdmin();

  const id = String(formData.get("id") ?? "");
  const next = String(formData.get("visibility") ?? "");
  if (!id || !["draft", "published", "archived"].includes(next)) return;

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("products")
    .update({ visibility: next as "draft" | "published" | "archived" })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidateProducts();
  revalidatePath("/admin/products");
}

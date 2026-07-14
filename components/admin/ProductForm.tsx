"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { AdminButton, Card, Field, inputClass } from "@/components/admin/ui";
import { deleteProductAction, saveProductAction } from "@/lib/actions/admin-products";
import { PRODUCT_FORM_INITIAL } from "@/lib/action-state";
import { centsToRupeeInput, slugify } from "@/lib/format";
import type { AdminProduct } from "@/lib/admin-db";
import type { CategoryRow } from "@/lib/supabase/types";
import { CloseIcon } from "@/components/ui/icons";

type VariantDraft = { id?: string; size: string; stock: number };

const SIZE_PRESETS: Record<string, string[]> = {
  "Ride sizes": ["XS", "S", "M", "L", "XL", "XXL"],
  "Sock sizes": ["S/M", "L/XL"],
  "One size": ["One Size"],
};

export function ProductForm({
  product,
  categories,
}: {
  product?: AdminProduct;
  categories: CategoryRow[];
}) {
  const [state, action, pending] = useActionState(saveProductAction, PRODUCT_FORM_INITIAL);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  // Only auto-fill the slug for NEW products. Changing a live product's URL
  // silently because someone fixed a typo in the name would break every
  // existing link to it.
  const [slugTouched, setSlugTouched] = useState(Boolean(product));

  const [variants, setVariants] = useState<VariantDraft[]>(
    product?.variants.map((v) => ({ id: v.id, size: v.size, stock: v.stock_quantity })) ?? [],
  );

  const err = (field: string) => state.fieldErrors[field];
  const effectiveSlug = slugTouched ? slug : slugify(name);

  const addPreset = (sizes: string[]) => {
    setVariants((prev) => {
      const have = new Set(prev.map((v) => v.size.toUpperCase()));
      const additions = sizes
        .filter((s) => !have.has(s.toUpperCase()))
        .map((s) => ({ size: s, stock: 0 }));
      return [...prev, ...additions];
    });
  };

  return (
    <form action={action} className="space-y-6">
      {product && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="variants" value={JSON.stringify(variants)} readOnly />

      {state.status === "error" && state.message && (
        <p role="alert" className="border-l-2 border-ember bg-ember/5 px-4 py-3 text-sm">
          {state.message}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* ---------------- main column ---------------- */}
        <div className="space-y-6">
          <Card title="Basics">
            <div className="space-y-5">
              <Field label="Name" htmlFor="name" required error={err("name")}>
                <input
                  id="name"
                  name="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                  placeholder="First Light Jersey"
                />
              </Field>

              <Field
                label="URL slug"
                htmlFor="slug"
                error={err("slug")}
                hint={`Page will live at /product/${effectiveSlug || "…"}`}
              >
                <input
                  id="slug"
                  name="slug"
                  value={effectiveSlug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                  }}
                  className={`${inputClass} font-mono`}
                  placeholder="first-light-jersey"
                />
              </Field>

              <Field
                label="Tagline"
                htmlFor="tagline"
                error={err("tagline")}
                hint="One line, shown under the product name. No markup."
              >
                <input
                  id="tagline"
                  name="tagline"
                  defaultValue={product?.tagline ?? ""}
                  className={inputClass}
                  placeholder="Made for the hour before the world wakes."
                />
              </Field>
            </div>
          </Card>

          <Card title="Description" description="Shown on the product page under the buy panel.">
            <RichTextEditor
              name="descriptionHtml"
              defaultValue={product?.description_html ?? ""}
              placeholder="What is it, who is it for, why does it exist…"
            />
          </Card>

          <Card
            title="Images"
            description="Up to 4. Uploaded to Supabase Storage and served from the CDN."
          >
            <ImageUploader initial={product?.images ?? []} error={err("images")} />
          </Card>

          <Card title="Sizes & stock" description="Each size is separately purchasable and stocked.">
            <VariantEditor
              variants={variants}
              setVariants={setVariants}
              addPreset={addPreset}
              error={err("variants")}
            />
          </Card>

          <Card title="Details" description="The accordion under the description. Leave blank to hide a row.">
            <div className="space-y-5">
              <Field label="Fit" htmlFor="detailFit">
                <textarea id="detailFit" name="detailFit" rows={2} defaultValue={product?.detail_fit ?? ""} className={inputClass} />
              </Field>
              <Field label="Fabric" htmlFor="detailFabric">
                <textarea id="detailFabric" name="detailFabric" rows={2} defaultValue={product?.detail_fabric ?? ""} className={inputClass} />
              </Field>
              <Field label="Construction" htmlFor="detailConstruction">
                <textarea id="detailConstruction" name="detailConstruction" rows={2} defaultValue={product?.detail_construction ?? ""} className={inputClass} />
              </Field>
              <Field label="Care" htmlFor="detailCare">
                <textarea id="detailCare" name="detailCare" rows={2} defaultValue={product?.detail_care ?? ""} className={inputClass} />
              </Field>
            </div>
          </Card>
        </div>

        {/* ---------------- sidebar ---------------- */}
        <div className="space-y-6">
          <Card title="Publishing">
            <div className="space-y-5">
              <Field label="Visibility" htmlFor="visibility" hint="Only 'Published' is visible to shoppers.">
                <select id="visibility" name="visibility" defaultValue={product?.visibility ?? "draft"} className={inputClass}>
                  <option value="draft">Draft — hidden</option>
                  <option value="published">Published — live</option>
                  <option value="archived">Archived — hidden</option>
                </select>
              </Field>

              <Field label="Type" htmlFor="status" hint="Drives the badge on the card.">
                <select id="status" name="status" defaultValue={product?.status ?? "core"} className={inputClass}>
                  <option value="core">Core — always on</option>
                  <option value="drop">Drop — limited release</option>
                  <option value="coming-soon">Coming soon — not purchasable</option>
                </select>
              </Field>

              <Field label="Drop tag" htmlFor="dropTag" hint="e.g. Drop 01 — First Light. Blank for none.">
                <input id="dropTag" name="dropTag" defaultValue={product?.drop_tag ?? ""} className={inputClass} />
              </Field>

              <label className="flex items-center gap-2.5">
                <input type="checkbox" name="isFeatured" defaultChecked={product?.is_featured ?? false} className="accent-ink" />
                <span className="text-xs">Feature on the homepage</span>
              </label>

              <Field label="Sort order" htmlFor="sortOrder" hint="Lower shows first.">
                <input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={product?.sort_order ?? 0} className={inputClass} />
              </Field>
            </div>
          </Card>

          <Card title="Pricing">
            <div className="space-y-5">
              <Field label="Price (Rs.)" htmlFor="priceRupees" required error={err("priceRupees")}>
                <input
                  id="priceRupees"
                  name="priceRupees"
                  type="number"
                  step="0.01"
                  min={0}
                  required
                  defaultValue={product ? centsToRupeeInput(product.price_cents) : ""}
                  className={`${inputClass} font-mono`}
                  placeholder="24500"
                />
              </Field>

              <Field
                label="Compare-at price (Rs.)"
                htmlFor="compareAtRupees"
                error={err("compareAtRupees")}
                hint="Optional 'was' price. Must be higher than the price."
              >
                <input
                  id="compareAtRupees"
                  name="compareAtRupees"
                  type="number"
                  step="0.01"
                  min={0}
                  defaultValue={product?.compare_at_price_cents ? centsToRupeeInput(product.compare_at_price_cents) : ""}
                  className={`${inputClass} font-mono`}
                />
              </Field>
            </div>
          </Card>

          <Card title="Organisation">
            <div className="space-y-5">
              <Field label="Category" htmlFor="categoryId" error={err("categoryId")}>
                <select id="categoryId" name="categoryId" defaultValue={product?.category_id ?? ""} className={inputClass}>
                  <option value="">— None —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Gender" htmlFor="gender">
                <select id="gender" name="gender" defaultValue={product?.gender ?? "unisex"} className={inputClass}>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="unisex">Unisex — shows in both</option>
                </select>
              </Field>

              <Field label="Colourway" htmlFor="colorway">
                <input id="colorway" name="colorway" defaultValue={product?.colorway ?? ""} className={inputClass} placeholder="Graphite" />
              </Field>
            </div>
          </Card>
        </div>
      </div>

      {/* ---------------- actions ---------------- */}
      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-paper/95 py-4 backdrop-blur-md">
        <div className="flex gap-3">
          <AdminButton type="submit" disabled={pending}>
            {pending ? "Saving…" : product ? "Save Changes" : "Create Product"}
          </AdminButton>
          <Link
            href="/admin/products"
            className="inline-flex items-center px-4 py-2.5 text-xs text-fog transition-colors hover:text-ink"
          >
            Cancel
          </Link>
          {product?.visibility === "published" && (
            <Link
              href={`/product/${product.slug}`}
              target="_blank"
              className="inline-flex items-center px-4 py-2.5 text-xs text-fog transition-colors hover:text-ink"
            >
              View on site ↗
            </Link>
          )}
        </div>
      </div>

      {product && <DeleteBlock id={product.id} name={product.name} />}
    </form>
  );
}

function VariantEditor({
  variants,
  setVariants,
  addPreset,
  error,
}: {
  variants: VariantDraft[];
  setVariants: React.Dispatch<React.SetStateAction<VariantDraft[]>>;
  addPreset: (sizes: string[]) => void;
  error?: string;
}) {
  const [newSize, setNewSize] = useState("");

  const add = () => {
    const size = newSize.trim();
    if (!size) return;
    if (variants.some((v) => v.size.toUpperCase() === size.toUpperCase())) return;
    setVariants((prev) => [...prev, { size, stock: 0 }]);
    setNewSize("");
  };

  return (
    <div>
      {variants.length === 0 && (
        <div className="mb-4 border border-dashed border-line px-4 py-6 text-center">
          <p className="text-xs text-fog">
            No sizes yet. A product with no sizes cannot be added to a basket.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {Object.entries(SIZE_PRESETS).map(([label, sizes]) => (
              <button
                key={label}
                type="button"
                onClick={() => addPreset(sizes)}
                className="border border-line px-3 py-1.5 text-[0.65rem] text-fog transition-colors hover:border-ink hover:text-ink"
              >
                + {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {variants.length > 0 && (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left">
              <th className="pb-2 text-[0.6rem] font-medium uppercase tracking-[0.14em] text-fog">Size</th>
              <th className="pb-2 text-[0.6rem] font-medium uppercase tracking-[0.14em] text-fog">In stock</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {variants.map((v, i) => (
              <tr key={v.id ?? `new-${i}-${v.size}`} className="border-b border-line/60">
                <td className="py-2 pr-3">
                  <input
                    value={v.size}
                    onChange={(e) =>
                      setVariants((prev) => prev.map((p, pi) => (pi === i ? { ...p, size: e.target.value } : p)))
                    }
                    aria-label={`Size name ${i + 1}`}
                    className="w-full border border-line px-2 py-1.5 text-sm focus:border-ink focus:outline-none"
                  />
                </td>
                <td className="py-2 pr-3">
                  <input
                    type="number"
                    min={0}
                    value={v.stock}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((p, pi) => (pi === i ? { ...p, stock: Number(e.target.value) || 0 } : p)),
                      )
                    }
                    aria-label={`Stock for size ${v.size}`}
                    className="w-28 border border-line px-2 py-1.5 text-sm font-mono focus:border-ink focus:outline-none"
                  />
                </td>
                <td className="py-2 text-right">
                  <button
                    type="button"
                    onClick={() => setVariants((prev) => prev.filter((_, pi) => pi !== i))}
                    aria-label={`Remove size ${v.size}`}
                    className="text-fog transition-colors hover:text-ember"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="mt-4 flex gap-2">
        <input
          value={newSize}
          onChange={(e) => setNewSize(e.target.value)}
          onKeyDown={(e) => {
            // Enter inside a form submits it — not what "add a size" means.
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder="Add a size, e.g. M"
          aria-label="New size"
          className="w-40 border border-line px-3 py-2 text-sm focus:border-ink focus:outline-none"
        />
        <button
          type="button"
          onClick={add}
          className="border border-line px-4 py-2 text-xs text-fog transition-colors hover:border-ink hover:text-ink"
        >
          Add size
        </button>
      </div>

      {error && <p className="mt-2 text-xs text-ember">{error}</p>}

      <p className="mt-3 text-xs text-fog">
        Stock drops automatically when an order is placed, and is returned if you cancel one.
      </p>
    </div>
  );
}

/**
 * Delete reuses the surrounding <form> via formAction rather than nesting a
 * second one — nested forms are invalid HTML and the browser silently
 * hoists them out. `formNoValidate` is required too, or the browser blocks
 * the delete on the main form's unfilled required fields.
 */
function DeleteBlock({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="border border-ember/40 bg-ember/5 p-5">
      <h2 className="text-sm font-semibold tracking-tight">Delete product</h2>
      <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-fog">
        Removes {name} and its images permanently. Past orders keep their own record of what was
        bought, so your sales history is not affected. Consider Archiving instead.
      </p>

      {confirming ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium">Delete {name}?</span>
          <button
            type="submit"
            formAction={deleteProductAction}
            formNoValidate
            name="id"
            value={id}
            className="border border-ember bg-ember px-4 py-2 text-xs text-paper transition-opacity hover:opacity-90"
          >
            Yes, delete permanently
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="px-3 py-2 text-xs text-fog hover:text-ink"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="mt-4 border border-ember/60 px-4 py-2 text-xs text-ember transition-colors hover:bg-ember hover:text-paper"
        >
          Delete product
        </button>
      )}
    </div>
  );
}

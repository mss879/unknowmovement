import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminCategory, categoryProductCounts } from "@/lib/admin-db";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { deleteCategoryAction } from "@/lib/actions/admin-categories";
import { AdminButton, AdminPageHeader, Card } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Category" };

export default async function AdminCategoryEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;
  const [category, counts] = await Promise.all([getAdminCategory(id), categoryProductCounts()]);
  if (!category) notFound();

  const inUse = counts[category.id] ?? 0;

  return (
    <>
      <AdminPageHeader title={category.name} description="Edit this category." />

      <Link href="/admin/categories" className="mb-6 inline-block text-xs text-fog hover:text-ink">
        ← All categories
      </Link>

      <div className="grid gap-6 lg:grid-cols-[480px_320px]">
        <Card title="Details">
          <CategoryForm category={category} />
        </Card>

        <Card title="Danger zone">
          {inUse > 0 ? (
            <p className="mb-4 text-xs leading-relaxed text-fog">
              This category holds {inUse} product{inUse === 1 ? "" : "s"}. Move{" "}
              {inUse === 1 ? "it" : "them"} to another category first — the database will not let a
              category be deleted out from under a product.
            </p>
          ) : (
            <p className="mb-4 text-xs leading-relaxed text-fog">
              Nothing uses this category, so it can be removed. This cannot be undone.
            </p>
          )}

          <form action={deleteCategoryAction}>
            <input type="hidden" name="id" value={category.id} />
            <AdminButton type="submit" variant="danger" disabled={inUse > 0} className="w-full">
              Delete category
            </AdminButton>
          </form>
        </Card>
      </div>
    </>
  );
}

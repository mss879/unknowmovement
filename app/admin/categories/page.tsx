import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { listAdminCategories, categoryProductCounts } from "@/lib/admin-db";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { AdminPageHeader, Banner, Card, EmptyState, Pill } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  await requireAdmin();

  const [params, categories, counts] = await Promise.all([
    searchParams,
    listAdminCategories(),
    categoryProductCounts(),
  ]);

  return (
    <>
      <AdminPageHeader
        title="Categories"
        description="How the shop is grouped. A category with products in it can't be deleted."
      />

      {params.saved && <Banner status="success" message="Category saved." />}
      {params.deleted && <Banner status="success" message="Category deleted." />}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card title="All categories">
          {categories.length === 0 ? (
            <EmptyState
              title="No categories yet"
              description="Add the first one with the form beside this."
            />
          ) : (
            <div className="-mx-5 overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-[0.62rem] uppercase tracking-[0.14em] text-fog">
                    <th className="px-5 py-2.5 font-medium">Name</th>
                    <th className="px-5 py-2.5 font-medium">Slug</th>
                    <th className="px-5 py-2.5 font-medium">Products</th>
                    <th className="px-5 py-2.5 font-medium">Live</th>
                    <th className="px-5 py-2.5 font-medium">Order</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id} className="border-b border-line last:border-0 hover:bg-stone/30">
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/categories/${category.id}`}
                          className="text-xs font-medium hover:text-ember"
                        >
                          {category.name}
                        </Link>
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-fog">{category.slug}</td>
                      <td className="px-5 py-3 text-xs">{counts[category.id] ?? 0}</td>
                      <td className="px-5 py-3">
                        {category.is_active ? (
                          <Pill className="bg-ink text-paper">Live</Pill>
                        ) : (
                          <Pill className="bg-stone text-fog">Hidden</Pill>
                        )}
                      </td>
                      <td className="px-5 py-3 text-xs text-fog">{category.sort_order}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="New category">
          <CategoryForm />
        </Card>
      </div>
    </>
  );
}

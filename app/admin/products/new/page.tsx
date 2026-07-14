import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { listAdminCategories } from "@/lib/admin-db";
import { ProductForm } from "@/components/admin/ProductForm";
import { AdminPageHeader } from "@/components/admin/ui";

export const metadata: Metadata = { title: "New Product" };

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await listAdminCategories();

  return (
    <>
      <AdminPageHeader
        title="New product"
        description="Starts as a draft. Nothing is visible on the storefront until you publish it."
      />
      <ProductForm categories={categories} />
    </>
  );
}

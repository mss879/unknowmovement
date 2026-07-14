import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getAdminProduct, listAdminCategories } from "@/lib/admin-db";
import { ProductForm } from "@/components/admin/ProductForm";
import { AdminPageHeader, Banner } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Edit Product" };

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();

  const { id } = await params;
  const { saved } = await searchParams;

  const [product, categories] = await Promise.all([getAdminProduct(id), listAdminCategories()]);
  if (!product) notFound();

  return (
    <>
      <AdminPageHeader
        title={product.name}
        description={`Last updated ${formatDateTime(product.updated_at)}`}
      />
      {saved && <Banner status="success" message="Changes saved and live." />}
      <ProductForm product={product} categories={categories} />
    </>
  );
}

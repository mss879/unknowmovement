import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listAdminProducts } from "@/lib/admin-db";
import { toggleVisibilityAction } from "@/lib/actions/admin-products";
import { AdminLinkButton, AdminPageHeader, Banner, EmptyState, Pill } from "@/components/admin/ui";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Products" };

const visibilityTone: Record<string, string> = {
  published: "bg-ink text-paper",
  draft: "bg-stone text-fog",
  archived: "bg-ember/15 text-ember",
};

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  await requireAdmin();
  const { deleted } = await searchParams;
  const products = await listAdminProducts();

  return (
    <>
      <AdminPageHeader
        title="Products"
        description={`${products.length} in the catalog · ${products.filter((p) => p.visibility === "published").length} live`}
        action={<AdminLinkButton href="/admin/products/new" variant="primary">+ New Product</AdminLinkButton>}
      />

      {deleted && <Banner status="success" message="Product deleted." />}

      {products.length === 0 ? (
        <EmptyState
          title="No products yet"
          description="Add your first product and it will appear on the storefront as soon as you publish it."
          action={<AdminLinkButton href="/admin/products/new" variant="primary">+ New Product</AdminLinkButton>}
        />
      ) : (
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b border-line bg-stone/30 text-left">
                <Th className="w-16" />
                <Th>Product</Th>
                <Th>Category</Th>
                <Th>Price</Th>
                <Th>Stock</Th>
                <Th>Type</Th>
                <Th>Status</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const stock = p.variants.reduce((sum, v) => sum + v.stock_quantity, 0);
                const image = p.images[0];

                return (
                  <tr key={p.id} className="border-b border-line/60 last:border-0">
                    <Td>
                      <div className="relative h-14 w-11 overflow-hidden bg-stone">
                        {image && (
                          <Image src={image.url} alt="" fill sizes="44px" className="object-cover" />
                        )}
                      </div>
                    </Td>
                    <Td>
                      <Link href={`/admin/products/${p.id}`} className="font-medium hover:underline underline-offset-4">
                        {p.name}
                      </Link>
                      <p className="mt-0.5 font-mono text-[0.68rem] text-ash">/{p.slug}</p>
                    </Td>
                    <Td className="text-fog">{p.category?.name ?? "—"}</Td>
                    <Td className="font-mono">{formatPrice(p.price_cents)}</Td>
                    <Td>
                      <span className={stock === 0 ? "text-ember" : "text-fog"}>
                        {stock === 0 ? "Sold out" : `${stock} across ${p.variants.length}`}
                      </span>
                    </Td>
                    <Td className="text-fog capitalize">{p.status.replace("-", " ")}</Td>
                    <Td>
                      <Pill className={visibilityTone[p.visibility]}>{p.visibility}</Pill>
                    </Td>
                    <Td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* One-click publish toggle — the common case shouldn't
                            require opening the product. */}
                        <form action={toggleVisibilityAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <input
                            type="hidden"
                            name="visibility"
                            value={p.visibility === "published" ? "draft" : "published"}
                          />
                          <button type="submit" className="text-xs text-fog transition-colors hover:text-ink">
                            {p.visibility === "published" ? "Unpublish" : "Publish"}
                          </button>
                        </form>
                        <span className="text-line">|</span>
                        <Link href={`/admin/products/${p.id}`} className="text-xs text-fog transition-colors hover:text-ink">
                          Edit
                        </Link>
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function Th({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <th className={`px-4 py-3 text-[0.6rem] font-medium uppercase tracking-[0.14em] text-fog ${className}`}>
      {children}
    </th>
  );
}

function Td({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>;
}

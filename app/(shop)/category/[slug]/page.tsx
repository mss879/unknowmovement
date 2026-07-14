import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/ui/PageIntro";
import { ProductCard } from "@/components/ui/ProductCard";
import { ArrowIcon } from "@/components/ui/icons";
import { getCategories, getCategoryBySlug, productsByCategory } from "@/lib/db";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category" };

  return {
    title: category.name,
    description: category.description ?? `${category.name} — Unknown Movement.`,
    alternates: { canonical: `/category/${category.slug}` },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ gender?: string }>;
}) {
  const { slug } = await params;
  const { gender } = await searchParams;

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const all = await productsByCategory(slug);

  // Unisex products belong in both men's and women's views of a category.
  const filtered =
    gender === "men" || gender === "women"
      ? all.filter((p) => p.gender === gender || p.gender === "unisex")
      : all;

  const base = `/category/${slug}`;

  return (
    <div className="pb-24 pt-14 sm:pt-20">
      <div className="mx-auto mb-6 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <Link
          href="/categories"
          className="group inline-flex items-center gap-2 label text-fog transition-colors hover:text-ink"
        >
          <ArrowIcon className="rotate-180 transition-transform duration-300 group-hover:-translate-x-1" />
          All Categories
        </Link>
      </div>

      <PageIntro
        eyebrow="Category"
        title={category.name}
        description={category.description ?? undefined}
      />

      <div className="mx-auto mt-10 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2 border-b border-line pb-5">
          <Chip href={base} label="All" active={!gender} />
          <Chip href={`${base}?gender=men`} label="Men" active={gender === "men"} />
          <Chip href={`${base}?gender=women`} label="Women" active={gender === "women"} />
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {filtered.length ? (
          <>
            <p className="label mb-6 text-fog">
              {filtered.length} {filtered.length === 1 ? "product" : "products"}
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((p) => (
                <ProductCard key={p.slug} product={p} variant="shop" />
              ))}
            </div>
          </>
        ) : (
          <p className="py-16 text-center text-sm text-fog">
            Nothing in this category yet — check back for the next drop.
          </p>
        )}
      </div>
    </div>
  );
}

function Chip({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`label px-3.5 py-2 text-[0.62rem] transition-colors ${
        active ? "bg-ink text-paper" : "border border-line text-fog hover:border-ink hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );
}

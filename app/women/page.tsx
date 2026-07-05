import type { Metadata } from "next";
import { CollectionView } from "@/components/collection/CollectionView";

export const metadata: Metadata = {
  title: "Women",
  description:
    "Women's cycling wear, built independently — jerseys, bib shorts, base layers and ride essentials. Never adapted.",
};

export default async function WomenPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  return (
    <CollectionView
      gender="women"
      activeCategory={category}
      intro={{
        eyebrow: "Cycling — Women",
        title: "Women",
        description:
          "Built independently. Never adapted. Fit, chamois and cut drawn on their own block.",
      }}
    />
  );
}

import type { Metadata } from "next";
import { CollectionView } from "@/components/collection/CollectionView";

export const metadata: Metadata = {
  title: "Men",
  description:
    "Men's cycling wear — jerseys, bib shorts, base layers, gilets and ride essentials.",
};

export default async function MenPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  return (
    <CollectionView
      gender="men"
      activeCategory={category}
      intro={{
        eyebrow: "Cycling — Men",
        title: "Men",
        description:
          "Jerseys, bibs, base layers, and ride essentials. Cut to sit still at speed.",
      }}
    />
  );
}

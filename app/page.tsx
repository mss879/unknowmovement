import { Hero } from "@/components/home/Hero";
import { SplitTiles } from "@/components/home/SplitTiles";
import { DropFeature } from "@/components/home/DropFeature";
import { ProductTeaser } from "@/components/home/ProductTeaser";
import { ShopByCategory } from "@/components/home/ShopByCategory";
import { WomenSection } from "@/components/home/WomenSection";
import { UnknownHour } from "@/components/home/UnknownHour";
import { TheFilm } from "@/components/home/TheFilm";
import { JournalPreview } from "@/components/home/JournalPreview";
import { DropSignup } from "@/components/home/DropSignup";

/**
 * Homepage — a sequence of large, clickable visual moments (brief §4).
 * 01 Hero · 02 Men/Women · 03 Drop 01 · 04 Teaser · 05 Category
 * 06 Women · 07 Unknown Hour · 08 The Film · 09 Journal · 10 Drop signup
 */
export default function Home() {
  return (
    <>
      <Hero />
      <SplitTiles />
      <DropFeature />
      <ProductTeaser />
      <ShopByCategory />
      <WomenSection />
      <UnknownHour />
      <TheFilm />
      <JournalPreview />
      <DropSignup />
    </>
  );
}



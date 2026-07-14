import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Preloader } from "@/components/motion/Preloader";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { getCategories, getSettings } from "@/lib/db";

/**
 * Storefront chrome. Everything a shopper sees wraps in this; /admin
 * deliberately does not.
 *
 * Settings and categories are read here (both cached + tagged) so the
 * announcement bar, footer contact details and header menu are all
 * CMS-driven rather than hardcoded.
 */
export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);

  return (
    <>
      <Preloader />
      <SmoothScroll />
      <AnnouncementBar settings={settings} />
      <Header categories={categories} />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} categories={categories} />
    </>
  );
}

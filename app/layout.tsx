import type { Metadata } from "next";
import { IBM_Plex_Mono, Josefin_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { siteUrl } from "@/lib/site";

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

// Josefin Sans is a variable font — one file covers 100–700, smaller
// than shipping static weights. Site-wide sans (wired in globals.css).
const josefinSans = Josefin_Sans({
  variable: "--font-josefin-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Unknown Movement — Less noise. More intent.",
    template: "%s — Unknown Movement",
  },
  description:
    "Minimal cycling wear for riders who believe performance should look as considered as the bike beneath them. Cycling first. Endurance always.",
  openGraph: {
    type: "website",
    siteName: "Unknown Movement",
    locale: "en_LK",
  },
};

/**
 * Root layout — document shell only.
 *
 * The storefront chrome (announcement bar, header, footer, smooth scroll,
 * preloader) lives in app/(shop)/layout.tsx so that /admin can render a
 * completely different frame without inheriting any of it.
 *
 * CartProvider sits here rather than in (shop) because the cart badge must
 * survive navigation between every route in the app.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plexMono.variable} ${josefinSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { getSettings } from "@/lib/db";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your order — cash on delivery or bank transfer, delivered across Sri Lanka.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const settings = await getSettings();

  return (
    <div className="pb-24 pt-10 sm:pt-14">
      <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8">
        <p className="label text-fog">Checkout</p>
        <h1 className="display mt-3 text-[clamp(1.9rem,4vw,2.75rem)]">Complete your order</h1>
        <CheckoutForm settings={settings} />
      </div>
    </div>
  );
}

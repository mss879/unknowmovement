import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { OrderLookupForm } from "@/components/order/OrderLookupForm";

export const metadata: Metadata = {
  title: "Track Your Order",
  description: "Find your Unknown Movement order using your order number and email address.",
};

export default function OrderLookupPage() {
  return (
    <div className="pb-24 pt-14 sm:pt-20">
      <PageIntro
        eyebrow="Orders"
        title="Track your order"
        description="Enter your order number and the email address you ordered with. Your order number looks like UM-2607-1001 and is in your confirmation email."
      />
      <div className="mx-auto mt-10 max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <OrderLookupForm />
      </div>
    </div>
  );
}

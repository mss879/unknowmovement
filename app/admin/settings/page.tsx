import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminSettings, getAdminPaymentSettings } from "@/lib/admin-db";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { PaymentSettingsForm } from "@/components/admin/PaymentSettingsForm";
import { AdminPageHeader, Card } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  await requireAdmin();

  const [settings, payment] = await Promise.all([getAdminSettings(), getAdminPaymentSettings()]);

  return (
    <>
      <AdminPageHeader
        title="Settings"
        description="Shipping, payment methods, and what the storefront says about you."
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card title="Store" description="Shipping rates, checkout options, announcement bar, contact.">
          <SettingsForm settings={settings} />
        </Card>

        <Card
          title="Bank transfer details"
          description="Shown only to customers who chose bank transfer, after they order — on their order page and in their confirmation email. Never on the public site."
        >
          <PaymentSettingsForm payment={payment} />
        </Card>
      </div>
    </>
  );
}

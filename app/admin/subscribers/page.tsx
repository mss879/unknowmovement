import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { listSubscribers } from "@/lib/admin-db";
import { AdminPageHeader, Card, EmptyState, Pill, inputClass } from "@/components/admin/ui";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Drop List" };

export default async function AdminSubscribersPage() {
  await requireAdmin();
  const subscribers = await listSubscribers();

  const active = subscribers.filter((s) => s.is_subscribed);

  return (
    <>
      <AdminPageHeader
        title="Drop list"
        description={`${active.length} subscribed${
          subscribers.length !== active.length
            ? ` · ${subscribers.length - active.length} unsubscribed`
            : ""
        }`}
      />

      {subscribers.length === 0 ? (
        <EmptyState
          title="Nobody on the list yet"
          description="Sign-ups from the drop list form and sold-out product pages land here."
        />
      ) : (
        <div className="space-y-6">
          <Card
            title="Export"
            description="Select all and copy — paste straight into your mail tool's recipient field."
          >
            <textarea
              readOnly
              rows={3}
              aria-label="All subscribed email addresses"
              value={active.map((s) => s.email).join(", ")}
              className={`${inputClass} font-mono text-xs`}
            />
          </Card>

          <div className="overflow-x-auto border border-line bg-white">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[0.62rem] uppercase tracking-[0.14em] text-fog">
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Source</th>
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody>
                {subscribers.map((subscriber) => (
                  <tr key={subscriber.id} className="border-b border-line last:border-0 hover:bg-stone/30">
                    <td className="px-4 py-3">
                      <span className="text-xs">{subscriber.email}</span>
                      {!subscriber.is_subscribed && (
                        <span className="ml-2">
                          <Pill className="bg-stone text-fog">Unsubscribed</Pill>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-fog">{subscriber.source ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs text-fog">
                      {subscriber.product_slug ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-fog">
                      {formatDate(subscriber.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

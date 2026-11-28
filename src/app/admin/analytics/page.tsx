import Link from "next/link";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { getAnalyticsDashboard, type AnalyticsRange } from "@/lib/analytics/service";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AnalyticsDashboardClient } from "@/components/admin/analytics/AnalyticsCharts";

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  await requireStaffOrRedirect();
  const { range: raw } = await searchParams;
  const range: AnalyticsRange =
    raw === "7d" || raw === "90d" || raw === "30d" ? raw : "30d";

  const data = await getAnalyticsDashboard(range);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Analytics"
        description="Sales, traffic, engagement and product performance across the store."
        actions={
          <div className="flex flex-wrap gap-2 text-sm">
            {(
              [
                { href: "/admin/analytics?range=7d", label: "7 days", id: "7d" },
                { href: "/admin/analytics?range=30d", label: "30 days", id: "30d" },
                { href: "/admin/analytics?range=90d", label: "90 days", id: "90d" },
              ] as const
            ).map((tab) => (
              <Link
                key={tab.id}
                href={tab.href}
                className={`rounded-lg px-3 py-1.5 ${
                  range === tab.id
                    ? "bg-[#08546C] text-white"
                    : "border border-[#c9cccf] bg-white text-[#202223] hover:bg-[#f6f6f7]"
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </div>
        }
      />

      <AnalyticsDashboardClient data={data} />
    </div>
  );
}

import Link from "next/link";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireStaffOrRedirect();
  const { status } = await searchParams;
  const filter = status === "NEW" || status === "READ" || status === "ARCHIVED" ? status : undefined;

  const messages = await prisma.contactMessage.findMany({
    where: filter ? { status: filter } : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const newCount = await prisma.contactMessage.count({ where: { status: "NEW" } });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Messages"
        description="Contact form submissions from the Blu website."
        actions={
          newCount > 0 ? (
            <span className="rounded-full bg-[#08546C] px-3 py-1 text-xs font-medium text-white">
              {newCount} new
            </span>
          ) : null
        }
      />

      <div className="flex flex-wrap gap-2 text-sm">
        {[
          { href: "/admin/messages", label: "All" },
          { href: "/admin/messages?status=NEW", label: "New" },
          { href: "/admin/messages?status=READ", label: "Read" },
          { href: "/admin/messages?status=ARCHIVED", label: "Archived" },
        ].map((tab) => {
          const active =
            (!filter && tab.label === "All") ||
            (filter && tab.href.endsWith(`status=${filter}`));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`rounded-lg px-3 py-1.5 ${
                active
                  ? "bg-[#08546C] text-white"
                  : "border border-[#c9cccf] bg-white text-[#202223] hover:bg-[#f6f6f7]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <AdminCard>
        {messages.length === 0 ? (
          <p className="text-sm text-[#6d7175]">No messages yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-[#6d7175]">
                <tr>
                  <th className="pb-2 pr-3">From</th>
                  <th className="pb-2 pr-3">Subject</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e3e5]">
                {messages.map((m) => (
                  <tr key={m.id} className={m.status === "NEW" ? "bg-[#f3f8fa]" : undefined}>
                    <td className="py-3 pr-3">
                      <Link
                        href={`/admin/messages/${m.id}`}
                        className="font-medium text-[#08546C] hover:underline"
                      >
                        {m.name}
                      </Link>
                      <p className="text-xs text-[#6d7175]">{m.email}</p>
                      {m.phone && <p className="text-xs text-[#6d7175]">{m.phone}</p>}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="line-clamp-1">{m.subject || "General enquiry"}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#6d7175]">{m.message}</p>
                    </td>
                    <td className="py-3 pr-3 capitalize">
                      {m.status.toLowerCase()}
                    </td>
                    <td className="py-3 text-[#6d7175]">
                      {m.createdAt.toLocaleString("en-ZA")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}

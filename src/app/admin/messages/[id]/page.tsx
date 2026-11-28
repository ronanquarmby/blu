import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { MessageActions } from "@/components/admin/MessageActions";

export default async function AdminMessageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffOrRedirect();
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();

  if (message.status === "NEW") {
    await prisma.contactMessage.update({
      where: { id },
      data: { status: "READ", readAt: new Date() },
    });
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title={message.subject || "Contact message"}
        description={`From ${message.name} · ${message.createdAt.toLocaleString("en-ZA")}`}
        breadcrumbs={[
          { href: "/admin/messages", label: "Messages" },
          { label: message.name },
        ]}
        actions={<MessageActions messageId={message.id} status={message.status === "NEW" ? "READ" : message.status} />}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <AdminCard title="Contact details" className="lg:col-span-1">
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-[#6d7175]">Name</dt>
              <dd className="font-medium">{message.name}</dd>
            </div>
            <div>
              <dt className="text-[#6d7175]">Email</dt>
              <dd>
                <a href={`mailto:${message.email}`} className="text-[#08546C] hover:underline">
                  {message.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-[#6d7175]">Phone</dt>
              <dd>{message.phone ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[#6d7175]">Status</dt>
              <dd className="capitalize">{message.status === "NEW" ? "read" : message.status.toLowerCase()}</dd>
            </div>
            <div>
              <dt className="text-[#6d7175]">Source</dt>
              <dd>{message.source}</dd>
            </div>
          </dl>
          <Link
            href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject || "Your Blu enquiry"}`)}`}
            className="mt-4 inline-block text-sm text-[#08546C] hover:underline"
          >
            Reply by email
          </Link>
        </AdminCard>

        <AdminCard title="Message" className="lg:col-span-2">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#202223]">
            {message.message}
          </p>
        </AdminCard>
      </div>
    </div>
  );
}

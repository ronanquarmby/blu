import Link from "next/link";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export default async function CollectionsPage() {
  await requireStaffOrRedirect();
  const collections = await prisma.collection.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { title: "asc" },
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader title="Collections" description="Storefront groupings for catalogue pages." />
      <AdminCard>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-[#6d7175]">
            <tr>
              <th className="pb-2">Title</th>
              <th className="pb-2">Handle</th>
              <th className="pb-2 text-right">Products</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e1e3e5]">
            {collections.map((c) => (
              <tr key={c.id}>
                <td className="py-3 font-medium">{c.title}</td>
                <td className="py-3">
                  <Link href={`/${c.handle}`} className="text-[#08546C] hover:underline">
                    {c.handle}
                  </Link>
                </td>
                <td className="py-3 text-right tabular-nums">{c._count.products}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminCard>
    </div>
  );
}

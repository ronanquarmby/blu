import type { Metadata } from "next";
import { getStaffSession } from "@/lib/admin/session";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession();

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f1f2f4] px-4 text-[#202223]">
        {children}
      </div>
    );
  }

  return (
    <AdminShell staffName={session.staff.name} staffEmail={session.staff.email}>
      {children}
    </AdminShell>
  );
}

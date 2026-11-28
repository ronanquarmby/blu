import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getStaffSession } from "@/lib/admin/session";

export default async function AdminLoginPage() {
  const session = await getStaffSession();
  if (session) redirect("/admin");

  return (
    <div className="w-full max-w-md rounded-xl border border-[#e1e3e5] bg-white p-6 shadow-sm">
      <div className="mb-6">
        <p className="font-display text-2xl tracking-wide text-[#022534]">blu</p>
        <h1 className="mt-2 text-xl font-semibold">Sign in to admin</h1>
        <p className="mt-1 text-sm text-[#6d7175]">
          Use the seeded staff account from <code className="text-xs">STAFF_OWNER_EMAIL</code>.
        </p>
      </div>
      <AdminLoginForm />
    </div>
  );
}

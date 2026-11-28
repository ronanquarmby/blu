import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/admin/session";

export async function requireStaffOrRedirect(loginPath = "/admin/login") {
  const result = await getStaffSession();
  if (!result) redirect(loginPath);
  return result;
}

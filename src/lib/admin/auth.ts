import { getStaffSession } from "@/lib/admin/session";

/** @deprecated Prefer getStaffSession / requireStaff */
export async function isAdminAuthenticated() {
  const session = await getStaffSession();
  return Boolean(session);
}

export function getAdminCredentials() {
  return {
    username: process.env.ADMIN_USERNAME ?? "admin",
    password: process.env.ADMIN_PASSWORD,
    sessionSecret: process.env.ADMIN_SESSION_SECRET,
  };
}

export { STAFF_COOKIE as ADMIN_COOKIE } from "@/lib/admin/session";

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { adminNav } from "@/lib/admin/nav";
import { AdminLiveVisitors } from "@/components/admin/AdminLiveVisitors";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";

type Props = {
  staffName: string;
  staffEmail: string;
  children: React.ReactNode;
};

export function AdminShell({ staffName, staffEmail, children }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f1f2f4] text-[#202223]">
      <div className="flex min-h-screen">
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-60 border-r border-[#e1e3e5] bg-[#1a1c1d] text-white transition-transform print:hidden lg:static lg:translate-x-0 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-14 items-center gap-2 border-b border-white/10 px-4">
            <span className="font-display text-lg tracking-wide">blu</span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-white/70">
              Admin
            </span>
          </div>
          <nav className="space-y-1 p-3 text-sm">
            {adminNav.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <div key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`block rounded-md px-3 py-2 ${
                      active ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                  {item.children && active && (
                    <div className="ml-2 mt-1 space-y-0.5 border-l border-white/10 pl-2">
                      {item.children.map((child) => {
                        const childActive = pathname === child.href;
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setOpen(false)}
                            className={`block rounded px-2 py-1.5 text-xs ${
                              childActive ? "text-white" : "text-white/55 hover:text-white"
                            }`}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
          <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 p-3 text-xs text-white/60">
            <p className="truncate font-medium text-white/85">{staffName}</p>
            <p className="truncate">{staffEmail}</p>
          </div>
        </aside>

        {open && (
          <button
            type="button"
            aria-label="Close menu"
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[#e1e3e5] bg-white/90 px-4 backdrop-blur print:hidden">
            <button
              type="button"
              className="rounded-md border border-[#c9cccf] px-2.5 py-1.5 text-sm lg:hidden"
              onClick={() => setOpen(true)}
            >
              Menu
            </button>
            <Link
              href="/"
              className="hidden items-center gap-2 no-underline lg:inline-flex"
              aria-label="Blu store"
            >
              <Logo href={null} variant="dark" size="sm" />
              <span className="text-sm font-medium tracking-wide text-[#6d7175]">Store</span>
            </Link>
            <AdminLiveVisitors />
            <div className="flex items-center gap-3">
              <Link href="/" className="text-sm text-[#6d7175] hover:text-[#202223]">
                View store
              </Link>
              <AdminLogoutButton />
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 print:p-0">{children}</main>
        </div>
      </div>
    </div>
  );
}

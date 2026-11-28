"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { PrimaryButton } from "@/components/ui/PrimaryButton";

export function MobileNavigation({
  open,
  onClose,
  links,
}: {
  open: boolean;
  onClose: () => void;
  links: { href: string; label: string }[];
}) {
  if (!open) return null;

  return (
    <div
      id="mobile-nav"
      className="fixed inset-0 z-40 overflow-y-auto bg-white pt-6 text-blu-deep md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      <nav className="blu-container flex flex-col gap-5 py-6">
        <div className="mb-4 flex items-center justify-between">
          <Logo variant="dark" size="md" href="/" />
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-blu-deep hover:bg-blu-deep/5"
            aria-label="Close menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {links.map((link) => (
          <Link
            key={`${link.href}-${link.label}`}
            href={link.href}
            onClick={onClose}
            className="font-display text-3xl text-blu-deep"
          >
            {link.label}
          </Link>
        ))}
        <PrimaryButton href="/shop" variant="primary" arrow className="mt-4 self-start" onClick={onClose}>
          Shop Now
        </PrimaryButton>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 cursor-pointer self-start text-sm text-blu-deep/50 hover:text-blu-deep"
        >
          Close
        </button>
      </nav>
    </div>
  );
}

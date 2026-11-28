"use client";

import Link from "next/link";
import { formatMoney } from "@/lib/config/store";
import { resolveMediaSrc } from "@/lib/media/resolve";
import type { Product } from "@/lib/types/product";

export function AddOnSelector({
  addons,
  selectedIds,
  onChange,
  title = "Optional add-ons",
  description = "Add compatible pieces to complete your setup.",
  exclusive = false,
}: {
  addons: Product[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  title?: string;
  description?: string;
  /** When true, only one addon from this list can be selected at a time. */
  exclusive?: boolean;
}) {
  if (!addons.length) return null;

  const groupIds = new Set(addons.map((a) => a.id));

  function toggle(addonId: string, checked: boolean) {
    if (exclusive) {
      const withoutGroup = selectedIds.filter((id) => !groupIds.has(id));
      onChange(checked ? [...withoutGroup, addonId] : withoutGroup);
      return;
    }
    if (checked) onChange([...selectedIds, addonId]);
    else onChange(selectedIds.filter((id) => id !== addonId));
  }

  return (
    <div className="space-y-2">
      <div>
        <h3 className="text-[0.65rem] font-medium uppercase tracking-[0.14em] text-blu-muted">
          {title}
        </h3>
        {description ? (
          <p className="mt-0.5 text-[0.7rem] leading-snug text-blu-muted/90">{description}</p>
        ) : null}
      </div>
      <ul className="space-y-1.5">
        {addons.map((addon) => {
          const checked = selectedIds.includes(addon.id);
          const thumb =
            resolveMediaSrc(addon.media.primary) ||
            (addon.media.gallery[0] ? resolveMediaSrc(addon.media.gallery[0]) : null);

          return (
            <li key={addon.id}>
              <div
                role="button"
                tabIndex={0}
                aria-pressed={checked}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-2.5 py-2 transition-colors ${
                  checked
                    ? "border-blu-teal bg-[#F0F8FA] shadow-sm"
                    : "border-blu-border/70 bg-[#F8FBFD] hover:border-blu-teal/40"
                }`}
                onClick={() => toggle(addon.id, !checked)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle(addon.id, !checked);
                  }
                }}
              >
                <span
                  className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${
                    checked
                      ? "border-blu-teal bg-blu-teal"
                      : "border-blu-deep/35 bg-white"
                  }`}
                  aria-hidden
                >
                  {checked ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  ) : null}
                </span>
                <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-white">
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumb}
                      alt=""
                      className="absolute inset-0 h-full w-full object-contain p-1"
                      loading="lazy"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center text-[9px] text-blu-muted">
                      —
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-medium text-blu-deep">
                      {addon.shortName || addon.name}
                    </span>
                    <span className="shrink-0 tabular-nums text-xs font-medium text-blu-deep">
                      {formatMoney(addon.priceMinor)}
                    </span>
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2">
                    <span
                      className={`truncate text-[0.65rem] ${
                        checked ? "text-blu-teal" : "text-blu-muted"
                      }`}
                    >
                      {checked ? "Added · tap to remove" : exclusive ? "Select" : "Add"}
                    </span>
                    <Link
                      href={`/products/${addon.slug}`}
                      className="shrink-0 text-[0.65rem] text-blu-teal hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Details
                    </Link>
                  </span>
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

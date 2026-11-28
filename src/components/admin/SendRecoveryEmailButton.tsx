"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/config/store";

type DiscountOption = {
  id: string;
  code: string;
  type: string;
  valuePercent: number | null;
  valueMinor: number | null;
  active: boolean;
};

function discountLabel(d: DiscountOption) {
  if (d.type === "PERCENTAGE") return `${d.valuePercent ?? 0}% off`;
  if (d.type === "FIXED_AMOUNT") return `${formatMoney(d.valueMinor ?? 0)} off`;
  if (d.type === "FREE_SHIPPING") return "Free shipping";
  return d.code;
}

export function SendRecoveryEmailButton({
  checkoutId,
  email,
  disabled,
  initialDiscountCode,
}: {
  checkoutId: string;
  email?: string | null;
  disabled?: boolean;
  initialDiscountCode?: string | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [discounts, setDiscounts] = useState<DiscountOption[]>([]);
  const [discountCode, setDiscountCode] = useState(initialDiscountCode ?? "");
  const [loadingDiscounts, setLoadingDiscounts] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoadingDiscounts(true);
    fetch("/api/admin/discounts")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const list = (data.discounts ?? []) as DiscountOption[];
        setDiscounts(list.filter((d) => d.active));
      })
      .catch(() => {
        if (!cancelled) setError("Could not load discount codes.");
      })
      .finally(() => {
        if (!cancelled) setLoadingDiscounts(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  async function send() {
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/admin/checkouts/${checkoutId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "send_recovery",
        discountCode: discountCode || null,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Failed to send");
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <span className="inline-flex flex-col items-end">
      <button
        type="button"
        disabled={loading || disabled || !email}
        className="text-[#08546C] hover:underline disabled:opacity-60"
        onClick={() => setOpen(true)}
      >
        Send reminder
      </button>
      {error && !open && <span className="text-xs text-red-700">{error}</span>}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#e1e3e5] bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-[#202223]">Send cart reminder</h3>
            <p className="mt-1 text-sm text-[#6d7175]">
              Email {email} with their saved cart and an optional store discount code.
              The link restores their cart and applies the code automatically.
            </p>

            <label className="mt-4 block text-sm">
              Discount code (optional)
              <select
                className="mt-1 w-full rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm"
                value={discountCode}
                disabled={loadingDiscounts || loading}
                onChange={(e) => setDiscountCode(e.target.value)}
              >
                <option value="">No discount</option>
                {discounts.map((d) => (
                  <option key={d.id} value={d.code}>
                    {d.code} — {discountLabel(d)}
                  </option>
                ))}
              </select>
            </label>
            {loadingDiscounts && (
              <p className="mt-1 text-xs text-[#6d7175]">Loading discounts…</p>
            )}

            {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-lg border border-[#c9cccf] px-3 py-2 text-sm"
                disabled={loading}
                onClick={() => {
                  setOpen(false);
                  setError(null);
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-lg bg-[#08546C] px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
                disabled={loading}
                onClick={send}
              >
                {loading ? "Sending…" : "Email customer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </span>
  );
}

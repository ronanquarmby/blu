"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatMoney } from "@/lib/config/store";

type RateRow = {
  id: string;
  name: string;
  priceMinor: number;
  active: boolean;
};

export function ShippingRatesTable({ rates }: { rates: RateRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function patch(id: string, body: Record<string, unknown>) {
    setBusyId(id);
    setError(null);
    const res = await fetch(`/api/admin/shipping/rates/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    setBusyId(null);
    if (!res.ok) {
      setError(data.error ?? "Update failed");
      return;
    }
    router.refresh();
  }

  async function remove(id: string, name: string) {
    if (!window.confirm(`Delete shipping rate “${name}”? This cannot be undone.`)) return;
    setBusyId(id);
    setError(null);
    const res = await fetch(`/api/admin/shipping/rates/${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);
    if (!res.ok) {
      setError(data.error ?? "Delete failed");
      return;
    }
    router.refresh();
  }

  if (rates.length === 0) {
    return <p className="text-sm text-[#6d7175]">No rates in this zone yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="border-b border-[#e1e3e5] text-xs uppercase tracking-wide text-[#6d7175]">
            <th className="w-[40%] pb-2 pr-3 font-medium">Rate</th>
            <th className="w-[18%] pb-2 pr-3 text-right font-medium">Price</th>
            <th className="w-[22%] pb-2 pr-3 font-medium">Checkout</th>
            <th className="w-[20%] pb-2 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#e1e3e5]">
          {rates.map((rate) => {
            const busy = busyId === rate.id;
            return (
              <tr key={rate.id}>
                <td className="py-3 pr-3 align-middle">
                  <p className="font-medium text-[#202223]">{rate.name}</p>
                  <p className="text-xs text-[#6d7175]">
                    {rate.active ? "Visible at checkout" : "Hidden from checkout"}
                  </p>
                </td>
                <td className="py-3 pr-3 text-right align-middle tabular-nums text-[#202223]">
                  {formatMoney(rate.priceMinor)}
                </td>
                <td className="py-3 pr-3 align-middle">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => patch(rate.id, { active: !rate.active })}
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium disabled:opacity-60 ${
                      rate.active
                        ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                        : "bg-[#f6f6f7] text-[#6d7175] ring-1 ring-[#c9cccf]"
                    }`}
                  >
                    {busy ? "…" : rate.active ? "Shown" : "Hidden"}
                  </button>
                </td>
                <td className="py-3 text-right align-middle">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => remove(rate.id, rate.name)}
                    className="rounded-lg px-2.5 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}

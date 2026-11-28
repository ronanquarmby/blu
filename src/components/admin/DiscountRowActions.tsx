"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DiscountRowActions({
  id,
  code,
  active,
}: {
  id: string;
  code: string;
  active: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<"toggle" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function toggleActive() {
    setLoading("toggle");
    setError(null);
    const res = await fetch(`/api/admin/discounts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(null);
    if (!res.ok) {
      setError(data.error ?? "Could not update");
      return;
    }
    router.refresh();
  }

  async function remove() {
    if (!window.confirm(`Delete discount code ${code}? This cannot be undone.`)) {
      return;
    }
    setLoading("delete");
    setError(null);
    const res = await fetch(`/api/admin/discounts/${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setLoading(null);
    if (!res.ok) {
      setError(data.error ?? "Could not delete");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => void toggleActive()}
          disabled={loading !== null}
          className="rounded-md border border-[#c9cccf] bg-white px-2 py-1 text-xs hover:bg-[#f6f6f7] disabled:opacity-60"
        >
          {loading === "toggle" ? "…" : active ? "Disable" : "Enable"}
        </button>
        <button
          type="button"
          onClick={() => void remove()}
          disabled={loading !== null}
          className="rounded-md border border-red-200 bg-white px-2 py-1 text-xs text-red-700 hover:bg-red-50 disabled:opacity-60"
        >
          {loading === "delete" ? "…" : "Delete"}
        </button>
      </div>
      {error && <p className="text-[11px] text-red-700">{error}</p>}
    </div>
  );
}

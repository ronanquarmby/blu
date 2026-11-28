"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ShippingRateForm({ zones }: { zones: { id: string; name: string }[] }) {
  const router = useRouter();
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? "");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("0.00");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        const res = await fetch("/api/admin/shipping/rates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ zoneId, name, price }),
        });
        const data = await res.json();
        setLoading(false);
        if (!res.ok) {
          setError(data.error ?? "Failed");
          return;
        }
        setName("");
        setPrice("0.00");
        router.refresh();
      }}
    >
      <label className="block text-sm">
        Zone
        <select className={inputClass} value={zoneId} onChange={(e) => setZoneId(e.target.value)}>
          {zones.map((z) => (
            <option key={z.id} value={z.id}>
              {z.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Name
        <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label className="block text-sm">
        Price (ZAR)
        <input className={inputClass} value={price} onChange={(e) => setPrice(e.target.value)} required />
      </label>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={loading || !zoneId}
        className="w-full rounded-lg bg-[#08546C] px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {loading ? "Saving…" : "Add rate"}
      </button>
    </form>
  );
}

const inputClass =
  "mt-1 w-full rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm";

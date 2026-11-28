"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function InventoryEditor({ levelId, available }: { levelId: string; available: number }) {
  const router = useRouter();
  const [value, setValue] = useState(String(available));
  const [saving, setSaving] = useState(false);

  return (
    <form
      className="flex items-center gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setSaving(true);
        await fetch(`/api/admin/inventory/${levelId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ available: Number(value) || 0 }),
        });
        setSaving(false);
        router.refresh();
      }}
    >
      <input
        className="w-20 rounded border border-[#c9cccf] px-2 py-1 tabular-nums"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button type="submit" disabled={saving} className="text-xs text-[#08546C] disabled:opacity-60">
        Save
      </button>
    </form>
  );
}

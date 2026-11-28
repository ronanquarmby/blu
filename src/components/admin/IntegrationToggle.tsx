"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function IntegrationToggle({
  type,
  provider,
  enabled,
}: {
  type: string;
  provider: string;
  enabled: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <button
      type="button"
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        await fetch("/api/admin/integrations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type, provider, enabled: !enabled }),
        });
        setLoading(false);
        router.refresh();
      }}
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        enabled ? "bg-emerald-100 text-emerald-800" : "bg-[#f1f2f4] text-[#6d7175]"
      }`}
    >
      {loading ? "…" : enabled ? "Enabled" : "Disabled"}
    </button>
  );
}

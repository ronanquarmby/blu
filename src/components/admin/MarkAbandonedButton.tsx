"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function MarkAbandonedButton({ checkoutId }: { checkoutId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <button
      type="button"
      disabled={loading}
      className="text-[#6d7175] hover:text-[#202223] disabled:opacity-60"
      onClick={async () => {
        setLoading(true);
        await fetch(`/api/admin/checkouts/${checkoutId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "abandon" }),
        });
        setLoading(false);
        router.refresh();
      }}
    >
      Mark abandoned
    </button>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ProductListActions({
  productId,
  status,
  title,
}: {
  productId: string;
  status: string;
  title: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runAction(action: "archive" | "restore" | "draft") {
    setLoading(action);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Update failed");
        return;
      }
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  async function remove() {
    if (
      !window.confirm(
        `Delete “${title}” permanently? This cannot be undone. Prefer Archive if the product has order history.`,
      )
    ) {
      return;
    }
    setLoading("delete");
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${productId}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Delete failed");
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  const busy = loading !== null;

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap justify-end gap-1.5">
        {status === "ARCHIVED" ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void runAction("restore")}
            className="rounded-md px-2 py-1 text-xs font-medium text-[#08546C] hover:bg-[#edf3f7] disabled:opacity-50"
          >
            {loading === "restore" ? "Restoring…" : "Restore"}
          </button>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={() => void runAction("archive")}
            className="rounded-md px-2 py-1 text-xs font-medium text-[#202223] hover:bg-[#f1f2f4] disabled:opacity-50"
          >
            {loading === "archive" ? "Archiving…" : "Archive"}
          </button>
        )}
        {status === "ACTIVE" ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void runAction("draft")}
            className="rounded-md px-2 py-1 text-xs font-medium text-[#6d7175] hover:bg-[#f1f2f4] disabled:opacity-50"
          >
            {loading === "draft" ? "Saving…" : "Draft"}
          </button>
        ) : null}
        <button
          type="button"
          disabled={busy}
          onClick={() => void remove()}
          className="rounded-md px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
        >
          {loading === "delete" ? "Deleting…" : "Delete"}
        </button>
      </div>
      {error ? <p className="max-w-[14rem] text-right text-[11px] leading-snug text-red-700">{error}</p> : null}
    </div>
  );
}

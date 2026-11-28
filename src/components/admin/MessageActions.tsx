"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function MessageActions({
  messageId,
  status,
}: {
  messageId: string;
  status: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(nextStatus: string) {
    setLoading(nextStatus);
    setError(null);
    const res = await fetch(`/api/admin/messages/${messageId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    setLoading(null);
    if (!res.ok) {
      setError(data.error ?? "Update failed");
      return;
    }
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Delete this message permanently?")) return;
    setLoading("delete");
    setError(null);
    const res = await fetch(`/api/admin/messages/${messageId}`, { method: "DELETE" });
    setLoading(null);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Delete failed");
      return;
    }
    router.push("/admin/messages");
    router.refresh();
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {status !== "READ" && (
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => run("READ")}
            className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm disabled:opacity-60"
          >
            {loading === "READ" ? "Updating…" : "Mark read"}
          </button>
        )}
        {status !== "NEW" && (
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => run("NEW")}
            className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm disabled:opacity-60"
          >
            {loading === "NEW" ? "Updating…" : "Mark unread"}
          </button>
        )}
        {status !== "ARCHIVED" && (
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => run("ARCHIVED")}
            className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm disabled:opacity-60"
          >
            {loading === "ARCHIVED" ? "Updating…" : "Archive"}
          </button>
        )}
        <button
          type="button"
          disabled={loading !== null}
          onClick={remove}
          className="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm text-red-700 disabled:opacity-60"
        >
          {loading === "delete" ? "Deleting…" : "Delete"}
        </button>
      </div>
      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}

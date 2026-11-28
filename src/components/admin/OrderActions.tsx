"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type ModalKind = "ship" | "refund" | "cancel" | "complete" | null;

export function OrderActions({
  orderId,
  totalMinor,
  financialStatus,
  orderStatus,
  invoiceId,
}: {
  orderId: string;
  totalMinor: number;
  financialStatus: string;
  orderStatus?: string;
  invoiceId?: string | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalKind>(null);
  const [carrier, setCarrier] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [shipMessage, setShipMessage] = useState("");
  const [refundMessage, setRefundMessage] = useState("");

  useEffect(() => {
    if (!modal) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setModal(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [modal]);

  async function run(action: string, body?: Record<string, unknown>) {
    setLoading(action);
    setError(null);
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...body }),
    });
    const data = await res.json();
    setLoading(null);
    if (!res.ok) {
      setError(data.error ?? "Action failed");
      return false;
    }
    setModal(null);
    if (
      (action === "issue_invoice" || action === "send_invoice") &&
      data.order?.invoices?.[0]?.id
    ) {
      router.push(`/admin/invoices/${data.order.invoices[0].id}`);
      return true;
    }
    router.refresh();
    return true;
  }

  const isRefunded = orderStatus === "REFUNDED" || financialStatus === "REFUNDED";
  const isFulfilled = orderStatus === "FULFILLED";

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {financialStatus !== "PAID" && !isRefunded && (
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => run("mark_paid", { amountMinor: totalMinor, method: "EFT" })}
            className="rounded-lg bg-[#08546C] px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {loading === "mark_paid" ? "Recording…" : "Mark as paid (EFT)"}
          </button>
        )}

        {!isFulfilled && !isRefunded && (
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => setModal("ship")}
            className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm disabled:opacity-60"
          >
            Mark shipped
          </button>
        )}

        {!isFulfilled && !isRefunded && orderStatus !== "CANCELLED" && (
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => setModal("complete")}
            className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm disabled:opacity-60"
          >
            Mark complete
          </button>
        )}

        {invoiceId ? (
          <Link
            href={`/admin/invoices/${invoiceId}`}
            className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm hover:bg-[#f6f6f7]"
          >
            View invoice
          </Link>
        ) : (
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => run("issue_invoice", { sendEmail: false })}
            className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm disabled:opacity-60"
          >
            {loading === "issue_invoice" ? "Issuing…" : "Issue invoice"}
          </button>
        )}

        <button
          type="button"
          disabled={loading !== null}
          onClick={() => run("send_invoice")}
          className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm disabled:opacity-60"
        >
          {loading === "send_invoice" ? "Sending…" : "Email invoice"}
        </button>

        {!isRefunded && (
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => setModal("refund")}
            className="rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm text-amber-800 disabled:opacity-60"
          >
            Refund
          </button>
        )}

        {!isRefunded && orderStatus !== "CANCELLED" && (
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => setModal("cancel")}
            className="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm text-red-700 disabled:opacity-60"
          >
            Cancel order
          </button>
        )}
      </div>
      {error && <p className="text-sm text-red-700">{error}</p>}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
          >
            {modal === "ship" && (
              <>
                <h3 className="text-lg font-semibold text-[#202223]">Mark shipped</h3>
                <p className="mt-1 text-sm text-[#6d7175]">
                  Enter shipping details, then Done will email the customer and mark the order
                  fulfilled.
                </p>
                <div className="mt-4 space-y-3">
                  <Field label="Carrier" value={carrier} onChange={setCarrier} placeholder="e.g. The Courier Guy" />
                  <Field
                    label="Tracking number"
                    value={trackingNumber}
                    onChange={setTrackingNumber}
                    placeholder="Tracking / waybill number"
                  />
                  <Field
                    label="Tracking URL (optional)"
                    value={trackingUrl}
                    onChange={setTrackingUrl}
                    placeholder="https://..."
                  />
                  <label className="block text-sm">
                    <span className="text-[#6d7175]">Note to customer (optional)</span>
                    <textarea
                      value={shipMessage}
                      onChange={(e) => setShipMessage(e.target.value)}
                      rows={3}
                      className="mt-1 w-full rounded-lg border border-[#c9cccf] px-3 py-2 text-sm"
                      placeholder="Any delivery notes…"
                    />
                  </label>
                </div>
                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="rounded-lg px-3 py-2 text-sm text-[#6d7175] hover:bg-[#f6f6f7]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={loading !== null}
                    onClick={() =>
                      run("ship", {
                        carrier,
                        trackingNumber,
                        trackingUrl,
                        message: shipMessage,
                      })
                    }
                    className="rounded-lg bg-[#08546C] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                  >
                    {loading === "ship" ? "Sending…" : "Done — email customer"}
                  </button>
                </div>
              </>
            )}

            {modal === "refund" && (
              <>
                <h3 className="text-lg font-semibold text-[#202223]">Refund order</h3>
                <p className="mt-1 text-sm text-[#6d7175]">
                  Write the message the customer will receive, then confirm to mark the order
                  refunded and send the email.
                </p>
                <label className="mt-4 block text-sm">
                  <span className="text-[#6d7175]">Email message</span>
                  <textarea
                    value={refundMessage}
                    onChange={(e) => setRefundMessage(e.target.value)}
                    rows={5}
                    required
                    className="mt-1 w-full rounded-lg border border-[#c9cccf] px-3 py-2 text-sm"
                    placeholder="We’ve refunded your payment for… It should appear in 3–5 business days."
                  />
                </label>
                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="rounded-lg px-3 py-2 text-sm text-[#6d7175] hover:bg-[#f6f6f7]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={loading !== null || !refundMessage.trim()}
                    onClick={() => run("refund", { message: refundMessage.trim() })}
                    className="rounded-lg bg-amber-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                  >
                    {loading === "refund" ? "Sending…" : "Refund & email"}
                  </button>
                </div>
              </>
            )}

            {modal === "complete" && (
              <>
                <h3 className="text-lg font-semibold text-[#202223]">Mark order complete?</h3>
                <p className="mt-2 text-sm text-[#6d7175]">
                  Are you sure you want to mark this order as complete? This will set the order
                  as fulfilled.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="rounded-lg border border-[#c9cccf] bg-white px-4 py-2 text-sm text-[#202223] hover:bg-[#f6f6f7]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={loading !== null}
                    onClick={() => run("complete")}
                    className="rounded-lg bg-[#08546C] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                  >
                    {loading === "complete" ? "Updating…" : "Yes, mark complete"}
                  </button>
                </div>
              </>
            )}

            {modal === "cancel" && (
              <>
                <h3 className="text-lg font-semibold text-[#202223]">Cancel order?</h3>
                <p className="mt-2 text-sm text-[#6d7175]">
                  Are you sure you want to cancel this order? This will mark the order as
                  cancelled and cannot be undone from this action.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="rounded-lg border border-[#c9cccf] bg-white px-4 py-2 text-sm text-[#202223] hover:bg-[#f6f6f7]"
                  >
                    No, keep order
                  </button>
                  <button
                    type="button"
                    disabled={loading !== null}
                    onClick={() => run("cancel")}
                    className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
                  >
                    {loading === "cancel" ? "Cancelling…" : "Yes, cancel order"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="text-[#6d7175]">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-lg border border-[#c9cccf] px-3 py-2 text-sm"
      />
    </label>
  );
}

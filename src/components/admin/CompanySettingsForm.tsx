"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  initial: {
    legalName: string;
    tradingName: string;
    vatNumber: string;
    address: string;
    email: string;
    phone: string;
    invoicePrefix: string;
    nextInvoiceSequence: number;
    bankName: string;
    accountName: string;
    accountNumber: string;
    branchCode: string;
    accountType: string;
    swiftCode: string;
  };
};

export function CompanySettingsForm({ initial }: Props) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  return (
    <form
      className="grid max-w-xl gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        const res = await fetch("/api/admin/settings/company", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            legalName: form.legalName,
            tradingName: form.tradingName,
            vatNumber: form.vatNumber,
            address: form.address,
            email: form.email,
            phone: form.phone,
            invoicePrefix: form.invoicePrefix,
            nextInvoiceSequence: form.nextInvoiceSequence,
            banking: {
              bankName: form.bankName,
              accountName: form.accountName,
              accountNumber: form.accountNumber,
              branchCode: form.branchCode,
              accountType: form.accountType,
              swiftCode: form.swiftCode,
            },
          }),
        });
        const data = await res.json();
        setLoading(false);
        if (!res.ok) {
          setError(data.error ?? "Save failed");
          return;
        }
        setSaved(true);
        router.refresh();
      }}
    >
      <p className="text-sm font-medium text-[#202223]">Company</p>
      {(
        [
          ["legalName", "Legal name"],
          ["tradingName", "Trading name"],
          ["vatNumber", "VAT number"],
          ["email", "Invoice email"],
          ["phone", "Invoice phone"],
          ["invoicePrefix", "Invoice prefix"],
        ] as const
      ).map(([key, label]) => (
        <label key={key} className="block text-sm">
          {label}
          <input
            className={inputClass}
            value={form[key]}
            onChange={(e) => set(key, e.target.value)}
          />
        </label>
      ))}
      <label className="block text-sm">
        Next invoice sequence
        <input
          type="number"
          min={1}
          className={inputClass}
          value={form.nextInvoiceSequence}
          onChange={(e) => set("nextInvoiceSequence", Number(e.target.value) || 1)}
        />
      </label>
      <label className="block text-sm">
        Address
        <textarea
          className={`${inputClass} min-h-24`}
          value={form.address}
          onChange={(e) => set("address", e.target.value)}
        />
      </label>

      <div className="mt-4 border-t border-[#e1e3e5] pt-4">
        <p className="text-sm font-medium text-[#202223]">Banking (invoices)</p>
        <p className="mt-1 mb-3 text-xs text-[#6d7175]">
          Shown on every invoice. Payment reference is always the invoice number. Add details when
          ready.
        </p>
        {(
          [
            ["bankName", "Bank name"],
            ["accountName", "Account name"],
            ["accountNumber", "Account number"],
            ["branchCode", "Branch code"],
            ["accountType", "Account type"],
            ["swiftCode", "SWIFT / BIC (optional)"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="mb-3 block text-sm">
            {label}
            <input
              className={inputClass}
              value={form[key]}
              onChange={(e) => set(key, e.target.value)}
              placeholder="Pending"
            />
          </label>
        ))}
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}
      {saved && <p className="text-sm text-emerald-700">Saved.</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-fit rounded-lg bg-[#08546C] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {loading ? "Saving…" : "Save"}
      </button>
    </form>
  );
}

const inputClass =
  "mt-1 w-full rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm";

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DiscountForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [type, setType] = useState("PERCENTAGE");
  const [value, setValue] = useState("5");
  const [usageLimit, setUsageLimit] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [oncePerCustomer, setOncePerCustomer] = useState(true);
  const [restrictCustomers, setRestrictCustomers] = useState(false);
  const [allowedEmails, setAllowedEmails] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        const res = await fetch("/api/admin/discounts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code,
            type,
            value,
            usageLimit: usageLimit || null,
            startsAt: startsAt || null,
            endsAt: endsAt || null,
            oncePerCustomer,
            allowedEmails: restrictCustomers ? allowedEmails : [],
          }),
        });
        const data = await res.json();
        setLoading(false);
        if (!res.ok) {
          setError(data.error ?? "Failed");
          return;
        }
        setCode("");
        setValue("5");
        setUsageLimit("");
        setStartsAt("");
        setEndsAt("");
        setOncePerCustomer(true);
        setRestrictCustomers(false);
        setAllowedEmails("");
        router.refresh();
      }}
    >
      <label className="block text-sm">
        Code
        <input className={inputClass} value={code} onChange={(e) => setCode(e.target.value)} required />
      </label>
      <label className="block text-sm">
        Type
        <select className={inputClass} value={type} onChange={(e) => setType(e.target.value)}>
          <option value="PERCENTAGE">Percentage</option>
          <option value="FIXED_AMOUNT">Fixed amount (ZAR)</option>
          <option value="FREE_SHIPPING">Free shipping</option>
        </select>
      </label>
      {type !== "FREE_SHIPPING" && (
        <label className="block text-sm">
          Value
          <input className={inputClass} value={value} onChange={(e) => setValue(e.target.value)} required />
        </label>
      )}
      <label className="block text-sm">
        Usage limit
        <input
          className={inputClass}
          value={usageLimit}
          onChange={(e) => setUsageLimit(e.target.value)}
          placeholder="Unlimited"
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-sm">
          Starts
          <input
            type="datetime-local"
            className={inputClass}
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
          />
        </label>
        <label className="block text-sm">
          Ends
          <input
            type="datetime-local"
            className={inputClass}
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
          />
        </label>
      </div>
      <p className="text-xs text-[#6d7175]">Leave dates empty for no time limit.</p>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          checked={oncePerCustomer}
          onChange={(e) => setOncePerCustomer(e.target.checked)}
        />
        <span>
          One use per customer email
          <span className="mt-0.5 block text-xs text-[#6d7175]">
            The same email cannot redeem this code twice. A different email can still use it.
          </span>
        </span>
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          checked={restrictCustomers}
          onChange={(e) => setRestrictCustomers(e.target.checked)}
        />
        <span>
          Restrict to specific customers
          <span className="mt-0.5 block text-xs text-[#6d7175]">
            Only works when those customers are signed in with a registered account.
          </span>
        </span>
      </label>
      {restrictCustomers && (
        <label className="block text-sm">
          Customer emails
          <textarea
            required={restrictCustomers}
            className={`${inputClass} min-h-24`}
            value={allowedEmails}
            onChange={(e) => setAllowedEmails(e.target.value)}
            placeholder={"one@example.com\ntwo@example.com"}
          />
          <span className="mt-1 block text-xs text-[#6d7175]">
            One email per line (or comma-separated).
          </span>
        </label>
      )}
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[#08546C] px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {loading ? "Creating…" : "Create"}
      </button>
    </form>
  );
}

const inputClass =
  "mt-1 w-full rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm";

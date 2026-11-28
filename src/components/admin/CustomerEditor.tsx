"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Address = {
  id?: string;
  label?: string | null;
  line1: string;
  line2?: string | null;
  unitNumber?: string | null;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
};

type Props = {
  customerId: string;
  initial: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    accountLabel: string;
    orderCount: number;
    address: Address | null;
  };
};

const inputClass =
  "mt-1 w-full rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm text-[#202223]";

export function CustomerEditor({ customerId, initial }: Props) {
  const router = useRouter();
  const [firstName, setFirstName] = useState(initial.firstName);
  const [lastName, setLastName] = useState(initial.lastName);
  const [email, setEmail] = useState(initial.email);
  const [phone, setPhone] = useState(initial.phone);
  const [address, setAddress] = useState<Address>(
    initial.address ?? {
      line1: "",
      line2: "",
      unitNumber: "",
      city: "",
      province: "",
      postalCode: "",
      country: "ZA",
      label: "Shipping",
      isDefault: true,
    },
  );
  const [syncOpenOrders, setSyncOpenOrders] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function setAddr<K extends keyof Address>(key: K, value: Address[K]) {
    setAddress((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  return (
    <form
      className="grid gap-4 lg:grid-cols-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSaved(false);

        const res = await fetch(`/api/admin/customers/${customerId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName,
            lastName,
            email,
            phone,
            syncOpenOrders,
            address: {
              id: address.id,
              label: address.label || "Shipping",
              line1: address.line1,
              line2: address.line2 || null,
              unitNumber: address.unitNumber || null,
              city: address.city,
              province: address.province,
              postalCode: address.postalCode,
              country: address.country || "ZA",
              isDefault: true,
            },
          }),
        });
        const data = await res.json();
        setLoading(false);
        if (!res.ok) {
          setError(data.error ?? "Could not save customer");
          return;
        }
        setSaved(true);
        if (data.customer?.addresses?.[0]) {
          const next = data.customer.addresses[0] as Address;
          setAddress({
            id: next.id,
            label: next.label,
            line1: next.line1,
            line2: next.line2 ?? "",
            unitNumber: next.unitNumber ?? "",
            city: next.city,
            province: next.province,
            postalCode: next.postalCode,
            country: next.country || "ZA",
            isDefault: next.isDefault,
          });
        }
        router.refresh();
      }}
    >
      <section className="rounded-xl border border-[#e1e3e5] bg-white shadow-sm lg:col-span-1">
        <div className="border-b border-[#e1e3e5] px-4 py-3">
          <h2 className="text-sm font-semibold text-[#202223]">Details</h2>
        </div>
        <div className="space-y-3 p-4">
          <label className="block text-sm">
            Name
            <input
              className={inputClass}
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                setSaved(false);
              }}
            />
          </label>
          <label className="block text-sm">
            Surname
            <input
              className={inputClass}
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value);
                setSaved(false);
              }}
            />
          </label>
          <label className="block text-sm">
            Email
            <input
              required
              type="email"
              className={inputClass}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setSaved(false);
              }}
            />
          </label>
          <label className="block text-sm">
            Phone
            <input
              className={inputClass}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setSaved(false);
              }}
            />
          </label>
          <dl className="space-y-2 border-t border-[#e1e3e5] pt-3 text-sm">
            <div>
              <dt className="text-[#6d7175]">Account</dt>
              <dd>{initial.accountLabel}</dd>
            </div>
            <div>
              <dt className="text-[#6d7175]">Orders</dt>
              <dd>{initial.orderCount}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="rounded-xl border border-[#e1e3e5] bg-white shadow-sm lg:col-span-2">
        <div className="border-b border-[#e1e3e5] px-4 py-3">
          <h2 className="text-sm font-semibold text-[#202223]">Delivery / shipping</h2>
        </div>
        <div className="space-y-3 p-4">
          <p className="text-xs text-[#6d7175]">
            Fix mistakes here before issuing or sending an invoice. Open orders can be updated to
            match.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="block text-sm md:col-span-2">
              Address line 1
              <input
                required
                className={inputClass}
                value={address.line1}
                onChange={(e) => setAddr("line1", e.target.value)}
              />
            </label>
            <label className="block text-sm md:col-span-2">
              Address line 2
              <input
                className={inputClass}
                value={address.line2 ?? ""}
                onChange={(e) => setAddr("line2", e.target.value)}
              />
            </label>
            <label className="block text-sm">
              Unit / complex
              <input
                className={inputClass}
                value={address.unitNumber ?? ""}
                onChange={(e) => setAddr("unitNumber", e.target.value)}
              />
            </label>
            <label className="block text-sm">
              City
              <input
                required
                className={inputClass}
                value={address.city}
                onChange={(e) => setAddr("city", e.target.value)}
              />
            </label>
            <label className="block text-sm">
              Province
              <input
                required
                className={inputClass}
                value={address.province}
                onChange={(e) => setAddr("province", e.target.value)}
              />
            </label>
            <label className="block text-sm">
              Postal code
              <input
                required
                className={inputClass}
                value={address.postalCode}
                onChange={(e) => setAddr("postalCode", e.target.value)}
              />
            </label>
            <label className="block text-sm">
              Country
              <input
                className={inputClass}
                value={address.country}
                onChange={(e) => setAddr("country", e.target.value)}
              />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={syncOpenOrders}
              onChange={(e) => setSyncOpenOrders(e.target.checked)}
            />
            Also update open orders (and invoices that use them)
          </label>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 lg:col-span-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#08546C] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#064456] disabled:opacity-60"
        >
          {loading ? "Saving…" : "Save customer"}
        </button>
        {saved && <p className="text-sm text-emerald-700">Saved.</p>}
        {error && <p className="text-sm text-red-700">{error}</p>}
      </div>
    </form>
  );
}

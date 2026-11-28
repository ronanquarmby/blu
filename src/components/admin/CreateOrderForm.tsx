"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/config/store";
import { parseZarToMinor } from "@/lib/admin/money";

type VariantOption = {
  id: string;
  title: string;
  sku: string;
  priceMinor: number;
  productTitle: string;
};

type Line = {
  key: string;
  variantId?: string;
  title: string;
  sku?: string;
  quantity: number;
  priceMinor: number;
  isCustom: boolean;
};

type AddressFields = {
  line1: string;
  line2: string;
  unitNumber: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
};

const emptyAddress = (): AddressFields => ({
  line1: "",
  line2: "",
  unitNumber: "",
  city: "",
  province: "",
  postalCode: "",
  country: "ZA",
});

function toAddressPayload(address: AddressFields) {
  return {
    line1: address.line1.trim(),
    line2: address.line2.trim() || null,
    unitNumber: address.unitNumber.trim() || null,
    city: address.city.trim(),
    province: address.province.trim(),
    postalCode: address.postalCode.trim(),
    country: address.country.trim() || "ZA",
  };
}

export function CreateOrderForm({ variants }: { variants: VariantOption[] }) {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [shipping, setShipping] = useState<AddressFields>(emptyAddress);
  const [billingDifferent, setBillingDifferent] = useState(false);
  const [billing, setBilling] = useState<AddressFields>(emptyAddress);
  const [companyName, setCompanyName] = useState("");
  const [vatNumber, setVatNumber] = useState("");
  const [channel, setChannel] = useState("ADMIN");
  const [note, setNote] = useState("");
  const [shippingMinor, setShippingMinor] = useState("0.00");
  const [discountMinor, setDiscountMinor] = useState("0.00");
  const [issueInvoice, setIssueInvoice] = useState(true);
  const [asDraft, setAsDraft] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [selectedVariant, setSelectedVariant] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const subtotal = useMemo(
    () => lines.reduce((s, l) => s + l.quantity * l.priceMinor, 0),
    [lines],
  );
  const total = Math.max(
    0,
    subtotal + parseZarToMinor(shippingMinor) - parseZarToMinor(discountMinor),
  );

  function setShip<K extends keyof AddressFields>(key: K, value: AddressFields[K]) {
    setShipping((prev) => ({ ...prev, [key]: value }));
  }

  function setBill<K extends keyof AddressFields>(key: K, value: AddressFields[K]) {
    setBilling((prev) => ({ ...prev, [key]: value }));
  }

  function addVariant() {
    const v = variants.find((x) => x.id === selectedVariant);
    if (!v) return;
    setLines((prev) => [
      ...prev,
      {
        key: `${v.id}-${Date.now()}`,
        variantId: v.id,
        title: `${v.productTitle} — ${v.title}`,
        sku: v.sku,
        quantity: 1,
        priceMinor: v.priceMinor,
        isCustom: false,
      },
    ]);
    setSelectedVariant("");
  }

  function addCustom() {
    setLines((prev) => [
      ...prev,
      {
        key: `custom-${Date.now()}`,
        title: "Custom item",
        quantity: 1,
        priceMinor: 0,
        isCustom: true,
      },
    ]);
  }

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const shippingAddress = toAddressPayload(shipping);
        const billingBase = billingDifferent
          ? toAddressPayload(billing)
          : shippingAddress;
        const billingAddress = {
          ...billingBase,
          firstName: firstName.trim() || null,
          lastName: lastName.trim() || null,
          companyName: companyName.trim() || null,
          vatNumber: vatNumber.trim() || null,
        };

        const res = await fetch("/api/admin/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email,
            phone: phone || null,
            channel,
            note: note || null,
            shippingMinor: parseZarToMinor(shippingMinor),
            discountMinor: parseZarToMinor(discountMinor),
            issueInvoice: !asDraft && issueInvoice,
            status: asDraft ? "DRAFT" : "PENDING_PAYMENT",
            shippingAddress,
            billingAddress,
            lines: lines.map((l) => ({
              variantId: l.variantId,
              title: l.title,
              sku: l.sku,
              quantity: l.quantity,
              priceMinor: l.priceMinor,
              isCustom: l.isCustom,
            })),
          }),
        });
        const data = await res.json();
        setLoading(false);
        if (!res.ok) {
          setError(data.error ?? "Could not create order");
          return;
        }
        router.push(`/admin/orders/${data.order.id}`);
        router.refresh();
      }}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="rounded-xl border border-[#e1e3e5] bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold">Customer</h2>
            <div className="grid gap-3 md:grid-cols-2">
              <label className="text-sm">
                Name
                <input
                  required
                  className={inputClass}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  autoComplete="given-name"
                />
              </label>
              <label className="text-sm">
                Surname
                <input
                  required
                  className={inputClass}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  autoComplete="family-name"
                />
              </label>
              <label className="text-sm">
                Email
                <input
                  required
                  type="email"
                  className={inputClass}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </label>
              <label className="text-sm">
                Phone
                <input
                  required
                  className={inputClass}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                />
              </label>
            </div>
          </section>

          <section className="rounded-xl border border-[#e1e3e5] bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold">Shipping address</h2>
            <AddressFieldsGrid address={shipping} onChange={setShip} required />
          </section>

          <section className="rounded-xl border border-[#e1e3e5] bg-white p-4">
            <h2 className="mb-1 text-sm font-semibold">Billing</h2>
            <p className="mb-3 text-xs text-[#6d7175]">
              Add company name and VAT for business invoices. Use a separate billing address when it
              differs from shipping.
            </p>
            <div className="mb-3 grid gap-3 md:grid-cols-2">
              <label className="text-sm">
                Company name
                <input
                  className={inputClass}
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Optional — for businesses"
                />
              </label>
              <label className="text-sm">
                VAT number
                <input
                  className={inputClass}
                  value={vatNumber}
                  onChange={(e) => setVatNumber(e.target.value)}
                  placeholder="Optional"
                />
              </label>
            </div>
            <label className="mb-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={billingDifferent}
                onChange={(e) => setBillingDifferent(e.target.checked)}
              />
              Billing address is different from shipping
            </label>
            {billingDifferent && (
              <AddressFieldsGrid address={billing} onChange={setBill} required />
            )}
          </section>

          <section className="rounded-xl border border-[#e1e3e5] bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold">Products</h2>
            <div className="mb-3 flex flex-wrap gap-2">
              <select
                className={`${inputClass} max-w-md`}
                value={selectedVariant}
                onChange={(e) => setSelectedVariant(e.target.value)}
              >
                <option value="">Select a variant…</option>
                {variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.productTitle} — {v.title} ({v.sku}) · {formatMoney(v.priceMinor)}
                  </option>
                ))}
              </select>
              <button type="button" onClick={addVariant} className={btnSecondary}>
                Add
              </button>
              <button type="button" onClick={addCustom} className={btnSecondary}>
                Custom item
              </button>
            </div>

            {lines.length === 0 ? (
              <p className="text-sm text-[#6d7175]">Add at least one line item.</p>
            ) : (
              <div className="space-y-2">
                {lines.map((line, idx) => (
                  <div
                    key={line.key}
                    className="grid gap-2 rounded-lg border border-[#e1e3e5] p-3 md:grid-cols-12"
                  >
                    <input
                      className={`${inputClass} md:col-span-5`}
                      value={line.title}
                      onChange={(e) =>
                        setLines((prev) =>
                          prev.map((l, i) => (i === idx ? { ...l, title: e.target.value } : l)),
                        )
                      }
                    />
                    <input
                      type="number"
                      min={1}
                      className={`${inputClass} md:col-span-2`}
                      value={line.quantity}
                      onChange={(e) =>
                        setLines((prev) =>
                          prev.map((l, i) =>
                            i === idx ? { ...l, quantity: Number(e.target.value) || 1 } : l,
                          ),
                        )
                      }
                    />
                    <input
                      className={`${inputClass} md:col-span-3`}
                      value={(line.priceMinor / 100).toFixed(2)}
                      onChange={(e) =>
                        setLines((prev) =>
                          prev.map((l, i) =>
                            i === idx
                              ? { ...l, priceMinor: parseZarToMinor(e.target.value) }
                              : l,
                          ),
                        )
                      }
                    />
                    <button
                      type="button"
                      className="md:col-span-2 text-sm text-red-700"
                      onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-xl border border-[#e1e3e5] bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold">Payment</h2>
            <label className="mb-3 block text-sm">
              Channel
              <select
                className={inputClass}
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
              >
                <option value="ADMIN">Admin</option>
                <option value="PHONE">Phone</option>
                <option value="SHOWROOM">Showroom</option>
                <option value="OTHER">Other</option>
              </select>
            </label>
            <label className="mb-3 block text-sm">
              Shipping (ZAR)
              <input
                className={inputClass}
                value={shippingMinor}
                onChange={(e) => setShippingMinor(e.target.value)}
              />
            </label>
            <label className="mb-3 block text-sm">
              Discount (ZAR)
              <input
                className={inputClass}
                value={discountMinor}
                onChange={(e) => setDiscountMinor(e.target.value)}
              />
            </label>
            <label className="mb-2 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={asDraft}
                onChange={(e) => setAsDraft(e.target.checked)}
              />
              Save as draft
            </label>
            <label className="mb-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={issueInvoice}
                disabled={asDraft}
                onChange={(e) => setIssueInvoice(e.target.checked)}
              />
              Issue invoice
            </label>
            <label className="block text-sm">
              Note
              <textarea
                className={`${inputClass} min-h-20`}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <div className="mt-4 space-y-1 border-t border-[#e1e3e5] pt-3 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatMoney(subtotal)}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(total)}</span>
              </div>
            </div>
          </section>
          {error && <p className="text-sm text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={loading || lines.length === 0}
            className="w-full rounded-lg bg-[#08546C] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#064456] disabled:opacity-60"
          >
            {loading ? "Creating…" : asDraft ? "Save draft" : "Create order"}
          </button>
        </div>
      </div>
    </form>
  );
}

function AddressFieldsGrid({
  address,
  onChange,
  required,
}: {
  address: AddressFields;
  onChange: <K extends keyof AddressFields>(key: K, value: AddressFields[K]) => void;
  required?: boolean;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <label className="text-sm md:col-span-2">
        Address line 1
        <input
          required={required}
          className={inputClass}
          value={address.line1}
          onChange={(e) => onChange("line1", e.target.value)}
        />
      </label>
      <label className="text-sm md:col-span-2">
        Address line 2
        <input
          className={inputClass}
          value={address.line2}
          onChange={(e) => onChange("line2", e.target.value)}
        />
      </label>
      <label className="text-sm">
        Unit / complex
        <input
          className={inputClass}
          value={address.unitNumber}
          onChange={(e) => onChange("unitNumber", e.target.value)}
        />
      </label>
      <label className="text-sm">
        City
        <input
          required={required}
          className={inputClass}
          value={address.city}
          onChange={(e) => onChange("city", e.target.value)}
        />
      </label>
      <label className="text-sm">
        Province
        <input
          required={required}
          className={inputClass}
          value={address.province}
          onChange={(e) => onChange("province", e.target.value)}
        />
      </label>
      <label className="text-sm">
        Postal code
        <input
          required={required}
          className={inputClass}
          value={address.postalCode}
          onChange={(e) => onChange("postalCode", e.target.value)}
        />
      </label>
      <label className="text-sm">
        Country
        <input
          required={required}
          className={inputClass}
          value={address.country}
          onChange={(e) => onChange("country", e.target.value)}
        />
      </label>
    </div>
  );
}

const inputClass =
  "mt-1 w-full rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm text-[#202223]";
const btnSecondary =
  "rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm hover:bg-[#f6f6f7]";

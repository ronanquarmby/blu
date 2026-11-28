"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { zarFromMinor } from "@/lib/admin/money";

type ProductFormProps = {
  mode: "create" | "edit";
  productId?: string;
  initial?: {
    title: string;
    handle: string;
    status: string;
    description: string;
    shortDescription: string;
    category: string;
    family: string;
    seoTitle: string;
    seoDescription: string;
    variant?: {
      id?: string;
      title: string;
      sku: string;
      priceMinor: number;
      availableForSale: boolean;
      inventoryAvailable: number;
    };
  };
};

export function ProductForm({ mode, productId, initial }: ProductFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [handle, setHandle] = useState(initial?.handle ?? "");
  const [status, setStatus] = useState(initial?.status ?? "DRAFT");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? "");
  const [category, setCategory] = useState(initial?.category ?? "water-systems");
  const [family, setFamily] = useState(initial?.family ?? "");
  const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(initial?.seoDescription ?? "");
  const [sku, setSku] = useState(initial?.variant?.sku ?? "");
  const [variantTitle, setVariantTitle] = useState(initial?.variant?.title ?? "Default");
  const [price, setPrice] = useState(
    initial?.variant ? zarFromMinor(initial.variant.priceMinor) : "0.00",
  );
  const [inventory, setInventory] = useState(String(initial?.variant?.inventoryAvailable ?? 0));
  const [availableForSale, setAvailableForSale] = useState(
    initial?.variant?.availableForSale ?? true,
  );

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        const payload = {
          title,
          handle: handle || undefined,
          status,
          description,
          shortDescription,
          category,
          family,
          seoTitle,
          seoDescription,
          variant: {
            id: initial?.variant?.id,
            title: variantTitle,
            sku,
            price,
            inventoryAvailable: Number(inventory) || 0,
            availableForSale,
          },
        };
        const res = await fetch(
          mode === "create" ? "/api/admin/products" : `/api/admin/products/${productId}`,
          {
            method: mode === "create" ? "POST" : "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          },
        );
        const data = await res.json();
        setLoading(false);
        if (!res.ok) {
          setError(data.error ?? "Save failed");
          return;
        }
        router.push(`/admin/products/${data.product.id}`);
        router.refresh();
      }}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Field label="Title">
            <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} required />
          </Field>
          <Field label="Handle">
            <input
              className={inputClass}
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              placeholder="auto-from-title"
            />
          </Field>
          <Field label="Description">
            <textarea
              className={`${inputClass} min-h-28`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <Field label="Short description">
            <textarea
              className={`${inputClass} min-h-20`}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
            />
          </Field>
        </div>

        <div className="space-y-4">
          <Field label="Status">
            <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </Field>
          <Field label="Category">
            <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="water-systems">Water systems</option>
              <option value="dehumidifiers">Dehumidifiers</option>
              <option value="filters">Filters</option>
              <option value="taps">Taps</option>
            </select>
          </Field>
          <Field label="Family">
            <input className={inputClass} value={family} onChange={(e) => setFamily(e.target.value)} />
          </Field>
          <Field label="SEO title">
            <input className={inputClass} value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
          </Field>
          <Field label="SEO description">
            <textarea
              className={`${inputClass} min-h-20`}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className="rounded-xl border border-[#e1e3e5] bg-white p-4">
        <h3 className="mb-3 text-sm font-semibold">Variant & inventory</h3>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <Field label="Variant title">
            <input className={inputClass} value={variantTitle} onChange={(e) => setVariantTitle(e.target.value)} />
          </Field>
          <Field label="SKU">
            <input className={inputClass} value={sku} onChange={(e) => setSku(e.target.value)} required />
          </Field>
          <Field label="Price (ZAR)">
            <input className={inputClass} value={price} onChange={(e) => setPrice(e.target.value)} required />
          </Field>
          <Field label="Available stock">
            <input
              className={inputClass}
              type="number"
              min={0}
              value={inventory}
              onChange={(e) => setInventory(e.target.value)}
            />
          </Field>
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={availableForSale}
            onChange={(e) => setAvailableForSale(e.target.checked)}
          />
          Available for sale
        </label>
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-[#08546C] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#064456] disabled:opacity-60"
      >
        {loading ? "Saving…" : mode === "create" ? "Create product" : "Save changes"}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-[#6d7175]">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm text-[#202223]";

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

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
    variants?: VariantDraft[];
  };
};

type VariantDraft = {
  id?: string;
  title: string;
  sku: string;
  price: string;
  inventoryAvailable: string;
  availableForSale: boolean;
};

function blankVariant(): VariantDraft {
  return {
    title: "",
    sku: "",
    price: "0.00",
    inventoryAvailable: "0",
    availableForSale: true,
  };
}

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
  const [variants, setVariants] = useState<VariantDraft[]>(
    initial?.variants?.length ? initial.variants : [blankVariant()],
  );
  const [removedVariantIds, setRemovedVariantIds] = useState<string[]>([]);

  function updateVariant(index: number, patch: Partial<VariantDraft>) {
    setVariants((current) =>
      current.map((variant, itemIndex) => (itemIndex === index ? { ...variant, ...patch } : variant)),
    );
  }

  useEffect(() => {
    const incoming = initial?.variants;
    if (!incoming?.length) return;
    setVariants((current) => {
      let changed = false;
      const next = current.map((row) => {
        if (row.id) return row;
        const match = incoming.find(
          (item) => item.id && item.sku.trim().toLowerCase() === row.sku.trim().toLowerCase(),
        );
        if (!match?.id) return row;
        changed = true;
        return { ...row, id: match.id };
      });
      return changed ? next : current;
    });
  }, [initial]);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        const skuKeys = variants.map((variant) => variant.sku.trim().toLowerCase()).filter(Boolean);
        const duplicateSku = skuKeys.find((sku, index) => skuKeys.indexOf(sku) !== index);
        if (duplicateSku) {
          const label = variants.find((variant) => variant.sku.trim().toLowerCase() === duplicateSku)?.sku.trim();
          setError(`SKU “${label}” is listed twice. Each finish needs its own SKU.`);
          setLoading(false);
          return;
        }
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
          variants: variants.map((variant) => ({
            ...variant,
            inventoryAvailable: Number(variant.inventoryAvailable) || 0,
          })),
          removedVariantIds,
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
        if (Array.isArray(data.product?.variants)) {
          setVariants((current) =>
            current.map((row) => {
              const saved = data.product.variants.find(
                (variant: { id: string; sku: string }) =>
                  variant.sku.trim().toLowerCase() === row.sku.trim().toLowerCase(),
              );
              return saved ? { ...row, id: saved.id } : row;
            }),
          );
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

      <div className="space-y-3 rounded-xl border border-[#e1e3e5] bg-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">Variants</h3>
            <p className="mt-1 text-xs text-[#6d7175]">
              One listing, several choices. Example: Blu Smart Tap in Black and Stainless Steel, each
              with its own price. Assign photos to a variant in the images section above.
            </p>
          </div>
          <button
            type="button"
            className="cursor-pointer rounded-lg border border-[#c9cccf] px-3 py-1.5 text-sm hover:bg-[#f6f6f7]"
            onClick={() => setVariants((current) => [...current, blankVariant()])}
          >
            Add variant
          </button>
        </div>
        {variants.map((variant, index) => (
          <div key={variant.id ?? `new-${index}`} className="rounded-lg border border-[#e1e3e5] p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#6d7175]">
                Variant {index + 1}
              </p>
              {variants.length > 1 && (
                <button
                  type="button"
                  className="cursor-pointer text-xs text-red-700 hover:underline"
                  onClick={() => {
                    if (variant.id) setRemovedVariantIds((current) => [...current, variant.id!]);
                    setVariants((current) => current.filter((_, itemIndex) => itemIndex !== index));
                  }}
                >
                  Remove
                </button>
              )}
            </div>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <Field label="Name">
                <input
                  className={inputClass}
                  value={variant.title}
                  placeholder="Black"
                  onChange={(e) => updateVariant(index, { title: e.target.value })}
                  required
                />
              </Field>
              <Field label="SKU">
                <input
                  className={inputClass}
                  value={variant.sku}
                  autoComplete="off"
                  onChange={(e) => updateVariant(index, { sku: e.target.value })}
                  required
                />
              </Field>
              <Field label="Price (ZAR)">
                <input
                  className={inputClass}
                  value={variant.price}
                  onChange={(e) => updateVariant(index, { price: e.target.value })}
                  required
                />
              </Field>
              <Field label="Available stock">
                <input
                  className={inputClass}
                  type="number"
                  min={0}
                  value={variant.inventoryAvailable}
                  onChange={(e) => updateVariant(index, { inventoryAvailable: e.target.value })}
                />
              </Field>
            </div>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={variant.availableForSale}
                onChange={(e) => updateVariant(index, { availableForSale: e.target.checked })}
              />
              Available for sale
            </label>
          </div>
        ))}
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

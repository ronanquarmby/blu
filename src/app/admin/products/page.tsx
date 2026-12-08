import Link from "next/link";
import { ProductStatus } from "@prisma/client";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { listProducts } from "@/lib/products/service";
import { formatMoney } from "@/lib/config/store";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ProductListActions } from "@/components/admin/ProductListActions";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  await requireStaffOrRedirect();
  const { q, status: statusParam } = await searchParams;
  const statusFilter =
    statusParam === "ACTIVE" || statusParam === "DRAFT" || statusParam === "ARCHIVED"
      ? (statusParam as ProductStatus)
      : undefined;
  const products = await listProducts({ q, status: statusFilter, lean: true });

  const tabs = [
    { href: "/admin/products", label: "All", status: undefined as string | undefined },
    { href: "/admin/products?status=ACTIVE", label: "Active", status: "ACTIVE" },
    { href: "/admin/products?status=DRAFT", label: "Draft", status: "DRAFT" },
    { href: "/admin/products?status=ARCHIVED", label: "Archived", status: "ARCHIVED" },
  ];

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Products"
        description="Catalogue, variants and inventory. Archive to hide from the storefront, or delete permanently when there is no order history."
        actions={
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-[#08546C] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#064456]"
          >
            Add product
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2 text-sm">
          {tabs.map((tab) => {
            const active =
              (!statusFilter && tab.label === "All") || statusFilter === tab.status;
            const href = q
              ? tab.status
                ? `${tab.href}&q=${encodeURIComponent(q)}`
                : `/admin/products?q=${encodeURIComponent(q)}`
              : tab.href;
            return (
              <Link
                key={tab.label}
                href={href}
                className={`rounded-lg px-3 py-1.5 ${
                  active
                    ? "bg-[#08546C] text-white"
                    : "border border-[#c9cccf] bg-white text-[#202223] hover:bg-[#f6f6f7]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        <form className="ml-auto flex gap-2">
          {statusFilter ? <input type="hidden" name="status" value={statusFilter} /> : null}
          <input
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search title, handle or SKU"
            className="w-full max-w-md rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm">
            Search
          </button>
        </form>
      </div>

      <AdminCard>
        {products.length === 0 ? (
          <p className="text-sm text-[#6d7175]">No products match this view.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-[#6d7175]">
                <tr>
                  <th className="pb-2 font-medium">Product</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Inventory</th>
                  <th className="pb-2 font-medium text-right">Price</th>
                  <th className="pb-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e3e5]">
                {products.map((p) => {
                  const variant = p.variants[0];
                  const prices = p.variants.map((item) => item.priceMinor);
                  const minPrice = prices.length ? Math.min(...prices) : null;
                  const maxPrice = prices.length ? Math.max(...prices) : null;
                  const thumb = p.media[0]?.url ?? null;
                  const stock = p.variants.reduce(
                    (sum, v) => sum + v.inventory.reduce((s, i) => s + i.available, 0),
                    0,
                  );
                  return (
                    <tr key={p.id} className={p.status === "ARCHIVED" ? "bg-[#fafafa]" : undefined}>
                      <td className="py-3">
                        <Link
                          href={`/admin/products/${p.id}`}
                          className="flex items-center gap-3 text-[#08546C] hover:underline"
                        >
                          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#e1e3e5] bg-[#f6f6f7]">
                            {thumb ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={thumb}
                                alt=""
                                className="h-full w-full object-contain p-1"
                              />
                            ) : (
                              <span className="flex h-full items-center justify-center text-[10px] text-[#6d7175]">
                                No img
                              </span>
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-medium">{p.title}</span>
                            <span className="block text-xs text-[#6d7175] no-underline">
                              {p.variants.length > 1
                                ? `${p.variants.length} variants`
                                : (variant?.sku ?? p.handle)}
                            </span>
                          </span>
                        </Link>
                      </td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs capitalize ${
                            p.status === "ACTIVE"
                              ? "bg-[#eaf5f0] text-[#0d6b45]"
                              : p.status === "ARCHIVED"
                                ? "bg-[#f1f2f4] text-[#6d7175]"
                                : "bg-[#fff4e5] text-[#8a6116]"
                          }`}
                        >
                          {p.status.toLowerCase()}
                        </span>
                      </td>
                      <td className="py-3 tabular-nums">{stock}</td>
                      <td className="py-3 text-right tabular-nums">
                        {minPrice === null
                          ? "—"
                          : minPrice === maxPrice
                            ? formatMoney(minPrice)
                            : `${formatMoney(minPrice)} – ${formatMoney(maxPrice!)}`}
                      </td>
                      <td className="py-3 text-right">
                        <ProductListActions
                          productId={p.id}
                          status={p.status}
                          title={p.title}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}

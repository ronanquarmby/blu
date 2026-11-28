import Link from "next/link";
import { formatMoney } from "@/lib/config/store";
import type { Product } from "@/lib/types/product";

export function ComparisonTable({
  products,
  rows,
}: {
  products: Product[];
  rows: { key: string; label: string; render: (p: Product) => string }[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-blu-border">
            <th className="py-3 pr-4 font-medium text-blu-muted">Compare</th>
            {products.map((p) => (
              <th key={p.id} className="py-3 px-4 font-display text-lg text-blu-deep">
                <Link href={`/products/${p.slug}`} className="hover:text-blu-teal">
                  {p.shortName}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-blu-border/70">
              <th className="py-3 pr-4 font-normal text-blu-muted">{row.label}</th>
              {products.map((p) => (
                <td key={p.id} className="py-3 px-4 text-blu-deep">
                  {row.render(p)}
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <th className="py-3 pr-4 font-normal text-blu-muted">Price</th>
            {products.map((p) => (
              <td key={p.id} className="py-3 px-4 tabular-nums">
                {formatMoney(p.priceMinor)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

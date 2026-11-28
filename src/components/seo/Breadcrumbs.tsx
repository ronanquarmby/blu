import Link from "next/link";
import type { Crumb } from "@/lib/seo/schema";

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-blu-muted">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.name}-${index}`} className="flex items-center gap-2">
              {index > 0 && (
                <span aria-hidden className="text-blu-deep/30">
                  /
                </span>
              )}
              {item.href && !last ? (
                <Link href={item.href} className="hover:text-blu-deep">
                  {item.name}
                </Link>
              ) : (
                <span className={last ? "text-blu-deep" : undefined} aria-current={last ? "page" : undefined}>
                  {item.name}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

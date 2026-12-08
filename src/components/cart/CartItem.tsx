"use client";

import Link from "next/link";
import { formatMoney } from "@/lib/config/store";
import type { ValidatedCartLine } from "@/lib/cart/types";
import { PlaceholderMedia } from "@/components/media/PlaceholderMedia";
import { QuantitySelector } from "@/components/commerce/QuantitySelector";
import { useCart } from "./CartProvider";

export function CartItem({ line }: { line: ValidatedCartLine }) {
  const { setQuantity, removeLine, setLineAddons, catalogue } = useCart();
  const product = catalogue.find((p) => p.id === line.productId);

  function removeAddon(addonProductId: string) {
    setLineAddons(
      line.id,
      line.addons.filter((a) => a.productId !== addonProductId).map((a) => a.productId),
    );
  }

  return (
    <article className="flex gap-4 px-2 py-4 sm:px-3">
      <Link
        href={`/products/${line.productSlug}`}
        className="h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-white/40"
      >
        <PlaceholderMedia
          src={line.imageUrl || product?.media.primary}
          alt={line.productName}
        />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/products/${line.productSlug}`} className="font-medium text-blu-deep">
              {line.productName}
            </Link>
            {line.addons.length > 0 ? (
              <ul className="mt-1.5 space-y-1">
                {line.addons.map((addon) => {
                  const a = catalogue.find((p) => p.id === addon.productId);
                  const name = a?.shortName || a?.name || addon.productId;
                  return (
                    <li
                      key={addon.productId}
                      className="flex items-center justify-between gap-2 text-sm text-blu-muted"
                    >
                      <span className="min-w-0 truncate">
                        + {name} × {addon.quantity}
                      </span>
                      <button
                        type="button"
                        className="shrink-0 text-xs text-blu-muted underline-offset-2 hover:text-blu-deep hover:underline"
                        onClick={() => removeAddon(addon.productId)}
                        aria-label={`Remove ${name}`}
                      >
                        Remove
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
          <p className="whitespace-nowrap text-sm tabular-nums">
            {formatMoney(line.lineTotalMinor)}
          </p>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <QuantitySelector
            value={line.quantity}
            onChange={(qty) => setQuantity(line.id, qty)}
          />
          <button
            type="button"
            className="text-sm text-blu-muted hover:text-blu-deep"
            onClick={() => removeLine(line.id)}
          >
            Remove all
          </button>
        </div>
      </div>
    </article>
  );
}

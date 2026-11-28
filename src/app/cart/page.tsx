"use client";

import Link from "next/link";
import { CartItem } from "@/components/cart/CartItem";
import { CartSummary } from "@/components/cart/CartSummary";
import { useCart } from "@/components/cart/CartProvider";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { frostedPanelCls } from "@/components/ui/FrostedSelect";
import { SectionContainer } from "@/components/ui/SectionContainer";

export default function CartPage() {
  const { validated } = useCart();

  return (
    <div className="pb-24 pt-36 md:pb-28 md:pt-44">
      <SectionContainer>
        <h1 className="font-display text-4xl text-blu-deep">Your cart</h1>
        {validated.lines.length === 0 ? (
          <div className={`mt-12 max-w-md p-6 ${frostedPanelCls}`}>
            <p className="text-blu-muted">Your cart is empty.</p>
            <PrimaryButton href="/shop" className="mt-6">
              Continue shopping
            </PrimaryButton>
          </div>
        ) : (
          <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_0.8fr]">
            <div className={`divide-y divide-blu-deep/10 p-2 sm:p-4 ${frostedPanelCls}`}>
              {validated.lines.map((line) => (
                <CartItem key={line.id} line={line} />
              ))}
              <div className="px-2 py-4 sm:px-3">
                <Link href="/shop" className="inline-block text-sm text-blu-teal hover:underline">
                  Continue shopping
                </Link>
              </div>
            </div>
            <aside className={`h-fit p-6 ${frostedPanelCls}`}>
              <h2 className="font-display text-xl text-blu-deep">Summary</h2>
              <div className="mt-4">
                <CartSummary cart={validated} />
              </div>
              <PrimaryButton href="/checkout" className="mt-6 w-full">
                Checkout
              </PrimaryButton>
            </aside>
          </div>
        )}
      </SectionContainer>
    </div>
  );
}

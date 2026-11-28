import type { Metadata } from "next";
import Link from "next/link";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { formatMoney } from "@/lib/config/store";
import { getOrder } from "@/lib/orders/store";

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ order?: string; payment?: string }> };

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const params = await searchParams;
  const order = params.order ? getOrder(params.order) : null;

  return (
    <div className="pt-28 pb-20">
      <SectionContainer>
        <p className="text-xs uppercase tracking-[0.18em] text-blu-teal">Thank you</p>
        <h1 className="mt-3 font-display text-4xl text-blu-deep">Order confirmed</h1>
        {order ? (
          <div className="mt-8 max-w-xl space-y-4 text-blu-muted">
            <p>
              Reference: <strong className="text-blu-deep">{order.reference}</strong>
            </p>
            <p>
              Status: <span className="capitalize text-blu-deep">{order.status.replace("_", " ")}</span>
            </p>
            <p>Total: {formatMoney(order.totalMinor)}</p>
            <p>
              A confirmation email integration is prepared but requires SMTP / ESP credentials before
              production.
            </p>
            {params.payment && (
              <p className="text-sm">Payment reference: {params.payment}</p>
            )}
          </div>
        ) : (
          <p className="mt-8 text-blu-muted">
            We could not load this order in the local store. If you just completed checkout, keep your
            confirmation email once email delivery is configured.
          </p>
        )}
        <div className="mt-10 flex flex-wrap gap-3">
          <PrimaryButton href="/shop">Continue shopping</PrimaryButton>
          <Link href="/contact" className="text-sm text-blu-teal self-center">
            Need help?
          </Link>
        </div>
      </SectionContainer>
    </div>
  );
}

import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { SectionContainer } from "@/components/ui/SectionContainer";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="pb-24 pt-36 md:pb-28 md:pt-44">
      <SectionContainer>
        <h1 className="font-display text-4xl text-blu-deep">Checkout</h1>
        <p className="mt-3 max-w-xl text-blu-muted">
          Sign in, create an account, or continue as a guest. Prices are validated server-side.
          Live payment credentials are configured separately.
        </p>
        <div className="mt-10">
          <CheckoutForm />
        </div>
      </SectionContainer>
    </div>
  );
}

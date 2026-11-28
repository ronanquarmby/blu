import type { Metadata } from "next";
import { ManualsGrid } from "@/components/content/ManualsGrid";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { getSellableDevices } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Manuals",
  description: "Download product manuals and guides for Blu water systems and dehumidifiers.",
};

export const dynamic = "force-dynamic";

export default async function ManualsPage() {
  const products = await getSellableDevices();

  return (
    <div className="bg-[#F4F7FA] pb-24 pt-36 md:pb-28 md:pt-44">
      <SectionContainer wide>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-blu-muted">
            Support
          </p>
          <h1 className="mt-3 font-display text-4xl text-blu-deep md:text-5xl">Manuals</h1>
          <p className="mx-auto mt-4 max-w-xl text-blu-muted">
            Find the guide for your Blu model. PDF manuals will appear here as they are published
            for each product.
          </p>
        </div>

        <div className="mt-12 md:mt-14">
          <ManualsGrid products={products} />
        </div>
      </SectionContainer>
    </div>
  );
}

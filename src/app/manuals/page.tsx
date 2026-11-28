import { ManualsGrid } from "@/components/content/ManualsGrid";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { getSellableDevices } from "@/lib/catalogue";
import { seo } from "@/lib/seo/metadata";
import { breadcrumbSchema, graph } from "@/lib/seo/schema";

export const metadata = seo.manuals;

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Manuals", href: "/manuals" },
];

export const revalidate = 120;

export default async function ManualsPage() {
  const products = await getSellableDevices();

  return (
    <div className="bg-[#F4F7FA] pb-24 pt-36 md:pb-28 md:pt-44">
      <JsonLd data={graph(breadcrumbSchema(crumbs))} />
      <SectionContainer wide>
        <div className="mx-auto mb-8 flex max-w-3xl justify-center">
          <Breadcrumbs items={crumbs} />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-blu-muted">
            Support
          </p>
          <h1 className="mt-3 font-display text-4xl text-blu-deep md:text-5xl">
            Product manuals and guides
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-blu-muted">
            Find the guide for your Blu under-sink water system, dehumidifier or RO filter. PDF
            manuals appear here as they are published for each model.
          </p>
        </div>

        <div className="mt-12 md:mt-14">
          <ManualsGrid products={products} />
        </div>
      </SectionContainer>
    </div>
  );
}

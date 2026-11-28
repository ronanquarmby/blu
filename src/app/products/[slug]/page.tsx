import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FAQAccordion } from "@/components/content/FAQAccordion";
import { ProductCard } from "@/components/commerce/ProductCard";
import { ProductGallery } from "@/components/commerce/ProductGallery";
import { ProductPurchasePanel } from "@/components/commerce/ProductPurchasePanel";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { SectionContainer } from "@/components/ui/SectionContainer";
import type { Product } from "@/lib/types/product";
import { productCrumbs, productGraph } from "@/lib/seo/schema";
import {
  getAllProducts,
  getCompatibleAddons,
  getProductById,
  getProductBySlug,
} from "@/lib/catalogue";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 120;

export async function generateStaticParams() {
  try {
    const products = await getAllProducts();
    return products.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product" };
  const description = searchDescription(product);
  return {
    title: product.seo.title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: `${product.seo.title} | Blu`,
      description,
      url: `/products/${product.slug}`,
      ...(product.media.primary
        ? { images: [{ url: product.media.primary, alt: product.name }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.seo.title} | Blu`,
      description,
      ...(product.media.primary ? { images: [product.media.primary] } : {}),
    },
  };
}

function searchDescription(product: Product) {
  const seo = product.seo.description.trim();
  const short = product.shortDescription.trim();
  const base = /coming soon|photography/i.test(seo) && short ? short : seo || short || product.name;
  const withPlace = /south africa/i.test(base)
    ? base
    : `${base.replace(/\.+$/, "")}. Ships across South Africa.`;
  const text = withPlace.replace(/\s+/g, " ").trim();
  return text.length > 160 ? `${text.slice(0, 157).replace(/\s+\S*$/, "")}…` : text;
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const addons = (await getCompatibleAddons(product)).map((a) => a.product);
  const related = (
    await Promise.all(product.relatedProductIds.map((id) => getProductById(id)))
  ).filter((p): p is Product => Boolean(p));

  const shippingNote = /will be confirmed|before launch/i.test(product.shippingNote)
    ? "Nationwide South African delivery. Choose Standard or Express at checkout."
    : product.shippingNote;
  const warrantyNote = /will be published|placeholder/i.test(product.warrantyNote)
    ? "1-year limited warranty from the date of purchase against manufacturing defects under normal use."
    : product.warrantyNote;

  return (
    <div className="bg-[#F4F7FA] pb-24 pt-36 md:pb-28 md:pt-44">
      <JsonLd data={productGraph(product)} />

      <SectionContainer wide>
        <div className="mx-auto max-w-6xl">
          <Breadcrumbs items={productCrumbs(product)} />
          <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-stretch lg:gap-16 xl:gap-20">
            <ProductGallery images={product.media.gallery} productName={product.name} />
            <div className="flex h-full flex-col justify-start lg:pt-1">
              <ProductPurchasePanel product={product} compatibleAddons={addons} />
            </div>
          </div>
        </div>
      </SectionContainer>

      <SectionContainer wide className="mt-20 md:mt-28">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="font-display text-2xl text-blu-deep md:text-3xl">Benefits</h2>
            <ul className="mt-5 space-y-3 text-blu-muted">
              {product.benefits.map((b) => (
                <li key={b} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blu-teal" aria-hidden />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <h2 className="mt-12 font-display text-2xl text-blu-deep md:text-3xl">How it works</h2>
            <ol className="mt-5 list-decimal space-y-3 pl-5 text-blu-muted">
              {product.howItWorks.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="font-display text-2xl text-blu-deep md:text-3xl">Specifications</h2>
            <dl className="mt-5 divide-y divide-blu-border border-y border-blu-border">
              {product.specs.map((spec) => (
                <div key={spec.label} className="flex justify-between gap-4 py-3.5 text-sm">
                  <dt className="text-blu-muted">{spec.label}</dt>
                  <dd className="text-right text-blu-deep">
                    {spec.value}
                    {spec.pending ? " *" : ""}
                  </dd>
                </div>
              ))}
            </dl>
            {product.installation && (
              <>
                <h2 className="mt-12 font-display text-2xl text-blu-deep md:text-3xl">Installation</h2>
                <ul className="mt-5 space-y-3 text-blu-muted">
                  {product.installation.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blu-teal" aria-hidden />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="mt-10 space-y-3 rounded-2xl border border-blu-border/80 bg-white/70 p-5 text-sm text-blu-muted">
              <p>
                <strong className="text-blu-deep">Shipping:</strong> {shippingNote}
              </p>
              <p>
                <strong className="text-blu-deep">Warranty:</strong> {warrantyNote}
              </p>
            </div>
          </div>
        </div>
      </SectionContainer>

      {product.faq.length > 0 && (
        <SectionContainer wide className="mt-20 md:mt-28">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center font-display text-2xl text-blu-deep md:text-3xl">FAQ</h2>
            <div className="mt-8">
              <FAQAccordion items={product.faq} />
            </div>
          </div>
        </SectionContainer>
      )}

      {related.length > 0 && (
        <SectionContainer wide className="mt-20 md:mt-28">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs uppercase tracking-[0.18em] text-blu-muted">Continue exploring</p>
              <h2 className="mt-3 font-display text-2xl text-blu-deep md:text-3xl">Related products</h2>
              <p className="mt-3 text-blu-muted">
                Complementary Blu pieces chosen to complete this setup.
              </p>
            </div>
            <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </SectionContainer>
      )}
    </div>
  );
}

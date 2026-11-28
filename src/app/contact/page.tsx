import { ContactForm } from "@/components/content/ContactForm";
import { SupportContentCard, SupportPage } from "@/components/content/SupportPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageContent } from "@/lib/content/pages";
import { seo } from "@/lib/seo/metadata";
import { breadcrumbSchema, graph } from "@/lib/seo/schema";

export const metadata = seo.contact;

const crumbs = [
  { name: "Home", href: "/" },
  { name: "Contact", href: "/contact" },
];

export default function ContactPage() {
  return (
    <SupportPage title={pageContent.contact.title} intro={pageContent.contact.intro} crumbs={crumbs}>
      <JsonLd data={graph(breadcrumbSchema(crumbs))} />
      <div className="grid gap-6 md:gap-8">
        <SupportContentCard>
          <h2 className="font-display text-xl text-blu-deep">Send a message</h2>
          <p className="mt-2 text-sm text-blu-muted">
            Tell us how we can help — products, orders, installation questions or general
            enquiries. Messages are received by the Blu team in Johannesburg.
          </p>
          <div className="mt-6">
            <ContactForm />
          </div>
        </SupportContentCard>

        <SupportContentCard>
          <h2 className="font-display text-xl text-blu-deep">How to reach us</h2>
          <ul className="mt-4 space-y-4">
            {pageContent.contact.details.map((item) => (
              <li key={item.label} className="text-[0.95rem] leading-relaxed">
                <p className="text-xs uppercase tracking-[0.14em] text-blu-muted">{item.label}</p>
                <p className="mt-1 text-blu-deep">{item.value}</p>
              </li>
            ))}
          </ul>
        </SupportContentCard>
      </div>
    </SupportPage>
  );
}

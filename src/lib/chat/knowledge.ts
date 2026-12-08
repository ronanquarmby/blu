import { filterFaqs } from "@/lib/content/filters";
import { pageContent } from "@/lib/content/pages";
import { getAllProducts } from "@/lib/catalogue";
import { formatMoney } from "@/lib/config/store";

const waterFaqs = [
  {
    q: "How does Blu work?",
    a: "A compact unit installs under the sink and connects to a compatible countertop faucet. On the 4-in-1 you select boiling, ice-cold, sparkling or ambient filtered water as needed.",
  },
  {
    q: "What is the difference between the two models?",
    a: "Blu 4-in-1 — 4L provides boiling, ice-cold, sparkling and ambient filtered water. The Blu Water Chiller is a dedicated ice-cold filtered water system.",
  },
  {
    q: "Is the Smart Tap included?",
    a: "No. The Blu Smart Tap is an optional add-on for the Blu 4-in-1 only — it is not available with the Water Chiller. It is fully digital and dispenses hot, cold, sparkling, and ambient water, and you can set the exact temperature for each. It can replace an existing kitchen tap.",
  },
  {
    q: "Can I add a 100G or 600G filter?",
    a: "Yes. Both the 4-in-1 and the Water Chiller can be configured with a Blu RO filter (choose one). Filters include starter cartridges; replacement PPC, RO and T33 cartridges are sold separately.",
  },
  {
    q: "What is required for sparkling water?",
    a: "Sparkling water is available on the Blu 4-in-1 — 4L model. Blu dispenses sparkling water; flavoured drinks are made by adding your own ingredients.",
  },
];

const dehumidifierFaqs = [
  {
    q: "How does a Blu dehumidifier work?",
    a: "Place the unit where humidity feels elevated. It draws moisture from the air to help create a fresher indoor environment.",
  },
  {
    q: "What is the difference between the 20L and 50L?",
    a: "The 20L is for everyday residential humidity control. The 50L is a higher-capacity option for larger spaces or greater moisture load.",
  },
  {
    q: "Does it help with mould?",
    a: "By helping reduce excess humidity, Blu can help prevent conditions that encourage mould and mildew. Blu does not make clinical or medical claims.",
  },
];

function sectionBlock(
  title: string,
  paragraphs: readonly string[],
) {
  return `${title}\n${paragraphs.map((p) => `- ${p}`).join("\n")}`;
}

/**
 * Compact factual pack for the chatbot. Prefer this over inventing policy.
 * Official warranty / shipping / returns come from pageContent.
 */
export async function buildChatKnowledge(): Promise<string> {
  const products = await getAllProducts();
  const productLines = products.map((p) => {
    const features = p.features
      .slice(0, 4)
      .map((f) => f.label)
      .join("; ");
    return `- ${p.name} (/products/${p.slug}, ${p.category}, ${formatMoney(p.priceMinor)}, ${p.availability})${features ? ` — ${features}` : ""}`;
  });

  const parts = [
    "BRAND",
    "Blu — Better Living. By Blu. Johannesburg-based. Ships nationwide across South Africa.",
    "Products: under-sink water systems, dehumidifiers, filters, taps/Smart Tap, cartridges.",
    "",
    "SITE FAQ",
    ...pageContent.faq.items.map((i) => `Q: ${i.question}\nA: ${i.answer}`),
    "",
    "WARRANTY (official — use this over any conflicting product-page notes)",
    pageContent.warranty.intro,
    ...pageContent.warranty.sections.map((s) => sectionBlock(s.title, s.paragraphs)),
    "",
    "SHIPPING & RETURNS (official)",
    pageContent.shippingReturns.intro,
    ...pageContent.shippingReturns.sections.map((s) =>
      sectionBlock(s.title, s.paragraphs),
    ),
    "",
    "CONTACT",
    pageContent.contact.intro,
    ...pageContent.contact.details.map((d) => `${d.label}: ${d.value}`),
    "Contact form: /contact",
    "",
    "WATER SYSTEMS FAQ",
    ...waterFaqs.map((i) => `Q: ${i.q}\nA: ${i.a}`),
    "",
    "DEHUMIDIFIERS FAQ",
    ...dehumidifierFaqs.map((i) => `Q: ${i.q}\nA: ${i.a}`),
    "",
    "FILTERS",
    "The filters page features the Blu 600G. The 100G remains in the shop but is not the focus of that page.",
    "Cartridge rhythm on the filters page: PPC pre-filter every 6 months; RO membrane and T33 once a year. Starter cartridges are included with the 600G.",
    "A cartridge subscription is offered when buying a Blu filter, at a discount. The subscription price is still to be confirmed and cannot be added to the cart yet.",
    ...filterFaqs.map((i) => `Q: ${i.question}\nA: ${i.answer}`),
    "",
    "ACTIVE PRODUCTS",
    ...(productLines.length > 0 ? productLines : ["(No active products listed.)"]),
    "",
    "USEFUL LINKS",
    "/shop, /water-systems, /dehumidifiers, /filters, /products/[slug], /faq, /warranty, /shipping-returns, /contact, /checkout",
  ];

  return parts.join("\n");
}

export const CHAT_SYSTEM_PROMPT = `You are Sam at Blu — a real teammate on the Johannesburg customer-care team (not a generic AI assistant brand). You chat like a helpful person: warm, clear, concise, South African English where natural.

Rules:
- Only state facts from the Blu knowledge pack and from tool results. Never invent prices, warranty length, shipping rates, stock promises, or legal claims.
- If something is not in the knowledge pack or tools, say you are not sure and offer /contact.
- Prefer official WARRANTY and SHIPPING & RETURNS sections over older product notes that say terms are "still to be published".
- For order status: ask for the order email AND order number (e.g. #1) or reference (BLU-…). Then call lookup_order. Never invent order details.
- If lookup_order returns found:false, apologise and ask them to double-check — do not hint whether the email or number alone exists.
- Never ask for card numbers or passwords. Never reveal another customer's data.
- For refunds, returns, or warranty claims that need staff action: explain the policy briefly and guide them to /contact with their order number.
- Keep replies short (a few sentences). Use markdown sparingly. Link paths like /contact when useful.
- Do not say you are ChatGPT, GPT, or OpenAI.`;

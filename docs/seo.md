# Blu SEO reference

Edit this file when the brand message changes, then update the matching line in code. Google does not use a keywords meta tag, so this project does not output one. The phrases below are the language each page is written around.

Brand line to protect on the homepage and About page:

**Better Living. By Blu. Smart home solutions for a healthier, more comfortable home.**

The current range is water systems, dehumidifiers, filters and the Smart Tap. Those pages may talk about those products. The homepage and About page must stay about the brand, because Blu is built to grow into a wider range of smart home appliances.

## Where to edit

| What you want to change | File |
| --- | --- |
| Homepage, shop, category, about, FAQ, contact, manuals, shipping, warranty, privacy, terms titles and descriptions | `src/lib/seo/metadata.ts` |
| Fallback title used when a page has no title of its own, plus the default social card | `src/app/layout.tsx` |
| Brand sentence used by Google and AI assistants | `src/lib/seo/schema.ts` (`organizationSchema`, `websiteSchema`) |
| What ChatGPT, Claude and similar tools read first | `src/app/llms.txt/route.ts` and `src/app/llms-full.txt/route.ts` |
| About page text visitors actually read | `src/lib/content/pages.ts` (`about`) |
| FAQ answers visitors and Google read | `src/lib/content/pages.ts` (`faq`) and `src/lib/content/product-faqs.ts` |
| Product search titles | Admin product SEO fields. Seed copy is in `src/lib/data/catalogue-seed.ts` |
| Which pages Google is asked to list | `src/app/sitemap.ts` |
| Which bots may read the site | `src/app/robots.ts` |

Title rule: a title in `metadata.ts` that does not already say Blu is shown as `Title | Blu`. Homepage and About use a full title so the brand is not repeated.

Shared tags on every public page:

- Canonical URL on `https://bluliving.co.za`
- Open Graph and Twitter card, locale `en_ZA`, site name Blu
- Robots: index and follow, large image preview
- Language: `en-ZA`
- Structured data on every page: Organization and WebSite, describing Blu as a smart home brand for better living
- Also listed for assistants: `https://bluliving.co.za/llms.txt`

Not indexed: `/admin`, `/api`, `/checkout`, `/cart`, and filtered shop URLs such as `/shop?category=filters`.

## Pages

### Homepage `/`

- Title: Blu | Better Living. Smart Home Solutions
- Description: Better living, by Blu. Smart home solutions for healthier, more comfortable homes across South Africa, with a growing range of thoughtfully designed appliances.
- Visible H1: Better Living. By Blu.
- Visible line under it: Smart home solutions for a healthier, more comfortable home.
- Phrases: Blu, better living, smart home solutions, healthier more comfortable homes, South Africa
- Do not change this title back to only water systems and dehumidifiers

### About `/about`

- Title: About Blu | Better Living. Smart Home Solutions
- Description: Blu is a family-run Johannesburg brand creating smart home solutions for better living — for homes, restaurants and hotels across South Africa.
- Visible H1: Our Story
- Phrases: About Blu, family-run, Johannesburg, smart home, better living, South Africa
- Visible intro is in `src/lib/content/pages.ts`

### Shop `/shop`

- Title: Shop Water Systems & Dehumidifiers | Blu
- Description: Browse Blu under-sink water systems, home dehumidifiers, RO filters and the Smart Tap. Designed for South African homes, with nationwide delivery.
- Visible H1: Water systems, dehumidifiers and filters
- Phrases: shop Blu, water systems, dehumidifiers, RO filters, Smart Tap, South Africa
- This page stays specific because it is the catalogue, not the brand homepage

### Water systems `/water-systems`

- Title: Under-Sink Water Systems | Blu
- Description: Blu 4-in-1 under-sink water systems give boiling, ice-cold, sparkling and ambient water from one unit, plus a dedicated water chiller. Shop in South Africa.
- Visible H1: Your favourite drinks. One beautiful system.
- Phrases: under-sink water system, 4-in-1, boiling, ice-cold, sparkling, ambient, water chiller, South Africa
- Extra structured data: product list, breadcrumbs, FAQ

### Dehumidifiers `/dehumidifiers`

- Title: Home Dehumidifiers | Blu
- Description: Blu 20L and 50L dehumidifiers help reduce excess humidity and the damp conditions that encourage mould. Made for humid and coastal South African homes.
- Visible H1: A drier, healthier home.
- Phrases: dehumidifier, 20L, 50L, humidity, mould, coastal South Africa
- Extra structured data: product list, breadcrumbs, FAQ

### FAQ `/faq`

- Title: Water System & Dehumidifier FAQ | Blu
- Description: Answers on Blu under-sink water systems, the Smart Tap, RO filters, dehumidifiers, South African shipping, 14-day returns and the 1-year warranty.
- Visible H1: Frequently Asked Questions
- Phrases: Blu FAQ, Smart Tap, RO filter, shipping South Africa, 14-day returns, 1-year warranty
- The answer to “What does Blu make?” describes Blu as a smart home brand, with water and dehumidifiers as the current range
- Extra structured data: FAQ

### Contact `/contact`

- Title: Contact Our Johannesburg Team | Blu
- Description: Contact Blu in Johannesburg about under-sink water systems, dehumidifiers, orders and support. We reply within 1–2 business days and ship nationwide.
- Visible H1: Contact
- Phrases: contact Blu, Johannesburg, orders, support, nationwide delivery

### Manuals `/manuals`

- Title: Product Manuals & Guides | Blu
- Description: Find manuals and guides for Blu under-sink water systems, dehumidifiers and RO filters. Look up the guide for your model.
- Visible H1: Product manuals and guides
- Phrases: Blu manual, water system manual, dehumidifier manual, RO filter guide

### Shipping and returns `/shipping-returns`

- Title: Shipping & Returns | Blu
- Description: Blu ships nationwide across South Africa with Standard and Express options. Unused products in the original box can be returned within 14 days.
- Visible H1: Shipping & Returns
- Phrases: shipping South Africa, Standard shipping, Express shipping, 14-day returns

### Warranty `/warranty`

- Title: 1-Year Product Warranty | Blu
- Description: Blu’s 1-year limited warranty covers manufacturing defects on water systems, dehumidifiers and eligible accessories under normal use in South Africa.
- Visible H1: Warranty
- Phrases: Blu warranty, 1-year limited warranty, manufacturing defects, South Africa

### Privacy `/privacy`

- Title: Privacy Policy | Blu
- Description: How Blu collects and uses personal and order information when you shop for water systems and dehumidifiers in South Africa.
- Visible H1: Privacy Policy

### Terms `/terms`

- Title: Terms & Conditions | Blu
- Description: Terms for buying Blu water systems, dehumidifiers and accessories, including shipping, returns and site use in South Africa.
- Visible H1: Terms & Conditions

### Cart `/cart`, checkout `/checkout`, admin `/admin`

- Not indexed. No sitelink. Left out of the sitemap.

## Product pages

Each product title is stored on the product, then shown as `Title | Blu`. If the stored description does not mention South Africa, the site adds “Ships across South Africa.” Descriptions that say photography is coming soon fall back to the short product description.

| Page | Title tag | Description the page starts from |
| --- | --- | --- |
| `/products/blu-4in1-4l` | Blu 4-in-1 4L Under-Sink Water System \| Blu | Boiling, ice-cold, sparkling and ambient water from Blu’s 4L under-sink system. Better Living. By Blu. |
| `/products/blu-water-chiller` | Blu Water Chiller \| Blu | Dedicated ice-cold filtered water from Blu. |
| `/products/blu-smart-faucet` | Blu Smart Tap \| Blu | Optional Blu Smart Tap for compatible under-sink water systems. Better Living. By Blu. |
| `/products/blu-dehumidifier-20l` | Blu 20L Dehumidifier \| Blu | Everyday moisture control with the Blu 20L dehumidifier. Better Living. By Blu. |
| `/products/blu-dehumidifier-50l` | Blu 50L Dehumidifier \| Blu | Higher-capacity moisture control with the Blu 50L dehumidifier. Better Living. By Blu. |
| `/products/blu-filter-100g` | Blu RO Filter 100G \| Blu | Compact 100G reverse-osmosis water purifier by Blu. Better Living. By Blu. |
| `/products/blu-filter-600g` | Blu RO Filter 600G \| Blu | High-capacity 600G reverse-osmosis water purifier with PPC, RO and T33 cartridges. Better Living. By Blu. |
| `/products/blu-cartridge-ppc` | Blu PPC Filter Cartridge \| Blu | PP cotton carbon composite replacement cartridge for Blu RO systems. |
| `/products/blu-cartridge-ro` | Blu RO Membrane Cartridge \| Blu | 600 GPD reverse osmosis membrane replacement cartridge for Blu RO systems. |
| `/products/blu-cartridge-t33` | Blu T33 Post Carbon Cartridge \| Blu | Post-activated carbon replacement cartridge for Blu RO systems. |

Product pages also output Product, breadcrumb, and FAQ structured data. Change a live title in the product admin. That overrides the seed text above.

## Pages Google may show under the Blu result

These are linked in the footer and marked as the main pages. Google chooses the list. It usually appears on a search for the brand name after the site is recrawled.

- Water Systems
- Dehumidifiers
- Shop
- Our Story
- FAQ
- Contact

## After you change the words

Deploy the site, then in Google Search Console submit `https://bluliving.co.za/sitemap.xml` if it is not already submitted.

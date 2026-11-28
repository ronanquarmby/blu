# Blu implementation status

## Completed

- Next.js App Router storefront with Blu brand design system (Deep Blue / Teal / Pale Blue / Light Grey, Sora + Manrope)
- Lean RDE motion layer adapted from Ronan Design Engine primitives (`TextReveal`, `ImageReveal`, `ImageParallax`, `HoverLift`, reduced-motion support)
- Homepage cinematic sections (hero, water systems once, dehumidifiers once, compact benefits, footer)
- Shop with filters/sorting; water-systems and dehumidifiers category experiences
- Dynamic product pages with gallery zoom, specs, FAQ, related products, sticky purchase actions
- Structured catalogue: 3-in-1 4L, 2-in-1 2L, Smart Faucet accessory, 20L & 50L dehumidifiers
- Data-driven accessory compatibility (faucet not included by default)
- Cart drawer + `/cart` with localStorage persistence and server-side price validation
- Guest checkout, discount-code foundation, test payment provider, webhook stub, order references
- Admin foundation (`/admin`) for products/orders/content with env-based auth
- Content/legal pages with clearly marked editable placeholders
- Asset folders + central manifest (no AI product imagery)
- SEO: metadata, sitemap, robots, product JSON-LD
- Vitest coverage for cart validation and order idempotency/discounts

## Partially implemented

- Payment providers other than `test` (adapter stubs only)
- Order email confirmation (webhook hook only)
- Admin write/edit UI (catalogue is editable in code; admin is read/manage foundation)
- Persistent database (in-memory orders for local/dev)
- Shipping rate engine / VAT calculation (configurable hooks; rates unset)
- Newsletter/contact delivery backends
- Customer accounts / order history portal (guest checkout ready; accounts optional later)

## Remaining external integrations

- Merchant-approved payment gateway credentials (PayFast / Peach / Stripe / other)
- SMTP or ESP for order emails
- PostgreSQL/Supabase for products, customers, orders, inventory
- Real shipping carrier / rate tables
- Legal review for privacy, terms, warranty, returns

## Required environment variables

See `.env.example`:

- `NEXT_PUBLIC_SITE_URL`
- `PAYMENT_PROVIDER`, `PAYMENT_TEST_MODE`, optional provider secrets + `PAYMENT_WEBHOOK_SECRET`
- `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`
- Optional: `ORDER_EMAIL_WEBHOOK_URL`, database/Supabase keys

## Missing product details (do not invent)

- Final retail prices (current ZAR amounts are draft placeholders)
- Exact dimensions, energy, extraction ratings, noise, certifications
- Recommended room sizes for dehumidifiers
- Warranty duration/coverage
- Shipping prices and delivery windows
- Contact address/phone and social URLs
- Brand logo files
- Dedicated **2-in-1 2L** product photography (currently reusing 3-in-1 front/rear temporarily)
- Lifestyle / hero photography (kitchen + living space)

### Assets received and wired

- Smart Faucet profile + control panel
- 3-in-1 4L under-sink front + rear
- 20L dehumidifier
- 50L dehumidifier

## Production readiness blockers

1. Replace placeholder prices and specs with approved merchant data
2. Configure and verify live payment provider + webhook signatures
3. Persist orders/products in a real database
4. Publish legally reviewed policies and warranty text
5. Supply and wire real brand/product assets via the manifest
6. Configure email delivery and South African shipping/VAT rules
7. Harden admin auth (rotate secrets, consider SSO/role store)

## How to add real images and logos

1. Add files under `public/assets/brand|products|lifestyle`
2. Update `src` on the corresponding entries in `src/lib/assets/manifest.ts`
3. Optionally set product `media` ids in `src/lib/data/products.ts`
4. Rebuild/refresh — no layout rewrite required

## RDE audit notes

Inspected local `Documents/RDE` monorepo (packages: motion, design-tokens, components, experiences/blu, demo-blu). Blu production site intentionally vendors a minimal motion subset rather than coupling the commerce app to the RDE monorepo workspace, while preserving primitive names and reduced-motion behaviour for future RDE reintegration.

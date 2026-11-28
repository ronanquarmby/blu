# Blu Admin

Shopify-style commerce admin for catalogue, orders, invoices, checkouts, discounts, shipping and integrations.

## Quick start

```bash
npm run db:setup   # docker postgres + prisma db push + seed
npm run dev
```

Sign in at `/admin/login` with:

- Email: `admin@blu.local` (or `STAFF_OWNER_EMAIL`)
- Password: `change-me` (or `STAFF_OWNER_PASSWORD`)

## Storefront sync

Admin product edits (title, handle/slug, SEO, price, status, images) drive the live store.

- Customer URLs stay `/products/{handle}`
- Product images are managed on the product edit page (upload or attach `/assets/...` paths)
- First image = primary (shop cards, galleries, landings)

## Phases covered

| Area | Routes |
|------|--------|
| Home | `/admin` |
| Products / inventory / collections | `/admin/products`, `/admin/inventory`, `/admin/collections` |
| Orders + create + invoices | `/admin/orders`, `/admin/orders/new` |
| Abandoned checkouts | `/admin/checkouts` |
| Discounts | `/admin/discounts` |
| Customers | `/admin/customers` |
| Shipping | `/admin/settings/shipping` |
| Integrations | `/admin/settings/integrations` |
| Company / invoice entity | `/admin/settings/company` |

## Database & Supabase switch

Local Docker Postgres is the default (`DATABASE_URL` in `.env`).

To move to Supabase later:

1. Create a Supabase project and copy the Postgres connection string.
2. Replace `DATABASE_URL` only.
3. Set `STORAGE_DRIVER=supabase` when using Supabase Storage (optional).
4. Run `npx prisma db push` (or migrate) against the new host.
5. Re-run `npx prisma db seed` if you need the demo catalogue/staff user.

No application rewrite is required — Prisma + the shipping/payment adapters stay the same.

## Manual orders & invoices

Use **Create order** for phone / showroom / offline sales. Optionally issue an invoice number (`INV-00001` style). Mark paid via EFT/cash from the order detail page.

Fill **Settings → Company & invoices** with legal entity details before sending live invoice PDFs.

## Shipping providers

- `manual` — zone rates in admin (default)
- `bobgo` — stub behind `ShippingProvider`; enable under Integrations when credentials exist

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run db:up` | Start Postgres |
| `npm run db:push` | Sync schema |
| `npm run db:seed` | Seed staff + catalogue |
| `npm run db:studio` | Prisma Studio |

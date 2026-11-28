# Blu

**Better Living. By Blu.**

Premium e-commerce website for Blu water systems and home-comfort appliances — storefront, checkout, admin, and chatbot.

## Stack

- Next.js 15 App Router + React + TypeScript
- Tailwind CSS v4
- PostgreSQL via Prisma on **Supabase** (`DATABASE_URL` + `DIRECT_URL`)
- Framer Motion + RDE-inspired motion primitives
- OpenAI-powered storefront chatbot (optional until `OPENAI_API_KEY` is set)

## Prerequisites

- Node.js 20+
- npm
- A Supabase project (Blu: `bqypwwimyfosgixjhxgg`)

## First-time setup

```bash
npm install
cp .env.example .env
```

Edit `.env` at minimum:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Supabase transaction pooler (`:6543`, `pgbouncer=true`) |
| `DIRECT_URL` | Supabase session pooler (`:5432`) for push/migrate/seed |
| `SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `ADMIN_SESSION_SECRET` | Admin cookie signing |
| `STAFF_OWNER_EMAIL` / `STAFF_OWNER_PASSWORD` | Seeded admin login |
| `OPENAI_API_KEY` | Enables **Chat with Blu** (optional) |

Get the Prisma URLs from Supabase → **Connect** → **ORM** → **Prisma**, then replace `[YOUR-PASSWORD]`.

Then create the schema and seed catalogue/staff:

```bash
npm run db:setup
```

(`db:setup` = `prisma db push` → `prisma db seed`)

## Start after Cursor / machine restart

From the project root (`Documents/blu`):

```bash
npx prisma generate
npm run dev
```

No Docker Postgres is required — the app talks to Supabase over the network.

Open:

- Storefront: [http://localhost:3000](http://localhost:3000)
- Admin: [http://localhost:3000/admin](http://localhost:3000/admin)

There is **no separate backend process**. Admin, checkout, and the chatbot all run through `npm run dev` against Supabase Postgres.

### Chatbot

1. Set `OPENAI_API_KEY` in `.env` (optional `OPENAI_CHAT_MODEL=gpt-4o-mini`)
2. Restart `npm run dev`
3. Use **Chat with Blu** on the storefront (hidden on `/admin`)

Chat sessions/messages use the same Supabase database as orders — no separate chat store.

Without the key, chat returns a clear “not configured” response.

## Everyday commands

| Command | Description |
| --- | --- |
| `npm run db:push` | Apply Prisma schema to Supabase |
| `npm run db:seed` | Reseed products / staff / sample discount |
| `npm run db:setup` | Full DB bring-up: push + seed |
| `npm run db:studio` | Prisma Studio GUI |
| `npm run db:generate` | Regenerate Prisma client |
| `npm run dev` | Local Next.js (storefront + admin + APIs) |
| `npm run build` | Production build |
| `npm start` | Run production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest unit tests |

## Key routes

- `/` Homepage
- `/shop` Catalogue
- `/water-systems` / `/dehumidifiers` Category landings
- `/products/[slug]` Product detail
- `/cart` / `/checkout` / `/checkout/success`
- `/admin` Admin (staff login)
- Content: `/about` `/contact` `/faq` `/shipping-returns` `/warranty` `/privacy` `/terms`

## Admin login

Uses seeded staff from `.env` (defaults in `.env.example`):

- Email: `STAFF_OWNER_EMAIL`
- Password: `STAFF_OWNER_PASSWORD`

## Environment notes

- Prefer **`.env`** (loaded by Next.js and Prisma). `.env.example` is the template.
- Orders, discounts, checkouts, and chat transcripts all live in Supabase Postgres via Prisma.
- `docker-compose.yml` remains for optional local Postgres only — default workflow is Supabase.
- See `.env.example` for payments (Resend, PayFast/Peach/Stripe), storage, and chatbot keys.

## Assets

1. Drop files into `public/assets/...` (see `public/assets/ASSET_GUIDE.md`)
2. Set matching `src` values in `src/lib/assets/manifest.ts`
3. Leave unused ids as `null` — placeholders stay labelled

## Test checkout

With `PAYMENT_PROVIDER=test`, checkout completes without a real card. Live shipping rates and discounts use the database (e.g. seeded `BLUWELCOME`).

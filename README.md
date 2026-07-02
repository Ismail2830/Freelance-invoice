# ISM Invoice

A multi-tenant invoicing SaaS for Moroccan freelancers and small businesses — inspired by Zoho Invoice, adapted for Morocco: Moroccan TVA rates, legal identifiers (ICE/RC/IF/Patente/CNSS), MAD currency, and a fully bilingual French/Arabic interface with right-to-left support.

## Tech stack

- **Next.js 16** (App Router, Turbopack) + **TypeScript**
- **PostgreSQL** + **Prisma 7** (driver adapters, `prisma.config.ts`)
- **Auth.js v5** — two independent auth instances (staff vs. client portal)
- **Tailwind CSS** + **shadcn/ui**
- **Stripe** (per-organization, encrypted credentials) for online payments
- **Resend** for transactional email, **Vercel Blob** for receipt uploads
- **next-intl** for French/Arabic i18n and RTL
- **@react-pdf/renderer** for invoice/estimate PDFs

## Two kinds of users

| | Staff | Clients |
|---|---|---|
| Log in at | `/login` | `/portal/login` |
| See | Their organization's dashboard, invoices, clients, settings, etc. | Only their own invoices/estimates |
| Role model | `OWNER` / `ADMIN` / `STAFF` per organization | No roles — just view/pay/accept |

Staff and client-portal sessions are completely separate (different cookies, different Auth.js configs), so a browser can be logged into both at once without conflict.

---

## Getting started (local development)

**Prerequisites**: Node.js 20+, Docker Desktop.

```bash
git clone https://github.com/Ismail2830/Freelance-invoice.git
cd Freelance-invoice
npm install

# copy and fill in env vars (see table below)
cp .env.example .env

# start local Postgres
docker compose up -d

# create the database schema
npx prisma migrate dev

# start the app
npm run dev
```

Open [http://localhost:3000/fr](http://localhost:3000/fr) (or `/ar` for Arabic).

### Required environment variables

| Variable | Purpose | Required locally? |
|---|---|---|
| `DATABASE_URL` | Postgres connection string | Yes |
| `AUTH_SECRET` | Staff session signing key (`openssl rand -base64 32`) | Yes |
| `AUTH_URL` | Public app URL (`http://localhost:3000` locally) | Yes |
| `PORTAL_AUTH_SECRET` | Client-portal session signing key | Yes |
| `ENCRYPTION_KEY` | Encrypts stored Stripe secret keys at rest | Yes |
| `CRON_SECRET` | Bearer token protecting `/api/cron` | Yes |
| `RESEND_API_KEY` | Sends real emails (invites, reminders) | No — without it, emails just log to the console |
| `BLOB_READ_WRITE_TOKEN` | Enables expense receipt uploads | No — without it, upload shows a clear "not configured" message |

Stripe keys are **not** environment variables — each organization enters its own Stripe secret key and webhook secret in **Paramètres → Paiements**, encrypted at rest.

---

## Walkthrough: from zero to a paid invoice

This is the same path a real user follows.

### 1. Create your account
Go to `/register`. This creates your **Organization**, your staff **User** account (as `OWNER`), and seeds the five Moroccan TVA rates (20%, 14%, 10%, 7%, exonéré) automatically.

### 2. Fill in your company profile
**Paramètres → Entreprise**: legal name, address, and the Moroccan identifiers printed on every invoice/estimate PDF — **ICE**, **RC**, **IF**, **Patente**, **CNSS**.

### 3. Add a client
**Clients → Nouveau client**. Optional B2B fields: ICE, IF, default TVA rate, default currency.

### 4. (Optional) Build your item catalog
**Paramètres** doesn't hold items — items live at their own section, with a name, default price, and default TVA rate, so invoice lines autofill.

### 5. Create an invoice
**Factures → Nouvelle facture**: pick a client, add line items (quantity × price × TVA), save as draft.

Click **Finaliser et envoyer** to lock it in — this assigns the next **legal sequential number** (gapless, enforced by a `SELECT ... FOR UPDATE` transaction + a database trigger that makes the number immutable once set) and flips the status to `Envoyée`. Draft invoices can be freely edited or deleted; finalized ones cannot.

Download the PDF (available in French or Arabic, with correct RTL typesetting) and send it to your client.

### 6. Get paid
Two ways to record payment on an invoice:
- **Enregistrer un paiement** — manual: bank transfer, cash, or check.
- **Payer en ligne** — only shown if Stripe is configured (Paramètres → Paiements). Generates a real Stripe Checkout session; the invoice is marked paid automatically via webhook once the client pays.

An invoice can be `Partiellement payée` if a partial amount is recorded, and turns `Payée` once the balance hits zero.

### 7. Automate recurring billing
**Récurrentes → Nouveau profil récurrent**: pick a client, a frequency (weekly/monthly/quarterly/yearly), a start date, and line items. Each cycle it generates and finalizes a new invoice automatically. There's a **Générer maintenant** button to trigger one on demand for testing, and the daily `/api/cron` job (protected by `CRON_SECRET`) handles it in production.

### 8. Send estimates
**Devis → Nouveau devis** works like invoices but with `Accepté`/`Refusé`/`Expiré` statuses instead of payment tracking. Once a client accepts (from the portal or marked manually by staff), click **Convertir en facture** to copy it into a new draft invoice with one click.

### 9. Track expenses
**Dépenses → Nouvelle dépense**: vendor, amount, TVA rate, payment method, category, and an optional receipt upload (image or PDF). Mark an expense **Refacturable à un client** to flag it for future rebilling.

### 10. Set up payment reminders
**Paramètres → Rappels**: enable automatic reminders and configure day offsets (e.g. 3 days before due, and 3/7/14 days after). The daily cron sends one email per matching offset — no duplicates, even if the cron runs more than once. You can also send a one-off reminder manually from any invoice's detail page.

### 11. Invite a client to their own portal
From a client's detail page, click **Inviter au portail client**. This creates (or resets) their portal login and emails them a temporary password and a link to `/portal/login`. From there, they can:
- See all their invoices and estimates
- Pay an invoice online (Stripe)
- Accept or decline an estimate
- Download PDFs

They can never see another client's data, even by guessing a URL.

### 12. Check your dashboard and reports
**Tableau de bord**: this month's collections, outstanding balance, overdue amount, drafts, a 6-month revenue chart, upcoming recurring invoices, and recent activity.

**Rapports**: chiffre d'affaires (invoiced vs. collected, by month), TVA collected by rate (for your tax filings), client aging (who owes what, bucketed by days overdue), and expenses by category.

---

## Roles & permissions

- **OWNER** — full access, including inviting/removing members and Stripe configuration.
- **ADMIN** — same as owner day-to-day (settings, payments, invoices), can't remove the owner.
- **STAFF** — day-to-day invoicing, clients, payments; blocked from settings pages that require `ADMIN`.

## Multi-tenancy

Every table with organization-scoped data carries an `organizationId`. All repository reads/writes use `findFirst({ id, organizationId })` — never a bare `findUnique(id)` — so one organization can never read or write another's data, even if IDs are guessed. The active organization comes from the signed session, not from the URL or a client-supplied parameter.

## Deployment (Vercel)

1. Push to GitHub, import the repo into Vercel.
2. Provision a Postgres database reachable from Vercel (Vercel's own Postgres/Neon integration, or any managed Postgres) and set it as `DATABASE_URL`.
3. Set the other required env vars listed above (`AUTH_SECRET`, `AUTH_URL`, `PORTAL_AUTH_SECRET`, `ENCRYPTION_KEY`, `CRON_SECRET`) — generate fresh values, don't reuse local dev secrets.
4. Run `npx prisma migrate deploy` once against the production database (from your machine, with `DATABASE_URL` pointed at production) to create the schema.
5. Deploy. `package.json`'s `postinstall` script runs `prisma generate` automatically on every build, so the generated Prisma Client is always in sync with `prisma/schema.prisma`.
6. If you want recurring invoices and reminders to run automatically, schedule a daily request to `/api/cron` with header `Authorization: Bearer <CRON_SECRET>` (e.g. via Vercel Cron).

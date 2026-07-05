# Wellness Club Manager

Multi-tenant SaaS for wellness coaching & club management — clients, coaches,
club attendance, 6-level pricing retail sales, khata, weight tracking, and
reports. Built on Next.js + Supabase (Postgres + RLS).

> The full product spec lives in [`docs/PRD.md`](docs/PRD.md) (the Master Rule
> Book). Every schema table and policy maps back to a rule number.

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 15 (App Router) + TypeScript + Tailwind v4 |
| UI primitives | shadcn-style components in `src/components/ui` |
| Charts | Recharts |
| PDF / Excel | `@react-pdf/renderer` + SheetJS (`xlsx`) |
| Database | PostgreSQL on Supabase |
| ORM | Drizzle ORM (SQL-first, RLS-friendly) |
| Auth | Supabase Auth (Google + email + phone OTP) |
| Multi-tenancy | Shared schema + `tenant_id` + Postgres RLS |
| Billing | Stripe (14-day trial → strict read-only on expiry) |

## Project Structure

```
src/
  app/
    (auth)/            # login + signup (route group, no URL prefix)
    (dashboard)/       # authenticated app shell + every section
    layout.tsx
    page.tsx           # redirects to /dashboard or /login
  components/
    layout/            # sidebar, dashboard shell, placeholders
  lib/
    auth/              # RBAC permission map, trial/read-only gate
    db/
      schema/          # Drizzle schema split by domain
      index.ts         # connection pool + drizzle client
      rls.ts           # withTenant() helper + read-only check
    supabase/          # browser + server clients, session middleware
    utils/             # cn, pricing levels, invoice #, export helpers
  middleware.ts        # auth session refresh + route protection
drizzle.config.ts
supabase/migrations/   # 0000_extensions, 0001_rls_policies (+ Drizzle output)
docs/PRD.md            # Master Rule Book
```

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Create a Supabase project
- New project at https://supabase.com
- Grab from **Settings → API**: Project URL, anon key
- Grab from **Settings → Database**: pooled connection string (port 6543)

### 3. Configure environment
```bash
cp .env.example .env.local
# fill in NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, DATABASE_URL
```

### 4. Apply the schema
```bash
# Generate the Drizzle SQL migration from the TS schema:
npm run db:generate
# Review supabase/migrations/drizzle/*.sql, then apply via:
npm run db:push          # or: supabase db push
# Apply RLS policies + helper functions (run AFTER the schema):
#   supabase/migrations/0001_rls_policies.sql
#   via Supabase SQL editor or `supabase db push`
```

### 5. Run
```bash
npm run dev
```
Open http://localhost:3000 — you'll be redirected to `/login`.

## Multi-Tenancy Model

Each Admin's business is a row in `tenants` — the "Closed Room" (Rule 7).
Every business-scoped table has a `tenant_id` column and an RLS policy:

```sql
USING (tenant_id = app.tenant_id())
WITH CHECK (tenant_id = app.tenant_id())
```

The app sets the per-request context inside a transaction:

```ts
import { withTenant } from "@/lib/db/rls";

await withTenant(tenantId, async (tx) => {
  return tx.select().from(clients); // RLS auto-filters to this tenant
});
```

## Trial & Read-Only Mode (Rules 30/31)

- New tenants start as `subscription_status = 'trial'` with a 14-day window.
- A daily cron flips to `trial_expired` when the trial ends without an active
  Stripe subscription.
- `getTenantAccessState(tenantId)` returns `{ readOnly, canWrite, canExport }`.
- Enforced at two layers: app (`trial.ts`) **and** DB (RLS / role switch) so a
  bug cannot bypass the lock.

## Status

Scaffold complete. The data layer, auth, multi-tenant RLS, and navigation
shell are in place. Each section page renders a placeholder tagged with the
PRD rules it will implement — feature builds are the next phase.

| Area | Status |
|---|---|
| Next.js + Tailwind + TS | Done |
| Drizzle schema (all 14 tables) | Done |
| RLS policies + helper SQL | Done |
| Supabase clients + middleware | Done |
| RBAC permission map | Done |
| Trial / read-only gate | Done |
| Export helpers (CSV/XLSX) | Done |
| Auth UI (login/signup) | Placeholder |
| Section UIs (clients, sales, attendance, reports…) | Placeholder |
| Stripe webhook + billing | Pending |

# Goldcoast Technologies Hub

Corporate website + membership platform for Goldcoast Technologies Hub Ltd (commercial tech arm of the Goldcoast Developmental Foundation, Niger Delta). Tagline: "Where the Delta Meets the Digital."

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string; `SESSION_SECRET` — signs session cookies

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite (`artifacts/goldcoast-hub`, served at `/`), wouter, TanStack Query
- API: Express 5 (`artifacts/api-server`, served at `/api`)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)

## Where things live

- API contract: `lib/api-spec/openapi.yaml` (source of truth; run codegen after edits)
- DB schema: `lib/db/src/schema/` (users, memberships/tiers/payments/bookings, content, summit)
- Routes: `artifacts/api-server/src/routes/` (auth, membership, content, admin, summit, admin-summit, storage)
- Object storage (portraits/CVs): `artifacts/api-server/src/lib/objectStorage.ts` + `routes/storage.ts`; web upload hook in `lib/object-storage-web`. Files served at `/api/storage/objects/...`
- Auth helpers: `artifacts/api-server/src/lib/auth.ts` (scrypt hashing, signed-cookie sessions, requireAuth/requireAdmin)
- Frontend pages: `artifacts/goldcoast-hub/src/pages/`
- Brand tokens (teal/gold/sand, Fraunces/Inter/IBM Plex Mono): `artifacts/goldcoast-hub/src/index.css`

## Architecture decisions

- Auth is custom email/password + 6-digit verification code (brief explicitly requested it). No email provider yet, so `POST /api/auth/register` returns `demoCode` — remove this once a transactional email provider is wired.
- Payment gateway is a DEMO (always succeeds) per user's "decide later" choice. Replace `membership/subscribe` with Paystack/Flutterwave webhook-verified flow before real payments.
- Membership IDs: `GTH-<year>-<5-digit sequence>`, generated on first successful subscription; renewals/upgrades keep the same ID.
- Sessions: signed httpOnly cookie (`gth_session`) via cookie-parser + SESSION_SECRET.
- Admin panel (role `admin` on users) manages news, partners, product blurbs, about blocks, members, payments, plus Summit tabs (applications review, sponsor code batches, cohorts).
- Summit (Niger Delta Tech & Innovation Summit): public `/apply` + `/terms`; submit creates a `summit_applicants` row + a user with role `applicant` (auto-logged-in; sees `/application-status`, not the member dashboard). Applicant statuses: `pending_review, approved, active, completed, dismissed, rejected`; cohort statuses: `draft, open, in_progress, completed, archived`.
- Sponsor codes: `XXX-8HEX` per-sponsor batches, single-use (redeemed atomically inside the apply transaction); batches flagged in admin at ≥90% redeemed. Upload validation: images jpeg/png/webp ≤5MB, docs pdf/doc/docx ≤10MB (public upload endpoint — form is pre-account).
- Email/SMS notifications are stubbed to `summit_notifications` table until a provider is connected.

## Product

Public site (home, about, products, partners, membership, news, contact) + member registration/verification/payment flow, member dashboard (membership card, payments, profile, physical workspace booking/check-in), and role-restricted admin panel.

- Seeded admin login: admin@goldcoasthub.ng / goldcoast-admin (change before launch)

## User preferences

- Workspace access is PHYSICAL → dashboard has booking/check-in, not entitlements.
- Payment gateway and newsletter sending tool: deliberately deferred by the user.
- Brand tokens from the client brief must be design tokens, not hardcoded inline.

## Gotchas

- `lib/api-spec` codegen script rewrites the generated zod import to `zod/v4` (Orval 8 emits zod-v4 APIs like `z.int()`); don't remove the sed step.
- Prices are whole-naira integers (`priceNgn`).

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details

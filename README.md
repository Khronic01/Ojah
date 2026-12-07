# OJAH Web (MVP 1)

Mobile-first customer web app for OJAH. Built with Vite, React, TypeScript and Tailwind CSS v4.
The public landing page explains the OJAH product. The customer web app is available at `/app` and includes the errand request flow, account UI, and a Supabase-backed customer marketplace.

## Start here

Product and design guides are in `docs/`. Read `CLAUDE.md` first, then `docs/01` to `docs/05`.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and production build
npm run lint
```

Open the app in your browser's mobile device view (F12, then the device toolbar). The layout is designed for phones first.

The `/account` route uses Supabase Auth for email/password sign-up and sign-in. Password recovery is available from the sign-in form at `/account/reset-password`; the reset email redirects to that route so users can set a new password in the app. Errand requests are saved through a validated Supabase database function. A private admin console supports KYC and service-zone review after its migrations are applied; quotes, verified payments, and runner dispatch are not connected yet.

The `/market` route reads approved, available vendor products from Supabase, supports search and category filters, and submits single-vendor order requests for approved customer accounts. It shows no sample vendors, products, or prices. Product price snapshots are stored with each order request; payment, delivery charges, fulfilment, and vendor order management are not connected. The `/business/shop` route remains an unavailable-state notice; there is no vendor product-publishing dashboard yet.

## Environment variables

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from your Supabase project's API settings to enable account access and request submission. In Supabase Authentication URL Configuration, allow the app callback URLs (`http://localhost:5173/account` and `http://localhost:5173/account/reset-password` for local development) and add the corresponding production URLs when deploying. Password recovery emails are sent by the project's configured Supabase Auth email provider; delivery requires working SMTP/email configuration. The app can still run without the env values, but backend features stay disabled.

The migration `supabase/migrations/20261201160000_errand_request_intake.sql` has been applied to the connected Supabase project. For a new project, run it in that project's SQL Editor. It creates the request table, row-level security, and a server-validated `submit_errand` function. Requests are always created with `zone_review_status = 'pending'`; runner-dispatch statuses are blocked until an authorized server-side process approves the zone. Add rate limiting or abuse protection before public launch.

The marketplace migration `supabase/migrations/20261203150000_marketplace_customer.sql` is applied to the connected Supabase project. For a new project, run it after the account-onboarding and admin migrations. It creates approved-vendor product records, public product-image storage, server-filtered catalog functions, one-vendor order requests, itemized price snapshots, customer/vendor row access, and admin-only product moderation functions. Product listings remain hidden until an approved business account submits them and OJAH operations approves publication. The vendor publishing dashboard and admin moderation screen are not built yet, so the catalog is empty until listings are added and approved.

## Admin console

The admin console is available at `/admin` but is intentionally not linked in public navigation. It uses the same Supabase sign-in as OJAH and checks the `public.admin_users` allowlist on the server; profile metadata and a hidden URL do not grant access.

After applying the errand request migration, apply `supabase/migrations/20261203110000_account_onboarding_kyc.sql`, then `supabase/migrations/20261203130000_admin_console.sql` in the connected Supabase project's SQL Editor. Add the first trusted, email-confirmed account from the SQL Editor using its Auth user ID:

```sql
insert into public.admin_users (user_id)
select id
from auth.users
where lower(email) = lower('your-confirmed-admin-email@example.com')
  and email_confirmed_at is not null;
```

Confirm that exactly one row was inserted before signing in at `/admin`. Existing administrators can grant access to other confirmed accounts from the console. KYC and service-zone decisions are server-checked and audit-logged. Quotes, verified payments, runner offers/dispatch, and customer account suspension are not connected; the console does not expose those actions.

Vite exposes variables prefixed with `VITE_` in the browser bundle. The Supabase publishable key is intended for browser use; never put a `service_role` key or other private credentials in these variables.

## Structure

```
src/
  app/            router and layouts (RootLayout, AppLayout, RequestLayout)
  components/     shared pieces: Icon, BottomNav, and ui/ (Button, Field, ChoiceGroup)
  features/
    auth/         Supabase Auth sign-up, sign-in, and session state
    errands/      request flow, account API, and centralized Supabase API calls
    admin/        unlinked, server-authorized operations console
    marketplace/  customer marketplace dialogs and order flow
  pages/          top-level screens (Home, Account, Errands, Marketplace, Placeholder)
  styles/         Tailwind entry and design tokens (@theme)
```

## Conventions

- **Design tokens** live in `src/styles/index.css` under `@theme`. Use `bg-brand-900`, `bg-accent`, `text-muted`, never raw hex in components.
- **Forms** use react-hook-form with a zod schema per step (`features/errands/schema.ts`). Validation messages say how to fix the problem.
- **Accessibility floor**: real `<button>`, `<a>`, `<label>` and radio inputs, 44px minimum touch targets, visible focus.
- **API seam**: server calls go through `features/errands/api.ts`. Admin access is determined by the database allowlist and admin RPCs, never by client metadata.
- **Server is the authority.** The service-zone check, role checks and price calculations in the UI are conveniences only. The backend must enforce them.

## Not built yet

- Category-specific fields (pickup and drop-off, personal, business, other all use the shopping fields for now)
- Resend-confirmation flow
- Quote and payment screens, tracking, support
- Runner app, vendor publishing and order-management dashboards, payment/delivery workflows
- PWA setup (install prompt, offline shell)
- Quote/payment flow, runner offer dispatch, customer request history, guest-submission abuse protection, payment provider

## Placeholders to fill

`[DAYS AND HOURS]`, `[NAME]` and the configured service areas are still pending.

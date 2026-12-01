# OJAH Web (MVP 1)

Mobile-first customer web app for OJAH. Built with Vite, React, TypeScript and Tailwind CSS v4.
The current preview includes the home screen, errand request flow, account UI, and marketplace browsing.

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

The `/account` route uses Supabase Auth for email/password sign-up and sign-in. Errand requests are saved through a validated Supabase database function and remain pending manual service-zone review. An operations queue and runner dispatch are not connected yet.

The `/market` route has searchable sample businesses, products, and prices. The `/business/shop` route lets you create multiple demo shops, manage each shop's products, and add up to six images per product. Shop data exists in memory only while the app is open and is discarded on reload; real vendors cannot publish to customers until backend storage and authentication are connected. Order requests are preview-only.

## Environment variables

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from your Supabase project's API settings to enable account access and request submission. In Supabase Authentication URL Configuration, allow the app callback URL (`http://localhost:5173/account` for local development) and add the production callback when deploying. The app can still run without the env values, but backend features stay disabled.

The migration `supabase/migrations/20261201160000_errand_request_intake.sql` has been applied to the connected Supabase project. For a new project, run it in that project's SQL Editor. It creates the request table, row-level security, and a server-validated `submit_errand` function. Requests are always created with `zone_review_status = 'pending'`; runner-dispatch statuses are blocked until an authorized server-side process approves the zone. Add rate limiting or abuse protection before public launch.

Vite exposes variables prefixed with `VITE_` in the browser bundle. The Supabase publishable key is intended for browser use; never put a `service_role` key or other private credentials in these variables.

## Structure

```
src/
  app/            router and layouts (RootLayout, AppLayout, RequestLayout)
  components/     shared pieces: Icon, BottomNav, and ui/ (Button, Field, ChoiceGroup)
  features/
    auth/         Supabase Auth sign-up, sign-in, and session state
    errands/      request flow: schema (zod), draft state, Supabase API, step screens
    marketplace/  sample catalog and browser-session shop state
  pages/          top-level screens (Home, Account, Marketplace, Placeholder)
  styles/         Tailwind entry and design tokens (@theme)
```

## Conventions

- **Design tokens** live in `src/styles/index.css` under `@theme`. Use `bg-brand-900`, `bg-accent`, `text-muted`, never raw hex in components.
- **Forms** use react-hook-form with a zod schema per step (`features/errands/schema.ts`). Validation messages say how to fix the problem.
- **Accessibility floor**: real `<button>`, `<a>`, `<label>` and radio inputs, 44px minimum touch targets, visible focus.
- **API seam**: all server calls go through `features/errands/api.ts`. Errand submission uses Supabase RPC; service-zone review, operations workflows, and other features remain unimplemented.
- **Server is the authority.** The service-zone check, role checks and price calculations in the UI are conveniences only. The backend must enforce them.

## Not built yet

- Category-specific fields (pickup and drop-off, personal, business, other all use the shopping fields for now)
- Password reset and resend-confirmation flows
- Quote and payment screens, tracking, support
- Runner app, vendor administration, admin console, durable vendor catalog, and real order processing
- PWA setup (install prompt, offline shell)
- Operations queue and zone-review workflow, request history, guest-submission abuse protection, payment provider

## Placeholders to fill

`[DAYS AND HOURS]`, `[NAME]` and the configured service areas are still pending.

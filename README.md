# OJAH Web (MVP 1)

Mobile-first customer web app for OJAH. Built with Vite, React, TypeScript and Tailwind CSS v4.
This first slice covers the home screen and the errand request flow (details, location, review, sent).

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

## Environment variables

The current app uses a mock API and does not require environment variables to run. `.env.example` documents `VITE_API_BASE_URL` for when the backend is connected. Copy it to `.env.local` and set the API URL at that point.

Vite exposes variables prefixed with `VITE_` in the browser bundle. Never put secrets or private credentials in them.

## Structure

```
src/
  app/            router and layouts (RootLayout, AppLayout, RequestLayout)
  components/     shared pieces: Icon, BottomNav, and ui/ (Button, Field, ChoiceGroup)
  features/
    errands/      request flow: schema (zod), draft state, mock api, step screens
  pages/          top-level screens (Home, Placeholder)
  styles/         Tailwind entry and design tokens (@theme)
```

## Conventions

- **Design tokens** live in `src/styles/index.css` under `@theme`. Use `bg-brand-900`, `bg-accent`, `text-muted`, never raw hex in components.
- **Forms** use react-hook-form with a zod schema per step (`features/errands/schema.ts`). Validation messages say how to fix the problem.
- **Accessibility floor**: real `<button>`, `<a>`, `<label>` and radio inputs, 44px minimum touch targets, visible focus.
- **API seam**: all server calls go through `features/errands/api.ts`. It is mocked now. Replace the function bodies with real calls when the backend is chosen. Keep the signatures.
- **Server is the authority.** The service-zone check, role checks and price calculations in the UI are conveniences only. The backend must enforce them.

## Not built yet

- Category-specific fields (pickup and drop-off, personal, business, other all use the shopping fields for now)
- Sign-up, sign-in, email verification
- Quote and payment screens, tracking, support
- Runner app, vendor dashboard, admin console, marketplace
- PWA setup (install prompt, offline shell)
- Real API, auth and payment provider (open decisions in the PRD)

## Placeholders to fill

`[DAYS AND HOURS]`, `[NAME]` and the service-area rule in `api.ts` are placeholders.

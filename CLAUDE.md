# OJAH: project guide for AI assistants and developers

Read this first. Then read the files in `docs/` for the task at hand.

## What this is
OJAH is an errands-led marketplace for Lagos Mainland (Nigeria). Customers request errands. OJAH operations review, quote and push confirmed, paid errands to runners. A basic marketplace and delivery tracking sit alongside. This repo is the MVP 1 web front end (mobile-first, PWA later).
Tagline: "Every Market, One Place."

## Commands
- `npm install`, `npm run dev` (http://localhost:5173), `npm run build` (type-check + build), `npm run lint`

## Stack
Vite, React 19, TypeScript, Tailwind CSS v4 (tokens in `src/styles/index.css`), react-router-dom, react-hook-form + zod. Supabase Auth and errand intake are connected; errand and marketplace server calls go through `src/features/errands/api.ts`. The customer marketplace has a migration and order-request flow; vendor publishing, marketplace moderation UI, payment, and fulfilment workflows are not implemented.

## Where things live
- `src/app/` router and layouts
- `src/components/` shared UI (`ui/` = Button, Field, ChoiceGroup), Icon, BottomNav
- `src/features/<feature>/` one folder per feature: schema, state, api, screens
- `src/pages/` top-level screens
- `docs/` product and design source of truth

## Docs map
- `docs/01-product-brief.md` what we are building, scope, statuses, requirements
- `docs/02-product-decisions.md` decisions made after the PRD (these override the PRD where they differ)
- `docs/03-design-system.md` colours, type, components, copy and accessibility rules
- `docs/04-screen-specs.md` every screen: layout, fields, states, validation
- `docs/05-build-plan.md` build order, status machine, roles, data entities, open questions
- `docs/OJAH_Full_PRD_MVP1.pdf` original PRD

## Rules that must not be broken
1. **The server is the authority.** UI checks for roles, service zone, price and payment status are conveniences. Never trust a role from the client.
2. **Runners never see customer phone numbers or full names beyond first name.** Customer contact goes through OJAH ops (WhatsApp from an OJAH number).
3. **Only confirmed and paid errands are pushed to runners.** Full address unlocks for a runner only after they accept.
4. **Money is always itemised:** service fee, delivery fee, goods budget, approved extras. Never one lump figure. Price snapshots are stored at order time.
5. **Never invent prices, hours, zones or policy numbers.** Use clear placeholders such as `[FEE]` until the founder decides (see open decisions in `docs/05-build-plan.md`).
6. **No unsupported promises** in copy: no guaranteed delivery times, no "available everywhere".
7. **No card data** on our servers. Payment is marked paid only after verified provider confirmation (webhook or server-to-server check).

## Code conventions
- Use design tokens (`bg-brand-900`, `bg-accent`, `text-muted`), not raw hex.
- Real `<button>`, `<a>`, `<label>`, radio and checkbox inputs. Minimum 44px touch targets. Visible focus.
- One zod schema per form step, validation messages say how to fix the problem.
- Keep API function signatures stable when replacing backend implementations.
- Sentence case copy. Buttons say what they do ("Submit request", not "Submit").
- Small, feature-organised files. Do not add a dependency without a reason.

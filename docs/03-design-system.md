# 03. Design system

Visual source of truth: the design canvas https://claude.ai/artifact/J4KZu2zheuqXrWmKxYDwFG (screens 0 and 1a to 1d are the approved high-fidelity designs; the others are low-fidelity wireframes). Tokens live in `src/styles/index.css`.

## Brand
Logo: `src/assets/ojah-logo.png` (flat PNG, dark green lettering, orange accents). It works on light backgrounds only. A white or SVG version is needed for dark backgrounds. Tagline: "Every Market, One Place."

The Home errand carousel uses locally bundled Unsplash and Pexels photos from `src/assets/errands/`. They are illustrative category imagery only, not OJAH vendors, customers, or proof of service availability.

| Asset | Source |
|---|---|
| `market-shopping.webp` | [Unsplash photo](https://images.unsplash.com/photo-1542838132-92c53300491e), [license](https://unsplash.com/license) |
| `personal-errands.webp` | [Unsplash photo](https://images.unsplash.com/photo-1483985988355-763728e1935b), [license](https://unsplash.com/license) |
| `parcel-pickup.webp` | [Pexels photo](https://images.pexels.com/photos/4391470/pexels-photo-4391470.jpeg), [license](https://www.pexels.com/license) |
| `business-errands.webp` | [Pexels photo](https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg), [license](https://www.pexels.com/license) |

## Colour tokens
| Token | Hex | Use |
|---|---|---|
| `brand-900` | #004820 | hero, nav bar, filled selected states, key icons |
| `brand-100` | #e4f2e6 | tinted backgrounds, soft buttons, selected segments, success banners |
| `accent` | #f87000 | primary action button, active nav item, pins, highlights |
| `accent-100` | #fff1e3 | notices and info blocks (text on it: #5a2b00) |
| `ground` | #faf8f3 | app background |
| `line` | #e0d9c9 | borders |
| `ink` | #14231d | primary text |
| `muted` | #4f5f57 | secondary text |
| `danger` | #b42318 | errors |
Rule: **text on the orange accent is dark (`ink`), never white** (white fails contrast). White text goes on `brand-900`.

## Type
Plus Jakarta Sans, weights 400 to 800. Page title 26px/800, hero 31px/800 with tight tracking, section title 16px/800, body 14 to 15px, labels 13px/700, helper and meta 12 to 12.5px. Sentence case everywhere. No all-caps labels.

## Shape and spacing
Radius: inputs and buttons 14 to 18px, cards 20 to 22px, hero 28px, nav 24px. Page padding 20px (16px for full-bleed cards). Mobile keeps a compact phone-first layout; at desktop widths the app expands to a centred 1280px content area with top navigation, responsive grids, and readable page-specific widths. Cards use a 1.5px `line` border, minimal shadow.

## Components (`src/components/`)
- `Button`: variants primary (orange), secondary (white, bordered), soft (green tint); sizes md (56px, full width) and sm (44px).
- `Input`, `Textarea` (`ui/Field.tsx`): label above, hint or error below, `aria-invalid` and `aria-describedby` wired, 52px minimum height.
- `ChoiceGroup`: radio-based single choice; `chip` variant (wrapping pills, green when selected) and `segment` variant (one row, tinted when selected).
- `Icon`: inline stroke icons, 2px stroke. Add new icons to the path map.
- `BottomNav`: floating dark green pill on mobile, replaced by a branded top navigation on desktop; five items (Home, Errands, Market, Activity, Account), active item orange/green.
- `StepShell` (`features/errands`): heading, fields, pinned primary action.

## Patterns
- **Progress for customers:** simple step list or segmented bar (Received, Quoted, Paid, On its way, Completed). Never show internal statuses.
- **Money breakdown:** itemised rows (service fee, delivery fee, goods budget), a note that unspent budget is refunded and approval is asked before going over, then total.
- **Honest limits:** out-of-zone and unsupported cases give clear guidance, not dead ends.
- **Pinned primary action** at the bottom of step screens.
- **Always answer "what happens next"** after any submission.

## Copy rules
Plain language, active voice, sentence case. Buttons name the action ("Request an errand", "Submit request", "Approve and pay"). Errors say what is wrong and how to fix it and do not apologise. No claims about delivery speed or universal availability. Placeholders in square brackets: `[FEE]`, `[AMOUNT]`, `[DAYS AND HOURS]`.

## Accessibility floor
4.5:1 text contrast; 44px minimum touch targets; real form controls with labels; visible focus ring (2px green); icon-only buttons have `aria-label`; decorative SVG is `aria-hidden`; state is never conveyed by colour alone; works at 360px width and on modest devices.

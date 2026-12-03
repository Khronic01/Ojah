# 04. Screen specs

Status key: **Built** = implemented in `src/`. **Designed** = approved high-fidelity design exists on the canvas, not built. **Wireframe** = low-fidelity layout only, needs visual design. **Not designed**.
Canvas: https://claude.ai/artifact/J4KZu2zheuqXrWmKxYDwFG

## Customer

### Home (`/`), Built
Responsive OJAH introduction with a mobile account header and desktop site navigation. Includes an interactive hero service selector with animated service details and previous/next controls, free-text request input, a photo-led horizontal carousel for four errand categories, an about section, request-flow explanation, marketplace availability notice, and a closing request CTA. It does not show a preview-mode banner or fictional marketplace listings. Motion respects reduced-motion preferences.
Behaviour: submitting the hero form opens `/request/details` with the selected service category and entered description (or that service's example when available). Hero chips update the selected service details; carousel cards open the request form with their category. Carousel controls scroll between photo cards; swipe is supported on touch screens. The marketplace link opens `/market`, which states that live vendor listings and orders are not connected.

### Request step 1, details (`/request/details`), Built
Category chips (Shopping, Pickup and drop-off, Personal, Business, Other). Fields: What should we get? (required, min 3 chars, prefilled from home), Where from (optional), Budget in naira (digits only, optional), If an item is unavailable: Ask me first (default), Pick similar, Skip it.
TODO: category-specific fields. Pickup and drop-off needs pickup address, drop-off address, item description, recipient details (OTP on handover). Personal, business and other need a task title and detailed description, optional attachment (type and size limits), urgency.

### Request step 2, where and when (`/request/location`), Built
Delivery address (required), nearest landmark (required), When: As soon as possible or Pick a time (requires a future date and time), WhatsApp number (Nigerian mobile, +234 or 0 format) with consent hint. OJAH operations manually review service-zone eligibility after submission. A request remains undispatched until the zone is approved.
Real zone boundaries are not configured. Map pin selection is optional and depends on the maps provider.

### Request step 3, review (`/request/review`), Built
Summary card with Edit link, itemised rows, notice "Nothing is charged yet" explaining quote then approval, terms checkbox (required), Submit request. The server validates and stores the request as Submitted with pending zone review. Failure shows the backend error and keeps the draft; on success the draft is cleared.

### Request sent (`/request/sent`), Built
Confirmation and database reference number. Clearly state that zone review is pending and that the operations queue, customer updates, quotes, and runner dispatch are not connected yet. Back to home.

### Account (`/account`)
The screen uses a branded welcome panel, a Supabase connection status, and a compact sign-in/account-creation switch. When signed in, it shows the customer’s email and sign-out action instead of auth tabs or guest access. Email/password sign-in, account creation, and sign-out use Supabase Auth. Sign-in and account creation show a popup result for success or failure; accounts requiring email confirmation prompt customers to check their email. Sign-up validates full name, email, and an 8-character minimum password; confirmation emails redirect to `/account` when the app callback URL is allowlisted in Supabase. Password reset and resend-confirmation flows are not built. Authenticated customers can read their own stored requests through RLS; request history UI is not built.

### Marketplace (`/market`), unavailable state
No fictional businesses, products, or prices are shown. The screen explains that vendor profiles, product listings, and ordering need backend integration before the marketplace can go live.

### Business publishing (`/business/shop`), unavailable state
The route explains that live business accounts and product publishing are not connected. There is no demo shop editor or in-memory product state.

### Quote and progress, Wireframe
Reference and category; progress list (Received done, Quoted now, Paid, On its way, Completed); price breakdown card: service fee `[FEE]`, delivery fee `[FEE]`, goods budget `[BUDGET]`, note "Goods are paid at actual receipt cost. Unspent budget is refunded. We ask before going over.", total `[TOTAL]`; cancellation policy note `[CANCELLATION POLICY]`; Approve and pay, Ask OJAH a question. Needs restyling and states: quote expired, quote declined, payment failed, payment pending.

### Not designed yet
Password reset and resend-confirmation; protected routes; saved addresses and profile; tracking after payment (runner first name and status); completion, confirm or report a problem; support and dispute screens; notifications centre; payment screen; approved vendor onboarding and server-backed shops/products; real single-vendor order submission; vendor operations dashboard; out-of-zone dead-end screen; empty states.

## Runner (Wireframe)
Task list with offer cards at the top: "New offer" tag, countdown, category, pickup and drop-off areas only, time window, item type, payout `[PAYOUT]`, Accept task. Full address unlocks after accepting. Active task card with Ask OJAH reasons (see decisions), proof upload (receipt, pickup, completion), and report issue. Not designed: onboarding, task detail, history, earnings (only if payout model approved), "Taken" and "Expired" states, OTP entry on handover.

## Admin (Wireframe)
Desktop layout. Relay queue banner at top (waiting items with timers). Left: request list with tabs New, Quoted, Paid. Centre: errand detail (items, customer WhatsApp with one-tap message, quote, relay log). Right: push panel (recipients, payout, reason if changed, expiry, notes, Push to runners, live offer status, fallbacks: widen pool, raise payout, assign directly). Not designed: quote builder, runner and vendor approval, listing moderation, zone and fee settings, refunds, disputes, reports, audit log, staff roles.

## Marketplace and vendor dashboard
The fictional marketplace catalog and in-memory business shop editor have been removed. Per PRD sections 6 and 8, a live marketplace still needs approved vendor profiles, authenticated business accounts, durable image/product storage, product detail and order APIs, real order submission, and a vendor dashboard for listing management and order status updates.

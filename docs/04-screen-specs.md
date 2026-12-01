# 04. Screen specs

Status key: **Built** = implemented in `src/`. **Designed** = approved high-fidelity design exists on the canvas, not built. **Wireframe** = low-fidelity layout only, needs visual design. **Not designed**.
Canvas: https://claude.ai/artifact/J4KZu2zheuqXrWmKxYDwFG

## Customer

### Home (`/`), Built
Header: logo left, account avatar right. Hero card (green): open-now line with hours `[DAYS AND HOURS]`, greeting `Hi, [NAME]`, headline "What can we run for you today?", free-text box "Tell us what you need done...", two suggestions ("Suggested this afternoon"), helper line "We turn it into a request you can check and edit before sending.", orange "Request an errand" button. Quick start: Shopping, Pickup and drop-off, Personal errand, Business (horizontal scroll, each sets the category). Active errand card: reference, plain-language status, Track button, 4-segment progress. Marketplace row. Bottom nav.
Behaviour: submitting the box or tapping a suggestion or category stores it in the draft and opens `/request/details`. Suggestions are static for now; later based on the customer's history and time of day. Not featured vendors until location data is reliable.

### Request step 1, details (`/request/details`), Built
Category chips (Shopping, Pickup and drop-off, Personal, Business, Other). Fields: What should we get? (required, min 3 chars, prefilled from home), Where from (optional), Budget in naira (digits only, optional), If an item is unavailable: Ask me first (default), Pick similar, Skip it.
TODO: category-specific fields. Pickup and drop-off needs pickup address, drop-off address, item description, recipient details (OTP on handover). Personal, business and other need a task title and detailed description, optional attachment (type and size limits), urgency.

### Request step 2, where and when (`/request/location`), Built
Delivery address (required), nearest landmark (required), service-area check on blur and on submit (inside: green confirmation; outside: orange notice, cannot continue), When: As soon as possible or Pick a time (picker not built yet), WhatsApp number (Nigerian mobile, +234 or 0 format) with consent hint.
Real zone check must be server-side. Map pin selection is optional and depends on the maps provider.

### Request step 3, review (`/request/review`), Built
Summary card with Edit link, itemised rows, notice "Nothing is charged yet" explaining quote then approval, terms checkbox (required), Submit request. Failure shows a retry message. On success the draft is cleared.

### Request sent (`/request/sent`), Built
Confirmation, reference number, "What happens next" (we check, you get a quote, you pay then a runner is assigned), email and in-app notice when the quote is ready, View my request, Back to home.

### Quote and progress, Wireframe
Reference and category; progress list (Received done, Quoted now, Paid, On its way, Completed); price breakdown card: service fee `[FEE]`, delivery fee `[FEE]`, goods budget `[BUDGET]`, note "Goods are paid at actual receipt cost. Unspent budget is refunded. We ask before going over.", total `[TOTAL]`; cancellation policy note `[CANCELLATION POLICY]`; Approve and pay, Ask OJAH a question. Needs restyling and states: quote expired, quote declined, payment failed, payment pending.

### Not designed yet
Sign-up, sign-in, email verification, password reset; saved addresses and profile; tracking after payment (runner first name and status); completion, confirm or report a problem; support and dispute screens; notifications centre; payment screen; marketplace browse, search, product, single-vendor order; business directory; out-of-zone dead-end screen; empty states.

## Runner (Wireframe)
Task list with offer cards at the top: "New offer" tag, countdown, category, pickup and drop-off areas only, time window, item type, payout `[PAYOUT]`, Accept task. Full address unlocks after accepting. Active task card with Ask OJAH reasons (see decisions), proof upload (receipt, pickup, completion), and report issue. Not designed: onboarding, task detail, history, earnings (only if payout model approved), "Taken" and "Expired" states, OTP entry on handover.

## Admin (Wireframe)
Desktop layout. Relay queue banner at top (waiting items with timers). Left: request list with tabs New, Quoted, Paid. Centre: errand detail (items, customer WhatsApp with one-tap message, quote, relay log). Right: push panel (recipients, payout, reason if changed, expiry, notes, Push to runners, live offer status, fallbacks: widen pool, raise payout, assign directly). Not designed: quote builder, runner and vendor approval, listing moderation, zone and fee settings, refunds, disputes, reports, audit log, staff roles.

## Marketplace and vendor dashboard, Not designed
Per PRD sections 6 and 8: browse by category, keyword search, product detail with vendor info, single-vendor order request, vendor listing management, order accept or reject and status updates, directory profiles.

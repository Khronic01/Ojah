# 04. Screen specs

Status key: **Built** = implemented in `src/`. **Designed** = approved high-fidelity design exists on the canvas, not built. **Wireframe** = low-fidelity layout only, needs visual design. **Not designed**.
Canvas: https://claude.ai/artifact/J4KZu2zheuqXrWmKxYDwFG

## Customer

### Home (`/`), Built
Responsive OJAH introduction with a mobile account header and desktop site navigation. Includes an interactive hero service selector with animated service details and previous/next controls, free-text request input, a photo-led horizontal carousel for four errand categories, an about section, request-flow explanation, marketplace availability notice, and a closing request CTA. It does not show a preview-mode banner or fictional marketplace listings. Motion respects reduced-motion preferences.
Behaviour: submitting the hero form opens `/request/details` with the selected service category and entered description (or that service's example when available). Hero chips update the selected service details; carousel cards open the request form with their category. Carousel cards auto-advance every five seconds when reduced motion is not requested; the Auto-play toggle pauses or resumes them. Hovering or keyboard-focusing the carousel pauses it. Arrow controls and touch swipes remain available. The marketplace link opens `/market`, which states that live vendor listings and orders are not connected.

### Request step 1, details (`/request/details`), Built
Category chips (Shopping, Pickup and drop-off, Personal, Business, Other). Fields: What should we get? (required, min 3 chars, prefilled from home), Where from (optional), Budget in naira (digits only, optional), If an item is unavailable: Ask me first (default), Pick similar, Skip it.
TODO: category-specific fields. Pickup and drop-off needs pickup address, drop-off address, item description, recipient details (OTP on handover). Personal, business and other need a task title and detailed description, optional attachment (type and size limits), urgency.

### Request step 2, where and when (`/request/location`), Built
Delivery address (required), nearest landmark (required), When: As soon as possible or Pick a time (requires a future date and time). Shows the customer's verified KYC phone number for WhatsApp contact; it is not re-entered on each errand. The OJAH contact number remains `[OJAH WHATSAPP NUMBER]` until configured. OJAH operations manually review service-zone eligibility after submission. A request remains undispatched until the zone is approved.
Real zone boundaries are not configured. Map pin selection is optional and depends on the maps provider.

### Request step 3, review (`/request/review`), Built
Summary card with Edit link, itemised rows, notice "Nothing is charged yet" explaining quote then approval, terms checkbox (required), Submit request. The server validates and stores the request as Submitted with pending zone review. Failure shows the backend error and keeps the draft; on success the draft is cleared.

### Request sent (`/request/sent`), Built
Confirmation and database reference number. Clearly state that zone review is pending and that the operations queue, customer updates, quotes, and runner dispatch are not connected yet. Back to home.

### Errands (`/errands`), Built
Responsive request hub with quick starts for shopping, pickup and drop-off, personal, business and other errands. Selecting a type starts a fresh request with that category preselected, subject to the existing approved-customer gate. An unfinished request draft can be resumed; starting another request warns that the current draft will be replaced. Request history and live status updates are clearly marked as not connected; no sample errands or statuses are shown.

### Account (`/account`)
The screen uses a branded introduction and a responsive two-column desktop layout with a compact mobile-first account form. Sign-in/account creation switches in one card. Sign-up initially shows only three account cards: Customer, Runner, or Vendor / business. The user must choose an account type before the name, email, and password fields appear. After a role is chosen, only that card remains visible, with a Change action to reopen the choices. Gmail addresses work as email addresses, but Google OAuth is not enabled. Sign-up validates full name, email, an explicitly chosen account type, and an 8-character minimum password. Confirmation emails redirect to `/account` when the callback URL is allowlisted in Supabase. KYC keeps the selected account type card collapsed by default and offers the same Change action.

After email confirmation and sign-in, users submit role-specific KYC. Customers verify email and phone by SMS OTP. Runners provide legal name, phone, government ID number and document, selfie, and home address. Vendors/businesses provide business name and address, owner/director name, government ID number and document, selfie, contact number, and CAC details when registered. Identity files go to private storage. Every application starts pending; only a trusted OJAH review process can approve or reject it. Customers cannot submit errands until approved, and guest requests are disabled. Sign-in and sign-up show a popup result; signed-in users see their KYC status and sign-out action. The sign-in form links to `/account/reset-password`; users request a recovery email, then set a new password only in a Supabase recovery session. Email delivery and the redirect URL must be configured in Supabase Auth. Resend-confirmation, KYC reviewer UI, and business/runner workspaces are not built.

### Marketplace (`/market`), customer browse and order request
Responsive customer marketplace with live Supabase listings, vendor/category search, dynamic category filters, product details, quantities, and a one-vendor order basket. Only products from approved businesses that OJAH has approved for publication are shown; no sample businesses, products, or prices are used. The order RPC rechecks customer and vendor approval, current product availability, and vendor ownership on the server, then stores item names, quantities, and price snapshots.

Customers must sign in and have an approved customer KYC application to submit an order request. The product subtotal is shown separately. No payment is taken; vendors must confirm availability, delivery arrangements, and any additional charges before payment. Customers can review their order requests and status. Marketplace payment, delivery charges, vendor fulfilment UI, and customer delivery tracking are not connected. `20261203150000_marketplace_customer.sql` is applied to the connected project; new projects should apply it after the onboarding and admin migrations. The current `/business/shop` route remains unavailable; vendors cannot publish products through the app yet.

### Business publishing (`/business/shop`), unavailable state
The route explains that live business accounts and product publishing are not connected. There is no demo shop editor or in-memory product state.

### Quote and progress, Wireframe
Reference and category; progress list (Received done, Quoted now, Paid, On its way, Completed); price breakdown card: service fee `[FEE]`, delivery fee `[FEE]`, goods budget `[BUDGET]`, note "Goods are paid at actual receipt cost. Unspent budget is refunded. We ask before going over.", total `[TOTAL]`; cancellation policy note `[CANCELLATION POLICY]`; Approve and pay, Ask OJAH a question. Needs restyling and states: quote expired, quote declined, payment failed, payment pending.

### Not designed yet
Resend-confirmation; protected routes; saved addresses and profile; tracking after payment (runner first name and status); completion, confirm or report a problem; support and dispute screens; notifications centre; payment screen; vendor product publishing and order management; admin product moderation screen; delivery pricing and fulfilment; out-of-zone dead-end screen.

## Runner (Wireframe)
Task list with offer cards at the top: "New offer" tag, countdown, category, pickup and drop-off areas only, time window, item type, payout `[PAYOUT]`, Accept task. Full address unlocks after accepting. Active task card with Ask OJAH reasons (see decisions), proof upload (receipt, pickup, completion), and report issue. Runner signup and KYC intake are built on `/account`; runner approval and workspace are not. Not designed: task detail, history, earnings (only if payout model approved), "Taken" and "Expired" states, OTP entry on handover.

## Admin console (`/admin`), Built (KYC and zone review)
The same app has a direct `/admin` route with no public navigation link. It uses the existing Supabase sign-in and a server-managed `admin_users` allowlist; signup metadata and knowledge of the URL never grant access. The first administrator is provisioned in the Supabase SQL Editor. The console includes an overview, KYC review, errand queue with service-zone review, and admin-access management for existing confirmed accounts. Admin decisions run through server-checked RPCs and are audit-logged. Private KYC files are exposed only to authorized admins through five-minute signed links.

Quote creation, customer quote approval, payment verification, runner offers/dispatch, broad customer account management, WhatsApp relay, refunds, reporting and a complete audit-log viewer are not connected. Runner dispatch remains unavailable until verified payment and server-enforced runner eligibility/offers exist. Apply the KYC and admin migrations before using the console.

## Marketplace and vendor dashboard
The customer browse and single-vendor order-request flow uses approved Supabase listings, durable public product images, server-side customer/vendor checks, itemized price snapshots, and customer order history. `20261203150000_marketplace_customer.sql` is applied to the connected project. Vendors still need a publishing dashboard for listing creation and order management; OJAH operations still need a moderation screen for product publication. Payment, delivery pricing, fulfilment, and order notifications remain unconnected.

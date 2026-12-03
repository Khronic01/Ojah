# 05. Build plan, state machine, data and open questions

## Build order (recommended)
1. **Done:** scaffold, tokens, shared UI, home, request flow; errand submission now uses Supabase.
2. **In progress:** Supabase Auth email/password sign-up and sign-in, role-specific KYC intake, private identity storage, and server-enforced customer approval before errand submission. Configure the Supabase SMS provider and apply `20261203110000_account_onboarding_kyc.sql`. A hidden `/admin` console supports server-authorized KYC and service-zone review after applying `20261203130000_admin_console.sql` and bootstrapping the first admin. Still needed: quote/payment workflows, runner dispatch, password reset, and resend-confirmation.
3. Quote and payment screens, customer tracking, completion and report-a-problem.
4. **In progress:** Supabase request intake table, RLS, and server-validated submission RPC are applied. Next: operations queue and authorized zone-review workflow.
5. **In progress:** hidden admin console for KYC review, request/zone review, and administrator access. Quote builder, verified payment workflow, runner push panel, relay queue, and customer account management need their backend models and policies first.
6. Runner app: offers, tasks, Ask OJAH, proof upload, OTP handover.
7. Payments integration, webhooks, reconciliation. Email notifications.
8. **Customer marketplace in progress:** `/market` supports live approved listings, search, product detail, one-vendor order requests, price snapshots, and customer request history through Supabase. `20261203150000_marketplace_customer.sql` is applied to the connected project. Next: vendor publishing/order management, admin moderation UI, vendor response status updates, payment, delivery charges, fulfilment, and notifications. No sample catalog is seeded.
9. QA on mobile sizes, security checks, pilot readiness (see launch gates in the brief).

## Errand status machine (proposed, confirm before building)
Internal statuses and allowed transitions. Enforce on the server and record who, when and why for every change.
| From | To |
|---|---|
| Draft | Submitted |
| Submitted | Under review |
| Under review | Awaiting customer approval, Cancelled |
| Awaiting customer approval | Awaiting payment (quote accepted), Under review (changes requested), Cancelled (declined or expired) |
| Awaiting payment | Confirmed (payment verified), Cancelled |
| Confirmed | Offered (pushed), Assigned (direct assignment), Cancelled |
| Offered | Accepted (first runner accepts), Confirmed (offer expired or withdrawn) |
| Assigned | Accepted, Confirmed (runner declined) |
| Accepted | In progress, Confirmed (runner released the job), Cancelled |
| In progress | Awaiting customer input, Completed, Failed/Unfulfilled |
| Awaiting customer input | In progress, Failed/Unfulfilled, Cancelled |
| Completed | Disputed |
| Failed/Unfulfilled | Disputed |
| Disputed | Completed, Cancelled (after resolution, with outcome recorded) |
Cancellation after assignment, purchase or pickup may carry a fee. Rules are a founder decision. Record who cancelled, when, why and the fee or refund outcome.

## Roles and access (server-enforced)
Customer sees only their own profile, addresses, requests, orders and cases. Runner sees only tasks offered or assigned to them, with limited customer data. Vendor sees only their own listings and orders. Support has restricted read access. Finance sees payments and refunds, not identity documents. Admin permissions are checked against the server-managed `admin_users` table; sensitive actions are RPC-only and audit-logged. Identity documents sit in private storage with restricted access. Sign-up records a requested account type and a pending KYC application; it does not grant a role. The first admin must be bootstrapped through privileged Supabase SQL, after which an admin can grant access to existing confirmed accounts. Errand submissions require an approved customer application on the server.

## Logical data entities (from PRD section 17, plus additions)
User, AccountApplication (requested account type, KYC details, review status), Role/Permission, CustomerAddress, RunnerProfile, VendorProfile, BusinessListing, Product, ErrandRequest, ErrandQuote (price components, validity, revisions), Assignment (history), Order, OrderItem (price snapshot), Delivery (milestones, proof), PaymentTransaction, Refund/Adjustment, SupportCase, Notification, AuditLog.
**Added by design decisions:** `ErrandOffer` (push to runners: recipients, payout, expiry, viewed, accepted-by), `RelayRequest` (runner Ask OJAH: reason, note, photo, status, response, responder, timestamps), `ContactLog` (ops WhatsApp contact attempts), `DeliveryCode` (OTP for handover), `ServiceZone` (configurable boundaries, hours, fees).
Financial records preserve price snapshots. Changing a product price later must never change a confirmed order.

## API seam (to implement behind `src/features/*/api.ts`)
Implemented: Supabase Auth email/password and `submitErrand(draft)` through a database RPC. Account onboarding submits role-specific KYC to a pending application; the onboarding migration creates private identity storage and server-side approval gates. The admin migration adds a server-managed allowlist, audit log, admin-only KYC and errand queries, KYC decisions, and service-zone review. Apply the onboarding and admin migrations to the connected project and bootstrap the first admin before using `/admin`; the Supabase SMS provider must also be enabled for customer phone verification. The applied marketplace migration adds moderated products, public product images, server-filtered product/category queries, single-vendor order request submission, customer order history, and item price snapshots. Its RPCs enforce approved customer/vendor status and product availability. Requests remain blocked from dispatch until zone approval. Needed next: vendor product publishing and order management, admin moderation UI, vendor status updates, payment/delivery workflows, quote creation and customer approval, verified errand payment, runner eligibility and offers (atomic first-to-accept), status transitions, proof upload, relay workflow, support cases, and notifications. Payments can only be marked paid from a verified webhook or server-to-server check, with idempotency keys.

## Technical choices to confirm with the technical partner
Supabase is selected for authentication, errand intake, and marketplace listings/order requests. The project URL and publishable key are configured locally, and the request and customer marketplace migrations are applied to the connected project. Service zones are still undefined, so requests await manual review and runner-dispatch statuses require server-side zone approval. Phone or WhatsApp sign-in is an open alternative to email/password. Private identity documents and public product images use Supabase Storage. Payment provider, maps and geocoding provider (must handle Lagos addresses), email provider, hosting, error tracking and monitoring, PWA scope remain open. Vite plus React was chosen for the logged-in apps. If public marketplace pages need strong SEO, consider server rendering for those pages only.

## Known gaps in the current code
Category-specific request fields; automated service-zone eligibility; quote/payment/runner dispatch; abuse protection for public submissions; errand draft only persists in sessionStorage; vendor publishing and order-management dashboard; admin product-moderation UI; marketplace payment/delivery/fulfilment; general role-specific workspaces; resend-confirmation; activity data on Home is static; initial admin bootstrap must be completed in Supabase; one pre-existing lint warning about fast refresh in `draft.tsx`.

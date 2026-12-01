# 05. Build plan, state machine, data and open questions

## Build order (recommended)
1. **Done:** scaffold, tokens, shared UI, home, request flow; errand submission now uses Supabase.
2. **In progress:** Supabase Auth email/password sign-up, sign-in, email-confirmation redirect, and session. Add password reset, resend-confirmation, and protected routes.
3. Quote and payment screens, customer tracking, completion and report-a-problem.
4. **In progress:** Supabase request intake table, RLS, and server-validated submission RPC are applied. Next: operations queue and authorized zone-review workflow.
5. Admin console: queue, quote builder, push panel, relay queue.
6. Runner app: offers, tasks, Ask OJAH, proof upload, OTP handover.
7. Payments integration, webhooks, reconciliation. Email notifications.
8. **Preview built:** marketplace browse/search, sample catalog, multiple demo shops, product uploads, and one-vendor request preview. Connect vendor authentication, approved vendor data, durable product/image storage, real order processing, and vendor operations.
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
Customer sees only their own profile, addresses, requests, orders and cases. Runner sees only tasks offered or assigned to them, with limited customer data. Vendor sees only their own listings and orders. Support has restricted read access. Finance sees payments and refunds, not identity documents. Admin actions are permission-checked and audit logged. Identity documents sit in private storage with restricted access. Role assignment is controlled and never read from the client.

## Logical data entities (from PRD section 17, plus additions)
User, Role/Permission, CustomerAddress, RunnerProfile, VendorProfile, BusinessListing, Product, ErrandRequest, ErrandQuote (price components, validity, revisions), Assignment (history), Order, OrderItem (price snapshot), Delivery (milestones, proof), PaymentTransaction, Refund/Adjustment, SupportCase, Notification, AuditLog.
**Added by design decisions:** `ErrandOffer` (push to runners: recipients, payout, expiry, viewed, accepted-by), `RelayRequest` (runner Ask OJAH: reason, note, photo, status, response, responder, timestamps), `ContactLog` (ops WhatsApp contact attempts), `DeliveryCode` (OTP for handover), `ServiceZone` (configurable boundaries, hours, fees).
Financial records preserve price snapshots. Changing a product price later must never change a confirmed order.

## API seam (to implement behind `src/features/*/api.ts`)
Implemented: Supabase Auth and `submitErrand(draft)` through a database RPC. Requests are stored as `Submitted` with `zone_review_status = pending`; the database blocks runner-dispatch statuses until a server process approves the zone. The migration is applied to the connected project. Needed next: operations queue and zone-review workflow, list/read my errands UI, approve or decline quote, create payment and verify it, runner offers and accept (atomic first-to-accept), update task status with valid transitions, upload proof, create relay request, support cases, notifications. Payments are marked paid only from a verified webhook or server-to-server check, with idempotency keys.

## Technical choices to confirm with the technical partner
Supabase is selected for authentication and errand intake. The project URL and publishable key are configured locally, and the request migration is applied to the connected project. Service zones are still undefined, so requests await manual review and runner-dispatch statuses require server-side zone approval. Phone or WhatsApp sign-in is an open alternative to email/password. File storage (private identity documents, public product images), payment provider, maps and geocoding provider (must handle Lagos addresses), email provider, hosting, error tracking and monitoring, PWA scope remain open. Vite plus React was chosen for the logged-in apps. If public marketplace pages need strong SEO, consider server rendering for those pages only.

## Known gaps in the current code
Category-specific request fields; automated service-zone eligibility and manual-review operations workflow; request history UI; abuse protection for public guest submissions; errand draft only persists in sessionStorage; no protected routes; password reset and resend-confirmation; activity data on Home is static; one lint warning about fast refresh in `draft.tsx` (split the hook into its own file if it bothers you).

# 01. Product brief (condensed from the PRD)

Source: `OJAH_Full_PRD_MVP1.pdf`, v1.0, 7 Nov 2026. Where `02-product-decisions.md` differs, the decisions file wins.

## Product
Errands-led marketplace and local convenience platform. Four pillars: **errands (primary)**, marketplace, delivery and logistics, local business discovery. Launch market: Lagos Mainland, in configured service zones only. Exact neighbourhoods, hours and radius are still to be chosen.

## MVP 1 goals
Reliable errand request and tracking; predefined and custom errands; manual ops review, pricing and assignment; approved runners who accept and update tasks; basic marketplace with approved vendors; single-vendor order requests; delivery coordination; admin controls; capture of cost and quality data.

## Non-goals for MVP 1
Nationwide coverage; automated dispatch or route optimisation; multi-vendor cart and split settlement; reviews, ads, loyalty; guaranteed instant fulfilment; AI recommendations or dynamic pricing; wide catalogue of special-assistance services; native apps (web/PWA first).

## Roles (permissions enforced on the server)
| Role | Purpose |
|---|---|
| Customer | Requests errands, browses, orders, tracks |
| Runner | Accepts and fulfils tasks, uploads proof |
| Vendor | Lists products, fulfils marketplace orders |
| Admin / operations | Runs the daily queue, quotes, pushes, resolves issues |
| Support | Handles complaints, restricted access |
Admin permission groups: Super admin, Operations manager, Support, Finance. One person may hold several at launch, but permissions are defined and actions logged separately. Runner and vendor accounts need approval before they transact.

## Errand categories
Shopping and market errands; pickup and drop-off; personal errands; business errands; custom ("Other"). Special assistance is a restricted pilot only, not in the public MVP 1 UI.

## Errand statuses (full list)
Draft, Submitted, Under review, Awaiting customer approval, Awaiting payment, Confirmed, **Offered** (added in design, see decisions), Assigned, Accepted, In progress, Awaiting customer input, Completed, Cancelled, Failed/Unfulfilled, Disputed.

## Core errand flow
Customer requests, service zone is checked, request goes to ops, ops reviews and quotes, customer approves and pays, ops pushes to runners, a runner accepts and performs the task, runner updates status and uploads proof, customer confirms or reports a problem, ops closes the errand and records cost, revenue, payout and issues.

## Shopping controls
Service fee is separate from goods cost. Record the approved budget and actual receipt total. Customer approves material substitutions and any spend over budget. Store receipts. Runners never spend customer money outside the task.

## Marketplace (MVP 1)
Approved vendor profiles, product listings, browse and search, product detail, **one vendor per order** (controlled order-request flow), vendor order management, admin moderation. Deferred: multi-vendor cart, automated split payments and settlements, sponsored listings, reviews.

## Delivery
Capture pickup and drop-off, record provider, assign a runner or log an external partner manually, milestone statuses, proof of pickup and delivery, failed attempts and returns. Live GPS is optional, not a launch blocker.

## Admin dashboard (MVP 1)
Role-based sign-in; search customers, runners, vendors, partners; approve, suspend, reject accounts; manage errands and statuses; build quotes with recorded reasons; assign and reassign runners; moderate listings; view payments (references only); record refunds and adjustments; handle complaints and disputes; configure service zones and fees; basic reports; audit log of sensitive actions.

## Payments and pricing
Reputable Nigerian provider, no card data stored, verified webhooks, idempotency, separate fee components, reconciliation trail. Errand price components: base fee, distance or zone, complexity, waiting time, delivery fee, goods cost, approved extras. Amounts and formula are founder decisions.

## Notifications
Email is the baseline. In-app notifications recommended. Events: verification, password reset, request received, quote ready, payment result, runner assigned, status changes, order updates, cancellation, refund, support updates. Never include passwords or payment credentials.

## Requirements priority
Must: FR-01 to FR-21 (accounts, profile and addresses, predefined and custom errands, zone validation, quote and approval, payment verification, runner onboarding, task list and status, assignment, proof of completion, vendor profile, listings, browse, order request, vendor orders, delivery status and proof, admin and roles, support cases, notifications, audit log). Should: FR-22 basic reporting. Could: FR-23 live GPS. Later: FR-24 multi-vendor cart, FR-25 automated settlements.

## Non-functional
Mobile-first and usable on modest devices; fast on weak networks; HTTPS, least privilege, server-side validation; minimum data collection; prevent duplicate submissions and payments; add zones and categories without redesign; accessible contrast, labels, keyboard use; audit important changes.

## Launch gates (summary)
Documented zones and hours; runner and vendor onboarding ready; pricing and purchase-money rules approved; terms, privacy, refund and partner policies reviewed by qualified advisers; support escalation ready; payment provider and reconciliation tested; admin permissions set; backups, monitoring and rollback documented; a small real pilot before public promotion.

## Success metrics
Request conversion, fulfilment rate, time to assign, on-time completion, cancellation rate and reasons, repeat customers, average value with components separated, contribution per job, vendor activation, marketplace fulfilment rate, support issue rate. Do not invent targets before the operating model is costed.

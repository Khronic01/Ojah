# 02. Product decisions made after the PRD

These came out of design sessions. They override the PRD where they differ. Items marked **Open** need a founder answer.

## Communication
1. **Runners cannot reach customers directly.** Runners never see a customer's phone number, a chat link, or a name beyond first name. OJAH ops is the only contact route.
2. **Ops contacts customers on WhatsApp** from an OJAH business number (shared by staff). Free WhatsApp Business app for the pilot; the paid API only when volume justifies it.
3. **Runner app has "Ask OJAH"** with structured reasons: cannot find address, item unavailable, substitution needed, price above budget, customer not responding, safety concern. One tap plus optional note or photo. The runner then sees "Waiting for OJAH" with the time sent.
4. **Admin relay queue** sits at the top of the ops view: errand, runner request, customer WhatsApp number, one-tap WhatsApp button, quick-reply templates, a response timer that escalates to the ops manager, and a **relay log** on every errand.
5. **Money decisions are never made only in chat.** Substitutions, overspend and budget changes use an in-app "Request approval" action. The customer approves or declines in the app, so the record is in the platform.
6. **Customer consent line:** "OJAH may contact you on WhatsApp about your errand. Runners never see your number." Tell customers which OJAH number will message them.
7. **WhatsApp automation** (full chatbot) is possible via the WhatsApp Business API but is **not MVP 1**. The plan is one backend with WhatsApp, web app and admin as separate front doors. Per-message costs apply, including service replies after a monthly free allowance since 1 Oct 2026. Check current Meta rates for Nigeria before deciding.

## Dispatch
8. **Flow:** customer requests, it lands in the admin queue, ops reviews and quotes, customer approves and pays, **admin pushes the errand to runners**.
9. **Admin pushes only confirmed and paid errands.**
10. **New internal status "Offered"** between Confirmed and Assigned. Customers never see it.
11. **Push panel:** recipients (all eligible runners in the zone by default, or pick specific runners), runner payout (pre-filled, editable, reason recorded if changed), offer expiry (for example 10 minutes), notes for runners. Live offer status: sent, viewed, accepted.
12. **Runner offer card** shows category, pickup and drop-off **areas only**, time window, item type, payout, countdown. **Full address and instructions unlock only after accepting.**
13. **First to accept wins**, enforced on the server so two runners cannot claim one job. Other cards change to "Taken".
14. **If nobody accepts:** admin can widen the pool, raise payout, or assign a runner directly. Direct assignment is the guaranteed fallback.
15. **Broadcast is the default** (all eligible runners in the zone). Hand-picking stays an option. Open: confirm with founder.
16. Track acceptance and cancellation per runner; repeated cancellations after accepting should affect access.
17. **Pickup and drop-off recipients:** use a delivery code (OTP) given by the recipient on handover, with ops relay for problems. Runners do not see recipient numbers.

## Customer-facing progress (simplified)
Received, Quoted, Paid, On its way, Completed. Mapping from internal statuses:
- Received: Submitted, Under review
- Quoted: Awaiting customer approval, Awaiting payment
- Paid: Confirmed, Offered
- On its way: Assigned, Accepted, In progress, Awaiting customer input
- Completed: Completed
Cancelled, Failed/Unfulfilled and Disputed show as clear messages with a support route.

## Scope calls
- Special assistance is not in the public MVP 1 UI.
- Collect and verify the customer phone number by SMS during KYC at sign-up. Use that number as the errand WhatsApp contact; do not ask for it again in the request flow. Nigerian format (+234 or 0).
- Address entry always has a free-text **landmark** field. Lagos addresses are landmark-based.
- Home hero has a free-text "describe your errand" box with suggestions. It prefills the request form. It is not an AI assistant (AI recommendations are out of scope for MVP 1).
- Sign-in uses email and password; phone/WhatsApp sign-in is not selected.

## Account signup and KYC
- Sign-up and sign-in use email and password. Gmail addresses are accepted as email addresses; Google OAuth is not enabled.
- At sign-up, users choose Customer, Runner, or Vendor / business. This is a requested account type, not a permission granted by the client.
- Customers submit a verified email and phone number; phone verification uses Supabase SMS one-time codes.
- Runner KYC: legal name, phone number, government-issued ID number and document, clear selfie, and home address.
- Vendor/business KYC: business name and address; owner/director name, government ID number and document, clear selfie, and contact number; CAC registration number and document when registered.
- All KYC applications need OJAH review. Customers cannot submit errands until their customer application is approved; guest requests are disabled. Runner and vendor accounts also need approval before they transact.
- Identity documents are stored in private storage. The application is pending by default; only a trusted operations process may approve or reject it. Role permissions remain server-controlled.

## Open founder decisions (blocking real numbers)
Launch neighbourhoods and radius; operating hours and after-hours policy; errand pricing formula and minimum fee; runner model (contract, compensation, accountability); purchase funding (prepayment or controlled float) and overage rules; whether runner payout is shown on offer cards; ops response-time commitment for runner requests (for example under 5 minutes) and ops staffing hours; marketplace payment timing and vendor commission; logistics partners; special assistance pilot; payment and maps providers; cancellation and refund policy; which marketplace categories to launch.

## PRD sections to update
5.7 runner communication is ops-mediated only. 9.2 add relay queue, templates, relay log. 11.2 WhatsApp is used by ops via an OJAH number. 14 privacy notice no longer needs a "runner sees your number" disclosure (but must cover WhatsApp contact).

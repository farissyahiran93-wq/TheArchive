# Payments, receipts and entitlements

## Firebase manual payment report · 25 December 2026

Owner decision: payments stay manual for now (no gateway); Android buys on the web only, so the app shows no payment link.

1. The owner saves payment details in Administration → Settings (method, optional bank, account name, account number or DuitNow ID, optional note; `manage` action `payment`, owner only, audited) and turns orders on. `settings` now merges, so switching orders keeps the details.
2. A locked episode shows its price options. Choosing one creates the existing `v16_order`. The player then sees the details with their Player ID as the transfer note.
3. After paying, the player sends the transaction reference with **I've paid** (`v16_order_claim`): own pending order only; spaces removed, then 4–40 letters, numbers, `-` or `_`; optional note up to 200 characters. It can be changed while the order is pending. It never grants access by itself.
4. Administration → Payments lists pending orders, reported ones first, with player name, item, amount and reference. Staff check the transfer in the bank or e-wallet, then Approve (reference prefilled, still unique per payment) or Reject. Approval unlocks the episodes in the same transaction as before. The reference is now also kept on the order and its review for the History tab.
5. Overview counts payments to review and payments still waiting, plus this month's approved revenue (month in the operator's time zone). Players can be searched by Player ID or name prefix; a profile shows progress, episode access (give/remove/verify), purchases and, for the owner, suspend/restore.

All new queries use single fields, so no composite Firestore index is needed. Payment components live in `src/Account.tsx` (already approved for the public player) so the release audit's module list is unchanged. Tests: `src/backend/firebasePayments.test.js`; emulator coverage added to `scripts/v17-emulator.mjs`.

## V16 local implementation · 23 December 2026

Enable a priced story_products row and sales separately through owner-only v16_manage. A player supplies an order UUID, story and product to v16_order. The database snapshots price, currency and coverage. Zero covers all paid episodes. A pending overlap or existing access refuses the request. Keep the order UUID for retries. The UI displays price in hundredths, so configure two-decimal currencies only in this pilot.

An independent aal2 operator verifies payment outside the browser and enters a unique reference and reason. v16_decide locks the payment and player, checks state, rejects self-approval and reconciles prior access. It applies the full set through the existing entitlement writer in the same transaction as state history and operator audit. Valid paths are pending → rejected or pending → approved → revoked. Repeating the same decision and evidence is idempotent. An overlapping legacy allocation requires review. No gateway callback or automated bank verification is enabled. A future gateway must verify provider signatures and deduplicate events before any trusted decision.

[Validation results and open gates](V16_IMPLEMENTATION_AND_VALIDATION_REPORT.md)

## Phase A and B record retained for comparison


## Current state

The first pending migration adds price_minor and price_currency to chapter_releases. Existing player_entitlements represents Greyhaven rights. TESTER, CHAPTER and FULL_GAME are not interchangeable. story_grants is a per-episode projection for other stories. v15_admin_change performs a trusted role check and routes Greyhaven to v14_change. For other stories it locks the player, compares expected access, applies a grant or revoke and logs the decision. A verified flag and reference in an audit event are not a durable payment ledger or proof of settlement. The audited database contained no active or historical entitlement rows and no dedicated payment table in public. External payment history is unknown.

The pending v151_runtime requires active eligible player, valid story configuration and previous paid gates. v13_verified_episode_completions is separate from purchase. Preserve its independent operator evidence. A payment must never mark any scene complete.

## Proposed transaction

~~~mermaid
flowchart LR
 Product[Versioned product] --> Order[Order with immutable price and currency]
 Order --> Proof[Private proof or verified provider event]
 Proof --> Check[Authorized decision and duplicate check]
 Check --> Commit[Atomic payment decision plus allocation plus audit]
 Commit --> Access[Effective scoped entitlement]
 Access --> Gate[Delivery also requires release and progression]
 Commit --> Outbox[After-commit notification]
~~~

Introduce logical records only after checking external systems and existing references. Product maps to one story and an explicit episode set. Define bundle membership at purchase time, including whether future episodes are covered. Use integer minor units and supported currencies, never a floating client price. Bind order to UUID and story. Keep evidence private with size/type checks, opaque names, limited reviewer access, retention policy and access logs.

1. Create an expiring pending order from server catalog. Record price, currency, audience, content version and immutable line items.
2. Receive a private reference or provider event. Verify amount, beneficiary, reference uniqueness, provider authenticity and status independently. Place mismatches on hold. No client-controlled paid flag.
3. Require a trusted operator with MFA for manual decisions. Use one transaction and a unique provider/event ID or manual channel/reference plus idempotency key. Lock affected order and grant rows in consistent order. Reject reused keys with altered input. On replay return the existing result.
4. Store decision, issuer, reason, source allocation and audit entry. Recompute effective rights through existing scoped grants before commit. A failure rolls back everything. Deliver optional notifications from a transactional outbox after commit.
5. On refund or revocation reverse only the affected allocation. Preserve purchases from other orders and bundles, historic saves and entitlement evidence. Invalidate future tickets. Signed URLs may remain usable to expiry. Define offline downloaded-content limitations explicitly.

Suggested states are pending, under review, approved, rejected, expired, refunded and disputed with allowed transitions enforced server-side. Only an approved, unrevoked allocation contributes access. Preserve historical manual grants as verified legacy evidence with unknown payment provenance, never fabricated orders.

Acceptance covers duplicate approval, concurrent requests, wrong story/currency, refund races, overlapping bundle and episode, unauthorized reviewer, independent completion and revocation on a second device. Expect exactly one payment decision per request, zero partial commits, zero cross-story unlocks. Test only synthetic references before staging approval.

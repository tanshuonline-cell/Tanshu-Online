# Cloudflare Premium Guides deployment note

Operational note: On 2026-12-27, the Cloudflare Pages project `tanshu-premium-guides` was switched to use `main` as its production branch. That standalone Pages project is retained only as a legacy/reference deployment; it is **not** the intended customer checkout or guide-access destination for the Tanshu Online website.

## Canonical customer route

- Customers must use the first-party Tanshu Online route `/premium-guides` on the same Tanshu Online origin.
- The canonical UI is imported by `src/features/premium-guides/PremiumGuidesRoute.tsx` from `premium-guides/src/App.tsx`.
- Customer checkout, Cashfree return verification, receipts, Recovery Code restore, and purchased-guide access must call the Tanshu Online Pages Functions under `functions/api/premium-guides/*`. Do not redirect customers to the standalone Premium Guides Pages project.
- The Tanshu Online Pages project requires a dedicated `PREMIUM_GUIDES_DB` D1 binding. On Preview, it must point to the already existing dedicated Premium Guides Preview database; it must not silently fall back to the general Tanshu Online `DB`.
- Migration `0033_premium_guides_customer_receipts_restore.sql` is Preview-only unless separately reviewed and explicitly approved. Never apply it to Production as part of this Preview task.

This note does not itself change Cloudflare project settings, database bindings, secrets, Cashfree mode, or customer-facing runtime behavior.

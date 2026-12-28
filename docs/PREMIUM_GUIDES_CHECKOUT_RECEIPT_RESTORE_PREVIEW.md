# Premium Guides checkout, receipt and restore — Preview release notes

Branch: `feature/premium-guides-customer-checkout-recovery-preview-2026-12-28`

## Implemented in code
- Checkout collects buyer full name and 10-digit mobile; email remains optional.
- Both Terms and Conditions and Refund Policy require separate, affirmative, unticked-by-default acceptance.
- The package order stores buyer name, phone, optional email, policy versions and acceptance timestamps.
- Cashfree remains the payment authority. The browser does not grant access based on a client-side success message. The API fails closed before creating a Cashfree order if Preview migration 0033 is missing.
- Successful verification returns a receipt payload containing TANSHU order reference, Cashfree order/payment references, buyer, guide, amount, method and payment timestamp.
- The buyer can print the receipt or use the browser print dialog's Save as PDF option, then Continue to open the purchased guide.
- Restore UI asks buyer name and mobile, then requires an SMS OTP before disclosing purchase attempts. Paid orders are reverified against Cashfree and entitlements are reissued idempotently. Pending/failed attempts can resume the existing Cashfree payment session instead of automatically creating a second order.
- Legacy orders with no saved buyer name can be recovered only after OTP to the recorded mobile; they are labelled as legacy records.
- The written guide remains separate from video. Video/bundle stays locked until real video lessons are published and separately purchasable.

## Preview D1 migration — NOT RUN
Apply `migrations/0033_premium_guides_customer_receipts_restore.sql` to the dedicated Premium Guides Preview D1 database only, after confirming migration `0032_premium_guides_packages.sql` is already applied. Do not run against production. Existing orders remain valid; legacy buyer names and policy acceptances stay NULL and are not fabricated.

## SMS gateway integration — REQUIRED before Restore OTP can work
Configure these Cloudflare Pages Preview environment variables:
- `PG_RESTORE_OTP_SECRET`: long random secret used to HMAC OTPs.
- `PG_RESTORE_SMS_URL`: HTTPS endpoint for the SMS gateway adapter.
- `PG_RESTORE_SMS_SECRET`: shared secret sent to that adapter.

The adapter must accept JSON POST:
`{ "secret": "<shared-secret>", "to": "<10-digit-mobile>", "message": "<message>", "purpose": "premium-guide-restore" }`
and return JSON `{ "success": true }` only after accepting the SMS for delivery. It must use an approved Indian DLT-compliant sender/template and must never log OTP values. These variables are not present/configured by this code change; do not enable restore OTP until the provider and template are configured and tested. No SMS vendor or credentials are assumed.

## Receipt and refund wording
The policy text is specific to an informational digital guide, not the Digital Seva service-work policy. It distinguishes change-of-mind after digital access from duplicate charge, non-delivery, technical failure, unauthorized payment and statutory consumer rights. It must receive owner/legal review before production use; do not represent it as legal advice or a blanket waiver of statutory rights.

## Release gates
1. Review and apply migration to Preview D1 only.
2. Configure and test Preview SMS adapter and secrets.
3. Deploy Preview; test sandbox payment, receipt print/PDF, continue/open guide, restore of paid order, pending session resume, failed attempt, legacy order recovery and OTP rate limits.
4. Confirm the complete Aadhaar DOB reader and locked video panel remain intact.
5. No production migration, secret changes, payment mode changes, merge to main or production deployment is authorized by this branch.


Latest Preview source revision: `60f140e09dfd9c5ff35047d69ee949c9b50edf43`. The Preview D1 migration and SMS provider configuration remain pending; the deployment must not be treated as functionally ready until both are completed and the full end-to-end test list above passes.

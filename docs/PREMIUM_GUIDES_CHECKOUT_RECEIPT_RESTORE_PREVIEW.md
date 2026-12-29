# Premium Guides checkout, receipt and restore — Preview release notes

Branch: `feature/premium-guides-customer-checkout-recovery-preview-2026-12-28`

## Implemented in code
- Checkout collects buyer full name and 10-digit mobile; email remains optional.
- Both Terms and Conditions and Refund Policy require separate, affirmative, unticked-by-default acceptance. Their full text is collapsed behind a small disclosure control to keep checkout compact.
- Checkout includes an in-modal Hindi / English switch; visible checkout labels, policy text, validation and action labels follow the selected language.
- The package order stores buyer name, phone, optional email, policy versions and acceptance timestamps.
- Cashfree remains the payment authority. The browser does not grant access based on a client-side success message. The API fails closed before creating a Cashfree order if Preview migration 0033 is missing.
- Successful verification returns a receipt payload containing TANSHU order reference, Cashfree order/payment references, buyer, guide, amount, method, payment timestamp and a private 16-character Recovery Code.
- The buyer can print the receipt or use the browser print dialog's Save as PDF option. The Recovery Code is included on screen and in the printable receipt; the buyer must keep it safe.
- Free restore uses buyer name + registered mobile + Recovery Code. The code is derived using HMAC with the existing `ADMIN_SECRET_TOKEN`; no SMS provider, SMS secret, paid SMS, or OTP is required for this phase.
- Restore discloses matching purchase attempts only after the Recovery Code matches. Paid orders are reverified against Cashfree and entitlements are reissued idempotently. Pending/failed attempts can resume the existing Cashfree payment session instead of automatically creating a second order.
- The SMS send endpoint is disabled for this release. The OTP verification table is retained in migration 0033 as dormant groundwork for a future owner-approved SMS OTP phase; it is not used by the current Recovery Code flow.
- Purchases made before Recovery Codes are introduced may have no saved buyer name and no Recovery Code on the earlier receipt. The Restore panel therefore has a separate legacy path: registered 10-digit mobile + exact TANSHU Order ID. It calls the existing server-side payment verification endpoint, which checks the order belongs to that mobile and confirms the matching amount/currency and successful Cashfree payment before restoring access; it does not require a newly supplied buyer name or a new payment.
- The legacy Order ID field offers suggestions only from order references previously saved in that same browser's local history, filtered by the mobile number entered. Newly created or successfully recovered order IDs are saved locally for future suggestions. No server endpoint lists orders from a phone number alone, so the suggestion UI does not disclose purchase history to someone who only knows a mobile number. If an old ID was never saved in that browser, the customer can enter it manually once; it is then remembered locally.
- Legacy receipts without a Recovery Code show the Order ID + registered-mobile recovery instructions instead of an empty Recovery Code panel.
- Receipt print/PDF layout distinguishes legacy and new purchases. Legacy receipts explicitly state that buyer name and policy acceptance were not recorded at the original transaction and do not claim retrospective acceptance. New receipts show the stored policy versions and actual acceptance timestamps.
- Receipt print/PDF includes bilingual product scope, independent-service and no-government-outcome explanations, refund policy, support guidance, masked mobile number, payment references and a clear statement that statutory consumer rights are not waived. No business address, email or named grievance officer is invented; use the official support channel already published on the website.
- The written guide remains separate from video. Video/bundle stays locked until real video lessons are published and separately purchasable.

## Preview D1 migration — APPLIED AND VERIFIED
Migration `0033_premium_guides_customer_receipts_restore.sql` was applied once to the dedicated Premium Guides Preview D1 database after confirming migration `0032_premium_guides_packages.sql` was present. The five nullable customer/policy columns, dormant OTP table and both indexes were verified. Do not rerun this non-idempotent migration and do not apply it to production. Existing orders remain valid; legacy buyer names and policy acceptances stay NULL and are not fabricated.

## Recovery Code security and future OTP
- The current Recovery Code is 16 hexadecimal characters and is tied to the normalized buyer name and registered mobile using HMAC.
- It is shown only after Cashfree confirms a successful payment. The buyer should save the receipt/PDF and not share the code.
- Because the code is derived from `ADMIN_SECRET_TOKEN`, rotating that existing secret invalidates previously issued Recovery Codes. Keep the secret stable unless you plan a coordinated rotation/recovery process.
- No new SMS secrets or vendor integration are required now.
- When budget permits, a separate owner-approved change can enable SMS OTP using a compliant Indian SMS provider and the dormant OTP table. That future phase will need provider endpoint/authentication, sender ID and approved DLT template details; do not configure or activate it now.

## Receipt and refund wording
The policy text is specific to an informational digital guide, not the Digital Seva service-work policy. It distinguishes change-of-mind after digital access from duplicate charge, non-delivery, technical failure, unauthorized payment and statutory consumer rights. It must receive owner/legal review before production use; do not represent it as legal advice or a blanket waiver of statutory rights.

## Release gates
1. Review and apply migration to Preview D1 only.
2. Deploy Preview and test sandbox payment, receipt print/PDF (including Recovery Code), continue/open guide, restore using the Recovery Code, paid-order verification, pending session resume and expired-attempt consent.
3. Confirm the complete Aadhaar DOB reader and locked video panel remain intact.
4. No production migration, secret changes, payment mode changes, merge to main or production deployment is authorized by this branch.

The Preview D1 migration remains pending. A code push or successful build must not be treated as proof that payment/restore has passed end-to-end tests.

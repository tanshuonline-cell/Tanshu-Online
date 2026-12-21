# Premium Video Checkout — Preview Release Checklist

This change adds mandatory buyer identity and affirmative policy consent to paid premium-video checkout, plus a verifiable purchase receipt. The free-video flow is unchanged.

## Scope
- Required: customer full name and 10-digit mobile number.
- Optional: email address; blank email is accepted and omitted from Cashfree customer details.
- Required, unticked-by-default checkboxes: Terms & Conditions and Refund Policy.
- Server validates the name, phone, optional email format, and both consent flags before creating a Cashfree order.
- The order stores customer name, consent timestamps, policy versions and a unique receipt reference.
- The receipt is shown only after the server confirms the order is PAID with Cashfree.
- Admin purchase history includes customer name, full phone (admin-session protected), optional email, receipt reference, consent timestamps/versions, amount, order/payment references and any payer name explicitly supplied by Cashfree.
- If the video is unavailable or does not play, the customer can contact the existing Tanshu Online WhatsApp support number shown on the website. The checkout explains that support can share an available video link through WhatsApp.

## Exact Preview database target
1. In Cloudflare Pages, open the **TANSHU ONLINE** project.
2. Go to **Settings → Functions → D1 database bindings**.
3. Confirm the **Preview** environment binding named `DB` points to `tansu_online_preview_db`.
4. Confirm Production `DB` remains mapped to `tanshu_online_db`.
5. Apply `migrations/0019_video_purchase_receipts_and_consents.sql` to **tansu_online_preview_db only**.
6. Do not apply this migration to `digital_seva_preview_db` or `tanshu_online_db`.

If the Preview binding cannot be confirmed, stop. Do not apply SQL to an unknown database.

## Cashfree Preview safety
- Confirm the Preview environment uses Cashfree SANDBOX credentials and `CASHFREE_ENVIRONMENT=SANDBOX` before testing a payment.
- Do not use live credentials or make a real customer charge for this Preview test.
- Existing order creation, server-side payment verification, webhook signature validation and entitlement granting must remain in place.

## Test checklist
- [ ] Free video still opens without the paid checkout form.
- [ ] Each of the four paid videos opens the new checkout.
- [ ] Blank name is rejected.
- [ ] Invalid or incomplete mobile number is rejected.
- [ ] Blank email is accepted; a malformed nonblank email is rejected.
- [ ] Either unchecked policy checkbox blocks order creation.
- [ ] Server rejects requests that omit either consent flag.
- [ ] A valid form creates one Cashfree sandbox order and saves the name, phone, optional email, receipt reference and both consent timestamps/policy versions.
- [ ] A failed, pending, cancelled or unverified payment does not issue a receipt or unlock video access.
- [ ] A verified PAID order produces a receipt with reference, video, customer details, amount, payment date and Cashfree payment ID.
- [ ] Print / Save PDF prints the receipt only.
- [ ] WhatsApp Help opens the existing official site support chat with the receipt reference prefilled.
- [ ] Admin Purchases shows customer identity, receipt reference, both consent audit entries and payment status.
- [ ] The existing Already Purchased / Restore Access flow still works.
- [ ] Existing prices, video catalog, free video and other website sections remain unchanged.

## Payer name limitation
The checkout name is the name entered by the customer; it is not proof of the bank account holder's identity. Cashfree's documented Get Payments for an Order example exposes UPI ID and masked payer account details, but does not document a payer-name field. The code stores a payer name only if Cashfree explicitly includes one in its signed payment payload. Otherwise, the receipt/admin record must show that the gateway did not provide it; never relabel the entered checkout name as a bank-verified name.

## Release boundary
- This work stays on `feature/video-learning-center-pricing-offer-2026-12-02`.
- No Production D1 migration, Production secret change, `main` merge or Production deployment is authorised by this Preview checklist.

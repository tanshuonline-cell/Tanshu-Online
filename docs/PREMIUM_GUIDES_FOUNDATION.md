# Tanshu Online Premium Guides — Foundation

## Product intent

A standalone, mobile-first, bilingual knowledge product inside the Tanshu Online ecosystem. Its job is to help people understand difficult government document processes before they spend time or money applying. The product must be useful, calm, trustworthy and commercially clear without promising approvals.

## Safety boundaries

- This module is isolated under `premium-guides/`; it must not import or modify the existing homepage application.
- Do not edit `src/App.tsx`, the homepage shell, Header, Hero, tool directory, GovernmentServices, existing Digital Seva, Video Learning Center, Academy, customer login or current payment routes for this project.
- No production deploy, database migration, SQL execution, secret changes or payment activation without a separately reviewed step.
- Never publish unverified legal requirements, fees, timelines, document alternatives or guaranteed outcomes.
- Never collect Aadhaar number, OTP, biometrics or identity document uploads merely to sell a guide.

## Deployment isolation

Recommended first deployment: a separate Cloudflare Pages project connected to this same repository, with its root directory set to `premium-guides`. Build command: `npm run build`; output directory: `dist`. This allows the existing root application and its Pages Functions to remain outside this deployment. Add a custom domain such as `guides.<owned-domain>` only after the domain is configured and the preview is accepted.

The current implementation now includes a standalone `premium-guides/` reader app, public catalogue API, admin-only guide manager, isolated Premium Guides D1 tables, Cashfree order creation and server-side payment verification for paid written guides. The API currently runs in the main Tanshu Online Pages Functions and uses its `DB` binding; the new tables are separately named but are not a separate D1 database binding. The standalone reader is deployed as its own Pages project and calls the main site's API. Paid video checkout, verification and playback remain explicitly disabled (Coming Soon). Private object storage, a webhook-based payment path, and a dedicated `PREMIUM_GUIDES_DB` binding are not implemented by this release.

## Planned backend boundaries

- Separate D1 binding: `PREMIUM_GUIDES_DB`, with different Preview and Production database IDs.
- Separate Pages Functions namespace: `/api/premium-guides/*`.
- Separate private object storage for full guide assets and downloadable files. Do not put full guide bodies or files in D1.
- D1 should hold guide metadata, publication/version state, order references, verified payment state, entitlements, and audit events only.
- Payment order creation must calculate price server-side. Unlock only after server-side Cashfree verification or a valid signed webhook. Return URLs are not proof of payment.
- Webhook processing must verify the signature over the raw request body, validate amount/currency/order identity, be idempotent and never downgrade a paid order.
- Every protected guide/API/file request must check an active entitlement. Do not expose permanent public object URLs for paid content.
- Guest purchase and a safe restore mechanism should be designed before launch; do not force Gmail sign-in unless a clearly explained security requirement makes it necessary.

## Editorial model

Every guide must show:
- Last reviewed date and version.
- Applicable jurisdiction/state and the exact case conditions.
- Official source links and the date each source was checked.
- Clear distinction between legal rule, portal instructions, local office practice and practical suggestion.
- Required documents, conditional documents and lawful alternatives (only where the official rules support them).
- Application route, form walkthrough, fee/timeline only when officially confirmed.
- Rejection/rework steps and escalation/grievance path.
- A clear note that the relevant authority makes the final decision.

A guide must not be published while a material rule is uncertain or the official source is unavailable. Use a visible review status internally: Draft → Source review → Legal/process QA → Ready to publish → Published → Needs recheck.

## First content workstream

Aadhaar date-of-birth correction. Research separately for first update, repeat update, declared/approximate versus verified DOB, prior proof type, operator-error cases and exceptional update requests. Never present an affidavit as a universal substitute for a birth certificate. Confirm the current UIDAI SOP and any corrigenda/acceptable-document-list changes before publication.

## PWA / future Play Store

The scaffold includes a web app manifest. A service worker and install prompt should be added only after caching rules are designed so paid content, customer data, admin pages and payment responses are never cached publicly. The Android reader app can be considered after the website purchase/access flow is stable and current Play policies are rechecked. A consumption-only app and an in-app digital purchase flow have different policy requirements.

## Current scaffold scope

- Responsive bilingual landing/catalogue shell.
- Search and category filtering.
- Guide outline disclosure.
- Basic installable web-app manifest and icon.
- No checkout, database, admin editor or content unlock yet.

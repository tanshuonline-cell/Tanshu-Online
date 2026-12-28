# Tanshu Online — Consolidated Production Release Ledger
Last updated: 2026-12-29 (IST)

## Release safety rules
- Preview-first. No merge to `main`, Production deployment, SQL, or D1 migration without explicit owner approval.
- Before any consolidated release, re-fetch every PR, branch head, base branch, changed-file list, workflow/check result, and deployment status. Never rely on an old SHA or assume a PR is already included.
- Resolve stacked PR dependencies in base-to-head order. Do not merge a child branch before its parent changes are included.
- Preserve existing customer-facing flows unless the requested scope explicitly changes them: Cashfree, payment verification, Digital Seva, Aadhaar/PAN checkout, resume/restore, WhatsApp, customer login, Membership, Academy, Video Learning Center, Premium Guides, CSC tools and Media Studio.
- No production Go Live actions from Media Studio while validating Preview. Admin media changes must be saved as Draft Preview first.

## Current stacked homepage preview chain
| PR | Branch | Base | Status at ledger update | Scope |
|---|---|---|---|---|
| [#190](https://github.com/tanshuonline-cell/Tanshu-Online/pull/190) | `feature/premium-guides-homepage-responsive-preview-2026-12-28` | `feature/premium-guides-first-party-integration-check2-2026-12-28` | Open, draft, not merged | Premium homepage showcases and Digital Product Studio |
| [#191](https://github.com/tanshuonline-cell/Tanshu-Online/pull/191) | `feature/video-learning-center-top-placement-preview-2026-12-29` | `feature/premium-guides-homepage-responsive-preview-2026-12-28` | Open, draft, not merged | Move/polish Video Learning Center; preserve existing catalog and purchase callbacks |
| [#192](https://github.com/tanshuonline-cell/Tanshu-Online/pull/192) | `feature/expanded-government-services-preview-2026-12-29` | `feature/video-learning-center-top-placement-preview-2026-12-29` | Open, draft, not merged | New expanded Government Services section and three separate 9:16 video slots |

### PR #192 implementation record
- New component: `src/components/ExpandedGovernmentServices.tsx`.
- Placement: after Video Learning Center and before the existing Digital Services & Tools overview.
- Categories: All, Aadhaar, PAN, Driving Licence, Ration Card, State Certificates, Ayushman, Govt Schemes, More.
- Includes all 28 States and 8 UTs in the state selector; includes requested Bihar and Jharkhand Ration Card Passbook / RC Print entries and Ayushman Card entries.
- Three separate guide/video slots: Document Checklist, Step-by-Step Apply, Scheme & Card Guide.
- Media Studio: independent key `homepage.expanded-government-services`; each slot supports English/Hindi title, thumbnail, optional direct HTTPS MP4/WebM URL, visibility toggle, Save Preview and Go Live. The homepage reads the saved topics and plays a configured direct video with controls.
- The old `QuickAadhaarPanServices.tsx` component and its existing payment/restore flow are not edited by PR #192.
- New/uncertain services without a verified matching existing form route are deliberately not connected to a guessed payment flow. Verify official state/department routes and add explicit flow mappings before enabling payments.
- No database schema, SQL, D1 migration, Cashfree, payment callback, or Production configuration change was made in this PR.

## Other open Premium Guides preview work to reconcile before Production
These PRs were independently rechecked on 2026-12-29 and were open/not merged at that time. They must be rechecked and dependency-ordered at release; this list is not a declaration that every one is ready to merge.

| PR | Branch | Base | Scope |
|---|---|---|---|
| [#175](https://github.com/tanshuonline-cell/Tanshu-Online/pull/175) | `feature/aadhaar-dob-guide-preview-2026-12-28` | `main` | Aadhaar DOB + Name/Surname guides: no-document and first-enrolment paths |
| [#172](https://github.com/tanshuonline-cell/Tanshu-Online/pull/172) | `feature/premium-guides-media-studio-preview-2026-12-27` | `preview/premium-guides-academy-style-checkout-details-2026-12-27` | Premium Guides DP and 31 shared thumbnails in Media Studio |
| [#171](https://github.com/tanshuonline-cell/Tanshu-Online/pull/171) | `preview/premium-guides-academy-style-checkout-details-2026-12-27` | `preview/premium-guides-remove-legacy-shelf-2026-12-27` | Academy-style Premium Guides video purchase details |
| [#170](https://github.com/tanshuonline-cell/Tanshu-Online/pull/170) | `preview/premium-guides-remove-legacy-shelf-2026-12-27` | `preview/premium-guides-academy-video-covers-2026-12-27` | Remove legacy Premium Guides shelf; preserve purchase restore |
| [#169](https://github.com/tanshuonline-cell/Tanshu-Online/pull/169) | `preview/premium-guides-directory-cards-2026-12-27` | `preview/premium-guides-academy-video-covers-2026-12-27` | Academy-style Premium Guides directory cards |
| [#168](https://github.com/tanshuonline-cell/Tanshu-Online/pull/168) | `preview/premium-guides-academy-video-covers-2026-12-27` | `fix/premium-guides-video-coming-soon-guard-2026-12-27` | Premium Guides Coming Soon video covers |
| [#166](https://github.com/tanshuonline-cell/Tanshu-Online/pull/166) | `fix/premium-guides-video-coming-soon-guard-2026-12-27` | `fix/premium-guides-preview-api-isolation-2026-12-27` | Keep Premium Guides video course Coming Soon |
| [#165](https://github.com/tanshuonline-cell/Tanshu-Online/pull/165) | `fix/premium-guides-preview-api-isolation-2026-12-27` | `feature/premium-guides-paid-video-course-preview-2026-12-27` | Premium Guides Preview API isolation |
| [#164](https://github.com/tanshuonline-cell/Tanshu-Online/pull/164) | `feature/premium-guides-paid-video-course-preview-2026-12-27` | `preview/premium-guides-motion-approved-baseline-1da9` | One-purchase Premium Guides video course architecture |

## Previously tested / existing production baseline — retain unless explicitly changed
- Video Learning Center paid catalog, Cashfree success/unlock, downloadable receipt, Play Now and restore/reopen behavior.
- Digital Seva service-specific payment selection and incomplete-application recovery/resume flow, including explicit consent on recovered submissions.
- Premium Guides written-guide purchase/access, branded receipt and restore; video/audio availability restrictions and Coming Soon states.
- Homepage hero, Media Studio settings, Document & Learning Showcase, Digital Product Studio, navigation, core services and customer access.
- AdSense/content-quality work and the current Pages deployment/domain configuration.

## Mandatory final release gate (must be checked again immediately before Production)
- [ ] Reconcile every open PR and all parent/base dependencies; record exact final commit SHAs.
- [ ] Confirm all user-approved homepage and feature changes are included; no duplicate or missing sections.
- [ ] Build/lint/type-check all affected code and inspect all GitHub Actions results.
- [ ] Obtain and test the exact Cloudflare Preview deployment(s); do not infer Preview success from a GitHub PR alone.
- [ ] Test desktop and mobile layouts, bilingual labels, search/category/state filters, all three media slots, and disabled/unverified routes.
- [ ] Regression-test existing Quick Aadhaar/PAN service selection, payment mapping, Digital Seva checkout, Cashfree verification, restore/resume, receipts, video purchase/access, Premium Guides purchase/restore, login, WhatsApp, Membership and CSC tools.
- [ ] Confirm no unintended D1 binding, schema, migration, SQL, secret, or Production setting change.
- [ ] Only after owner confirms the final checklist, request explicit Production approval and release in the agreed dependency order.
- [ ] After deployment, verify Production behavior and record deployed commit(s), deployment IDs/URLs, and post-release tests.

## Current validation state
- PR #192 is draft/open and not merged.
- At the last GitHub workflow query for its initial PR head, no workflow runs were returned. Recheck after the latest commits.
- No verified Cloudflare Preview URL has been recorded yet.
- Do not treat this branch or any listed PR as Production-ready until the final release gate is complete.

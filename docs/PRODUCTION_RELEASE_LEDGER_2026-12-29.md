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
- The dedicated preview workflow is configured. First run failed at setup-node because the repository has no npm lockfile; the cache setting was removed. The next TypeScript run then reported 11 diagnostics in pre-existing files outside this feature: 4 in `functions/api/premium-guides/create-package-order.ts` (in the base Premium Guides code) and 7 in `src/features/business-services/BusinessServicesShowcase.tsx` (introduced by stacked PR #190). It reported no diagnostics in `ExpandedGovernmentServices.tsx`, `MediaStudio.tsx` or `App.tsx`. These unrelated Premium Guides payment and Digital Product Studio files have not been changed here. The workflow was adjusted so the Vite production build runs even when the repo-wide typecheck fails; check the build step separately and keep the known typecheck failures on the consolidated release blocker list.
- Cloudflare bot confirmed a successful Preview deployment for commit `57af5a5` at https://a64b18b2.tanshu-online.pages.dev; stable branch preview URL reported as https://feature-expanded-government.tanshu-online.pages.dev. The current branch head `2ca0ef8` adds only the release-ledger documentation update after that deployed code.
- Live visual/browser inspection remains pending; no manual payment or Go Live actions have been performed.
- Do not treat this branch or any listed PR as Production-ready until the final release gate is complete.


## 2026-12-29 follow-up work — official routing and safeguards
- Expanded the new directory with official portal actions for Aadhaar, Sarathi, Bihar Smart PDS 2.0/ePOS, Jharkhand Aahar/PDS, NFSA State Food Portals, Bihar ServicePlus RTPS, UP eDistrict, Chhattisgarh eDistrict, Jharsewa, Odisha eDistrict, Tamil Nadu e-Sevai, AP Seva, NHA Ayushman beneficiary, PM-KISAN, PMAY-G, PMAY-U, NSP, e-Shram, EPFO, ECI Voters' Services, Passport Seva, ABHA and Civil Registration System.
- Added state-filter behavior: State Certificates and Ration Card categories display verified entries for the selected state, or clearly marked payment-disabled pending entries for other States/UTs. Selecting All displays the complete verified directory list.
- Added official portal mapping for all 36 States/UTs. 34 use the unified service portal URLs listed in DARPG's NeSDA Nov-2025 report; Mizoram and Lakshadweep use the official UMANG aggregator because the report identifies no single unified portal for them. A portal link is not treated as proof that every certificate is available in every district.
- Added the required Bihar and Jharkhand ration card passbook/RC-print entries as official-portal-only pending exact service confirmation; no false payment mapping.
- Added Ayushman as a visually highlighted category and separated PMAY Rural and Urban.
- Added Birth/Death certificate official CRS route with a note that CRS coverage is not uniform across all States/UTs.
- Added Aadhaar mobile-number update and photo/fingerprint/iris updates as centre-visit services (UIDAI official route only; no false online-only claim).
- Added One Nation One Ration Card portability, PM Samajik Sahayata Yojana (formerly NSAP; old-age/widow/disability pension) and DigiLocker issued-document access.
- Added Aadhaar mobile-number and photo/fingerprint/iris updates as centre-visit-only services; no online-only claim or Tanshu payment route is presented.
- Video cards are true 9:16 vertical slots. Scroll reveal uses IntersectionObserver with reduced-motion support and a subtle connecting-line animation.
- Media Studio supports each slot's own English/Hindi title, thumbnail, visibility and HTTPS video URL. Accepted video sources: direct MP4/WebM, YouTube (including Shorts) and Google Drive file links. YouTube embeds use youtube-nocookie; Drive uses its preview endpoint.
- Dedicated workflow: `.github/workflows/government-services-preview-ci.yml` runs TypeScript check and Vite build. Initial run failed before dependency installation because setup-node npm cache required a lockfile that this repository does not contain; cache setting was removed. Completed run #32 on commit `644a71e` shows TypeScript check failure with 11 diagnostics but Vite production build success. No diagnostics were reported in the new Government Services component. This run covers the latest feature code before the documentation-only ledger commit.
- Existing QuickAadhaarPanServices.tsx, DigitalSevaPage.tsx, DigitalSevaApplicationForm.tsx, serviceCatalog.ts, Cashfree/payment handlers, D1/database and Production settings remain untouched by this follow-up.

## Official source references used for route verification
- UMANG trending/State services: https://web.umang.gov.in/
- DARPG NeSDA Nov-2025 official unified State/UT portal directory: https://www.darpg.gov.in/static/uploads/2026/03/c62fce573ccc5336e26a26d5f51416ae.pdf
- PIB official 2026 PM Samajik Sahayata Yojana renaming: https://www.pib.gov.in/PressReleasePage.aspx?PRID=2323266
- Ayushman beneficiary portal and NHA official guidance: https://beneficiary.nha.gov.in/
- Sarathi: https://sarathi.parivahan.gov.in/
- Bihar Smart PDS 2.0: https://ar.smartpds.nic.in/login
- Bihar RTPS/ServicePlus: https://serviceonline.bihar.gov.in/
- Jharkhand Aahar/PDS: https://aahar.jharkhand.gov.in/ and https://pds.jharkhand.gov.in/
- NFSA State Food Portals: https://www.nfsa.gov.in/portal/State_Food_Portals
- UP eDistrict: https://edistrict.up.gov.in/edistrictup/
- Chhattisgarh eDistrict: https://edistrict.cgstate.gov.in/
- Jharkhand Jharsewa: https://jharsewa.jharkhand.gov.in/
- Odisha eDistrict: https://edistrict.odisha.gov.in/
- Tamil Nadu e-Sevai: https://www.tnesevai.tn.gov.in/Citizen/
- Andhra Pradesh AP Seva: https://vswsonline.ap.gov.in/#/home
- PM-KISAN: https://pmkisan.gov.in/
- PMAY-U 2.0: https://pmaymis.gov.in/PMAYMIS2_2024/PmayDefault.aspx
- NSP: https://scholarships.gov.in/Students
- e-Shram: https://register.eshram.gov.in/#/user/self
- EPFO Passbook: https://passbook.epfindia.gov.in/MemberPassBook/login
- ECI Voters' Services: https://voters.eci.gov.in/
- Passport Seva: https://www.passportindia.gov.in/psp/Apply
- ABHA: https://abha.abdm.gov.in/
- Civil Registration System: https://dc.crsorgi.gov.in/crs/home

## 2026-12-29 — Quick Government Services legacy-design correction (Preview only)

Owner clarified that the new Government Services list must use the established Quick Government Services interaction and visual design, not a long inline service grid. The following correction is now committed on the PR #192 preview branch:

- Reused the existing dark navy / gold / red Quick Government Services panel styling and existing Media Studio `quick-government.background` image setting. No new image-management mechanism or database setting was added.
- Replaced the long inline results grid with the legacy-style dropdown interaction: All and each category opens a slow-motion, scrollable list; search filters the list; category tabs stay on one horizontally scrollable row on narrow screens.
- Preserved the three Government Services 9:16 video slots and their existing Media Studio settings.
- Made the new directory the single Quick Government Services panel directly after Video Learning Center. The former lower duplicate QuickAadhaarPanServices render is no longer mounted; the original component source remains untouched.
- Restored the visible Restore / Resume Form action through the existing App state callback and kept the quick-entry QR / copy-link feature.
- Service selection shows a document-preparation checklist, application guidance, official portal link, and Continue with Tanshu only when the service has an existing allowlisted payment mapping.
- No edits to DigitalSevaPage, DigitalSevaApplicationForm, serviceCatalog, Cashfree callbacks, D1/database/SQL/migrations, login or WhatsApp flows.

Latest design-correction commits:
- `650e838`, `6952c12`, `be5f985`, `3263ef1`, `b207ee0`, `da2a79a`, `16ae75d`.
- Latest branch head at ledger update: `16ae75dee9fdb83db4d4dda143f59f8c18189edb`.
- Previous CI run #32 is not validation for these newer changes. Re-run CI/build and confirm a fresh Cloudflare Preview deployment before manual browser inspection.
- Manual visual inspection is still pending. Check desktop/mobile layout, background image, category popup opening/scroll/search, State/UT filter, selected-service details, Continue routes, QR, and Restore / Resume Form. Do not submit a real payment or change production settings.
- PR #192 remains draft and unmerged; PRs #190/#191/#192 must not be merged or deployed to Production without explicit owner approval.

- Validation after the correction: GitHub Actions run #49 on code commit `16ae75d` completed. Vite production build succeeded. The repo-wide TypeScript step still fails only on the same 11 pre-existing/stacked-branch diagnostics: 7 in `src/features/business-services/BusinessServicesShowcase.tsx` and 4 in `functions/api/premium-guides/create-package-order.ts`. No TypeScript diagnostic was emitted for `ExpandedGovernmentServices.tsx`, `MediaStudio.tsx` or `App.tsx`.
- Cloudflare confirmed a successful deployment for commit `da2a79a`: https://e620dbc9.tanshu-online.pages.dev and stable branch preview https://feature-expanded-government.tanshu-online.pages.dev. A later category-row-only code commit `16ae75d` followed that deployment; a deployment confirmation for that exact commit is still pending.

## 2026-12-29 — Government Services Guide directory and Media Studio manager (Preview only)
- Added a Government Services Guide section directly below the Quick Government Services panel / Customer QR area and before the following homepage section.
- The guide directory is generated from the same service catalogue used by the Quick Government Services search, including the 28 States and 8 UT pending certificate / ration-card entries. Service identity, state and existing verified Tanshu service mapping are reused rather than duplicated or guessed.
- Each guide card supports an independent 16:9 poster/thumbnail through the existing Media Studio image upload and site-media draft/publish mechanism. Each poster uses its own government-guide:<service-id> media key and existing /api/homepage-image-upload endpoint; no new upload endpoint, storage bucket, database table or migration was introduced.
- Added a dedicated Government Services Guide Manager in Media Studio, plus a Government Services Guide media search/category. Admin can edit English/Hindi service names, About descriptions, required-document lists and Tanshu application steps for each service, and upload each service's poster separately.
- Customer guide detail view includes About, required documents, application steps, a separate official portal reference, and Apply Through Tanshu Online only where an existing verified service ID is present. Pending/unmapped services remain payment-disabled; no Continue to Official Portal is presented as Tanshu application.
- Guide content is stored through the existing /api/site-media draft/publish flow and image upload through the existing Admin-only endpoint. No new checkout or customer application flow was created.
- Existing Quick Government Services, Cashfree, payment callbacks, Digital Seva application form, document upload, receipts, restore/resume, WhatsApp and login code paths were not intentionally changed by this guide addition.
- Current code commits: c3eba4b, 8612eae, f5e00fa, ccf7d47, 171ced7, 1475816, 036326a.
- Validation remains pending: confirm a fresh GitHub Actions run/build and Cloudflare Preview deployment for exact head 036326af9ce50e6387e7f508dfa661692e73eed2, then inspect desktop/mobile guide cards, poster upload/save/preview, bilingual details, all catalogue entries and verified Tanshu continuation. Do not publish guide content or deploy to Production before Preview testing and explicit owner approval.

- Final guide UI refinement after the first implementation: when a customer opens a guide card, the expanded detail panel scrolls smoothly into view. The detail panel uses the currently selected Hindi/English document checklist and application steps.
- Latest code head after this refinement: e862ad972339184256a91a7ac77fac8ab85e38f9.
- No GitHub Actions workflow run or commit status was returned for this exact head at the time of this check; build/type-check is therefore not yet confirmed.


## Preview-only white-screen correction — 2026-12-29
- Root cause identified in `src/App.tsx`: the homepage-wide section reveal observer required `threshold: 0.06`. The newly expanded Government Services Guide made its containing homepage section exceptionally tall, so the required visible fraction could not reliably be reached; the parent section could remain at `opacity: 0`, making the content below appear blank.
- Corrected the homepage reveal observer to `threshold: 0`, so any intersection can reveal tall homepage sections while retaining the existing `rootMargin`, animation, and reduced-motion behavior.
- Fix commit: `7cce996856c9043e54e517faa937ca8e92b35139` on `feature/expanded-government-services-preview-2026-12-29`.
- Scope: only the homepage reveal threshold changed. Video Learning Center catalogue, video sources, Cashfree, checkout, Digital Seva, customer access, and existing government-service payment flows were not edited by this correction.
- Validation: pending CI and a fresh Cloudflare Preview visual check, especially scrolling from Video Learning Center through the Government Services and all subsequent homepage sections. No Production deployment or merge authorized.


## Preview-only Government Services reveal correction — 2026-12-29
- Further source review found a second, independent reveal threshold inside `src/components/ExpandedGovernmentServices.tsx`. The large third reveal target contains the Quick Government Services panel and the full Government Services Guide directory; its prior `IntersectionObserver` required a 12% intersection ratio. Because this target is exceptionally tall, it could remain at `opacity: 0` while its navy/blue parent background occupied the page.
- Changed only this component's reveal observer to `threshold: 0` with `rootMargin: '0px'`, so the tall target is revealed as soon as it intersects the viewport. No service catalogue, content, card, media, checkout, payment, Digital Seva, login, WhatsApp or database code was changed in this correction.
- Code commit: `5598f435b5134889a4009264a109422c5441ea64` on the existing PR #192 preview branch.
- This is a source-based root-cause correction; visual confirmation is still pending. Run the existing CI/build and wait for the exact commit's Cloudflare Preview deployment before asking the owner to recheck. PR #192 remains draft/unmerged; Production remains untouched.


## Government Services Guide UX and Bihar ration-card correction — Preview only
- Expanded the Government Services Guide section to break out to the full viewport width instead of inheriting the narrower max-width panel, removing the large side gutters for this section while leaving the preceding Quick Government Services panel and three video slots in place.
- Guide directory now initially shows 12 entries, with a More Government Services control that reveals the next 12 and smoothly scrolls to the new batch; Show Less returns to the initial set and smoothly returns to the section.
- About and Read Guide now open a dedicated accessible modal overlay instead of expanding a long inline panel. About shows the service overview and can switch to the full guide; Read Guide opens the documents and steps. Escape and backdrop click close the modal, and background page scrolling is locked while it is open.
- Bihar ration services now have a separate explicit “Apply for a New Ration Card” entry alongside the existing member add/remove/family split and RC print entries. The new-application entry opens Bihar Government Smart PDS 2.0; no unverified Tanshu checkout mapping or payment CTA was invented. Official Bihar district portal confirms new ration card applications and member operations through Smart PDS 2.0: https://sheikhpura.nic.in/service/online-civil-supply-pds-shop-tracking/ .
- Code commits: `2309f09` (layout, modal, pagination and Bihar service split), `f72f3a9` (preserve default guide steps in modal).
- Validation pending: fresh CI/build, exact-head Cloudflare Preview deployment, and owner visual confirmation. No Production deployment, merge, payment flow, database, login or WhatsApp changes.


## 2026-12-29 — Government Services panel separation and Guide visual treatment (Preview only)
- Corrected the structural nesting: the blue Quick Government Services panel now ends after its own QR and Important eligibility/safety note. The full-width Government Services Guide is a separate sibling section below it, with a deliberate vertical gap; it is no longer nested inside the blue panel.
- Replaced the Guide's blue-toned backdrop with a dark black/charcoal graphic treatment using subtle red and muted gold/yellow line-grid geometry and angular accent lines. Kept the existing full-width breakout layout and card content.
- Changed the desktop Guide grid to four columns at large breakpoints; it remains two columns on small/tablet layouts and one column on narrow mobile.
- Added a dedicated IntersectionObserver reveal for Guide cards, including newly revealed batches after More Government Services, with smooth easing and reduced-motion support. Existing 12-card initial limit, More/Show Less, About/Read Guide modal, Bihar ration-card entries, official links, and existing Tanshu mappings remain intact.
- Code commit: 3042cb7fbd0cbbbd2c4f3d762ea1934e690859f9 (after intermediate layout/style commit 5ee9494ad660a2a8432bf6329c5715b643a7de07).
- Validation: workflow run #85 (ID 52394889582) completed. Vite production build succeeded. TypeScript check failed with the same 11 known diagnostics confined to `functions/api/premium-guides/create-package-order.ts` (4) and `src/features/business-services/BusinessServicesShowcase.tsx` (7); no diagnostics were reported in `ExpandedGovernmentServices.tsx`, `MediaStudio.tsx` or `App.tsx`. Confirm the exact Cloudflare Preview deployment and visual behavior before asking owner to test.
- No Production merge/deploy, SQL, D1/schema/migration, payment/Cashfree, customer application, QR, Restore/Resume, login, WhatsApp or Video Learning Center flow changes were intended.


## 2026-12-29 — Government Services Guide modal, descriptions and arrow motion (Preview only)
- Moved the guide reader into a React portal attached to `document.body`, avoiding the transformed full-width Guide section becoming the containing block for a fixed-position modal. This keeps About / Read Guide centered and independent of the card grid and surrounding panels.
- Added coordinated backdrop fade and dialog fade/translate/scale opening and closing; backdrop click, close button and Escape use the same animated close path. Body scroll is locked while the reader is open and restored on cleanup; modal content has contained, smooth scrolling and reduced-motion fallbacks.
- Added a compact check-mark description line to every service card using the configured short description, falling back to the service note or a safe generic description.
- Gave About a cyan/blue visual treatment and Read Guide a rose/red treatment so the actions are distinct on the dark guide cards.
- Added slow horizontal drift to right-arrow icons throughout the Government Services section and reader.
- Commits: `7bd4e3f6221f72900dca43783e809d8f5180593e`, `dcfa96273ae2536b0271d9637a66abe1d4d24a7a`.
- Validation: code committed to the Preview branch only. A workflow run for the latest commit was not yet returned by GitHub at ledger update; inspect TypeScript and Vite build before asking owner to test. Prior stacked-branch diagnostics remain known in Premium Guides and Digital Product Studio; do not attribute those to this component without fresh logs.
- No Production merge/deploy, SQL, D1/schema/migration, payment/Cashfree, customer application, QR, Restore/Resume, login, WhatsApp or Video Learning Center flow changes were intended.

- Follow-up motion refinement: modal entry now activates on the next animation frame so the initial closed-to-open fade/scale transition is actually observable; commit `1de4d26d37e63c5a84eabe5d862299d1dc485d0b`.


## 2026-12-29 — Bilingual Government Services Guide and action styling (Preview only)
- Added an independent Hindi / English switch inside every Government Services About / Read Full Guide / Read Guide modal. Switching language updates the service heading, configured description, required documents and application steps without changing the site's global language setting.
- Where Hindi guide fields have not yet been configured in Media Studio, the reader now uses safe Hindi fallback descriptions, category-specific Hindi document checklists and Hindi application steps instead of silently showing English content. English continues to use configured English fields and safe defaults.
- Updated Tanshu application actions to a premium deep-teal / emerald gradient with white text. Updated official-portal actions to a clean white surface with green text and border, both in the guide reader and selected-service details.
- Replaced the legacy UIDAI page URLs used by Aadhaar lost-number and mobile/biometric service entries with the official myAadhaar portal root: https://myaadhaar.uidai.gov.in/ . The Aadhaar Address Update (Document Based), HoF/C-O and e-Aadhaar entries already use this official root. Other departments' and States' URLs were not changed. UIDAI confirms myAadhaar as its online services portal and identifies it for online address/document updates: https://uidai.gov.in/en/aadhaar-online-services and https://uidai.gov.in/en/my-aadhaar .
- Changed the Government Services search-results list to an absolutely positioned overlay beneath the search input, so opening/closing search results no longer increases/decreases the blue panel's layout height and pushes content down abruptly.
- Confirmed in source that the Aadhaar Address Update (Document Based) entry still maps to the existing `aadhaar-address-doc` Quick Government Services service ID. The existing QuickAadhaarPanServices entry remains in place and its established Continue route is unchanged; no service catalogue/payment mapping, checkout, Cashfree, backend, database, login, WhatsApp or Digital Seva code was edited in this task.
- Code commits: `266a8af84341eb09413b72895bba6025efd28317` and `df24aa3f51516ae7e5d4046fdc84345fad3b603f`.
- Validation: source-level checks confirm the bilingual control, Hindi fallbacks, overlay dropdown, official UIDAI route replacement, Aadhaar document-service mapping and updated CTA classes. A fresh workflow result for the latest commit was not returned at ledger update; wait for/check the PR workflow and build. Cloudflare Preview deployment and visual/browser inspection remain pending. No Production merge or deployment has been performed or authorized.


## 2026-12-29 — Government guide handoff, scrolling and motion refinements (Preview only)
- Fixed the guide-to-application handoff: when the customer presses “Apply Through Tanshu Online” from About / Read Guide, the guide popup now runs its existing 260 ms close transition, unmounts, and only then invokes the existing `onContinue` navigation callback. This prevents the application / Choose Your Service screen from opening behind a still-visible guide popup.
- The underlying Government Services Guide section remains mounted while the existing Quick Government Services / Digital Seva application overlay is open. Its existing Close / Exit callback closes that overlay, so the customer returns to the same homepage section and scroll position.
- Hardened mouse-wheel handling on the All/search results dropdown: when the list has overflow, wheel movement is applied to that list itself and propagation to the page is stopped, preventing the whole page from unexpectedly moving while the pointer is over the results list.
- Improved guide heading and description wrapping/line-height with explicit leading, word wrapping and spacing to avoid bilingual service text appearing clipped or colliding with the sticky title strip.
- Made the main Tanshu application CTA more prominent with a deep teal-to-emerald gradient, cyan/emerald highlight border, layered shadow and a slow subtle sheen; reduced-motion preferences disable the sheen. Applied to both the modal CTA and the selected-service CTA.
- Explicitly included `#video-learning-center` in the homepage's existing 1.05-second IntersectionObserver reveal sequence even if it is nested inside another homepage wrapper. Existing video cards, pricing, payment, playback, catalog and source settings were not modified.
- Code commits: `2cc99b41e27e805827c9b8608bf668f82c9c6c91` (guide flow, list wheel, text layout, CTA) and `a29f20dcbe2e9f9f10d85688ae9389024f4c07d0` (VLC reveal inclusion).
- Source-level checks confirm the animated guide close precedes the existing callback, the list wheel handler, text wrapping classes, premium CTA sheen and explicit VLC reveal target. Workflow run #103 completed: dependency installation and Vite production build succeeded, but the TypeScript check failed. The available job summary does not expose the compiler diagnostics, so the failure has not been attributed to these changes or to pre-existing files. Cloudflare Preview deployment and visual/browser verification remain pending. No Production merge or deployment has been performed or authorized.

## 2026-12-29 — Government Services Search application handoff and Video Learning Center card reveal (Preview only)
- Corrected the Quick Government Services search-result action: selecting a service that already has a verified Tanshu service ID and is not pending now starts the existing Tanshu application handoff directly, rather than only closing the search dropdown and leaving the customer to discover a separate details CTA. Unmapped or pending entries still select and display their information; they do not open a payment flow.
- Confirmed the Aadhaar Address Update (Document Based) service still maps to `aadhaar-address-doc`, and the existing Digital Seva page explicitly allows this ID in its current Quick Service application flow. No new mapping, checkout, fee, payment, backend, database or migration was introduced.
- Added a dedicated slow scroll-reveal to the actual centered Free Intro Video card inside the Video Learning Center. The card now fades in while gently rising/scaling into place over 1.15 seconds when it enters view, independently of the already animated blue section panel. The observer re-runs when the asynchronously loaded intro-video data becomes active, so the reveal is attached even when the video arrives after the initial homepage render. Reduced-motion preferences and browsers without IntersectionObserver retain a visible, non-animated card. Existing video playback, thumbnails, pricing, catalog and purchase actions are unchanged.
- Code commits: `d204e10` (direct search handoff), `a41ece7` (video-card reveal), and `5ca7200` (attach reveal after asynchronous intro-video load).
- Scope is limited to `src/components/ExpandedGovernmentServices.tsx` and `src/components/video/VideoLearningCenter.tsx`; no changes to Government Services Guide, Schemes, Restore/Resume, Digital Seva application internals, Quick Government payment logic, or lower homepage sections.
- Validation and Preview deployment are pending. PR #192 remains draft/unmerged; Production remains untouched pending owner testing and explicit approval.


## 2026-12-29 — Search result selection, paid-video reveal and Guide text contrast (Preview only)
- Corrected the Quick Government Services search interaction: selecting any search result now consistently closes the dropdown, fills the selected service into the search field, and opens its service details panel. For verified, non-pending Tanshu mappings, the existing “Continue with Tanshu” action is shown in that panel and invokes the same existing application-popup route used by the Guide CTA. Unmapped/pending services remain payment-disabled and continue to show their existing information/official-portal path. This replaces the previous direct-on-search-click handoff, which did not reliably expose the Continue action in the owner's Preview test.
- Improved readability of selected-service descriptions, application guidance and Guide modal descriptions/notes with a warm light background and dark text, preserving the existing blue/charcoal panel styling and all content.
- Applied the same dedicated 1.15-second slow scroll-reveal to each active paid Video Learning Center card as the Free Intro Video card. The observer now covers both free and paid video elements and reattaches when the paid catalog changes. Existing video IDs, titles, thumbnails, pricing, discounts, playback, purchase and access logic are unchanged. Reduced-motion and no-IntersectionObserver fallbacks remain visible.
- Files changed: `src/components/ExpandedGovernmentServices.tsx`, `src/components/video/VideoLearningCenter.tsx`, and this ledger.
- Validation: source changes committed to the PR #192 Preview branch only. Fresh CI/build and Cloudflare Preview deployment for the exact resulting commit are pending. Manual confirmation is still required for search → service details → Continue → existing application popup, all paid-card scroll reveals, and Guide text legibility. PR #192 remains draft/unmerged; Production remains untouched. No payment, database, migration, login, WhatsApp, Restore/Resume or Schemes logic was changed.


## 2026-12-29 — Top Aadhaar search handoff and text-only hover/selection readability (Preview only)
- Corrected the search result behavior for mapped services: selecting a verified, non-pending result now invokes the same existing `startService` → `onContinue` → Quick Government Services popup route used by the working Guide CTA, rather than leaving the customer on a details panel. Unmapped/pending services still open their information panel and do not enter payment.
- Added the Aadhaar Father / C/O Name (HoF Based) entry to the existing Aadhaar Address Update (Document Based) Quick Service route, with a distinct `hof-address-update` task key and the selected service label passed through the existing task-label field. This reuses the existing service form and payment route; no new fee, service backend, checkout, or database record was introduced. The ordinary Aadhaar Address Update entry continues to use the same existing `aadhaar-address-doc` mapping.
- Reverted the newly introduced cream/yellow paragraph background blocks in the selected-service and Guide descriptions. Restored transparent text-on-panel presentation and added a subtle brighter-text hover treatment plus a readable gold/blue text-selection highlight, without changing the surrounding panel colours or layout.
- Changed files: `src/components/ExpandedGovernmentServices.tsx` and this ledger only. No Video Learning Center code, Schemes, Restore/Resume, payment provider, Cashfree, Digital Seva internals, login, WhatsApp, or database logic was changed.
- Code commit: `f36cd2a84c764a336142a9805036a4c9b34907e7`.
- Validation: CI and a new Cloudflare Preview for this exact commit are pending. Owner must verify both top Aadhaar search entries open the existing customer payment popup, the Guide CTA still opens its same form, and text hover/selection is legible. PR #192 remains draft/unmerged; Production remains untouched and no merge/deploy is authorized.


## 2026-12-29 — Government service search interaction follow-up
- Root interaction hardening in `src/components/ExpandedGovernmentServices.tsx`: raised the search region stacking level so the dropdown is not covered by adjacent homepage layers; stopped pointer-down propagation inside the search region/result list so the document-level outside-click handler cannot dismiss the list before a result click; made result clicks prevent/stop propagation and invoke the existing mapped-service handoff before closing the dropdown.
- Preserved the existing service mappings, `startService` / `onContinue` route, Quick Government Services customer form, payment flow, and official-portal behavior for unmapped services. No backend, database, migration, fee, or payment logic changes.
- Hover/focus highlight classes remain on result rows; this change restores reliable pointer targeting and keeps the existing amber hover/focus treatment.
- Verification status: source change committed; CI and Cloudflare Preview/manual browser checks pending. Do not treat as fully verified until Aadhaar Address, Aadhaar HoF, Bihar Residence, West Bengal Ration Card, and an official-portal-only result are tested on the exact Preview build.
- PR #192 remains draft/open; production untouched.


## 2026-12-29 — Restore the proven two-step service selection flow
- Root cause identified from repository history: the working implementation at commit `3a86a35` selected a search result with `setSelected(service)`, showing the selected-service panel and its explicit “Continue with Tanshu” action. Commit `f36cd2a` changed mapped search results to call `startService(service)` immediately and bypassed that established selection/Continue step. This was a regression from the previous interaction, not merely an Aadhaar mapping issue.
- Restored the prior result-row behavior in `ExpandedGovernmentServices.tsx`: selecting any result now sets the selected service and displays the existing action panel; mapped services proceed only when the user clicks “Continue with Tanshu”, and official-portal-only services retain their official portal action. Removed the extra pointerdown propagation interception added in the prior attempt; kept the current stacking-level adjustment and the existing hover/focus amber row highlight.
- Existing deep-link mappings and Digital Seva payment/customer form code were not changed. No backend, database, migration, fee, or payment changes.
- Verification: source diff confirms the search handler now matches the previously working two-step behavior from `3a86a35`. CI/Cloudflare Preview and browser interaction tests remain pending. Required checks: Aadhaar Address, Aadhaar HoF, PAN Name, PAN Father, PAN DOB, Bihar Residence, West Bengal Ration Card, and Official Portal-only result.
- PR #192 remains draft/open; production untouched.


## 2026-12-29 — Fix Quick Government Services dropdown click-dismissal race (Preview only)
- Identified a concrete event-ordering defect in the Quick Government Services search dropdown: a document-level `pointerdown` outside-click listener was closing/hiding the result list before the result button's later `click` handler could reliably run. This explains why the dropdown appeared to close while the service was not selected and why the selected-service panel did not appear.
- Changed only the outside-click listener from document `pointerdown` to document `click`. A result-row click now runs its own selection handler first; the document click handler then sees that the click target is inside the search area and leaves selection intact. Genuine clicks outside the search area still dismiss the dropdown, and Escape still closes it.
- Preserved the result-row select → selected-service panel → explicit Continue interaction, service mappings, hover/focus styling, and existing Guide CTA/application/payment routes. No Digital Seva internals, payment, backend, database, fee, migration, login, WhatsApp, Schemes, or Restore/Resume logic changed.
- Code commit: `c9ede9ebefd33d9d5175f46e4649a4cfc609ad4c`. This is a source-level root-cause fix; CI, Cloudflare Preview deployment for this exact commit, and manual browser confirmation remain pending. Do not claim the customer-facing issue is resolved until the first two Aadhaar rows and the PAN/state controls are tested on that exact Preview.
- PR #192 remains draft/open; Production remains untouched.


## 2026-12-29 Quick Government Services regression investigation and QR Continue restoration
- Compared the Production `main` implementation in `src/components/QuickAadhaarPanServices.tsx` and `src/App.tsx` against PR #192.
- Confirmed Production renders the original Quick Aadhaar/PAN component with the selected-service `Continue` action beside the QR code. PR #192 replaced that rendered component with `ExpandedGovernmentServices`; the old component file remained in the repository but was no longer rendered. The new section had a QR code but no corresponding QR-side Continue action. This explains the missing visible Continue path; the earlier ledger statement that the old component was untouched did not capture that it had been removed from the homepage render tree.
- Existing expanded-section result selection remains a two-step selection flow. The outside-click dismissal was changed from document `pointerdown` to `click` in commit `c9ede9e` so the result row's click handler can set the selected service before outside dismissal runs.
- Commit `f111beb` restores a clear action beside the QR: mapped, non-pending services use the existing `startService` → `onContinue` → existing Quick Government Service form handler; unmapped services expose their official portal instead; no selection shows a disabled prompt. The duplicate in-panel Tanshu CTA was replaced with a direction to the QR-side Continue action.
- The selected-service details panel now scrolls into view after a result is chosen, and changing State/UT clears any stale search query so results for a previously searched state cannot hide the newly selected state's entries.
- State/service mapping safeguards remain: Bihar ration-card entries and Jharkhand ration-card entry are official-portal-only because no verified Tanshu payment mapping exists for those exact routes; Jharkhand state certificate entries and Bihar RTPS certificate entries retain their existing mapped service IDs. Do not invent or enable a payment mapping for a portal-only service.
- Scope is limited to `src/components/ExpandedGovernmentServices.tsx` plus this ledger. No change to service catalog, Digital Seva forms, payment callbacks, Cashfree, D1/SQL, WhatsApp, Restore/Resume, Video Learning Center or Premium Guides.
- PR #192 remains draft/open. Production remains untouched. The new code requires a fresh GitHub workflow result and an exact Cloudflare Preview deployment plus manual browser testing; no visual/manual test is claimed.


## 2026-12-29 Direct Quick Government Services search handoff + scroll correction
- User confirmed the Government Services Guide → “Apply Through Tanshu Online” → existing customer form path works, while the Quick Government Services search path still fails. The Guide flow must remain untouched.
- Source inspection found two concrete causes in `ExpandedGovernmentServices.tsx`:
  1. Search-result click only set `selected` and closed suggestions; it did not invoke `startService`. The Continue button was placed separately in the QR footer, requiring another scroll/action and explaining why a result click did not reach the customer form.
  2. A `useEffect` called `selectedPanelRef.current.scrollIntoView()` after selection. This programmatically scrolled the whole page to the selected panel, matching the reported page-jump/scroll confusion.
- Commit `9484459` changes mapped, non-pending services (and the Digital Seva center action) so clicking the suggestion immediately calls the existing `startService` function. This calls the same `onContinue` callback used by the Guide cards, which opens the existing `DigitalSevaPage` customer form overlay. No new form, payment flow, service mapping, or backend was introduced.
- For entries without a verified Tanshu `serviceId` (including official-portal-only and pending items), selection remains informational and does not invent a Tanshu payment route.
- Removed the forced `scrollIntoView` effect so selecting a result no longer jumps the page to a lower panel.
- Made the suggestion list use a bounded viewport height, explicit vertical overflow, overscroll containment and wheel-capture handling so the suggestions area itself owns wheel scrolling when its content exceeds the visible height.
- No changes to Government Services Guide cards, modal, Guide CTA, its working handoff, Digital Seva form implementation, payment callbacks, Cashfree, D1/SQL, WhatsApp, Restore/Resume, Video Learning Center, or Premium Guides.
- PR #192 remains draft/open; Production remains untouched. Fresh CI and Cloudflare Preview/manual tests are required; no success is claimed until verified.


## 2026-12-29 — Remove duplicate official-portal actions in selected service details
- Removed the two redundant official-portal links from the selected-service information panel in `ExpandedGovernmentServices`.
- Kept the single official-portal action in the lower action row beside the Customer QR area for services without a Tanshu application mapping.
- No Guide content, service mappings, payment flow, customer form, QR destination, or backend/database behavior changed.
- Code commit: `e517576589d23774bb1335a5e0be966f2daacc79`.
- Verification: exact source-string check confirmed both duplicate detail actions were removed and one lower official-portal link remains in the component. Visual/browser verification and CI are still pending.

## 2026-12-29 — Restore selection-first Quick Government Services search UX (Preview only)
- Reverted the regression in the search-result interaction: clicking any search result now only selects that service, closes the suggestions, and places its bilingual title in the search field. It no longer calls `startService` directly from the result click.
- Added a subtle pale-yellow selected-row state tied to the selected service ID, so the chosen result remains visibly highlighted.
- The existing QR-side action row now reveals its existing Continue button for selected, mapped, non-pending services; clicking it calls the existing `startService(selected)` handoff to the existing customer form. Services without an active Tanshu mapping retain the single QR-side Official Portal action.
- Kept the Government Services Guide implementation and its existing direct Apply Through Tanshu Online route unchanged. No service mappings, customer form, payment, Cashfree, backend, database, migration, fee, Schemes, Restore/Resume, Video Learning Center or Premium Guides code was changed in this correction.
- Code commit: `8650cc7c62acb79bc4777322bfcd4ba60f3bfb9a`.
- Validation: exact source assertions confirm selection-only result clicks, selected-row highlighting, existing QR-side Continue handler and single Official Portal branch. CI/build, Cloudflare Preview deployment for this exact commit, and manual browser tests are still pending. Required Preview checks: Aadhaar Address, Aadhaar Father/C/O, PAN mapped service, one mapped state certificate, and one portal-only service; verify Guide CTA remains unchanged. PR #192 remains draft/open; Production remains untouched.

## 2026-12-29 — Quick Government Services dropdown hit-testing, stacking and visible Continue correction (Preview only)
- Inspected the exact current ExpandedGovernmentServices.tsx source after the owner reported that search suggestions were hanging below the blue Quick Government Services panel, early rows were difficult to hover/click, and Continue was not visible.
- Confirmed two concrete UI risks in the implementation: (1) the dropdown intercepted wheel events with a custom capture handler that called preventDefault(), stopPropagation() and manually adjusted scrollTop, despite native overflow already being configured; (2) the dropdown was nested inside a z-10 content stacking context while the later QR/footer sibling also used z-10, allowing the footer layer to paint over the lower portion of an expanded dropdown. The mapped-service Continue action was only in the lower QR/footer row, not beside the selected service details.
- Removed the custom wheel-capture handler and retained native contained vertical scrolling. Raised the main Quick Government Services content layer above the QR/footer sibling so the suggestions dropdown can paint and receive pointer events above that footer. Added a clearly visible Continue button directly in the selected mapped-service details panel, using the same existing startService(selected) handler and existing customer-form handoff. Kept the official-portal action for unmapped/pending services and removed the disabled “Select a service first” placeholder.
- No changes to service mappings, startService URL construction, Digital Seva customer form, checkout/payment, Guide implementation, Schemes, Restore/Resume, Video Learning Center, backend, D1/SQL or migrations.
- Code commit: b59725c50c82b900af85a1d4c29181d2e9ef231a.
- Validation so far is source-level only: assertions confirm the custom wheel handler and disabled placeholder are gone, the content stacking layer is raised, the selected mapped-service Continue is present, and the official-portal branch remains. CI/build, Cloudflare Preview deployment for this exact commit, and manual browser verification are still pending. Do not claim the visual issue is resolved until the owner tests this exact Preview.
- PR #192 remains draft/open; Production remains untouched and no merge/deployment is authorized.

## 2026-12-29 — Owner confirmation and production-preservation checkpoint
- The owner has now confirmed in chat that the latest Quick Government Services dropdown correction is working in their Preview. Record this as owner-reported manual Preview acceptance for the latest UI correction; do not mislabel it as an independently performed browser test.
- Latest targeted code change: commit b59725c50c82b900af85a1d4c29181d2e9ef231a. It removes the custom wheel-capture interception, raises the Quick Government Services content stacking layer above the QR/footer sibling, adds a mapped-service Continue action directly beside selected-service details, removes the disabled “Select a service first” action, and retains the Official Portal action for unmapped/pending services.
- Release ledger commit: 6723a8c893ad846736f7265d89103eddab43a4f3. PR #192 is still draft/open and based on feature/video-learning-center-top-placement-preview-2026-12-29. Production has not been merged or deployed.
- CI for the latest UI commit was still queued/in progress at the last check; this must be checked to completion before any release decision. A Cloudflare deployment URL/build identity for the exact PR head was not independently captured in this session.
- IMPORTANT production gate: do not merge PR #192 alone or cherry-pick only its latest fixes. Before production, reconcile the full cumulative approved scope and dependency chain across PR #190 (Premium Guides), PR #191 (Video Learning Center placement/reveal work), and PR #192 (Expanded Government Services), including every approved commit and this release ledger. Confirm each PR's current head/base and merge order; verify no approved work is omitted and no unapproved experiment or unrelated change is included.
- Production reconciliation must explicitly preserve: Premium Guides first-party /premium-guides routing and receipt UX; Video Learning Center placement, catalog, media/source, pricing, receipt and restore behavior; Expanded Government Services catalogue/Guide content and Media Studio configurability; existing Quick Government Services mapped-service customer form handoff; selected-service Continue visibility; dropdown native scrolling/layering; single official portal action for unmapped/pending entries; all existing customer name/mobile/email, terms, document upload, payment, receipt, WhatsApp, Restore/Resume, Aadhaar/PAN/CSC/Schemes, Membership, login/customer access and navigation behavior.
- Do not include unrelated files, accidental debug code, obsolete duplicate actions, abandoned UI experiments, generated artifacts, test-only changes or unapproved commits in production. No SQL, D1 schema change, migration, or backend change is authorized by this UI fix.
- Final production release remains blocked until: latest CI/build passes; all dependent PRs are reconciled and reviewed together; exact release commit(s) and changed-file list are recorded; Preview checks/regression checks are completed for the relevant flows; the owner explicitly approves production. Production must remain untouched until that approval.

## 2026-12-29 — CI blocker captured for release triage (do not hide or bypass)
- Checked the latest Actions run after the owner-approved UI Preview confirmation. The latest run for ledger head 6723a8c893ad846736f7265d89103eddab43a4f3 (run 52411002680) completed with failure at the TypeScript check. The subsequent ledger-only head does not change application source, but the release gate remains red until rerun/reconciled.
- Logged TypeScript failures are outside the Quick Government Services component: functions/api/premium-guides/create-package-order.ts lines 49–52 compare a narrowed written_audio type against video, bundle, written_to_video and video_to_written; src/features/business-services/BusinessServicesShowcase.tsx lines 147–149 read hindiTitle/title/imageUrl/videoUrl from a value inferred as {}; lines 179–181 read imageUrl/hindiTitle/hindiDescription from AppIdea although the type exposes hiTitle/hiDescription and no imageUrl.
- Do not conceal these failures, skip the TypeScript gate, or casually patch them as part of the Quick Government Services fix. During cumulative PR #190/#191/#192 reconciliation, identify the owning approved changes and correct each type issue in its proper scope, then rerun full CI. The owner-approved Quick Government Services UI Preview result remains recorded separately from CI status.
- Production remains blocked until TypeScript check and production build pass on the final cumulative release head.


## 2026-12-29 follow-up — Explore What's Possible and Learn & Grow homepage layout (Preview only)
- Child branch `feature/homepage-explore-learn-video-slots-2026-12-29` is based on the current PR #192 head, preserving the previous Expanded Government Services work in the dependency chain.
- Explore What's Possible: exactly two independently managed 9:16 portrait video slots above Digital Services & Tools. Admin controls include title, Hindi title, thumbnail upload, video URL and visibility.
- Digital Services & Tools: rename Explore CSC Tools to CSC Smart Tools; retain Sarkari Talk; add Digital Seva Center as the third card. Restore / Resume Form remains available as a secondary action on that card.
- Learn & Grow: retain the heading and only the Learn and Earn Academy card, with two Admin-managed 9:16 portrait video slots above it.
- Remove the homepage Our Core Services strip and Build Your Business group inside Explore What's Possible. Preserve the separate Build Your Business for the Digital World / Digital Product Studio showcase and its demos.
- Remove only the lower duplicate homepage Digital Seva entry panel. Digital Seva route, form, payment, uploads, receipts and Restore/Resume implementation remain unchanged; Restore / Resume moves to the overview card.
- Preserve Premium Guides, Document & Learning Showcase, Government Services Guide, Video Learning Center, Build Your Business for the Digital World, Build the Digital Product You Imagine, Tanshu Online Digital Academy, CSC & Cyber Cafe Toolkit, Membership and all later sections.
- Reuse existing site-media draft/publish and authenticated image-upload endpoints; no SQL, D1, payment/backend or storage-bucket changes are intended. Media Studio JSON parsing is hardened against malformed auxiliary responses.
- Acceptance pending: CI/build, Cloudflare Preview, owner visual test, Admin thumbnail upload/save/refresh, no-white-screen verification, Digital Seva/Restore tests and desktop/mobile regression.
- No Go Live, merge or Production deployment without explicit owner approval.


- CI trigger correction: the inherited dedicated workflow initially had path filters but did not include this child branch in its push list or PR #193's target branch in its pull_request list, so no run was created on first PR open. Both branch filters have now been extended for this Preview child branch; verify a new Actions run appears before accepting CI status.


- CI verification on code head `7ac9a89633dc71eae6fc0536f00513f9c0ed31e5`, run [52415870710](https://github.com/tanshuonline-cell/Tanshu-Online/actions/runs/52415870710): dependencies installed and Vite production build passed. TypeScript check remains failed only on the already-recorded unrelated Premium Guides and BusinessServicesShowcase type errors; the transient App `media` reference introduced during section removal was restored in this code head and no longer appears in the TypeScript error list. No new TypeScript errors were reported in the new overview or Media Studio code.
- The earlier run [52415757067](https://github.com/tanshuonline-cell/Tanshu-Online/actions/runs/52415757067) also confirmed Vite production build success and exposed the temporary App media-hook removal; that was corrected before the run above.
- Cloudflare Preview visual/browser and Admin image-upload/Save Preview/refresh tests have not been independently performed. Keep the Preview acceptance gate open; do not claim the white-screen issue is resolved until the owner tests photo save on the actual Preview site.


## 2026-12-29 follow-up — Three connected video slots in Explore What’s Possible and Learn & Grow (Preview only)
- Owner approved the follow-up layout change after confirming the scope: increase both homepage video groups from two to three independent 9:16 slots.
- Explore What’s Possible video titles: CSC Smart Tools, Sarkari Talk, and Digital Seva Center. The three slots use a connected graphic rail with animated line treatment and spacing; existing Digital Services & Tools service cards remain below with breathing room.
- Learn & Grow also has three independent 9:16 video slots with a connected graphic rail; the Learn and Earn Academy card is centered beneath the video row with clear spacing.
- Media Studio controls are expanded to three slots per group and merge existing saved slot settings by stable IDs so existing first and second slot settings are retained while the third slot is added. No media publish action is taken.
- Premium Guides and Document & Learning Showcase are outside the intended change scope and must remain unchanged. This is Preview-only; CI and Cloudflare Preview visual verification remain pending. Production remains untouched.

## 2026-12-29 — Premium video preview and Academy-linked video catalogue (Preview branch only)
- Added a compact premium video preview in the Learn & Grow group, immediately above the existing Learn and Earn Academy card. It reuses the existing active Free Intro Video where available and presents the three Academy course cards for Mobile Security, Jio Usage Statement and College Guide, and WhatsApp Security.
- Added a separate full-width video catalogue immediately after the existing primary Academy promo and before ReadyToUseTools / CSC & Cyber Cafe Toolkits. It contains the existing Free Intro Video, the three paid Academy course entries, and the fourth Call History Delete Permanently – Real Guide card marked Coming Soon.
- The three paid cards route to existing Academy course IDs and existing Academy About / Buy Now UI. Buy Now opens the existing Academy course checkout path (/api/academy/create-order, existing Cashfree SDK handoff, existing payment verification and 365-day course access). No new payment implementation was added.
- Updated the Jio course display title to the owner-corrected wording “Jio Usage Statement and College Guide”; the course ID and existing configured Academy price remain unchanged.
- The Call History Coming Soon description explicitly distinguishes local phone call-history deletion from telecom-provider records and does not claim that deleting a phone log erases carrier records.
- Payment-related API files, Cashfree handlers, Academy order creation/verification endpoints, D1/SQL, database schemas, payment-order records and customer access records were not changed. Existing Video Learning Center checkout and unlock handlers were not changed.
- Source-level checks confirmed the teaser and full catalogue placements, Academy route query handling, Jio title, and absence of malformed JSX in the edited homepage source. CI, Cloudflare Preview deployment, responsive visual checks, course About/Buy Now handoff, and real payment/access regression tests remain pending. Do not claim those tests passed.
- This remains Preview-only. No production merge or deployment is authorized.

- Additional readiness limitation: the Academy lesson API and migrations show that lesson playback depends on separately published rows in academy_course_lessons. The current GitHub source inspection cannot read the production D1 lesson rows, and the public API endpoint was not accessible to the web inspection tool in this session. Therefore, do not claim the three courses have published/playable lessons until each course is checked in Preview/Admin and a published lesson is confirmed. This UI work does not create or fabricate lesson records or YouTube sources.


### 2026-12-29 — Homepage video layout correction (Preview branch only)
- Removed the newly added paid-video teaser from the existing Learn & Grow group. The original Learn & Grow video slots and the Learn and Earn Academy card remain in their prior positions and structure.
- Moved the Free Intro Video into its own visual section immediately above the existing Tanshu Online Digital Academy / Learn & Earn Academy entry. The existing Academy promo thumbnail and Explore All Courses control were not changed.
- Kept the separate “Learn with Practical Video Guides” row immediately below the Academy entry, with exactly four visible cards: the three existing Academy courses (Mobile Security, Jio Usage Statement and College Guide, WhatsApp Security) plus Call History Delete Permanently – Real Guide.
- The Call History course was checked against the Academy course definitions in source: no dedicated course ID, configured checkout mapping, or separate purchase path was found. It therefore remains Coming Soon; its card now has a video icon and visible but disabled About / Buy Now controls so no non-existent checkout can be triggered.
- The three existing paid courses continue to use the same Academy course IDs and existing About / Buy Now routing. No payment, Cashfree, order, access, D1, SQL, or migration code was changed.
- Source-level placement/content checks were repeated after the correction. Build/CI, live Preview deployment, visual/responsive review, actual lesson publication, checkout handoff, and payment/access regression tests are still pending. This remains Preview-only; production is untouched.


## 2026-12-29 — Free video pair, animated catalogue rails and course return navigation (Preview only)
- Kept the existing premium Free Practical Videos section background, gradients, glow accents and overall card treatment; expanded the section to show two video cards with the owner-approved second title “Start Learning & Growing with Tanshu Online”.
- The second card reuses an already configured Academy intro video source for `mobile-security` when one exists. If that source is not configured, it displays the approved title and an explicit source-not-configured message; no video URL or content is fabricated. Admin Media Studio can configure the existing Academy intro source.
- Added a subtle animated emerald/cyan/violet divider between the two free cards and premium animated rail/glint treatment visible in the gaps between the four existing paid-guide cards. Responsive orientation adapts on narrow screens, and all new rail animations respect `prefers-reduced-motion: reduce`.
- Added a “Close · Back to Guides” action to the Academy course details view. It returns directly to the homepage “Learn with Practical Video Guides” section; the existing “Back to All Courses” action and Academy exploration remain available. Both About and Buy Now continue using the existing course IDs and checkout path.
- No course IDs, prices, payment APIs, Cashfree handlers, D1/SQL, migrations, lesson records, or production settings were changed. Preview-only; build, visual review and owner testing remain required. Production remains untouched.

- Source guard refinement: the second free-video player is rendered only when the configured Academy intro URL resolves to a valid YouTube video ID supported by the existing FreeIntroVideoCard. Other/missing URL formats retain the clearly labelled source-not-configured placeholder rather than rendering an empty player.


## 2026-12-29 — CSC & Cyber Cafe Toolkit visual refresh (Preview only)
- Created a separate child Preview branch `feature/csc-cyber-cafe-toolkit-design-2026-12-29` from the latest PR #193 head `222a6a744e0f1f493ab79d572575d68305564d13`. This keeps the preceding Premium Guides, Video Learning Center, Expanded Government Services, homepage overview, Free Video pair and paid-guide row changes in the dependency chain without modifying PR #193.
- Reworked only the homepage CSC & Cyber Cafe Toolkit section presentation: centered “TANSHU ONLINE LAB” heading and “Explore All Seven CSC & Cyber Cafe Tools” subheading, a subtle graph-grid background with a restrained animated trace, white tool cards, and a responsive grid. Desktop layout is four cards in the first row and three centered in the second; small screens use a compact two-column grid.
- The seven existing tool cards retain their current thumbnail sources, English titles, descriptions, Hindi copy, badges and Open Studio / Open Tool destinations. The existing tool IDs, card order, tool definitions, image overrides, click handlers, protected access wrappers and workspace settings are unchanged.
- Tightened the existing Basic / Advanced / Premium Membership section spacing and card padding only. Plan names, prices, durations, included tools, preview dialogs, membership access rules and handlers are unchanged.
- Updated the About section presentation with a centered heading (“Digital Tools for India’s CSC Centres, Cyber Cafés & Every Citizen”), a shorter responsive layout, subtle graph-line backdrop and framed image. The existing `about.story` Media Studio image override and fallback image are retained; story text, metrics, three information pillars and transparency notice remain.
- Removed only the empty “Practical Video Tutorials & Masterclasses / Latest Videos & Masterclasses” panel from the homepage. Source inspection found its current homepage filter requires `video_1793562264012` at ₹39, while the matching existing video record is configured at ₹49, so the filter yields no cards and leaves an empty heading/description panel. The dedicated `/videos` route, Complete Video Catalog, individual `/video/:id` pages, search-to-video navigation, video data, Cashfree checkout, payment verification, playback and restore-related code are retained. No video data or price was changed.
- No tool settings, thumbnails, title/description content, Open Studio actions, access plans, payment APIs, Cashfree, D1, SQL, migrations, Media Studio settings or Production configuration were intentionally changed.
- Preview-only. Build/CI, Cloudflare deployment for the exact latest commit, visual desktop/mobile review and tool-by-tool navigation tests remain pending. Do not merge or deploy to Production without explicit owner approval.

- Draft PR [#194](https://github.com/tanshuonline-cell/Tanshu-Online/pull/194) was opened with base `feature/homepage-explore-learn-video-slots-2026-12-29`; PR #193 remains open/draft and unchanged. PR #194 inherits the entire earlier stacked chain and must not merge independently.
- Cloudflare's PR comment reported a successful Preview deployment for intermediate commit `c83eb56` at https://aca6d92a.tanshu-online.pages.dev (branch preview https://feature-csc-cyber-cafe-toolk.tanshu-online.pages.dev). This is not the final PR #194 head; do not treat it as final visual acceptance. Wait for a deployment matching the latest head.
- GitHub Actions run `52457631686` was observed in progress at the time of this ledger update; dependency installation was still running, and no TypeScript/build conclusion was available yet.

- CI triage: run `52457631686` completed with Vite production build success and TypeScript failure. It reported the previously recorded 4 Premium Guides and 7 BusinessServicesShowcase diagnostics, plus one inherited PR #193 diagnostic: `HomepageServiceShortcuts.tsx` read a nonexistent `SiteMediaValue.duration` property. The latter was corrected on this child branch by omitting the unsupported optional duration field from the second free-video card; the card still uses its valid YouTube URL and existing optional thumbnail. No new diagnostic was reported in the CSC Toolkit, Membership or About components. A fresh run for the corrected latest head is required.

- Fresh validation for the corrected source commit `bae072de253d041bbf8b93dc4a1e1e5a9fb2b23a`, run `52457730997`: dependency install succeeded; Vite production build succeeded; TypeScript check failed on exactly 11 inherited diagnostics only (4 in `functions/api/premium-guides/create-package-order.ts`, 7 in `src/features/business-services/BusinessServicesShowcase.tsx`). The new CSC Toolkit, Membership, About and App files emitted no TypeScript diagnostics, and the prior unsupported `SiteMediaValue.duration` diagnostic is gone.
- Cloudflare confirmed a successful Preview deployment for commit `326e1b7deee8ed13de90d8e77fcd2ae48912752e` at https://6d12f4d8.tanshu-online.pages.dev; branch preview https://feature-csc-cyber-cafe-toolk.tanshu-online.pages.dev. This deployed commit contains the requested CSC Toolkit, Membership, About and homepage empty-panel removal UI. A later source-only compatibility correction in the separate Free Video component and documentation-only ledger commits followed it; obtain a fresh deployment matching the latest PR head before treating the whole stacked branch as current. Visual/browser testing by the owner remains pending.


## 2026-12-29 — Tanshu Online Lab background contrast refinement (Preview only)
- Owner feedback: the seven white CSC & Cyber Cafe tool cards and their four-plus-three desktop layout were correct, but the original pale section background made the white cards blend in and obscured the graph grid.
- Changed only the Tanshu Online Lab section backdrop and its heading/supporting text contrast: deep charcoal-brown base, restrained burgundy/red and dark amber/yellow radial accents, a clearly visible warm amber graph grid, and a subtle burgundy-to-amber animated trace. Updated the small section label and availability pill to suit the dark palette.
- Kept all seven tool cards themselves white and unchanged: thumbnails, titles, Hindi descriptions, badges, card order, borders, shadows, Open Studio/Open Tool actions, destinations, IDs, handlers, protected access wrappers and settings remain untouched. Desktop four-plus-three alignment and mobile two-column layout remain unchanged.
- No Membership, About, Academy, Video Learning Center, payment, customer access, D1, SQL, migration, Media Studio or Production configuration changes are included in this refinement.
- Preview-only. A fresh Preview deployment and owner visual review on desktop/mobile are required. No merge or Production deployment is authorized.

## 2026-12-29 — Homepage overview video spacing and connector alignment (Preview only)
- Added clear responsive vertical separation between the three-video row and the existing service-card row in Digital Services & Tools, and between the three-video row and the centered Learn and Earn Academy card in Learn & Grow.
- Kept both three-slot video groups, their stable slot IDs, admin-managed titles/thumbnails/video URLs/visibility, existing card content, links, actions and section order unchanged.
- Repositioned the desktop horizontal connector rail to the vertical midpoint of the video cards so the connector is visually exposed through the spaces between cards rather than running near their top edges. The existing mobile vertical connector treatment, animation and reduced-motion behavior remain unchanged.
- No payment, checkout, Digital Seva, Academy, video-source, database, SQL, migration, storage or production settings were changed.
- Preview-only follow-up stacked on PR #194 head. CI, Cloudflare Preview deployment and owner desktop/mobile visual verification remain pending; no production merge or deployment is authorized.
- CI trigger correction for this follow-up: added its push branch and PR #194 base branch to the dedicated preview workflow filters so the new homepage component change is eligible to trigger the check.

## Production readiness gate — cumulative stack PR #190–#195 (2026-12-29)

**Release state: NOT READY / PREVIEW ONLY. No production merge or deployment authorized.**

### Release-chain integrity
- Current cumulative stack: PR #190 → #191 → #192 → #193 → #194 → #195. All six are open Draft PRs. Preserve the dependency chain; do not merge any child PR independently or skip an ancestor.
- The earlier recorded PR #195 head `ef289e9a068fabbb2d191ae55bc6975af9f0c6a6` was superseded. The latest code/workflow commits checked in this follow-up are `fdfc00f2d59916667a5caf946c4343bf69120943` and `f9f3e871c5ddee4080beaebbf92ea4148708c7e4`; re-fetch the PR head immediately before any release decision. PR #195 remains based on PR #194 head `e078f81c6f4c44dd85a54d91ce3a039cc33e2246`.
- No production deployment, Production D1 write, migration, secret change, Cashfree configuration change, or live payment test is authorized as part of this preparation.

### Payment and revenue protection — hard gate
- User confirms customers are actively making real payments on the live website. Treat current production checkout, payment verification/webhooks, order records, receipts, customer purchase/access entitlements, restore/recovery, pricing and earning/revenue records as critical live systems.
- Do not change Cashfree configuration/secrets, payment API endpoints, webhook/verification logic, order schemas/statuses, D1 records, prices, taxes, refund rules, customer identity gates, membership activation, Academy purchase rules, Video Learning Center purchase/unlock/restore, Premium Guides purchase/access/receipt, or Digital Seva payment flow unless the owner gives a separate, explicit instruction after review.
- No payment backend/API, D1 schema, migration or secret files appear in the changed-file lists of PRs #190–#195. This is only a file-scope observation, not proof that all payment-adjacent customer journeys are safe: PR #193 changes the Academy page's URL-query handoff so a course/action query can open the existing checkout popup; PR #191/#192 move and visually refine Video Learning Center; PR #194 changes Membership card spacing; PR #192 changes the Expanded Government Services customer-facing component. These must receive end-to-end regression checks against the existing production behavior.
- Await the owner's separate payment-related instructions before making any payment changes. Do not perform real-money test transactions during Preview validation without a specifically approved test plan and safe test mode.

### Existing live functionality inventory to preserve and regression-test
- Homepage/header/footer, language switching, customer login/access, admin access and Media Studio controls.
- Existing nine-image Core Services area, Quick Aadhaar/PAN search and Continue workflow, Digital Seva Center, service-specific selection, customer details/consent, payment, document upload, application form/submission, incomplete-payment recovery and restore.
- Existing government-service catalogue and routes; every Tanshu-fulfilled service must continue through its existing Quick Government Services customer workflow, not be redirected to an external portal as the primary fulfilment path.
- CSC & Cyber Cafe Toolkit: all seven existing tools, IDs, images, settings, Open Studio/Open Tool actions and protected access.
- Membership Basic / Advanced / Premium: plan names, prices, durations, included tools, membership access rules and purchase/activation behavior.
- Video Learning Center: free intro, paid catalog, Cashfree handoff, payment verification, unlock, playback, receipt and restore; no Gmail sign-in gate should be introduced into its checkout.
- Digital Academy: existing course IDs, prices/MRP/discount/tax calculation, Gmail ownership/mobile entry requirements as currently implemented, Cashfree handoff, payment verification, 365-day access, published lessons, purchased-course library and restore.
- Premium Guides: first-party `/premium-guides` routes, package pricing, payment, receipts, purchased guide access and recovery.
- Existing WhatsApp/contact, search, floating customer access, Business Services, Digital Product Studio, document tools, academy and all admin-managed content/media settings.
- AdSense/policy pages, FAQ discoverability, SEO metadata, canonical links, robots/sitemap and the currently verified Pages/custom-domain setup.

### Current validation evidence and blockers
- Latest completed GitHub Actions run inspected in this follow-up: run `52459990184` (PR #195 merge SHA `5e6f407c32cbcbd704b403ba61e1432e5b7d1941`). Dependency installation and Vite production build passed. TypeScript check failed with 11 diagnostics: 4 in `functions/api/premium-guides/create-package-order.ts` and 7 in `src/features/business-services/BusinessServicesShowcase.tsx`. The 7 Digital Product Studio diagnostics were traced to optional configured-media fields and inconsistent `AppIdea` fields; a narrow non-payment type correction was committed as `fdfc00f2d59916667a5caf946c4343bf69120943`. The 4 remaining diagnostics are in the inherited Premium Guides order-creation API, a payment-adjacent file; it was deliberately not edited because the owner has not authorized payment-code changes. The CI workflow was broadened to trigger for all `src/**` and `functions/**` changes on the relevant Preview branches in commit `f9f3e871c5ddee4080beaebbf92ea4148708c7e4`. No new workflow run was returned for these latest commits at the time of this update. Therefore a fresh CI run on the final head is still required; do not label CI green.
- Cloudflare confirmed a successful Preview for PR #195 commit `01c3ccc1d2a3d1d0ccbbb964d9e7d0c952b20ef2` at `https://32479035.tanshu-online.pages.dev`. This deployment predates the subsequent Digital Product Studio type correction (`fdfc00f...`) and workflow change (`f9f3e87...`); it is not an exact-head Preview for the latest branch state. A fresh Preview matching the final PR #195 head is still required.
- Desktop/mobile visual review and interactive regression tests remain outstanding for the full cumulative chain. Do not infer success from source inspection or a successful Vite build.
- Academy course lesson availability depends on published `academy_course_lessons` records; confirm actual published lessons for each advertised paid course in Preview/Admin before release. Do not fabricate lesson records or video sources.
- Do not merge or deploy until: final cumulative diff review; CI/typecheck/build decision; exact-head Cloudflare Preview; desktop/mobile visual QA; full existing-flow regression; approved payment-specific test plan; and explicit owner release approval are all recorded.


## 2026-12-29 — Latest cumulative release recheck (Preview only)

- Re-fetched PR #190–#195. All six remain open, Draft, and unmerged. Their current dependency chain remains #190 → #191 → #192 → #193 → #194 → #195; PR #195 base SHA still matches PR #194 head `e078f81c6f4c44dd85a54d91ce3a039cc33e2246`.
- Re-fetched changed-file lists for all six PRs. The cumulative file scope includes homepage/app components, AcademyExperience, VideoLearningCenter, ExpandedGovernmentServices, BusinessServicesShowcase, Media Studio/context, membership/tool sections, workflow and ledger. No payment API, Cashfree webhook/verification, D1 schema/migration, secret, or SQL file appears in these six PR changed-file lists. This does not replace customer-journey regression tests.
- Confirmed Cloudflare's latest available Preview for the then-current PR #195 head `01c3ccc...` deployed successfully at `https://32479035.tanshu-online.pages.dev`. The newer commits below do not yet have a matching deployment.
- Corrected seven TypeScript errors in the new Digital Product Studio / Business Services component without touching payment code: typed optional AppIdea media fields and safely handled absent configured tutorial records. Commit: `fdfc00f2d59916667a5caf946c4343bf69120943`.
- Broadened the Preview workflow's push path filter to cover all `src/**` and `functions/**` changes so future source changes in the cumulative stack are not silently excluded. Commit: `f9f3e871c5ddee4080beaebbf92ea4148708c7e4`. A new Actions run was not yet visible for these commits.
- The four remaining TypeScript errors are in `functions/api/premium-guides/create-package-order.ts`, which is payment-adjacent. No change was made to that endpoint, Cashfree, payment verification, order state, prices, access entitlements, database, secrets or Production configuration. Owner review/instruction is required before touching that file.
- The last completed build succeeded, but the TypeScript check failed. The current source correction still needs a fresh full CI run.
- Manual desktop/mobile visual inspection and interactive end-to-end regression remain outstanding. No real-money test was run. No Production action was performed.
- Release status remains **NOT READY / PREVIEW ONLY**. Required next gates: fresh CI on the exact latest head; fresh Cloudflare Preview matching that exact head; desktop/mobile inspection; Academy lesson publication verification; full regression of all existing customer/payment-adjacent journeys; owner review of the four inherited payment API diagnostics and any separate payment instructions; then explicit Production approval.

## 2026-12-29 — Ancestor-chain and first-party Premium Guides payment audit (critical blocker)

### Full dependency chain
- The homepage stack is not only PR #190–#195. PR #190 is based on PR #189 head `a8e21b3a83ddf6d8cac43937fd88943bce15ce79`; PR #189 is based on PR #182 head `e1c66d213e5978710e5dce9c9edc238569b20a37`; PR #182 is based on PR #176 head `b447de8137194ee131e4845cee58851d0f308fd5`.
- The full cumulative parent chain is PR #176 → #182 → #189 → #190 → #191 → #192 → #193 → #194 → #195. PR #176 is based on `main` at `b43895f1eb46ba8d5516afcb4970c8b97f1815fe`. All these PRs are still open Draft and unmerged.
- PR #176 introduces Premium Guides package pricing/entitlement APIs and migration `0032_premium_guides_packages.sql`, including root `functions/api/premium-guides/*` endpoints and a separate `premium-guides/functions/api/*` set.
- PR #182 adds migration `0033_premium_guides_customer_receipts_restore.sql` and implements buyer-name/policy consent, Cashfree verification receipt data, Recovery Code and restore/resume in the standalone Premium Guides app/API tree. Its release notes explicitly state migration 0033 was Preview-only and must not be applied to Production without separate approval.
- PR #189 adds the first-party `/premium-guides` route by importing `premium-guides/src/App` into the main Tanshu Online app. The PR description says payment/checkout and Restore are not enabled by that integration. PR #190 and later inherit this route.
- PR #180 is a parallel sibling checkout/receipt/restore PR based on PR #176; PR #183 is a sibling fix based on PR #182 for legacy Premium Guides access lookup. Neither is an ancestor of PR #189 or included in the current stack. Do not merge either independently; review and reconcile their changes before release if needed.

### Verified first-party API mismatch — Production blocker
- The imported Premium Guides shelf uses the current page origin on `tanshu-online.pages.dev` / `tanshuonline.com` as its API base and calls `/api/premium-guides/create-package-order`, `/api/premium-guides/verify-package-payment`, and `/api/premium-guides/verify-restore-otp`.
- On the cumulative PR #189 branch, root `functions/api/premium-guides/verify-restore-otp.ts` is absent (GitHub returned 404). The Recovery Code verification endpoint exists only under `premium-guides/functions/api/premium-guides/verify-restore-otp.ts`, which is not the API path used by the first-party main-site route.
- Root `functions/api/premium-guides/verify-package-payment.ts` returns verified access fields but no receipt object or Recovery Code. The richer receipt/Recovery Code implementation is in the standalone `premium-guides/functions/api/premium-guides/verify-package-payment.ts` tree. Therefore the first-party route cannot yet be assumed to deliver the promised branded receipt and Recovery Code restore flow.
- The first-party UI sends buyer name and separate terms/refund acceptance to the root create-order endpoint, but the inherited root PR #176 endpoint does not persist those fields. The enhanced buyer/policy persistence is implemented only in the standalone PR #182 API tree. This is a mismatch that must be reconciled before any first-party paid checkout is enabled.
- Root Premium Guides APIs expect the `PREMIUM_GUIDES_DB` binding. The currently recorded Production bindings are `DB` and `DIGITAL_SEVA_DB`; a production `PREMIUM_GUIDES_DB` binding has not been confirmed. Do not add/change bindings or secrets without the owner's explicit payment-specific instruction.
- Migrations `0032` and `0033` change Premium Guides schema. Migration 0033 is explicitly Preview-only in the PR #182 notes; no Production D1 migration has been authorized or applied in this release preparation.
- The four TypeScript TS2367 errors in root `functions/api/premium-guides/create-package-order.ts` remain in this payment-adjacent API. Do not edit or suppress them until the owner gives separate payment-specific instructions and approves the exact behavior-preserving fix.
- The sibling PR #183 contains additional legacy purchase-token/access lookup handling that is not inherited by PR #189. Its compatibility impact must be reviewed against real legacy purchases before enabling first-party restore.

### Required owner decision before Premium Guides Production release
- The owner previously stated separate payment-related instructions may follow. Wait for those instructions before changing any Premium Guides checkout/API, Cashfree, payment verification, receipt, Recovery Code, restore, D1 binding, migration, secret or price behavior.
- Until the root-vs-standalone API mismatch, migrations/binding, legacy access compatibility and four type diagnostics are resolved and tested in Preview, do not enable first-party paid checkout, do not apply Production migrations, and do not merge/deploy this stack.
- The existing Preview at `https://0f60d5d0.tanshu-online.pages.dev` corresponds to PR #195 runtime/workflow commit `f9f3e871c5ddee4080beaebbf92ea4148708c7e4`; later ledger-only commit(s) do not change runtime. This Preview is not evidence that Premium Guides payment/receipt/restore works end-to-end.
- Release state remains **NOT READY / PAYMENT FLOW BLOCKED / PREVIEW ONLY**.

### Additional ancestor CI / current Preview status
- PR #176 head `b447de8137194ee131e4845cee58851d0f308fd5` has completed CI runs. The Premium Guides Preview Build workflow succeeded, but the TypeScript workflows failed on the same four TS2367 comparisons in root `functions/api/premium-guides/create-package-order.ts` (lines 49–52). The failures were repeated across the Media Studio, Digital Seva and general Build/Type Check workflows; no fix was applied because this is payment-adjacent code.
- PR #182 head `e1c66d213e5978710e5dce9c9edc238569b20a37` and PR #189 head `a8e21b3a83ddf6d8cac43937fd88943bce15ce79` have no GitHub Actions runs returned for their exact heads. Their Cloudflare Preview comments show successful deployments for the main site at `https://dd3d6cf7.tanshu-online.pages.dev` (PR #182) and `https://6ccdccc8.tanshu-online.pages.dev` (PR #189). Those previews do not prove first-party purchase/receipt/restore works.
- The latest current PR #195 branch head is `bbb7f603936eb819edf0c3ad7fb7e82b0d65152d`; this last commit only updates this release ledger. The latest Cloudflare Preview for the runtime/workflow source commit `f9f3e871c5ddee4080beaebbf92ea4148708c7e4` succeeded at `https://0f60d5d0.tanshu-online.pages.dev`. This Preview includes the Digital Product Studio type correction and broadened workflow source filter; it does not validate checkout/restore or substitute for a fresh CI run.
- No Actions run is currently returned for the latest PR #195 head after the source/workflow commits. The exact latest full typecheck/build result therefore remains unverified. Do not infer that the seven Digital Product Studio diagnostics are fixed until a new CI run confirms it.
- The first-party Premium Guides payment/receipt/restore mismatch above is a release-blocking issue even if the visual Preview looks correct. The homepage stack is not Production-ready.

## 2026-12-29 — Premium Guides work isolated into a dedicated stacked Preview PR

- To keep the homepage spacing/connector PR #195 scope clean, the new first-party Premium Guides checkout integration is carried in child PR #196, based on PR #195. The implementation branch is `feature/premium-guides-tanshu-online-integration-preview-2026-12-29`.
- PR #195 retains the homepage/video-spacing work and general Preview CI coverage. Payment-related API and Premium Guides UI changes are not part of PR #195's runtime diff; they are isolated in PR #196 for focused review and Preview validation.
- This is a branch-scope organization only. No Production changes, D1 writes, migrations, Cashfree mode changes, or secret changes were made.

## 2026-12-29 — PR #196 first-party Premium Guides integration (Preview only)

- Dedicated child PR #196: `https://github.com/tanshuonline-cell/Tanshu-Online/pull/196`, branch `feature/premium-guides-tanshu-online-integration-preview-2026-12-29`, based on the PR #195 homepage spacing branch. PR #196 is Draft/Open and not merged.
- Customer-facing `/premium-guides` remains on the Tanshu Online origin. The imported guide app now mounts the checkout/restore host on the directory and paid guide views; Aadhaar DOB and Aadhaar Name/Surname paid readers use `VerifiedGuideReader` and server-verified package access. No external standalone-site redirect is added.
- The directory exposes ₹49 Written Guide checkout for the two current Aadhaar guide routes and a visible Restore action. Video/bundle/upgrade package types are rejected by order creation and verification until separately approved and published.
- Reconciled the standalone Premium Guides Preview implementation into the main Tanshu Online Pages Functions: `create-package-order.ts`, `verify-package-payment.ts`, `verify-restore-otp.ts`; the SMS send endpoint remains explicitly disabled. All these APIs use `PREMIUM_GUIDES_DB`, the main site's Cashfree helper, and `ADMIN_SECRET_TOKEN`; no new DB is created and no Production secret/config is changed.
- Cashfree return URL now returns to `/premium-guides?pg_package_order_id=...` on the same Tanshu Online origin so the first-party page can verify the order after redirect. Payment authority remains server-side: order and successful payment amount/currency are checked before entitlements are granted.
- Checkout requires buyer name, 10-digit mobile, optional email, separate Terms and Refund Policy acceptance. It checks prior attempts before creating a new order, resumes a valid existing payment session, and stops for manual recovery if a previous order is paid/ambiguous. No second charge is automatically created in those cases.
- Verified payment response includes receipt details and a private Recovery Code derived with the existing admin signing secret. Recovery checks buyer name + registered mobile + code; older PGP package orders can still be verified by exact order reference + registered mobile. The receipt UI has Download/Print and Done; after Done, a separate confirmation offers Open Guide with payment re-verification.
- Legacy access compatibility uses existing guide IDs/slugs/canonical Aadhaar route keys and searches local/session storage candidates; every token is still checked by the server against a PAID order and active entitlement. No token or purchase history is accepted on client assertion alone.
- Existing migration `0033_premium_guides_customer_receipts_restore.sql` is required for buyer/policy fields and Recovery Code restore. PR #180 reports it was applied to a dedicated Premium Guides Preview D1, but the binding used by the Tanshu Online Pages Preview still must be confirmed to point to that same dedicated Preview database and the schema must be checked there. Do not apply the migration again or to Production.
- No D1 binding, migration, secret, Cashfree setting, webhook, price, Production data, or Live payment was changed. The Preview API must fail closed if the `PREMIUM_GUIDES_DB` binding or migration is unavailable.
- PR #196 Preview CI, exact-head Cloudflare deployment, sandbox checkout/verification, receipt, Recovery Code restore, legacy order restore, token persistence, desktop/mobile QA, and all existing Tanshu Online payment regressions remain pending. Release status: **NOT READY / PREVIEW ONLY**.

### Final Preview and CI evidence for the current Premium Guides code

- Latest Premium Guides runtime commit tested by CI: `4b185145ea77ebb34015cc55edd491cd69bbceac`. GitHub Actions run `52462565893` completed successfully: dependency install, TypeScript check, and Vite production build all passed.
- Cloudflare Pages deployed the same runtime commit `4b18514` successfully to `https://3c00cba1.tanshu-online.pages.dev`; stable branch Preview alias: `https://feature-premium-guides-tansh.tanshu-online.pages.dev`.
- Read-only GET verification against the exact Preview `/api/premium-guides` returned both published Aadhaar guide records at ₹49 and `checkout_schema_ready:true`, confirming the Tanshu Online Preview's `PREMIUM_GUIDES_DB` binding can read the required migration 0033 columns. It also returned `checkout_ready:true`, meaning the Preview has branch-matched Cashfree Sandbox environment variables and a non-placeholder access-token signing secret configured. This is a configuration-presence check, not proof that Cashfree accepted a new order request.
- The exact Preview `/premium-guides` route loads on the Tanshu Online origin. No separate Premium Guides domain is used for the customer route.
- No order was created, no Cashfree API transaction/payment was attempted, no real-money test was run, and no D1 writes/migrations were performed during these checks.
- Additional duplicate-payment protection now checks every previous order for the same mobile/guide/package before resuming any pending session. A prior PAID order is handled before any pending session; mismatched prior amounts or buyer names stop checkout and route the customer to Restore/support rather than creating a new charge. Catalogue price must match the approved ₹49 server price.
- The latest CI/Preview evidence covers the runtime commit above. The release ledger update itself is documentation-only. Manual user review and sandbox checkout/receipt/restore testing remain required before Production approval.

## 2026-12-29 — Restore the complete DOB and Name/Surname guide readers (Preview only)

- Follow-up review found a customer-facing regression in the first-party integration: `App.tsx` routed both ready Aadhaar guides through `VerifiedGuideReader`, whose replacement reader did not render the previously approved full guide components. Its UI also incorrectly stated that audio was unavailable.
- The complete original components remain in the repository: `AadhaarDobGuide.tsx` and `AadhaarNameGuide.tsx`. They contain the case-by-case written guidance, device/browser speech controls (full-guide and section-level read-aloud), WhatsApp assistance, official source links, centre/contact guidance, and related reader interactions.
- New stacked Preview-only fix branch `feature/premium-guides-complete-readers-preview-2026-12-29` is based on PR #196. The existing `VerifiedGuideReader` remains the access gate: it verifies the signed purchase token and server entitlement first, then renders the complete legacy guide component. Unpurchased users continue to see the existing ₹49 checkout wall; no content is made public by this restoration.
- The directory's feature descriptions now correctly describe device-voice read-aloud rather than claiming audio is unavailable. This is browser/device text-to-speech, not a separately hosted audio recording. Video remains Coming Soon/locked.
- Cashfree, prices, order/verification/restore APIs, D1 bindings, migrations, secrets, and Production remain untouched. No order, payment, database write, or migration was performed.
- CI workflow branch filters were extended so this child branch's push and PR against PR #196 are checked.
- Validation still required: fresh CI/typecheck/build, exact-head Cloudflare Preview, and user desktop/mobile review of both guide routes, Hindi/English, speaker controls, WhatsApp, official links, Close/Back, checkout wall, purchase unlock and Restore. This fix is **PREVIEW ONLY** and not ready for Production until those checks pass.

## 2026-12-29 — Premium Guides immediate post-payment unlock (Preview only)

- Root cause identified in the customer flow: `VerifiedGuideReader` performs its entitlement check when it mounts. After Cashfree verification, `PremiumGuidesShelf` saved the signed access token, but the already-mounted reader was not notified to re-check. Navigating away to the directory and reopening the guide remounted the reader, which then found the token. This explains the reported behaviour without weakening server-side authorization.
- Added a narrow same-page `premium-guides:access-updated` event after the token has been persisted and read back successfully. The matching `VerifiedGuideReader` listens for that event and reruns its existing server-side `/package-access` verification. The server remains the authority; the event only triggers a fresh check and does not grant access by itself.
- Simplified the receipt confirmation: `Done` now dismisses the receipt and leaves the already-open guide visible. Removed the extra success modal and redundant second payment-verification click path. The receipt remains available for download/print before Done.
- The same token-save notification is shared by the verified payment-return, legacy Order ID restore and Recovery Code restore paths, so each uses the same immediate reader refresh.
- Preview-only code change on child branch `fix/premium-guides-immediate-unlock-preview-2026-12-29`, based on PR #197. Extended the Preview CI workflow branch filters so pushes to this fix branch and pull requests targeting PR #197's branch are checked. No Cashfree settings, payment APIs, D1 schema/data, bindings, secrets, prices, Production deployment or other Tanshu Online flows were changed. Typecheck/build, exact-head Preview deployment, and desktop/mobile paid/restore regression tests are pending; do not treat this change as verified until those checks complete.


## 2026-12-29 — Premium Guides main Tanshu Online payment DB alignment (Preview branch; not deployed)

- Created child branch `fix/premium-guides-main-db-payments-preview-2026-12-29` from the immediate-unlock Preview fix. No Production merge or deployment.
- Added additive migration `0034_main_db_premium_guide_package_payments.sql` to create Premium Guides package order, entitlement, and restore-OTP tables in the main Tanshu Online DB. The new order table intentionally has no FK to the video catalogue or Premium Guides catalogue, avoiding dummy video IDs and allowing the existing catalogue/content store to remain in place.
- New package checkout and payment verification now target `env.DB`; the existing Premium Guides catalogue/content remains read from `env.PREMIUM_GUIDES_DB`.
- Restore and package-access code now look for new orders in the main DB first and retain a fallback to the existing Premium Guides DB for legacy orders. Legacy catalogue content remains in its existing store. New checkout checks legacy paid/pending orders to avoid initiating a duplicate charge.
- Public catalogue checkout readiness now checks the main DB package-order schema, not the legacy DB.
- No migration has been applied to any D1 database. No Cashfree order/payment has been created or tested. Preview binding compatibility, migration application, build/CI, and complete paid/restore/reader tests remain unverified. Do not merge or deploy until these checks pass and the user explicitly approves.

- CI evidence: GitHub Actions run #262 (`52472160949`) for the source-code commit `a6f41eddfa7911daed01196951475e9c2ffe9085` completed successfully: dependency install, TypeScript check, and production build all passed. The subsequent head commit only updates this ledger. This is build validation only, not runtime, D1, Cashfree, or customer-flow validation.


## 2026-12-29 — Premium Guides checkout host and post-receipt guide routing (Preview only)

- Follow-up review found that the checkout/restore host was mounted only inside the two ready guide-reader branches, while the main directory's Buy buttons and Restore link dispatch events from the directory view. The host now also mounts on the directory view, so those first-party entry points have an active listener. The reader branches retain their existing host instance; the app does not intentionally mount duplicate hosts in one route.
- Added an app-level premium-guides:open-guide route event, restricted to the two currently purchasable Aadhaar guide routes. The receipt's Done action now dispatches this event after a verified purchase or restore, opening the corresponding guide route. This preserves the existing server-side /package-access entitlement check; the event itself does not grant access.
- The same post-receipt route is queued for Cashfree return verification, legacy Order ID verification and Recovery Code restore. The Recovery Code restore still verifies every returned order with Cashfree before saving access tokens.
- Owner applied migration 0034 manually to the confirmed Preview binding DB -> tansu_online_preview_db. The owner ran a read-only sqlite_master verification showing all 3 new tables and all 6 indexes. Production database was not touched.
- Read-only GET to https://e16fb3e8.tanshu-online.pages.dev/api/premium-guides after migration returned checkout_schema_ready:true and checkout_ready:true; both currently published ₹49 guide records remained visible. This confirms schema/config readiness only; no Cashfree order/payment was created.
- GitHub Actions push workflow run #266 (52474007114) for code commit e0738ec5b245ca7318ab162d18b70b0327b29dde completed successfully: dependency install, TypeScript check and Vite production build all passed.
- Cloudflare Pages deployed that exact runtime commit e0738ec as Preview deployment https://b8d40fb7.tanshu-online.pages.dev; branch Preview alias is https://fix-premium-guides-main-db-p.tanshu-online.pages.dev. The later commit 16e8c13 updates only this release ledger.
- Read-only GET against the exact deployment's /api/premium-guides returned success:true, both current ₹49 guide records, checkout_schema_ready:true and checkout_ready:true. The /premium-guides route returned the expected Tanshu Online Premium Guides directory. No create-order endpoint was called.
- No real-money or sandbox checkout was attempted. No Production merge/deployment, Production D1 migration, secret/configuration change, or unrelated customer-flow change was made. Release status remains PREVIEW ONLY / NOT READY FOR PRODUCTION until CI, exact-head deployment and non-payment QA are verified.

- After the owner supplied Preview deployment https://dd02e039.tanshu-online.pages.dev, a fresh read-only check confirmed `/premium-guides` loads and `/api/premium-guides` returns `success:true`, `checkout_schema_ready:true`, and `checkout_ready:true`. No order or payment endpoint was called. CI run #266 for runtime commit e0738ec completed successfully.
- Code review of the package-access server route found the published name guide slug is `aadhaar-name-surname-correction`, while the authenticated server content mapper only recognized `aadhaar-name`; this would have caused the purchased written guide content request to fail for that guide. Fixed the mapper to accept both slugs in commit 2a818b3b86d7ca398e1977d2173880c4110883c8 on the Preview branch. CI and a matching Cloudflare Preview deployment for this fix are pending; do not test checkout until that deployment is verified.

- Final code-path review (after Preview deployment `6e9bb2e7`) confirmed the current checkout flow creates main-DB orders, checks legacy paid/pending orders before creating a new Cashfree order, verifies Cashfree order + successful payment amount/currency server-side, grants idempotent entitlements, and the receipt `Done` action dispatches the guide-open event. The name-guide slug mapping fix is present in the deployed source; CI for code commit `2a818b3` passed.
- Release blockers/limitations identified: no Premium Guides payment-success email sender exists in the current code path (receipt is rendered client-side); legacy package orders that predate buyer-name/recovery-code capture still require their original TANSHU Order ID + registered mobile for restore, because those old rows cannot be safely matched by buyer name alone. Newer orders use the receipt Recovery Code + name + mobile (no SMS OTP). The `premium_guide_restore_otps` table is dormant groundwork; SMS OTP endpoint explicitly returns `SMS_OTP_DISABLED`.
- No Cashfree order/payment was created, no customer data was written, no further D1 changes were made, and Production was not modified. Do not describe the full payment/restore flow as end-to-end tested; runtime Cashfree payment and real historical restore remain untested.


## 2026-12-29 — Premium Guides Resend payment confirmation (Preview code only)

- Added a Resend-backed payment confirmation email after server-side Cashfree success verification and entitlement persistence. The email includes guide title, amount, order/payment references, paid time, and a link to the first-party Premium Guides page. It does not include the private Recovery Code or access token.
- Email is best-effort: a mail configuration/provider failure does not undo a verified payment or block the successful guide-access response. Email is sent only for new main-DB package orders with a customer email address; legacy-store orders are not emailed by this new path.
- Added migration `0035_premium_guide_payment_email_notifications.sql` for an idempotent per-order email delivery ledger. The Resend API request also carries a deterministic order-based idempotency key.
- Required Preview secrets/configuration: `RESEND_API_KEY` and `RESEND_FROM_EMAIL`; optional `RESEND_FROM_NAME`. The From address/domain must be verified in Resend. No secrets were added to source control and no Cloudflare settings were changed.
- Migration 0035 has NOT been applied. No email was sent, no Cashfree API/order/payment was called, and no customer data was written. Until migration 0035 and Resend Preview configuration are in place, payment verification still grants access normally but email notification is not sent.
- Legacy orders that predate buyer-name/recovery-code capture still cannot be safely restored by mobile number alone. No insecure name/mobile-only lookup was introduced; original Order ID + registered mobile or manual support verification remains necessary for those historical records.
- Preview-only code changes; no Production merge/deployment, no Production D1 migration, and no changes to Digital Seva or Video Learning Center.


## 2026-12-29 — Premium Guides Preview setup confirmation and email deferral

- Owner confirmed both statements in migration 0035 were executed successfully in the Tanshu Online Preview main D1 database `DB -> tansu_online_preview_db`. A read-only `sqlite_master` query returned exactly the expected table `premium_guide_payment_email_log` and index `idx_pg_payment_email_status_created`. Production and `PREMIUM_GUIDES_DB` were not selected or modified.
- Owner created a Resend API key named `Tanshu Online Preview` with Sending access and All domains, and saved it as the Cloudflare Pages Preview secret `RESEND_API_KEY`. Owner also saved Preview variable `RESEND_FROM_NAME=Tanshu Online`. No secret value was exposed in chat or committed to source control.
- At the owner's request, customer payment email delivery is deferred until a custom sending domain is purchased and verified. `RESEND_FROM_EMAIL` is intentionally not configured. Therefore the email sender remains inactive; no email has been sent. The saved API key/name are Preview-only and do not enable customer delivery without a verified From address.
- Owner supplied the exact Cloudflare Preview deployment for head commit `6929c5d7e514093a81b6c73c06b31f2da39de5b4`: https://c1bde5ce.tanshu-online.pages.dev. This confirms a deployment exists for the branch head; it does not establish end-to-end checkout, restore, or email delivery testing.
- GitHub PR #199 remains Draft/Open and stacked on PR #198; PR #198 remains Draft/Open and based on PR #197; PR #197 remains Draft/Open and based on the Premium Guides integration branch. These dependent Preview PRs must be reconciled and merged in dependency order only after review and required QA. PR #199's PR-triggered workflow result for its exact head showed the Expanded Government Services Preview Check successful; the Premium Guides TypeScript/build evidence is from the earlier source-code CI run #277, not a complete end-to-end test of this deployment.
- Production release preparation is not complete. Remaining blockers include: end-to-end Preview checkout/payment verification and restore tests (without creating a real-money payment), desktop/mobile customer-flow regression review, safe legacy-order restore limitation for historical orders without recovery identifiers, and reconciling the full stacked PR chain. Do not merge, run Production migrations, or deploy Production without explicit owner approval.


## 2026-12-29 — Exact-head Preview smoke check and release-chain audit

- Read-only fetch of the owner-supplied exact-head Preview URL `https://c1bde5ce.tanshu-online.pages.dev/premium-guides` succeeded; page title and 31-entry directory rendered, with the two currently purchasable ₹49 guides visible and the remaining entries marked Coming Soon.
- Read-only fetch of `/api/premium-guides` returned `success:true`, the two expected paid guide records (`aadhaar-dob`, `aadhaar-name-surname-correction`), `checkout_schema_ready:true`, and `checkout_ready:true`. No POST/create-order/verify/restore endpoint was called; no payment, email, or customer-data write occurred.
- GitHub PRs #196, #197, #198 and #199 are all still Draft/Open, mergeable, and stacked in order: #199 -> #198 -> #197 -> #196 -> #195 (homepage video spacing and connector rail refinement). Exact-head PR workflow checks for commits in #196-#199 each report the Expanded Government Services Preview Check successful. This is CI/workflow evidence, not full browser checkout, Cashfree payment, entitlement, or restore proof.
- Recent open PR inventory also shows multiple earlier homepage and Premium Guides changes (#189-#195 and older Premium Guides work) still open. Before any Production release, the user-approved cumulative scope must be reconciled against the complete release ledger and these PRs; do not merge only #199 or cherry-pick a partial subset that omits approved homepage work.
- Email is intentionally deferred: no `RESEND_FROM_EMAIL`, no verified sender domain, no email send. Saved Resend key and sender name are Preview-only. The current source's email CTA URL should be reviewed and made canonical/environment-aware when a verified sending domain is configured; do not send email before that follow-up.
- Production readiness decision: NOT READY. Remaining work is dependency-chain reconciliation, user-visible desktop/mobile regression, safe no-real-money checkout/restore verification (use sandbox only if the project has a confirmed sandbox configuration; otherwise stop before payment creation), and review of historical legacy restore constraints. Production merge, Production D1 migrations, and Production deployment remain prohibited until explicit user approval.
## 2026-12-29 — Full homepage + Premium Guides dependency-chain audit (Preview only)

- Re-fetched PRs #189–#199. The current stacked dependency chain is #189 → #190 → #191 → #192 → #193 → #194 → #195 → #196 → #197 → #198 → #199. Exact current head SHAs and base/head branch names were rechecked from GitHub; every PR remains Open/Draft and none is merged. Do not release only #199 or omit earlier approved homepage work.
- Owner-approved homepage scope carried forward: remove the old Our Core Services strip; keep Digital Services & Tools with three managed 9:16 slots titled CSC Smart Tools, Sarkari Talk and Digital Seva Center; keep Learn & Grow with three managed 9:16 slots and Learn and Earn Academy centered below; preserve Restore / Resume; preserve Premium Guides and Document & Learning Showcase; preserve Build Your Business for the Digital World, Digital Product Studio / Build the Digital Product You Imagine, Digital Academy, CSC & Cyber Cafe Toolkit, Membership and lower sections. The old duplicate Digital Seva homepage panel alone is removed; the existing Digital Seva application, payment, uploads, receipts and recovery logic must remain.
- PR #194 scope: visual-only TANSHU ONLINE LAB / CSC & Cyber Cafe Toolkit redesign, preserve all seven tool IDs/routes/actions/access and existing membership plan data/handlers; About section polish. PR #195 scope: responsive spacing and connector rail alignment only; preserve all slot IDs, content, links, order, admin media settings and reduced-motion behavior.
- PR #193 also contains later Preview-only homepage video refinements recorded in its cumulative diff: the two homepage video groups were expanded to three slots each; a separate two-card Free Practical Videos section and four-card Learn with Practical Video Guides row were added; Call History course remains Coming Soon with disabled purchase actions; the second free video uses only a configured valid Academy intro source, otherwise shows source-not-configured. Existing Academy course IDs and checkout paths are reused. Verify the current visual placement and all Admin save/refresh behavior before release.
- Exact-head workflow results: #192 TypeScript check failed with 11 diagnostics (4 in functions/api/premium-guides/create-package-order.ts, 7 in src/features/business-services/BusinessServicesShowcase.tsx); Vite production build passed. #193 TypeScript check failed with 12 diagnostics (the same 11 plus SiteMediaValue.duration in src/components/HomepageServiceShortcuts.tsx); Vite build passed. #195 TypeScript check failed with 4 TS2367 diagnostics in functions/api/premium-guides/create-package-order.ts comparing narrowed written_audio against unsupported package values; Vite build passed. PR #190, #191 and #194 have no PR-triggered workflow runs returned for their exact heads in this audit. #196, #197, #198 and #199 exact-head Preview workflow checks completed successfully. Successful build steps do not erase failed TypeScript checks.
- The latest owner-supplied Preview deployment https://2ae0d575.tanshu-online.pages.dev was fetched read-only: homepage title and content loaded; homepage extraction showed Video Learning Center, Expanded Government Services, Government Services Guide, the three Digital Services & Tools cards/slot headings, and Learn & Grow section. /api/premium-guides returned success:true, the two published paid guide records (aadhaar-dob and aadhaar-name-surname-correction) at ₹49, checkout_schema_ready:true, checkout_ready:true, and previewMode:false. The meaning of previewMode:false has not been established from this GET alone; verify runtime environment/bindings before any write or checkout test. No POST/create-order/verify/restore endpoint was called.
- Browser-based desktop/mobile visual inspection could not start because the connected TinyFish wallet returned insufficient balance (-$0.20); no browser session was started. This is not a project deployment failure. Do not spend or top up funds automatically. Desktop/mobile visual QA, Admin image upload/save/refresh and interactive no-payment flows remain pending.
- No payment/order was created, no customer data was written, no Cashfree endpoint was called, no Production SQL/D1/secret/configuration change was made, and no Production merge/deployment occurred. Payment email remains intentionally deferred: RESEND_FROM_EMAIL is absent and no email has been sent.
- Release decision remains NOT READY. Resolve TypeScript failures in the proper ancestor branch(es), confirm #190/#191/#194 build/CI evidence, inspect exact Preview desktop/mobile, verify Media Studio save/refresh, and complete safe non-payment regressions for VLE, Government Services/Restore, Premium Guides readers/receipt/restore, CSC tools, Membership, WhatsApp and login. Do not create any Cashfree order unless Sandbox configuration is independently confirmed and the owner has separately approved that test. Ask for explicit Production approval only after every gate is green.


## 2026-12-29 — Cumulative CI and latest Preview read-only verification

- Rechecked the current stacked PR chain #189–#199. Every PR remains Open/Draft and unmerged. The current cumulative #199 branch contains the parent changes through #189–#198; do not merge only #199 or release a partial chain.
- Historical exact-head checks for #192 (11 TypeScript diagnostics), #193 (12 diagnostics) and #195 (4 diagnostics) remain recorded above as failures at those earlier commits. The current cumulative #199 exact-head workflow run #282 (GitHub run ID 52479630056) completed successfully: dependency installation, TypeScript check, and Vite production build all passed. This verifies the current cumulative code snapshot; it does not erase the historical failed runs or prove runtime/customer flows.
- Exact-head PR-triggered runs were not returned for standalone PR #190, #191 and #194 heads. The successful cumulative #199 TypeScript/build run is the current integrated code check covering their ancestry, but standalone workflow evidence remains absent for those old heads.
- Latest owner-supplied Cloudflare Preview deployment checked read-only: https://ca62a901.tanshu-online.pages.dev (deployment suffix ca62a901; ledger commit c18cfb2864b833411e80b475175faae710f9e72f). Homepage and /premium-guides routes returned content; homepage extraction includes Video Learning Center, the separate two-video Free Practical Videos section, the Learn with Practical Video Guides section (3 paid cards + 1 Coming Soon card), Government Services & Schemes, Digital Services & Tools, Learn & Grow, Digital Seva Center, Build Your Business for the Digital World, Digital Product Studio, TANSHU ONLINE LAB, Membership, and Document & Learning Showcase. This was static text extraction, not rendered visual QA or interactive testing.
- Read-only GET to /api/premium-guides returned success:true, the two published paid written guides (aadhaar-dob and aadhaar-name-surname-correction) at ₹49, checkout_schema_ready:true and checkout_ready:true. It also returned previewMode:false; the meaning of that field remains unverified. No POST/create-order/verify/restore endpoint was called; no Cashfree order, payment, email, or customer-data write occurred.
- Browser-based visual and interactive regression is still blocked. The installed website-qa skill requires the TinyFish browser automation tool with skill="website-qa", but the connected run_web_automation tool's accepted skill enum does not include website-qa; the call is rejected before a browser session starts. Earlier wallet inspection also reported insufficient balance (-$0.20), and no browser session was created. Do not claim desktop/mobile visual QA passed; do not bypass the required QA workflow or top up automatically.
- Desktop/mobile visual layout, Admin media save/refresh, interactive navigation, public reader opening, and no-payment customer journeys remain pending. Payment/restore end-to-end is not tested; do not create any order unless a matching Cashfree Sandbox configuration is confirmed and the owner separately approves the test.
- No Production merge/deployment, Production D1/SQL/migration, secret/configuration change, or payment write was performed. Email remains intentionally deferred because RESEND_FROM_EMAIL is absent. Release remains NOT READY until rendered desktop/mobile and interactive Preview regression are completed and the owner performs the final Preview acceptance test.


## 2026-12-29 consolidated release candidate PR #202

This section supersedes earlier validation snapshots above for the consolidated candidate.

- Consolidated candidate PR: https://github.com/tanshuonline-cell/Tanshu-Online/pull/202
- Branch: `release/premium-guides-homepage-2026-12-29`
- Candidate code commit validated: `baf349e65d0c8e7b4018b7d71a2d891ed0426279`
- Base: `main` at `b43895f1eb46ba8d5516afcb4970c8b97f1815fe`
- Includes the dependency chain #176 → #182 → #189 → #190 → #191 → #192 → #193 → #194 → #195 → #196 → #197 → #198 → #199 → #200 → #201.
- PR #175 remains excluded. Payment email remains disabled until a verified sending domain and sender address are configured.
- Exact-head GitHub Actions on candidate code commit `baf349e` all passed:
  - Build and Type Check — success (TypeScript + Vite production build).
  - Media Studio Preview Type Check — success (TypeScript + Vite production build).
  - Digital Seva Preview Build and Type Check — success (TypeScript + Vite production build).
  - Premium Guides Preview Build — success (isolated app TypeScript + Vite production build).
- The first Premium Guides run exposed one unused `BookOpen` import in `premium-guides/src/PremiumGuidesShelf.tsx`; it was removed on the release branch. The four checks above passed on the resulting exact code commit.
- PR #201 Admin 9:16 upload Preview was manually tested and confirmed by the owner- Cloudflare Pages bot confirmed successful Preview deployment for code commit `baf349e` at https://0b15a0e8.tanshu-online.pages.dev; branch Preview URL: https://release-premium-guides-homep.tanshu-online.pages.dev. The later ledger-only commit does not change application code. Owner desktop/mobile smoke tests remain pending; do not infer manual QA from deployment success.
- Migration review: `0032` and `0033` target the dedicated Premium Guides catalogue DB; `0034` and `0035` target the main Tanshu Online DB. Preview schema changes were previously applied to Preview only. Production application state for these migrations and the Production `PREMIUM_GUIDES_DB` binding remain unverified. Production `DB` is known to be the main Tanshu Online database, but that alone is insufficient for Premium Guides, whose API requires both `DB` and `PREMIUM_GUIDES_DB`.
- No Production merge, deployment, migration, SQL, binding/secret update, Cashfree live call, payment/order write, or customer-data operation has been performed.
- Next gates: confirm the consolidated Cloudflare Preview URL and perform desktop/mobile customer-flow regression; verify Production D1 binding targets and current migration state with a backup/rollback plan; complete Sandbox checkout/verification/receipt/guide-specific access/restore checks. Only then consider Production merge and deployment.

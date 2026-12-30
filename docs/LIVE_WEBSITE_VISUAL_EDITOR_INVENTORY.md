# Visual Editor — Current Settings Inventory (Initial Repository Audit)

This inventory is conservative. A section is not marked fully editable merely because it appears in the DOM. Each setting must be mapped to its authoritative data source and save/publish API.

| Website / Admin area | Current source or manager found | Existing persistence / API evidence | Visual Editor integration rule |
|---|---|---|---|
| Global Admin session | AdminDashboard / AdminLogin | Existing signed superadmin session; existing admin APIs validate it | Reuse existing session; no new auth bypass |
| Homepage hero content | Hero.tsx + HomepageEditor.tsx | /api/homepage-content draft/publish | Inline edit must map to homepage-content fields |
| Homepage hero/media and brand placements | SiteMediaContext + MediaStudio | /api/site-media draft/publish | Reuse existing media keys and independent placement behavior |
| Header/navigation | Header.tsx, LanguageContext | Some labels are code-defined/translations; logo/media has site-media | Register safe content fields; do not edit navigation actions as plain text |
| Footer | Footer.tsx + site-media for images | Mixed code-defined copy and media | Register safe content fields; links require allowlist and route validation |
| Video Learning Center | VideoLearningCenter, CompleteVideoCatalog, VideoDetailPage, FreeIntroVideoCard, VideoPaymentReceipt | Existing AdminDashboard video managers and /api/admin/videos, /api/admin/video-intro, /api/video/* | Use existing video manager for titles, sources, pricing, active state, access and receipts; do not mutate checkout/payment logic |
| Academy | AcademyExperience and Academy finance manager | /api/academy/lessons and existing Academy admin flow | Use existing course/lesson manager for source, price, lesson access and finance |
| Premium Guides | HomepagePremiumGuidesSection + PremiumGuidesManager | /api/admin/premium-guides, /api/premium-guides* | Use existing manager for guide data and publication |
| CSC & Cyber Cafe Toolkit | ReadyToUseTools, tool components, toolsData.ts | Tool data is partly code-defined; CSP tools have /api/admin/csp-tools | Distinguish public content from protected tool enablement; never infer active status |
| Government Services / Schemed | GovernmentServices.tsx, GovernmentSchemes.tsx, servicesData.ts, schemesData.ts | Data currently includes code-defined catalog content | Needs explicit safe registry and data-store decision; do not edit operational application/payment flow |
| Digital Seva customer site | DigitalSevaPage and child routes/components | Existing /api/digital-seva/* endpoints | Do not touch bookings, documents, payments, customer records or application state |
| Digital Seva Admin | DigitalSevaAdminPage | Existing protected admin endpoints | Keep outside generic visual editing |
| Legal pages | LegalInformationPage.tsx | Code-defined page content | Candidate for registered copy editor with legal review warning |
| Tool studio routes | Individual tools under src/components/tools | Operational tools and customer workspace | Never make interactive tool behavior or customer data editable through DOM editor |
| Customer contact / access | ContactAccessManager | /api/admin/contact-access | Existing secure manager only |
| Membership | MembershipPlansSection and CSP/member APIs | /api/admin/csp-plans, /api/admin/csp-customers, /api/admin/csp-tools | Existing secure manager only for access/availability/payment-related settings |
| Homepage custom sections | HomepageCustomSections.tsx | Needs per-section source audit | Map each section to actual store before inline save |
| Document Library / guides | DocumentLibraryRoute, document guide components and APIs | Protected document-guide APIs and Media Studio entries | Preserve document access protection; only safe public copy/media may be edited inline |

## Initial conclusions
1. The website is not backed by one universal content store. It mixes D1-backed draft/publish data, site-media assets, dedicated Admin APIs, and code-defined catalog/translation content.
2. A generic click-to-edit DOM tool alone cannot safely update every setting. It could change the appearance while leaving the real source unchanged, or accidentally damage operational controls.
3. The editor needs a visual layer plus an explicit per-setting registry. Supported visual fields can be edited inline; complex settings must open their existing secure manager in context.
4. Further file-by-file inspection is required before claiming complete coverage. This document is an initial audit, not a statement that all settings are already mapped.

## Verified implementation details (follow-up audit)

### Homepage content API
- File: `functions/api/homepage-content.ts`.
- GET returns published content to the public site; the authenticated superadmin response additionally includes the saved draft and timestamps.
- POST requires the existing signed superadmin session and accepts only `action: "draft"` or `action: "publish"`.
- The accepted content shape is currently `heroTitle`, `heroSubtitle`, `heroImage`, `profilePhoto`, `logoText`, and up to 30 custom sections (`id`, `title`, `body`, optional `image`).
- Draft save preserves the existing published JSON. Publish updates the published JSON. This is an existing safe adapter candidate, but visual controls must submit the complete validated content object rather than inventing partial writes.

### Site media API
- File: `functions/api/site-media.ts`.
- GET has distinct public, authenticated-admin, and signed preview-token behavior. Public responses expose published assets only; authenticated admins receive draft/published metadata; preview-token responses expose draft assets in preview mode.
- POST requires the existing signed superadmin session and accepts a media key, object value, and either draft or publish action. The endpoint has a 12,000-character serialized metadata limit.
- A short-lived preview token is minted by an authenticated admin POST action and is valid for a maximum of 15 minutes.
- The API explicitly strips legacy `vlc.document-library.documentTopics` from non-admin responses. The Visual Editor must not bypass this protection or expose protected document content through preview messages.

### Existing Admin integration point
- File: `src/components/admin/AdminDashboard.tsx`.
- The Admin tab state is a closed union and the left navigation has a clear insertion point near Homepage Editor / Media Studio.
- The existing Homepage Editor and Media Studio are mounted as separate tab components. The new editor can be added as a separate tab/component without changing their internal implementations.
- The Admin dashboard already uses the protected Admin session; the visual editor should rely on the existing server-side API authorization, not a client-only role flag.

### Actual website rendering
- File: `src/App.tsx` renders the customer-facing routes and the Admin route in the same application. A same-origin website frame is technically possible, but an iframe by itself is not an editor.
- To make click-to-edit reliable, public components need stable editor identifiers and an authenticated parent/preview bridge. Each identifier must resolve through an allowlisted registry to an authoritative existing API or an existing dedicated manager.
- Until those adapters exist, changing iframe DOM text/styles would be temporary and would not constitute a saved draft. Such behavior is intentionally excluded.

## Confirmed coverage status after follow-up audit
- **Mapped to existing draft/publish APIs:** Homepage content fields and site-media asset records.
- **Mapped to dedicated managers/APIs:** VLC, Academy, Premium Guides, Contact/Access, CSP membership/tools, Digital Seva and protected document flows.
- **Not yet mapped to safe inline adapters:** Header/footer code-defined text, navigation labels/translations, Government Services/Schemes code-defined catalogs, legal-page copy, and several homepage/custom section details.
- **Implemented in PR #218 (first vertical slice):** Independent Admin tab, actual-site iframe canvas, desktop/mobile viewport sizing, Edit/Normal modes, stable identifiers and click-selection for 11 image targets (Homepage Hero, Header profile, Footer profile, Footer logo and seven CSC Toolkit thumbnails) plus 15 bilingual text targets; contextual image URL/upload editor; existing site-media draft/publish adapter for each selected asset; signed draft preview token; and publish confirmation.
- **Not yet implemented:** Inline adapters for all remaining text/images/buttons/sections and routes; selection identifiers for other elements; undo/history/reset; comprehensive route coverage and end-to-end browser QA.
- Therefore this audit does not claim complete visual-edit coverage or a working Visual Editor.

## PR #218 first-slice implementation record
- Branch: `feature/live-website-visual-editor-2026-12-31`.
- PR: https://github.com/tanshuonline-cell/Tanshu-Online/pull/218 (Draft; stacked on the Media Studio branch).
- New component: `src/components/admin/LiveWebsiteVisualEditor.tsx`.
- Isolated Admin integration: new `visual-editor` tab in `AdminDashboard.tsx`; existing Homepage Editor and Media Studio components remain separately mounted and unchanged internally.
- Stable markers: `homepage.hero.image` in `Hero.tsx`; `brand.header.image` in `Header.tsx`; `brand.footer.image` and `brand.footer-logo.image` in `Footer.tsx`.
- Adapter: existing `/api/site-media` only, keys `homepage.hero`, `brand.header`, `brand.footer`, and `brand.footer-logo`; selected asset metadata is loaded and preserved while updating `imageUrl`.
- Preview: existing signed `preview-token` action and `?mediaPreview=1&previewToken=...` route.
- Current scope includes eleven image adapters (Homepage Hero, Header profile, Footer profile, Footer logo, and seven CSC Toolkit tool thumbnails) and fifteen bilingual text targets covering Government Services & Schemes, Government Services Guide, Government Service Finder, Core Services, Homepage Overview and description, CSC Tools title/subtitle/description, Homepage Highlights eyebrow/title/description, and Hero eyebrow/headline/description. The heading values use the existing `/api/site-media` draft/publish store under `homepage.section-headings`; `SiteMediaContext` exposes the bilingual fields to the customer page. Image adapters support validated URL entry and JPG/PNG/WebP uploads through the existing authenticated homepage image upload endpoint. The editor also links directly to the existing Homepage Editor, Media Studio, Video Catalog, Free Video Manager, Academy Finance, Premium Guides, Contact & Access and Membership/Customers managers. This is still partial inline coverage, not full website coverage.
- The visual editor CI workflow had a malformed empty `with:` block on its Bun setup step; this was corrected in commit `98cccbe36204b84b2143fac688992c5162fa9548`. The GitHub Actions verification run for commit `50b78caab8a859fd4aafcfcd51b80e3e6404919d` completed successfully, including TypeScript check and production build. Additional Hero-copy adapter changes are under a new CI run. Browser QA has not been performed. Do not merge until CI and user preview testing pass.

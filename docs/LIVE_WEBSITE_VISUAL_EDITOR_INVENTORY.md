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
# Live Website Visual Editor — Implementation & Safety Plan

## Non-negotiable isolation
- This feature is a new Admin tab and a new component. Do not replace, rename, refactor, or restyle existing Admin tabs, Homepage Editor, Media Studio, Academy, Video Learning Center, Digital Seva, payment, membership, or customer workflows.
- Base branch is the current Media Studio branch so the existing approved/in-progress work remains in ancestry. This PR must remain separate and draft until user verifies Preview.
- No production merge, deployment, database migration, or destructive operation without explicit approval.

## User experience target
- Render the actual customer-facing Tanshu Online page inside the Admin editor, not a mock settings screen.
- Provide desktop/mobile viewport controls and a normal preview mode.
- In edit mode, clicking an editable visual element selects that exact element in the page and opens contextual controls.
- Support text, headings, images, links/buttons, and visual properties where safe.
- Provide Save Draft, Preview Draft, and explicit Publish/Go Live.
- Keep existing specialised managers available as contextual advanced editors for complex data and workflows.

## Coverage contract
"Everything editable" means the editor must provide a route to every customer-visible configurable setting, not merely generic DOM text editing. Build and maintain an explicit registry/inventory covering:
- Global branding, logos, header, navigation, language labels and footer.
- Homepage hero, sections, cards, text, images, links and ordering.
- Video Learning Center catalogue, thumbnails, sources, prices, access and receipts.
- Academy courses, lessons, thumbnails, sources, prices, access and finance.
- Premium Guides and Document Library.
- CSC & Cyber Cafe Toolkit and tool catalogue, availability and media.
- Government services, schemes, Digital Seva customer/admin content, application forms and document guidance.
- Membership, customer contact/access, legal pages, SEO metadata and other public routes.
- Route-specific and responsive/mobile-only content.

Do not expose or change payment credentials, authentication secrets, session tokens, customer records, payment states, server-only configuration, or operational controls through generic visual editing. Those must remain in their dedicated secure Admin managers.

## Technical architecture
- Use an isolated VisualEditor component and isolated visual-editor content model/API path.
- Reuse existing authenticated Admin session validation; never trust a client-provided role.
- Keep draft and published data separate. Preview must read draft only for an authenticated Admin or short-lived signed preview token. Public visitors must only receive published data.
- Add validation, size limits, allowlisted properties, safe URL checks, and a clear unsupported/managed-setting state.
- Do not persist arbitrary HTML, JavaScript, event handlers, iframe sources, or unsafe CSS from DOM edits.
- Prefer existing domain APIs/managers for complex settings; do not duplicate their data stores.
- Avoid schema migrations unless an audit proves an existing store cannot safely support the required data.

## Delivery phases
1. **Inventory & architecture**: map every public page/component to its current data source, Admin manager, save API and preview/publish behavior. Identify gaps before implementing broad edit claims.
2. **Isolated editor shell**: Admin tab, real website iframe/canvas, responsive viewport controls, edit/preview modes, selection outline, and navigation among public routes. No production writes.
3. **Safe visual editing**: stable element identity, contextual editors for text/images/links/visual properties, draft-only storage, validation, undo/reset and preview.
4. **Settings coverage registry**: connect every editable public setting to its existing specialised manager or a safe visual adapter; show an explicit route to edit items not safe for generic inline editing.
5. **Regression & release**: verify all routes, mobile layout, admin auth, draft isolation, publish behavior, and critical workflows. Publish nothing until user approves the complete Preview.

## Acceptance checklist
- Existing Admin and Media Studio remain functionally unchanged.
- Visual Editor renders the actual website and can navigate all customer-facing routes.
- Clicking a supported item opens an editor for that item, not a decorative or inert panel.
- Saving a draft does not change the public site.
- Preview displays the saved draft without exposing it publicly.
- Go Live publishes only the explicitly selected approved draft.
- Unsupported sensitive/functional settings are clearly routed to their existing manager.
- No regression in Cashfree, payments, purchases/access, WhatsApp, Digital Seva, membership, Academy, VLC, customer login, or document protection.
- Tests and browser QA are recorded with evidence; no unverified success claims.

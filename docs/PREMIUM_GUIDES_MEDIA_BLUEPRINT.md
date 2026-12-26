# Premium Guides media blueprint — Aadhaar name correction

Status: planning contract only. This file does **not** add or change the existing Tanshu Online Admin Panel, Media Studio, Supabase buckets, D1 databases, APIs, or Digital Seva thumbnail workflow.

## Goal

Complete one guide end-to-end first: `aadhaar-name` (Aadhaar name and surname correction). Every visual item has a stable `slot_key`, a purpose, a placement, Hindi/English alt text and a clearly defined demo/final asset type. The same pattern can later be reused by other guides.

## Customer experience rules

- Official links open in a new browser tab. The guide stays open in its original tab, preserving the selected case and scroll position; the customer returns to the same place.
- Show a short explanation beside each link: what opens and what the customer should look for.
- Never label a fictional teaching mock-up as an official UIDAI form, receipt, card or certificate.
- Never display a real Aadhaar number, OTP, biometric, personal document or unredacted customer data in sample images.
- Use clear Hindi-first captions, readable annotations, zoom/open-image affordance and responsive sizing.
- Every image must have meaningful Hindi and English alt text; decorative images use empty alt text.
- If no admin image is published for a slot, render the built-in fictional demo fallback.

## Case map and required visual assets

### Case 1 — Minor spelling correction (`minor-spelling`)

| Slot key | Asset type | What the customer should see | Placement |
|---|---|---|---|
| `aadhaar-name-spelling-poi` | Fictional document sample / later admin image | Name and photo locations, plus how to check the PoI column in UIDAI's live list | Beside document checklist |
| `aadhaar-name-spelling-form` | Illustrative form walkthrough | Existing Aadhaar name, correct source-document name, English/local-language review | Before centre process |
| `aadhaar-name-spelling-ack` | Fictional acknowledgement | Where the request reference/URN appears; use a fictional or masked value | Beside status instructions |
| `aadhaar-name-spelling-status` | Official portal screenshot / walkthrough | Where the customer starts tracking a submitted request | Verification and status |

Examples should show distinct errors, e.g. `ANIL KUMR → ANIL KUMAR`, `PRIYA KUMRI → PRIYA KUMARI`, and `RAHUL KUMR → RAHUL KUMAR`. Explicitly tell customers to correct the issuing/source document first if that source itself is wrong.

### Case 2 — Add/remove surname (`surname-change`)

| Slot key | Asset type | What the customer should see | Placement |
|---|---|---|---|
| `aadhaar-surname-before-after` | Before/after visual | Three distinct add, remove and replace surname examples | Case examples |
| `aadhaar-surname-poi` | Fictional document sample / later admin image | Requested full name and photo; how to check current UIDAI PoI eligibility | Document checklist |
| `aadhaar-surname-form` | Illustrative form walkthrough | Separate examples for surname addition and removal | Before centre process |
| `aadhaar-surname-ack` | Fictional acknowledgement + tracking demo | Request number and official tracking route | Verification and status |

### Case 3 — Name change after marriage (`post-marriage`)

| Slot key | Asset type | What the customer should see | Placement |
|---|---|---|---|
| `aadhaar-marriage-name-flow` | Document-sequence infographic | Former name, marriage-related evidence, applicable UIDAI affidavit/annexure and requested name | Case route |
| `aadhaar-marriage-affidavit` | Fictional explanatory sample | Typical fields only; never imitate or claim to be an official prescribed affidavit | Document checklist |
| `aadhaar-marriage-poi` | Document comparison | Which evidence supports the former name and which supports the requested name | Name examples |
| `aadhaar-marriage-status` | Fictional acknowledgement + official link walkthrough | URN/SRN and UIDAI help route | Verification and status |

Do not say a Marriage Certificate alone is sufficient. Link the current UIDAI SOP and acceptable-document list and instruct customers to verify the annexure/affidavit applicable to their exact case.

### Case 4 — First-name or full-name change (`full-name-change`)

| Slot key | Asset type | What the customer should see | Placement |
|---|---|---|---|
| `aadhaar-fullname-gazette` | Fictional Gazette excerpt | Where publication, old/new name and relevant details appear | Case documents |
| `aadhaar-fullname-old-poi` | Fictional identity-proof sample | Old name currently recorded in Aadhaar and photo | Document checklist |
| `aadhaar-fullname-form` | Illustrative form walkthrough | Entering the requested name in the order/spelling supported by Gazette | Before centre process |
| `aadhaar-fullname-status` | Fictional acknowledgement + help route | Tracking and escalation/exception guidance | Rejection and help |

## Shared official-link slots

| Link key | Destination | Use |
|---|---|---|
| `uidai-name-update-faq` | https://uidai.gov.in/hi/enrolment-and-update | Online vs centre route, name-change rules, first/full-name FAQ |
| `uidai-accepted-documents` | https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf | Live PoI/PoA/PoR/PDB eligibility columns |
| `uidai-circulars-sop` | https://uidai.gov.in/en/about-uidai/uidai-circular.html | Current SOP and circulars |
| `uidai-book-appointment` | https://bookappointment.uidai.gov.in/ | Free appointment booking at UIDAI-run ASK |
| `uidai-centre-locator` | https://bhuvan-app3.nrsc.gov.in/aadhaar/ | Find nearby centres / PIN code |
| `uidai-myaadhaar` | https://myaadhaar.uidai.gov.in/ | Official portal and available request/status services |
| `uidai-fees` | https://www.uidai.gov.in/en/aadhaar-seva-kendra | Current fees and ASK process |
| `uidai-contact` | https://uidai.gov.in/en/contact-support.html | Official help and grievance support; helpline 1947 |

## Future Media Studio integration contract

Add a new, separate **Premium Guides Media** area inside the existing Media Studio. Do not alter existing Digital Seva thumbnail controls, existing media records, or existing upload destinations.

Recommended metadata per published slot:

- `guide_slug`: e.g. `aadhaar-name`
- `case_id`: `minor-spelling`, `surname-change`, `post-marriage`, `full-name-change`, or `shared`
- `slot_key`: one of the stable keys above
- `asset_type`: `demo-image`, `official-screenshot`, `annotated-walkthrough`, or `infographic`
- `storage_key` / public delivery URL (only after storage access rules are reviewed)
- `alt_hi`, `alt_en`, `caption_hi`, `caption_en`
- `source_url` and source-review date for official screenshots
- `status`: draft / published
- `sort_order`, `updated_at`

Admin workflow: select guide → select case → select slot → upload image → add Hindi/English caption and alt text → preview desktop/mobile → save draft → publish. Include replace/unpublish controls and a visible warning against uploading personal Aadhaar documents.

## Safety boundary for this phase

The current UI renders a visual slot map and fictional fallback demos only. It does not yet upload or persist media. Do not add SQL, a new database binding, storage bucket, API or admin-panel changes as part of this blueprint phase. Review the existing Media Studio and storage permissions separately before implementing the actual connector.

import type { SevaService } from './serviceCatalog';

export type FeeVerification = 'official-fixed' | 'route-quote' | 'not-applicable' | 'verify-before-payment';

export interface ServiceFeeDisclosure {
  governmentFee: string;
  governmentRefund: string;
  governmentStatus: FeeVerification;
  officialSourceLabel: string;
  officialSourceUrl: string;
  checkedOn: string;
  serviceFee: string;
  serviceRefund: string;
  note: string;
}

const CHECKED_ON = '8 November 2026';
const UIDAI = 'https://www.uidai.gov.in/en/aadhaar-seva-kendra';
const PAN = 'https://www.incometaxindia.gov.in/en/tax-services/apply-for-pan';
const PROTEAN = 'https://tinpan.proteantech.in/services/pan/form-form_93-form_94.html';
const PROTEAN_CORRECTION = 'https://tinpan.proteantech.in/services/pan/correction.html';
const ECI = 'https://voters.eci.gov.in/';
const ECI_FAQ = 'https://www.eci.gov.in/faq/en/how-to-register/';
const BIHAR = 'https://serviceonline.bihar.gov.in/';

const DEFAULT_DISCLOSURE: Omit<ServiceFeeDisclosure, 'governmentFee' | 'governmentRefund' | 'governmentStatus' | 'officialSourceLabel' | 'officialSourceUrl' | 'note'> = {
  serviceFee: 'Not configured yet — no TANSHU ONLINE amount will be collected in this Preview.',
  serviceRefund: 'If the customer cancels before TANSHU ONLINE starts the agreed work, the full TANSHU service fee is refunded. If the customer cancels after work starts but before application submission, any retained amount is limited to the fair, disclosed value of work actually completed; the unearned balance is refunded. Where the selected service includes an application and it has been successfully submitted with an acknowledgement/reference, the TANSHU ONLINE service fee earned for the preparation, processing and submission work is not refundable solely because the government later rejects the application, delays its decision or does not update its status. This does not apply to an error or failure attributable to TANSHU ONLINE, failure to deliver the agreed service, or customer rights under applicable consumer law.',
  checkedOn: CHECKED_ON,
};

const routeQuote = (sourceLabel: string, sourceUrl: string, note: string): ServiceFeeDisclosure => ({
  ...DEFAULT_DISCLOSURE,
  governmentFee: 'Any official department/provider fee is not included in this TANSHU ONLINE service payment. The exact amount must be verified for the selected state, service and route, then paid directly to the official department/provider against its receipt.',
  governmentRefund: 'Any official amount paid directly to the department/provider follows that authority’s exact cancellation/refund rule and receipt. TANSHU ONLINE does not retain or refund an amount it did not collect; if an official refund is due, the customer must follow the authority’s process and we can assist with the request.',
  governmentStatus: 'route-quote',
  officialSourceLabel: sourceLabel,
  officialSourceUrl: sourceUrl,
  note,
});

const disclosures: Record<string, ServiceFeeDisclosure> = {
  'pan-new': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'For the standard Indian physical-card route, the official/provider charge is ₹107 inclusive of taxes. Protean paperless physical-card mode lists ₹101; e-PAN-only routes can be ₹72 or eligible Instant e-PAN may be free. Confirm the exact live route before collecting payment.',
    governmentRefund: 'Cancellation/refund follows the selected authorised provider and application route. Check the live provider terms before payment; do not assume all PAN fees are non-refundable.',
    governmentStatus: 'route-quote',
    officialSourceLabel: 'Income Tax Department PAN / Instant e-PAN',
    officialSourceUrl: PAN,
    note: 'The configured customer total for the standard Indian physical-card route is ₹300, including ₹107 official/provider fee and ₹193 TANSHU ONLINE assistance. If the customer selects a different paperless/e-PAN route, the official fee and TANSHU portion must be recalculated and shown before payment. Confirm the current form and live quote.',
  },
  'pan-correction': { ...routeQuote('Protean PAN correction service', PROTEAN_CORRECTION, 'The configured customer total is ₹300 for the standard Indian physical-card route, including ₹107 official/provider fee and ₹193 TANSHU ONLINE assistance. Correction of applicant name, father name or mobile details uses this same total. Reconfirm the exact provider route and refund rule before payment.'), governmentFee: 'Standard Indian physical-card route: ₹107 inclusive of taxes. Protean paperless physical-card route: ₹101. Exact route and any provider variation must be confirmed before payment.' }, 
  'pan-photo-signature': { ...routeQuote('Authorised PAN provider — photo/signature correction', PROTEAN_CORRECTION, 'TANSHU ONLINE assistance fee is ₹250 plus the exact official/provider charge. For the standard Indian physical-card route, the current example total is ₹357 (₹250 + ₹107); paperless/e-PAN routes can differ. Verify the live provider quote before payment.'), governmentFee: 'Standard Indian physical-card route: ₹107 inclusive of taxes. Protean paperless physical-card route: ₹101. e-PAN-only route may differ; verify the exact mode and dispatch before payment.' }, 
  'aadhaar-address-doc': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'For a separate demographic address change, UIDAI lists ₹75; it is free when combined with a biometric update. The separate online PoI/PoA document-only update concession is free until 14 June 2027 and is not the same as changing the address.',
    governmentRefund: 'For a paid UIDAI transaction, cancellation/refund is subject to the current UIDAI appointment/transaction rule and receipt. UIDAI states cancelled appointment refunds are usually credited in 7–21 days after processing; confirm the exact route before promising a refund.',
    governmentStatus: 'official-fixed',
    officialSourceLabel: 'UIDAI official charges and FAQ',
    officialSourceUrl: UIDAI,
    note: 'Configured customer total: ₹275 (₹75 UIDAI demographic address-update fee + ₹200 TANSHU ONLINE assistance). This service is an actual address change, not only a document refresh. The separate free online PoI/PoA document-only update must not be misrepresented as a free address-change transaction.',
  },
  'aadhaar-address-hof': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'UIDAI demographic update including address is ₹75 when done separately, and free when combined with a biometric update. Confirm whether the current HoF-based online route has any different displayed charge before submission.',
    governmentRefund: 'Follow the live UIDAI transaction/appointment cancellation rule and payment receipt. Do not state that all UIDAI fees are non-refundable.',
    governmentStatus: 'verify-before-payment',
    officialSourceLabel: 'UIDAI official charges',
    officialSourceUrl: UIDAI,
    note: 'Configured customer total: ₹175 (₹75 UIDAI demographic address-update fee + ₹100 TANSHU ONLINE assistance), subject to confirmation of the live HoF route. HoF eligibility, relationship evidence and HoF consent/authentication must be satisfied.',
  },
  'aadhaar-co': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'C/O is part of the address field. UIDAI demographic address update is ₹75 when done separately, and free when combined with a biometric update. Confirm the exact route before payment.',
    governmentRefund: 'Follow the live UIDAI transaction/appointment cancellation rule and payment receipt.',
    governmentStatus: 'verify-before-payment',
    officialSourceLabel: 'UIDAI official charges',
    officialSourceUrl: UIDAI,
    note: 'Configured customer total: ₹275 (₹75 UIDAI demographic address-update fee + ₹200 TANSHU ONLINE assistance). C/O is part of the address, not a separate father-name field; only use the applicable address-update route.',
  },
  'aadhaar-mobile': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'UIDAI demographic update including mobile number is ₹75 when done separately, and free when performed together with a biometric update. Confirm the current app/centre route.',
    governmentRefund: 'Follow the current UIDAI transaction/appointment cancellation rule and payment receipt.',
    governmentStatus: 'official-fixed',
    officialSourceLabel: 'UIDAI official charges',
    officialSourceUrl: UIDAI,
    note: 'UIDAI currently lists mobile update through supported app/centre channels. The customer must enter OTP/authentication directly; TANSHU must not collect it.',
  },
  'aadhaar-email': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'UIDAI demographic update including email is ₹75 when done separately, and free when combined with a biometric update. UIDAI has also waived the ₹75 email-update charge through the Aadhaar mobile application from 1 July to 31 December 2026; verify app availability and current notice.',
    governmentRefund: 'Follow the current UIDAI transaction/appointment cancellation rule and payment receipt. A waived/free route has no government fee to refund.',
    governmentStatus: 'verify-before-payment',
    officialSourceLabel: 'UIDAI charges and June 2026 fee-waiver memorandum',
    officialSourceUrl: 'https://uidai.gov.in/images/OM_dated_18-06-2026.pdf',
    note: 'The app waiver is temporary through 31 December 2026. Centre-based email update and later dates may have different fee treatment.',
  },
  'aadhaar-lost': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'Online UID retrieval through UIDAI: no fee is shown for the online retrieval flow. UIDAI lists ₹40 for Aadhaar search/Find Aadhaar and colour print on A4 at a centre; show it only if that optional centre service is actually requested.',
    governmentRefund: 'If no government amount was collected, there is no government fee refund. Any centre/provider charge follows its current receipt and refund rule.',
    governmentStatus: 'verify-before-payment',
    officialSourceLabel: 'UIDAI official services',
    officialSourceUrl: UIDAI,
    note: 'The customer must enter any OTP directly on the official UIDAI page. TANSHU must never collect OTPs.',
  },
  'aadhaar-download': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'e-Aadhaar download from the official UIDAI route is free. UIDAI lists ₹40 for Aadhaar search/Find Aadhaar and colour print on A4 at a centre; show it only if that optional centre service is actually requested.',
    governmentRefund: 'No government refund applies to a free e-Aadhaar download. Any separately charged centre/provider service follows its own current rule.',
    governmentStatus: 'official-fixed',
    officialSourceLabel: 'UIDAI official services',
    officialSourceUrl: UIDAI,
    note: 'Do not combine an optional print charge with the free online download.',
  },
  'aadhaar-pvc-assistance': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'UIDAI Aadhaar PVC card order charge is ₹75 inclusive of taxes and Speed Post delivery (effective 1 January 2026). The customer must place/confirm the order on UIDAI and enter OTP themselves.',
    governmentRefund: 'Check the current UIDAI order/cancellation rule for the exact transaction. Do not promise refund after an order is placed or dispatched unless UIDAI confirms eligibility.',
    governmentStatus: 'official-fixed',
    officialSourceLabel: 'UIDAI Aadhaar PVC Card official fee',
    officialSourceUrl: 'https://uidai.gov.in/hi/aadhaar-online-services',
    note: 'UIDAI delivers to the address registered in Aadhaar, normally by Speed Post. TANSHU ONLINE assistance is a separate ₹100 service fee.',
  },
  'bw-print': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'Not applicable for private document printing.',
    governmentRefund: 'No government fee applies. Any reprint/cancellation adjustment follows the disclosed print-work terms and actual pages already printed.',
    governmentStatus: 'not-applicable',
    officialSourceLabel: 'Private printing service',
    officialSourceUrl: 'https://www.consumerhelpline.gov.in/',
    note: 'TANSHU ONLINE print charge is ₹5 per printed page. Confirm page count and print settings before printing.',
  },
  'colour-print': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'Not applicable for private document printing.',
    governmentRefund: 'No government fee applies. Any reprint/cancellation adjustment follows the disclosed print-work terms and actual pages already printed.',
    governmentStatus: 'not-applicable',
    officialSourceLabel: 'Private printing service',
    officialSourceUrl: 'https://www.consumerhelpline.gov.in/',
    note: 'TANSHU ONLINE print charge is ₹10 per printed page. Special photo paper or other media, if requested, must be quoted separately.',
  },
  'certificate-income': routeQuote('Bihar ServicePlus / OGRAS', BIHAR, 'Fee can vary by service and delivery level (CO/SDO/DM). Verify the exact live application and OGRAS amount.'),
  'certificate-caste': routeQuote('Bihar ServicePlus / OGRAS', BIHAR, 'Fee can vary by service and delivery level (CO/SDO/DM). Verify the exact live application and OGRAS amount.'),
  'certificate-residence': routeQuote('Bihar ServicePlus / OGRAS', BIHAR, 'Fee can vary by service and delivery level (CO/SDO/DM). Verify the exact live application and OGRAS amount.'),
  'certificate-correction': routeQuote('Bihar ServicePlus / issuing authority', BIHAR, 'Correction rules and fees depend on the issuing authority and certificate type. Confirm before quoting.'),
  'voter-new': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: '₹0 — ECI Form 6 new voter registration is listed as free of cost. Re-check the live ECI instructions before submission.',
    governmentRefund: 'No government fee is collected for the free Form 6 route. Any separate TANSHU assistance fee is governed by the service-fee terms shown separately.',
    governmentStatus: 'official-fixed',
    officialSourceLabel: 'Election Commission of India — Form 6',
    officialSourceUrl: ECI_FAQ,
    note: 'This applies to new registration Form 6; do not apply it to replacement EPIC or other Form 8 services.',
  },
  'voter-correction': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'Form 8 correction/shifting requests: confirm the live ECI route before quoting. For a lost EPIC replacement, ECI FAQ lists ₹25 with a copy of the police complaint; no fee is charged where loss was due to events beyond the elector’s control such as flood, fire or another natural disaster.',
    governmentRefund: 'Follow the current ECI instruction for the selected Form 8 request and any paid replacement-EPIC transaction. Do not apply the ₹25 lost-card fee to every correction request.',
    governmentStatus: 'verify-before-payment',
    officialSourceLabel: 'Election Commission of India — Form 8 / FAQ',
    officialSourceUrl: 'https://www.eci.gov.in/faq/2/9',
    note: 'Correction, shifting and replacement are different Form 8 request types. Confirm which one the customer actually needs.',
  },
  'ration-new': routeQuote('Bihar Food & Consumer Protection Department', 'https://epds.bihar.gov.in/', 'Check current Bihar ration-card eligibility, application route and any fee at the official department portal.'),
  'ration-update': routeQuote('Bihar Food & Consumer Protection Department', 'https://epds.bihar.gov.in/', 'Member addition/deletion and correction requirements or fees must be confirmed for the exact service route.'),
  'scheme-check': routeQuote('Relevant scheme’s official department portal', 'https://www.india.gov.in/my-government/schemes', 'Scheme applications may be free or paid. Identify the exact scheme and official application portal before quoting.'),
  'online-form': routeQuote('Relevant application portal', 'https://serviceonline.bihar.gov.in/', 'The government fee depends on the form/department. Do not quote until the exact application and portal fee are known.'),

  'pan-retrieve': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'No government fee is charged for basic existing-PAN lookup guidance. Any optional provider service or physical-card request is a separate route and will be quoted before the customer proceeds.',
    governmentRefund: 'No government fee is collected for basic lookup guidance. Any optional provider amount paid directly follows that provider’s receipt and refund rule.',
    governmentStatus: 'not-applicable',
    officialSourceLabel: 'Income Tax Department PAN services',
    officialSourceUrl: PAN,
    note: 'This is only for finding an already allotted PAN. It is not a fresh PAN application. The customer completes authentication directly; TANSHU never collects OTPs or passwords.'
  },
  'aadhaar-mobile-check': {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'No government fee is charged by TANSHU for one-number verification guidance. Any official fee, if shown by the selected UIDAI route, is paid directly to UIDAI and is not included in the TANSHU checkout.',
    governmentRefund: 'No government fee is collected by TANSHU for this guidance. Any amount paid directly to UIDAI follows UIDAI’s receipt and refund rules.',
    governmentStatus: 'not-applicable',
    officialSourceLabel: 'UIDAI Aadhaar services',
    officialSourceUrl: UIDAI,
    note: 'UIDAI verification checks a mobile number supplied by the customer; it does not reveal the unknown full mobile number linked to Aadhaar. Customer enters OTP directly.'
  },
};

for (const service of ['pdf-compress','pdf-merge','pdf-split','pdf-jpg','pdf-word','pdf-edit','pdf-text-edit','image-compress','signature-resize','scan-clean','typing-format']) {
  disclosures[service] = {
    ...DEFAULT_DISCLOSURE,
    governmentFee: 'Not applicable for private file-processing / typing work performed solely by TANSHU ONLINE. If a separate official portal fee is required for a later government submission, it must be itemised separately.',
    governmentRefund: 'No government fee is charged for this private file-processing task itself. Any later official portal fee follows that portal’s own rule.',
    governmentStatus: 'not-applicable',
    officialSourceLabel: 'Service scope — private file processing',
    officialSourceUrl: 'https://www.consumerhelpline.gov.in/',
    note: 'The TANSHU ONLINE service price is still not configured. Do not accept payment until the amount and deliverable are disclosed.',
  };
}

disclosures['pdf-split'] = {
  ...DEFAULT_DISCLOSURE,
  governmentFee: 'Not applicable. This is private PDF file processing performed by TANSHU ONLINE; no government or portal fee is included.',
  governmentRefund: 'No government fee applies to this task. If the customer separately submits the output to an official portal, that portal’s own fee and refund rules are separate.',
  governmentStatus: 'not-applicable',
  officialSourceLabel: 'Private PDF page-splitting service',
  officialSourceUrl: 'https://www.consumerhelpline.gov.in/',
  serviceFee: '₹50 TANSHU ONLINE service fee per PDF task. The task includes separating the customer-provided PDF according to the page numbers/ranges supplied and returning the resulting PDF file(s).',
  serviceRefund: 'If the customer cancels before processing starts, the ₹50 service fee will be refunded. Once processing has started, any retained amount will be proportionate to work actually completed and applicable consumer law. If TANSHU ONLINE cannot deliver the agreed split because of its own technical failure, the unearned service fee will be refunded; the exceptional 15-day technical-failure commitment in the Refund Policy also applies.',
  note: 'One task means one customer-provided PDF split according to the selected page numbers/ranges. The customer must review the page selection before payment. Password-protected or damaged PDFs may require the customer to provide an unlocked/working copy.',
};


disclosures['pdf-text-edit'] = {
  ...DEFAULT_DISCLOSURE,
  governmentFee: 'Not applicable for private PDF text editing. No government fee is charged for this file task.',
  governmentRefund: 'No government fee applies to the private PDF editing task. Any later official portal fee is separate.',
  governmentStatus: 'not-applicable',
  officialSourceLabel: 'Private PDF text-editing service',
  officialSourceUrl: 'https://www.consumerhelpline.gov.in/',
  note: 'Font/layout matching depends on the source PDF and available fonts. Only lawful corrections to customer-owned documents are accepted; no misleading alteration of official identity, education, government or financial records.',
};
disclosures['website-services'] = {
  ...DEFAULT_DISCLOSURE,
  governmentFee: 'No government fee applies to private website design or development. Domain/hosting provider charges, if selected, are separate and must be disclosed before purchase.',
  governmentRefund: 'Domain/hosting cancellation and refund follow the selected provider’s current terms. TANSHU service-fee treatment will be stated in the written project quote.',
  governmentStatus: 'not-applicable',
  officialSourceLabel: 'Private website design and setup service',
  officialSourceUrl: 'https://www.consumerhelpline.gov.in/',
  note: 'Choose design-only or complete setup. Free/paid hosting and free subdomain/paid custom domain choices will be collected in the later application form. No paid purchase without approval; Google indexing/ranking is not guaranteed.',
};

const TANSHU_SERVICE_FEES: Record<string, string> = {
  'pan-new': '₹193 TANSHU ONLINE assistance fee. Any applicable PAN provider fee is excluded from Cashfree and paid directly by the customer to the authorised provider; confirm the live route fee separately.',
  'aadhaar-address-doc': '₹200 TANSHU ONLINE assistance fee. Pay the ₹75 UIDAI demographic address-update fee directly to UIDAI if this route applies (estimated combined outlay ₹275). Free document-only update is a different service.',
  'aadhaar-address-hof': '₹100 TANSHU ONLINE assistance fee. Pay the UIDAI demographic fee directly if it applies to the selected HoF route; confirm the live amount before submission.',
  'aadhaar-co': '₹200 TANSHU ONLINE assistance fee. Pay the ₹75 UIDAI demographic address-update fee directly if this route applies; C/O is part of the address, not a separate father-name update.',
  'aadhaar-mobile': '₹100 TANSHU ONLINE assistance fee + applicable UIDAI fee; confirm the selected app/centre route before payment.',
  'pan-correction': '₹193 TANSHU ONLINE assistance fee. Standard Indian physical-card provider fee ₹107 is paid separately to Protean (estimated combined outlay ₹300). Paperless physical-card/e-PAN routes differ; confirm the exact route.',
  'pan-photo-signature': '₹250 TANSHU ONLINE assistance fee. Standard Indian physical-card provider fee ₹107 is paid separately (estimated combined outlay ₹357); confirm the selected provider route before submission.',
  'aadhaar-download': '₹50 TANSHU ONLINE e-Aadhaar download assistance. Optional local printing is charged separately at the displayed TANSHU print rate (currently B/W ₹5 or colour ₹10 per page). UIDAI centre search/colour print is a separate official service.',
  'certificate-income': 'Bihar only — ₹150 TANSHU ONLINE service fee per income-certificate application, irrespective of CO/SDO/DM selection. Any applicable government/portal fee is excluded and paid directly by the customer.',
  'certificate-caste': 'Bihar only — ₹150 TANSHU ONLINE service fee per caste-certificate application, irrespective of CO/SDO/DM selection. Any applicable government/portal fee is excluded and paid directly by the customer.',
  'certificate-residence': 'Bihar only — ₹150 TANSHU ONLINE service fee per residence-certificate application, irrespective of CO/SDO/DM selection. Any applicable government/portal fee is excluded and paid directly by the customer.',
  'voter-new': '₹100 TANSHU ONLINE assistance fee. ECI Form 6 government fee is ₹0.',
  'voter-correction': '₹100 TANSHU ONLINE assistance fee + any applicable official replacement/provider fee.',
  'ration-new': '₹300 TANSHU ONLINE assistance fee + any applicable Bihar department fee, which must be checked on the exact official application route and shown separately.',
  'ration-update': '₹100 TANSHU ONLINE assistance fee + any applicable Bihar department fee.',
  'online-form': '₹100–₹200 depending on form length, steps and registration/application complexity; quote before starting + any applicable portal fee.',
  'pdf-compress': '₹50 per PDF task.',
  'pdf-merge': '₹50 per PDF task.',
  'pdf-split': '₹50 per PDF task.',
  'pdf-jpg': '₹50 per conversion task.',
  'pdf-word': '₹50 per conversion task; complex formatting/OCR must be quoted separately.',
  'pdf-edit': '₹50 per PDF task; extensive editing must be quoted separately.',
  'image-compress': '₹50 per image resize/compression task.',
  'signature-resize': '₹50 per signature resize task.',
  'scan-clean': '₹50 per page.',
  'bw-print': '₹5 per printed page.',
  'colour-print': '₹10 per printed page.',
  'aadhaar-pvc-assistance': '₹100 TANSHU ONLINE assistance fee + ₹75 UIDAI PVC card order fee.',

  'aadhaar-email': '₹100 TANSHU ONLINE assistance fee + applicable UIDAI fee; check the temporary app waiver before payment.',
  'aadhaar-lost': '₹50 TANSHU ONLINE fee for basic UID retrieval guidance. Customer enters OTP directly; optional centre services are separate.',
  'certificate-correction': '₹150 TANSHU ONLINE assistance fee for a standard correction request; complex or multi-authority work quoted before starting.',
  'scheme-check': '₹50 TANSHU ONLINE fee for one selected scheme eligibility checklist and official application route; additional schemes/complex work quoted separately.',
  'pdf-text-edit': 'One page: English PDF ₹100; Hindi PDF ₹200. Additional pages or extra edits are quoted after reviewing the original PDF and exact instructions.',
  'website-services': 'Price to be decided after reviewing the selected scope. Design-only and complete setup are quoted separately; no payment is collected in this Preview.',
  'typing-format': '₹50 for short one-page typing/formatting; longer or multi-page work ₹100–₹200 after scope review.',
  'driving-licence': '₹200 TANSHU ONLINE assistance fee for a standard application/checklist; official test, licence and portal charges are separate.',
  'passport-photo': '₹50 for standard passport-photo sizing/background preparation; complex retouching quoted first.',
  'photo-background': '₹100 per photo for standard background cleanup/replacement.',
  'photo-enhance': '₹100 per photo for basic clarity, light and colour enhancement.',
  'photo-edit': '₹150 per photo for standard requested editing; complex retouching quoted first.',
  'image-format': '₹50 per image format conversion/resize task.',
  'signature-clean': '₹50 per signature scan cleanup task; no imitation or forgery.',
  'thumbnail': '₹150 per standard thumbnail design.',
  'poster-banner': '₹200 per standard poster/banner design.',
  'social-post': '₹100 per standard social-media creative.',
  'logo-brand': '₹250 for a basic logo concept/export; extensive brand identity quoted separately.',
  'reel-edit': '₹200 for a short basic reel edit within the agreed duration and supplied assets.',
  'long-video-edit': 'Starting package ₹300 for a short/basic edit; longer or advanced work requires a separate quote before work.',
  'video-subtitles': '₹150 for a short video subtitle task; longer duration quoted first.',
  'video-convert': '₹50 per standard video conversion task.',
  'resume': '₹150 for a standard one/two-page resume.',
  'cover-letter': '₹100 for one standard cover letter.',
  'biodata': '₹100 for one standard biodata.',
  'invoice': '₹50 for one basic invoice template/document.',
  'receipt': '₹50 for one basic receipt.',
  'quotation': '₹50 for one basic quotation document.',
  'letter-doc': '₹50 for one standard letter/document formatting task.',
  'presentation': '₹250 for a basic short presentation; additional slides/complex design quoted first.',
  'birth-certificate-copy': '₹150 assistance fee for a standard record/copy request; official charges paid separately.',
  'marriage-certificate': '₹200 assistance fee for application preparation; registrar/stamp/official charges paid separately.',
  'land-record-copy': '₹100 assistance fee for a standard record search/copy guidance; certified-copy charges paid separately.',
'state-income-certificate': '₹200 TANSHU ONLINE service fee for a verified State/UT income-certificate application; official charge paid directly by the customer.',
  'state-caste-certificate': '₹200 TANSHU ONLINE service fee for a verified State/UT caste-certificate application; official charge paid directly by the customer.',
  'state-residence-certificate': '₹200 TANSHU ONLINE service fee for a verified State/UT residence-certificate application; official charge paid directly by the customer.',
  'state-income-certificate': '₹200 TANSHU ONLINE service fee for a verified Uttar Pradesh, Chhattisgarh or Jharkhand income-certificate application; official charge paid directly by the customer.',
  'state-caste-certificate': '₹200 TANSHU ONLINE service fee for a verified Uttar Pradesh, Chhattisgarh or Jharkhand caste-certificate application; official charge paid directly by the customer.',
  'state-residence-certificate': '₹200 TANSHU ONLINE service fee for a verified Uttar Pradesh, Chhattisgarh or Jharkhand residence-certificate application; official charge paid directly by the customer.',
  'state-certificate-complex': '₹300 TANSHU ONLINE service fee for a verified higher-effort certificate application; official charge paid directly by the customer.',
  'state-ration-card': '₹300 TANSHU ONLINE service fee for a West Bengal or Rajasthan ration-card application. Any government / document charge is excluded and paid directly by the customer.',
  'death-certificate-copy': '₹150 assistance fee for a standard record/copy request; official charges paid separately.',
  'ews-certificate': '₹100 assistance fee for standard application preparation; official charges paid separately.',
  'obc-ncl-certificate': '₹100 assistance fee for standard application preparation; official charges paid separately.',
  'website-app-brief': '₹250 for one structured website/app requirements brief; development is a separate custom quote.',
  'pension-old-age': '₹50 TANSHU ONLINE assistance fee for basic pension application/KYC guidance only. Fingerprint/biometric KYC must be completed in person at an authorised centre and is not performed by TANSHU.',
  'pension-widow': '₹100 TANSHU ONLINE assistance fee for a standard application/checklist. Any government verification/appointment is separate.',
  'pension-disability': '₹150 TANSHU ONLINE assistance fee for a standard application/checklist. Medical/official assessment is separate.',
  'state-scholarship': '₹150 assistance fee for one standard scholarship application; institution/portal fees, if any, are separate.',
  'employment-exchange': '₹100 assistance fee for a standard registration/renewal request.',
  'labour-card': '₹150 assistance fee for a standard labour registration/application; board fees, if any, are separate.',
  'construction-worker-benefits': '₹150 assistance fee for one standard benefit application; eligibility and board charges are separate.',
  'land-mutation': '₹250 assistance fee for standard mutation application preparation; stamp/revenue/official charges are separate.',
  'land-revenue-payment': '₹50 assistance fee for one land-revenue receipt/payment guidance task; actual revenue amount is separate.',
  'legal-heir-certificate': '₹150 assistance fee for standard application preparation; official fees paid separately.',
  'character-certificate': '₹100 assistance fee for a standard application.',
  'senior-citizen-certificate': '₹100 assistance fee for standard application preparation.',
  'trade-license': '₹250 assistance fee for standard application preparation; municipal fees paid separately.',
  'shop-establishment': '₹200 assistance fee for standard registration preparation; statutory fees paid separately.',
  'rti-application': '₹150 assistance fee for drafting/formatting one standard RTI request; statutory application fee paid separately.',
  'public-grievance': '₹50 assistance fee for one standard grievance submission/checklist; no government fee assumed.',
  'family-register-copy': '₹150 assistance fee for a standard family-register copy request; local authority charges separate.',
  'marriage-assistance-scheme': '₹150 assistance fee for one standard scheme application; scheme eligibility and official charges separate.',
  'water-utility-grievance': '₹50 assistance fee for one standard connection/complaint request; utility charges separate.',
  'electricity-utility': '₹50 assistance fee for one standard bill/connection/complaint assistance task; actual utility dues separate.',
  'marksheet-cleanup': '₹100 per page for scan cleanup and legibility enhancement; source details remain unchanged.',
  'document-restoration': '₹150 per page for standard scan restoration; complex damage quoted first.',
  'handwritten-to-digital': '₹100 for one standard page of readable handwriting; additional pages quoted before work.',
  'affidavit-draft-format': '₹200 for one standard affidavit/declaration draft formatting task; stamp/notary/legal fees separate.',
  'photo-print-sheet': '₹50 for one standard 4x6 or A4 photo layout; print/media charges separate.',
  'id-card-print-layout': '₹50 for one standard front/back print layout; printing/media charges separate.',
  'resume-professional': '₹150 for one standard one/two-page resume.',
  'job-application-pack': '₹250 for one standard resume + cover letter + application email pack.',
  'up-family-register-copy': '₹150 TANSHU ONLINE assistance fee; any Panchayat/official charge is separate.',
  'up-land-record-copy': '₹100 TANSHU ONLINE assistance fee; certified-copy/official charges are separate.',
  'mp-samagra-id-assistance': '₹100 TANSHU ONLINE assistance fee for a standard ID retrieval/update request.',
  'rajasthan-jan-aadhaar-update': '₹150 TANSHU ONLINE assistance fee for a standard Jan Aadhaar update request.',
  'odisha-legal-heir-certificate': '₹150 TANSHU ONLINE assistance fee for a standard application preparation.',
  'odisha-ror-certified-copy': '₹100 TANSHU ONLINE assistance fee for standard record/copy guidance.',
  'jharkhand-local-resident-certificate': '₹100 TANSHU ONLINE assistance fee for standard application preparation.',
  'pan-retrieve': '₹150 TANSHU ONLINE assistance fee for retrieving an existing PAN number; no new PAN application is included.',
  'aadhaar-mobile-check': '₹50 TANSHU ONLINE assistance fee for one known mobile number verification attempt; UIDAI does not reveal an unknown linked number.',
};

const PRIVATE_DIGITAL_SERVICE_IDS = new Set([
  'website-services','pdf-text-edit','pdf-compress','pdf-merge','pdf-split','pdf-jpg','pdf-word','pdf-edit',
  'image-compress','signature-resize','scan-clean','typing-format','passport-photo','photo-background',
  'photo-enhance','photo-edit','image-format','signature-clean','thumbnail','poster-banner','social-post',
  'logo-brand','reel-edit','long-video-edit','video-subtitles','video-convert','resume','cover-letter',
  'biodata','invoice','receipt','quotation','letter-doc','presentation','website-app-brief','marksheet-cleanup',
  'document-restoration','handwritten-to-digital','affidavit-draft-format','photo-print-sheet','id-card-print-layout',
  'resume-professional','job-application-pack'
]);

const DIRECT_OFFICIAL_FEE_IDS = new Set([
  'pan-new', 'pan-correction', 'pan-photo-signature',
  'aadhaar-address-doc', 'aadhaar-address-hof', 'aadhaar-co', 'aadhaar-mobile', 'aadhaar-email',
  'certificate-income', 'certificate-caste', 'certificate-residence',
  'state-income-certificate', 'state-caste-certificate', 'state-residence-certificate',
  'state-ration-card', 'state-certificate-complex'
]);

export function getServiceFeeDisclosure(service: SevaService): ServiceFeeDisclosure {
  const privateService = PRIVATE_DIGITAL_SERVICE_IDS.has(service.id);
  const disclosure = disclosures[service.id] || (privateService ? {
    governmentFee: 'Not applicable. This is a private TANSHU ONLINE digital/document service. Any separate statutory, stamp-paper, notary, printing-media or third-party charge is quoted separately before work.',
    governmentRefund: 'No government fee is collected for this private digital task. Any separately paid third-party/statutory amount follows that provider’s own receipt and refund rule.',
    governmentStatus: 'not-applicable' as FeeVerification,
    officialSourceLabel: 'Private digital service',
    officialSourceUrl: '',
    checkedOn: CHECKED_ON,
    serviceFee: 'See the service-specific TANSHU ONLINE quote.',
    serviceRefund: DEFAULT_DISCLOSURE.serviceRefund,
    note: 'The stated service fee covers only the described digital deliverable. Extra pages, revisions, media, third-party or legal work are quoted and accepted before they begin.'
  } : routeQuote('Relevant official department/provider portal', 'https://www.india.gov.in/', 'The exact authority, route, fee and refund rule have not yet been verified for this service.'));
  const directOfficialFee = DIRECT_OFFICIAL_FEE_IDS.has(service.id);
  return {
    ...disclosure,
    governmentStatus: directOfficialFee ? 'not-applicable' : disclosure.governmentStatus,
    governmentFee: directOfficialFee
      ? 'Any applicable government / provider / document charge is excluded from Cashfree and must be paid directly by the customer to the relevant official portal or authorised provider. If the selected official route has no charge, no extra government payment is due.'
      : disclosure.governmentFee,
    governmentRefund: directOfficialFee
      ? 'Any amount paid directly to a government department or authorised provider follows that authority/provider receipt and refund rules. TANSHU ONLINE does not collect or retain that amount.'
      : disclosure.governmentRefund,
    serviceFee: TANSHU_SERVICE_FEES[service.id] || disclosure.serviceFee
  };
}

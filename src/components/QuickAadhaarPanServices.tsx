import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, ShieldCheck, Fingerprint, CreditCard, ChevronDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

type QuickService = {
  id: string;
  serviceId: string;
  taskKey?: string;
  paymentEnabled?: boolean;
  group: 'aadhaar' | 'pan' | 'document';
  documents?: string[];
  feeLabel?: string;
  title: string;
  hindi: string;
  keywords: string[];
  note?: string;
};

const QUICK_SERVICES: QuickService[] = [
  { id: 'aadhaar-address-doc', serviceId: 'aadhaar-address-doc', group: 'aadhaar', title: 'Aadhaar Address Update (Document Based)', hindi: 'आधार एड्रेस अपडेट (डॉक्यूमेंट बेस्ड)', keywords: ['address', 'change address', 'पता', 'एड्रेस'], documents: ['Passport (PoI / PoA / PoR / DoB where marked)', 'Ration / PDS photograph card or e-Ration card (PoI / PoA / PoR)', 'Voter ID / e-Voter ID verifiable online (PoI / PoA)', 'Service photo ID issued by Central / State Government, PSU or statutory body (PoI / PoA / DoB where marked)', 'Pensioner / Freedom Fighter photo ID or Pension Payment Order (PoI / PoA / PoR / DoB where marked)', 'Kisan photo passbook (PoI only)', 'CGHS / ECHS / ESIC / Medi-Claim card (PoI only)', 'MGNREGA / NREGS job card and State domicile certificate (PoI / PoA / PoR)', 'SC / ST / OBC certificate issued by Central / State Government (PoI / PoA / PoR)', 'Recognised Board / University marksheet or certificate (PoI / DoB where marked)', 'Transgender identity card / certificate (PoI / PoA / PoR / DoB where marked)', 'UIDAI-standard certificate from authorised officer / institution / Panchayat authority (PoA only, as applicable)', 'Electricity / water / telephone landline / post-paid mobile / broadband bill (within 3 months; PoA)', 'Registered sale / gift deed or registered / unregistered rent, lease or leave-and-licence agreement (PoA)', 'Gas bill (within 3 months; PoA)', 'Government / PSU accommodation allotment letter (within 1 year; PoA)', 'Life or medical insurance policy (valid up to 1 year; PoA)', 'Birth certificate (PoR / DoB only where marked)', 'Bank / Post Office passbook with photograph and official stamp (PoA where conditions are met)', 'Bank / credit-card / Post Office statement within 3 months with official stamp and signature (PoA)', 'Property tax receipt within 1 year (PoA)', 'Immediate-family self-declaration for borrowing same-address proof (PoR route only)', 'Legal guardianship document from competent Government authority / court (PoR route only)'], feeLabel: 'TANSHU ONLINE ₹200; any applicable UIDAI charge is paid directly to UIDAI and is not included in Cashfree.' },
  { id: 'aadhaar-co', serviceId: 'aadhaar-co', paymentEnabled: false, group: 'aadhaar', title: 'Aadhaar C/O / Father Name in Address', hindi: 'आधार में C/O / पिता का नाम (एड्रेस)', keywords: ['father', 'father name', 'c/o', 'care of', 'पिता', 'पिताजी'] },
  { id: 'aadhaar-lost', serviceId: 'aadhaar-lost', paymentEnabled: false, group: 'aadhaar', title: 'Find / Retrieve Aadhaar Number', hindi: 'आधार नंबर फाइंड / वापस पाना', keywords: ['find aadhaar', 'lost aadhaar', 'retrieve', 'आधार नंबर खोजें', 'खोया आधार'] },
  { id: 'aadhaar-download', serviceId: 'aadhaar-download', group: 'aadhaar', title: 'Download e-Aadhaar', hindi: 'ई-आधार डाउनलोड', keywords: ['download', 'pdf', 'ई आधार', 'डाउनलोड'] },
  { id: 'pan-name', serviceId: 'pan-correction', taskKey: 'name', group: 'pan', title: 'PAN Applicant Name Correction', hindi: 'पैन कार्ड में अपना नाम सुधार', keywords: ['pan name', 'applicant name', 'नाम सुधार', 'अपना नाम'], documents: ['Existing PAN card / allotment letter', 'Aadhaar (except exempt categories)', 'Documentary proof supporting the corrected name; Gazette / court / marriage record only where applicable'] },
  { id: 'pan-father-name', serviceId: 'pan-correction', taskKey: 'father-name', group: 'pan', title: 'PAN Father Name Correction', hindi: 'पैन कार्ड में पिता का नाम सुधार', keywords: ['father name', 'पिता का नाम', 'पिताजी'], documents: ['Existing PAN card / allotment letter', 'Aadhaar (except exempt categories)', 'Birth certificate / school record / official document that supports the corrected parent details'] },
  { id: 'pan-dob', serviceId: 'pan-correction', taskKey: 'date-of-birth', group: 'pan', title: 'PAN Date of Birth Correction', hindi: 'पैन कार्ड में जन्मतिथि सुधार', keywords: ['dob', 'date of birth', 'जन्मतिथि', 'जन्म दिनांक'], documents: ['Existing PAN card / allotment letter', 'Aadhaar (except exempt categories)', 'Birth certificate / recognised board marksheet / passport / driving licence / voter ID / pension order / marriage certificate / Magistrate affidavit, as accepted for the selected route'], feeLabel: 'TANSHU ONLINE ₹193; official provider charge, if any, is paid separately.' },
  { id: 'pan-mobile', serviceId: 'pan-correction', taskKey: 'mobile', group: 'pan', title: 'PAN Mobile Number Update', hindi: 'पैन कार्ड में मोबाइल नंबर अपडेट', keywords: ['mobile', 'phone', 'मोबाइल', 'फोन नंबर'], documents: ['Existing PAN card / allotment letter', 'Aadhaar (except exempt categories)', 'Current and new mobile number; provider may require identity re-authentication'] },
  { id: 'pan-address', serviceId: 'pan-correction', taskKey: 'address', group: 'pan', title: 'PAN Address Correction', hindi: 'पैन कार्ड में पता सुधार', keywords: ['pan address', 'address correction', 'पैन पता सुधार'], documents: ['Existing PAN card / allotment letter', 'Aadhaar (except exempt categories)', 'Passport / Voter ID / Driving Licence / bank or post-office statement / utility bill / property or rent record / employer or authorised officer address certificate, as accepted under the current PAN route'] },
  { id: 'pan-mother-name', serviceId: 'pan-correction', taskKey: 'mother-name', group: 'pan', title: 'PAN Mother Name Correction', hindi: 'पैन कार्ड में माता का नाम सुधार', keywords: ['mother name', 'mother correction', 'माता का नाम', 'मां का नाम'], documents: ['Existing PAN card / allotment letter', 'Aadhaar (except exempt categories)', 'Birth certificate / school record / other official proof supporting the correct parent details'] },
  { id: 'pan-gender', serviceId: 'pan-correction', taskKey: 'gender', group: 'pan', title: 'PAN Gender Correction', hindi: 'पैन कार्ड में लिंग सुधार', keywords: ['gender correction', 'gender update', 'लिंग सुधार'], documents: ['Existing PAN card / allotment letter', 'Aadhaar (except exempt categories)', 'Government photo identity / Transgender Identity Card or other proof accepted by the PAN provider for the requested correction'] },
  { id: 'pan-parent-print', serviceId: 'pan-correction', taskKey: 'parent-print', group: 'pan', title: 'PAN Parent Name to be Printed', hindi: 'PAN कार्ड पर पिता / माता का नाम चुनना', keywords: ['parent name print', 'mother father name print', 'माता पिता का नाम प्रिंट'], documents: ['Existing PAN card / allotment letter', 'Aadhaar (except exempt categories)', 'Correct parent details; PAN CR-01 requires choosing father or mother for card printing'] },
  { id: 'pan-email', serviceId: 'pan-correction', taskKey: 'email', group: 'pan', title: 'PAN Email ID Update', hindi: 'पैन कार्ड में ईमेल आईडी अपडेट', keywords: ['email', 'email id', 'ईमेल', 'ईमेल आईडी'], documents: ['Existing PAN card / PAN allotment letter', 'Aadhaar (except exempt categories)', 'Current email ID and mobile number for provider communication'], feeLabel: 'TANSHU ONLINE ₹193; official provider charge, if any, is paid separately.' },
  { id: 'pan-photo-signature', serviceId: 'pan-photo-signature', group: 'pan', title: 'PAN Photo / Signature Update', hindi: 'पैन फोटो / सिग्नेचर अपडेट', keywords: ['photo', 'signature', 'फोटो', 'हस्ताक्षर', 'सिग्नेचर'], documents: ['Existing PAN card / allotment letter', 'Aadhaar (except exempt categories)', 'Recent colour photograph as per current provider specifications', 'Fresh signature / thumb impression as per provider instructions', 'Supporting proof for any additional correction selected'], feeLabel: 'TANSHU ONLINE ₹250; official provider charge, if any, is paid separately.' },

  { id: 'doc-bihar-caste', serviceId: 'certificate-caste', group: 'document', title: 'Bihar — Caste Certificate', hindi: 'बिहार — जाति प्रमाण पत्र', keywords: ['bihar caste', 'jati praman patra bihar', 'बिहार जाति प्रमाण पत्र'], documents: ['Applicant identity proof from current Bihar ServicePlus list', 'Form-II / Form-III / Form-V self-affidavit as applicable', 'Ancestor revenue record / Khatiyan / land or gift deed where required', 'Previous-level certificate for SDO / DM route where required'], feeLabel: 'TANSHU ONLINE ₹150; Bihar government/portal fee, if any, is paid separately.' },
  { id: 'doc-bihar-residence', serviceId: 'certificate-residence', group: 'document', title: 'Bihar — Residence Certificate', hindi: 'बिहार — निवास प्रमाण पत्र', keywords: ['bihar residence', 'bihar domicile', 'niwas praman patra bihar', 'बिहार निवास प्रमाण पत्र'], documents: ['Applicant identity proof from current Bihar ServicePlus list', 'Form-XIV self-affidavit', 'Ration card / Voter ID / electricity bill / telephone bill as applicable', 'Land record / Khatiyan / gift deed where requested', 'Previous-level certificate for SDO / DM route where required'], feeLabel: 'TANSHU ONLINE ₹150; Bihar government/portal fee, if any, is paid separately.' },
  { id: 'doc-bihar-income', serviceId: 'certificate-income', group: 'document', title: 'Bihar — Income Certificate', hindi: 'बिहार — आय प्रमाण पत्र', keywords: ['bihar income', 'aay praman patra bihar', 'बिहार आय प्रमाण पत्र'], documents: ['Applicant identity proof from current Bihar ServicePlus list', 'Form-XVII self-affidavit', 'Salary slip / pension slip / ITR / other income evidence as applicable', 'Previous-level income certificate for SDO / DM route where required'], feeLabel: 'TANSHU ONLINE ₹150; Bihar government/portal fee, if any, is paid separately.' },
  { id: 'doc-up-caste', serviceId: 'state-caste-certificate', group: 'document', title: 'Uttar Pradesh — Caste Certificate', hindi: 'उत्तर प्रदेश — जाति प्रमाण पत्र', keywords: ['up caste', 'uttar pradesh caste', 'jati praman patra up', 'यूपी जाति प्रमाण पत्र'], documents: ['Applicant identity proof', 'Residence proof for the relevant UP jurisdiction', 'Caste/community evidence and family/parent records required by the selected e-District form', 'Photograph / affidavit / other enclosure only if the live portal requests it'], feeLabel: 'TANSHU ONLINE ₹200; UP government/portal fee, if any, is paid separately.' },
  { id: 'doc-up-residence', serviceId: 'state-residence-certificate', group: 'document', title: 'Uttar Pradesh — Residence / Domicile Certificate', hindi: 'उत्तर प्रदेश — निवास / मूल निवास प्रमाण पत्र', keywords: ['up residence', 'up domicile', 'niwas praman patra up', 'यूपी निवास प्रमाण पत्र'], documents: ['Applicant identity proof', 'Current address / residence evidence for the relevant jurisdiction', 'Family or land/revenue record where requested', 'Photograph / self-declaration only if required by the live portal'], feeLabel: 'TANSHU ONLINE ₹200; UP government/portal fee, if any, is paid separately.' },
  { id: 'doc-up-income', serviceId: 'state-income-certificate', group: 'document', title: 'Uttar Pradesh — Income Certificate', hindi: 'उत्तर प्रदेश — आय प्रमाण पत्र', keywords: ['up income', 'uttar pradesh income', 'aay praman patra up', 'यूपी आय प्रमाण पत्र'], documents: ['Applicant identity proof', 'Residence proof', 'Salary / pension / business or other income-source evidence as applicable', 'Self-declaration / family details only if requested by the live form'], feeLabel: 'TANSHU ONLINE ₹200; UP government/portal fee, if any, is paid separately.' },
  { id: 'doc-cg-income', serviceId: 'state-income-certificate', group: 'document', title: 'Chhattisgarh — Income Certificate', hindi: 'छत्तीसगढ़ — आय प्रमाण पत्र', keywords: ['chhattisgarh income', 'cg income certificate', 'छत्तीसगढ़ आय प्रमाण पत्र'], documents: ['Applicant identity proof', 'Residence proof', 'Income evidence from salary / pension / business / agriculture or other actual source', 'Self-declaration or family record only if required by the active official form'], feeLabel: 'TANSHU ONLINE ₹200; government charge, if any, is paid separately.' },
  { id: 'doc-jh-income', serviceId: 'state-income-certificate', group: 'document', title: 'Jharkhand — Income Certificate', hindi: 'झारखंड — आय प्रमाण पत्र', keywords: ['jharkhand income', 'jharsewa income certificate', 'झारखंड आय प्रमाण पत्र'], documents: ['Applicant identity proof', 'Local residence proof', 'Income evidence from salary / pension / business / agriculture or other actual source', 'Affidavit / family record only if required by the Jharsewa form'], feeLabel: 'TANSHU ONLINE ₹200; Jharsewa government charge, if any, is paid separately.' },
  { id: 'doc-cg-caste', serviceId: 'state-caste-certificate', group: 'document', title: 'Chhattisgarh — Caste Certificate', hindi: 'छत्तीसगढ़ — जाति प्रमाण पत्र', keywords: ['chhattisgarh caste', 'cg caste', 'छत्तीसगढ़ जाति प्रमाण पत्र'], documents: ['Applicant identity proof', 'Residence proof for the applicable Chhattisgarh jurisdiction', 'Caste/community and family lineage evidence required by the selected official form', 'Affidavit or local verification papers only if requested'], feeLabel: 'TANSHU ONLINE ₹200; government charge, if any, is paid separately.' },
  { id: 'doc-cg-residence', serviceId: 'state-residence-certificate', group: 'document', title: 'Chhattisgarh — Residence Certificate', hindi: 'छत्तीसगढ़ — निवास प्रमाण पत्र', keywords: ['chhattisgarh residence', 'cg domicile', 'छत्तीसगढ़ निवास प्रमाण पत्र'], documents: ['Applicant identity proof', 'Residence evidence for the applicable jurisdiction', 'Family / land / local-body records if requested by the official form', 'Photograph / declaration only where required'], feeLabel: 'TANSHU ONLINE ₹200; government charge, if any, is paid separately.' },
  { id: 'doc-jh-caste', serviceId: 'state-caste-certificate', group: 'document', title: 'Jharkhand — Caste Certificate', hindi: 'झारखंड — जाति प्रमाण पत्र', keywords: ['jharkhand caste', 'jharsewa caste', 'झारखंड जाति प्रमाण पत्र'], documents: ['Applicant identity proof', 'Residence / local-area proof', 'Caste/community and family records required for the selected SC / ST / OBC / EBC category', 'School / revenue / prior certificate records where the Jharsewa route asks for them'], feeLabel: 'TANSHU ONLINE ₹200; Jharsewa government charge, if any, is paid separately.' },
  { id: 'doc-jh-residence', serviceId: 'state-residence-certificate', group: 'document', title: 'Jharkhand — Local Resident Certificate', hindi: 'झारखंड — स्थानीय निवासी प्रमाण पत्र', keywords: ['jharkhand residence', 'jharsewa local resident', 'स्थानीय निवासी झारखंड'], documents: ['Applicant identity proof', 'Local residence / address proof', 'Family / land / revenue records required for the selected Circle Officer / SDO route', 'Prior-level certificate if required'], feeLabel: 'TANSHU ONLINE ₹200; Jharsewa government charge, if any, is paid separately.' },
  { id: 'doc-wb-ration', serviceId: 'state-ration-card', group: 'document', title: 'West Bengal — Ration Card', hindi: 'पश्चिम बंगाल — राशन कार्ड', keywords: ['west bengal ration', 'wb ration card', 'पश्चिम बंगाल राशन कार्ड'], documents: ['Applicant and family-member identity details', 'Current residence proof', 'Family-member details and existing ration-card details, if any', 'Income / eligibility documents or photograph only where the live portal requests them'], feeLabel: 'TANSHU ONLINE ₹300; government / document charge, if any, is paid separately.' },
  { id: 'doc-rj-ration', serviceId: 'state-ration-card', group: 'document', title: 'Rajasthan — Ration Card', hindi: 'राजस्थान — राशन कार्ड', keywords: ['rajasthan ration', 'rajasthan ration card', 'राजस्थान राशन कार्ड'], documents: ['Applicant and family-member identity details', 'Jan Aadhaar / family details where required by the active Rajasthan route', 'Current residence proof', 'Existing ration-card / migration evidence where applicable', 'Any additional document requested by the live portal'], feeLabel: 'TANSHU ONLINE ₹300; government / document charge, if any, is paid separately.' },
  { id: 'doc-other-state', serviceId: 'state-caste-certificate', paymentEnabled: false, group: 'document', title: 'Other State — Certificate (verification pending)', hindi: 'अन्य राज्य — प्रमाणपत्र (पुष्टि बाकी)', keywords: ['other state certificate', 'domicile state', 'अन्य राज्य प्रमाण पत्र'], documents: ['State and district must be selected first', 'Official online service and exact checklist must be verified before payment'], feeLabel: 'Payment disabled until the state-specific official route is verified.' },
  { id: 'doc-complex-certificate', serviceId: 'state-certificate-complex', paymentEnabled: false, group: 'document', title: 'High-effort Certificate — State Selection Required', hindi: 'अधिक मेहनत वाला प्रमाणपत्र — राज्य चुनना जरूरी', keywords: ['sdo certificate', 'dm certificate', 'complex certificate', 'उच्च स्तर प्रमाणपत्र'], documents: ['Select the state and exact certificate type first', 'Prior-level certificate / additional revenue or family records where the official route requires them'], feeLabel: 'Payment disabled until the exact state-specific route is selected.' },
  { id: 'doc-complex-up', serviceId: 'state-certificate-complex', group: 'document', title: 'Uttar Pradesh — High-effort Certificate', hindi: 'उत्तर प्रदेश — अधिक मेहनत वाला प्रमाणपत्र', keywords: ['up sdo certificate', 'up dm certificate', 'यूपी उच्च स्तर प्रमाणपत्र'], documents: ['Exact certificate type and district', 'Previous-level certificate if required', 'Additional family / revenue / land records required by the selected UP e-District route'], feeLabel: 'TANSHU ONLINE ₹300; UP government charge, if any, is paid directly.' },
  { id: 'doc-complex-cg', serviceId: 'state-certificate-complex', group: 'document', title: 'Chhattisgarh — High-effort Certificate', hindi: 'छत्तीसगढ़ — अधिक मेहनत वाला प्रमाणपत्र', keywords: ['cg sdo certificate', 'chhattisgarh complex certificate', 'छत्तीसगढ़ उच्च स्तर प्रमाणपत्र'], documents: ['Exact certificate type and district', 'Previous-level certificate if required', 'Additional family / revenue / land records required by the selected Chhattisgarh route'], feeLabel: 'TANSHU ONLINE ₹300; government charge, if any, is paid directly.' },
  { id: 'doc-complex-jh', serviceId: 'state-certificate-complex', group: 'document', title: 'Jharkhand — High-effort Certificate', hindi: 'झारखंड — अधिक मेहनत वाला प्रमाणपत्र', keywords: ['jharkhand sdo certificate', 'jharsewa complex certificate', 'झारखंड उच्च स्तर प्रमाणपत्र'], documents: ['Exact certificate type and district', 'Previous-level certificate if required', 'Additional family / revenue / land records required by the selected Jharsewa route'], feeLabel: 'TANSHU ONLINE ₹300; Jharsewa government charge, if any, is paid directly.' },

];

export default function QuickAadhaarPanServices() {
  const { isHindi } = useLanguage();
  const [search, setSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState<'all' | 'aadhaar' | 'pan' | 'document'>('all');
  const [selectedId, setSelectedId] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const searchAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showResults) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !searchAreaRef.current?.contains(event.target)) {
        setShowResults(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowResults(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showResults]);
  const quickEntryUrl = typeof window !== 'undefined' ? `${window.location.origin}/#quick-aadhaar-pan` : 'https://tanshu-online.pages.dev/#quick-aadhaar-pan';
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=8&data=${encodeURIComponent(quickEntryUrl)}`;

  const results = useMemo(() => {
    const q = search.trim().toLocaleLowerCase();
    return QUICK_SERVICES.filter((item) => activeGroup === 'all' || item.group === activeGroup)
      .filter((item) => !q || [item.title, item.hindi, ...item.keywords].some((value) => value.toLocaleLowerCase().includes(q)));
  }, [search, activeGroup]);

  const selected = QUICK_SERVICES.find((item) => item.id === selectedId);

  return (
    <section id="quick-aadhaar-pan" className="relative z-20 mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 lg:px-8" aria-label="Quick Aadhaar and PAN services">
      <div className="overflow-visible rounded-2xl border border-amber-200/80 bg-gradient-to-br from-white via-amber-50/70 to-blue-50/70 p-4 shadow-[0_14px_34px_-24px_rgba(15,23,42,.5)] sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.18em] text-amber-800">
              <ShieldCheck size={14} /> {isHindi ? 'त्वरित सरकारी सेवा' : 'QUICK GOVERNMENT SERVICES'}
            </div>
            <h2 className="text-lg font-black tracking-tight text-slate-900 sm:text-xl">
              {isHindi ? 'Aadhaar और PAN सेवाएँ' : 'Aadhaar & PAN Services'}
            </h2>
            <p className="mt-0.5 text-xs leading-5 text-slate-600">
              {isHindi ? 'अपना काम खोजें और सेवा चुनें।' : 'Search and select the service you need.'}
            </p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:max-w-xl">
            <div className="flex gap-2" role="group" aria-label="Service category">
              <button type="button" onClick={() => { setActiveGroup('all'); setShowResults(true); }} className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${activeGroup === 'all' ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-400'}`}>{isHindi ? 'सभी' : 'All'}</button>
              <button type="button" onClick={() => { setActiveGroup('aadhaar'); setShowResults(true); }} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${activeGroup === 'aadhaar' ? 'bg-emerald-700 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-emerald-300'}`}><Fingerprint size={13} /> Aadhaar</button>
              <button type="button" onClick={() => { setActiveGroup('pan'); setShowResults(true); }} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${activeGroup === 'pan' ? 'bg-blue-700 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-blue-300'}`}><CreditCard size={13} /> PAN</button>
              <button type="button" onClick={() => { setActiveGroup('document'); setShowResults(true); }} className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${activeGroup === 'document' ? 'bg-amber-700 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:border-amber-300'}`}>Document</button>
            </div>
            <div ref={searchAreaRef} className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => { setSearch(event.target.value); setShowResults(true); setSelectedId(''); }}
                onFocus={() => setShowResults(true)}
                placeholder={isHindi ? 'काम खोजें — जैसे आधार पता, पैन पिता का नाम…' : 'Search a service — e.g. Aadhaar address, PAN father name…'}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-800 shadow-inner outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
                aria-label={isHindi ? 'सेवा खोजें' : 'Search services'}
                aria-expanded={showResults}
                aria-controls="quick-aadhaar-pan-search-results"
                role="combobox"
                aria-autocomplete="list"
              />
              <button
                type="button"
                onClick={() => setShowResults((open) => !open)}
                aria-label={showResults ? (isHindi ? 'खोज परिणाम बंद करें' : 'Close search results') : (isHindi ? 'खोज परिणाम खोलें' : 'Open search results')}
                aria-expanded={showResults}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 transition-colors hover:bg-amber-50 hover:text-amber-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${showResults ? 'rotate-180' : ''}`} />
              </button>
              <div
                id="quick-aadhaar-pan-search-results"
                role="listbox"
                aria-hidden={!showResults}
                className={`absolute left-0 right-0 top-[calc(100%+7px)] z-50 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-2xl origin-top transition-[max-height,opacity,transform,visibility] duration-200 ease-out ${showResults ? 'visible max-h-72 translate-y-0 opacity-100' : 'invisible max-h-0 -translate-y-1 opacity-0 pointer-events-none'}`}>
                  {results.length ? results.map((item) => (
                    <button key={item.id} type="button" tabIndex={showResults ? 0 : -1} onClick={() => { setSelectedId(item.id); setSearch(isHindi ? item.hindi : item.title); setShowResults(false); }} className="flex w-full items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-amber-50 focus:bg-amber-50 focus:outline-none">
                      <span className="min-w-0"><strong className="block text-sm font-bold text-slate-800">{isHindi ? item.hindi : item.title}</strong><span className="mt-0.5 block text-[11px] text-slate-500">{item.group === 'aadhaar' ? 'Aadhaar' : item.group === 'pan' ? 'PAN' : 'Document'} · {item.paymentEnabled === false ? (isHindi ? 'ऑनलाइन शुल्क पुष्टि बाकी' : 'Online fee confirmation pending') : (isHindi ? 'सेवा चुनें' : 'Select service')}</span></span>
                      <ArrowRight size={16} className="mt-1 shrink-0 text-amber-700" />
                    </button>
                  )) : <p className="px-3 py-4 text-center text-xs text-slate-500">{isHindi ? 'कोई मिलती-जुलती सेवा नहीं मिली।' : 'No matching service found.'}</p>}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-col gap-3 border-t border-amber-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 text-[11px] leading-5 text-slate-600">
            <p>{selected ? (selected.paymentEnabled === false ? (isHindi ? `${selected.hindi} — ऑनलाइन भुगतान अभी उपलब्ध नहीं; आधिकारिक सेवा मार्ग की पुष्टि बाकी है।` : `${selected.title} — online payment remains disabled until the official service route is verified.`) : (isHindi ? `चुनी गई सेवा: ${selected.hindi}` : `Selected: ${selected.title}`)) : (isHindi ? 'आधार, PAN और राज्यवार Document सेवाएँ खोजकर चुनें।' : 'Search Aadhaar, PAN and state-wise Document services.')}</p>
            {selected?.feeLabel && <p className="mt-1 font-bold text-amber-800">{selected.feeLabel}</p>}
            {selected?.documents?.length ? <ul className="mt-1 list-disc space-y-0.5 pl-4">{selected.documents.map((document) => <li key={document}>{document}</li>)}</ul> : null}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selected?.paymentEnabled === false ? <span aria-disabled="true" className="inline-flex min-h-10 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-800">{isHindi ? 'भुगतान पुष्टि बाकी' : 'Payment confirmation pending'}</span> : <a href={selected ? `/digital-seva?quickService=${encodeURIComponent(selected.serviceId)}${selected.taskKey ? `&quickTask=${encodeURIComponent(selected.taskKey)}&quickTaskLabel=${encodeURIComponent(`${selected.title} / ${selected.hindi}`)}` : ''}` : '/digital-seva'} className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-extrabold transition ${selected ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md hover:from-amber-700 hover:to-amber-800' : 'border border-slate-200 bg-white text-slate-700 hover:border-amber-300 hover:text-amber-800'}`}>
              {isHindi ? 'आगे बढ़ें' : 'Continue'} <ArrowRight className="tanshu-cta-arrow" size={15} />
            </a>}
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white/90 p-2">
              <img src={qrImageUrl} alt="TANSHU ONLINE quick Aadhaar and PAN service QR code" width="64" height="64" loading="lazy" referrerPolicy="no-referrer" className="h-16 w-16 rounded-md" />
              <div className="max-w-[130px]">
                <strong className="block text-[10px] leading-4 text-slate-700">{isHindi ? 'ग्राहक के लिए QR' : 'Customer QR'}</strong>
                <a href={qrImageUrl} target="_blank" rel="noreferrer" className="mt-1 block text-[10px] font-bold text-blue-700 underline">{isHindi ? 'QR खोलें / सेव करें' : 'Open / save QR'}</a>
                <button type="button" onClick={() => { void navigator.clipboard.writeText(quickEntryUrl).then(() => setCopyStatus(isHindi ? 'लिंक कॉपी हुआ' : 'Link copied')).catch(() => setCopyStatus(isHindi ? 'कॉपी नहीं हुआ' : 'Copy unavailable')); }} className="mt-1 text-[10px] font-bold text-slate-600 underline">{copyStatus || (isHindi ? 'लिंक कॉपी करें' : 'Copy link')}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

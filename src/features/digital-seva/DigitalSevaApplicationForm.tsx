import React, { useEffect, useMemo, useRef, useState } from 'react';
import { containsForbiddenAadhaarAddressInstruction, formatEnglishTitleCase, getRequiredCorrectionFieldKeys, getRequiredServiceFieldKeys, isMeaningfulDescription, isValidAddress, isValidEmail, isValidMobile, isValidName, suggestHindiTransliteration, validateFieldByKey } from './smartValidation';
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, Search, ShieldCheck, X } from 'lucide-react';
import type { SevaService } from './serviceCatalog';
import { CORRECTION_OPTIONS, getServiceDocumentOptions } from './serviceApplicationSchema';
import BookingPolicyConsent, { TERMS_POLICY_VERSION, REFUND_POLICY_VERSION } from './BookingPolicyConsent';
import { deleteDigitalSevaDraft, loadDigitalSevaDraft, saveDigitalSevaDraft } from './digitalSevaDraftStore';
import { getAutoPaymentQuote } from './autoPaymentPricing';
import type { PrepaidDigitalSevaPayment } from './DigitalSevaPayNow';
import { useSiteMedia } from '../../context/SiteMediaContext';

type RequesterType = 'DIRECT_CUSTOMER' | 'CYBER_CAFE' | 'CSC_CENTER' | 'INDEPENDENT_AGENT';
type ApplicationFor = 'SELF' | 'CUSTOMER';
interface Contact { name: string; phone: string; email: string; }
export interface DigitalSevaReceiptData { paymentMode: 'AUTO_PAY' | 'SHARE_LINK'; paymentOrderId?: string; customerName: string; customerPhone: string; customerEmail: string; fieldValues: Record<string, string>; serviceOptions: Record<string, string>; corrections: string[]; selectedDocuments: string[]; otherDocumentName: string; taskDetails: string; submittedAt: string; termsAccepted: boolean; termsAcceptedAt: string | null; termsPolicyVersion: string; refundAccepted: boolean; refundAcceptedAt: string | null; refundPolicyVersion: string; }
interface Props { service: SevaService; language: 'en' | 'hi'; prepaidPayment?: PrepaidDigitalSevaPayment | null; recoveredDraft?: Record<string, unknown> | null; onSubmitted: (reference: string, receipt: DigitalSevaReceiptData) => void; }
const emptyContact = (): Contact => ({ name: '', phone: '', email: '' });
const phoneValid = (v: string) => /^\d{10}$/.test(v.replace(/\D/g, ''));
const emailValid = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

declare global {
  interface Window {
    Cashfree?: (options: { mode: 'sandbox' | 'production' }) => {
      checkout: (options: { paymentSessionId: string; redirectTarget: '_modal' }) => Promise<any>;
    };
  }
}

async function loadCashfreeSdk(): Promise<void> {
  if (window.Cashfree) return;
  await new Promise<void>((resolve, reject) => {
    const source = 'https://sdk.cashfree.com/js/v3/cashfree.js';
    let script = document.querySelector<HTMLScriptElement>(`script[src="${source}"]`);
    const created = !script;
    if (!script) script = document.createElement('script');
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener('error', () => reject(new Error('Secure Cashfree Checkout could not be loaded. Check your internet connection and retry.')), { once: true });
    if (created) { script.src = source; script.async = true; document.head.appendChild(script); }
  });
  if (!window.Cashfree) throw new Error('Cashfree Checkout did not initialise. Please retry.');
}

const BILINGUAL_FIELD_KEYS = new Set(["applicantName","docRelationName","hofName","panApplicantName","panFatherName","panMotherName","incomeFatherName","incomeMotherName","casteFatherName","casteMotherName","ancestorName","aadhaarRecordedName","aadhaarApplicantName","aadhaarFatherNameCurrent","aadhaarFatherNameCorrect","requestedCo","voterRelativeName","aadhaarHouse","aadhaarStreet","aadhaarArea","aadhaarLandmark","aadhaarVillage","aadhaarBlock","aadhaarSubdivision","aadhaarDistrict","aadhaarPoliceStation","aadhaarPostOffice","aadhaarState","panAddress","voterAddress","certificateDistrict","certificateSubdivision","certificateBlock","certificateLocalBody","certificateVillage","certificatePostOffice","certificatePoliceStation","residenceDistrict","residenceSubdivision","residenceBlock","residenceVillageWard","residencePostOffice","residencePoliceStation","rationDistrict","rationBlock","rationVillageWard","rationPostOffice"]);
const COMPACT_REQUEST_SERVICE_IDS = new Set(['aadhaar-address-doc', 'aadhaar-co', 'aadhaar-mobile', 'aadhaar-email', 'pan-new', 'pan-correction', 'pan-photo-signature', 'voter-new', 'voter-correction', 'certificate-correction', 'certificate-income', 'certificate-caste', 'certificate-residence', 'ration-new', 'ration-update']);
const COMPACT_NAME_FIELD_SERVICES = new Set(['aadhaar-co', 'aadhaar-mobile', 'aadhaar-email', 'pan-correction', 'pan-photo-signature', 'voter-new', 'voter-correction', 'certificate-correction', 'certificate-income', 'certificate-caste', 'certificate-residence', 'ration-new', 'ration-update']);


export default function DigitalSevaApplicationForm({ service, language, prepaidPayment, recoveredDraft, onSubmitted }: Props) {
  const hi = language === 'hi';
  const { media } = useSiteMedia();
  const applicationFormLogo = media['logo.digital-seva.form']?.imageUrl;
  const [step, setStep] = useState(0);
  const [requesterType, setRequesterType] = useState<RequesterType | ''>('');
  const [applicationFor, setApplicationFor] = useState<ApplicationFor>('SELF');
  const [operator, setOperator] = useState<Contact>(emptyContact());
  const [centerName, setCenterName] = useState('');
  const [centerAddress, setCenterAddress] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [agencyAddress, setAgencyAddress] = useState('');
  const [applicant, setApplicant] = useState<Contact>(emptyContact());
  const [corrections, setCorrections] = useState<string[]>([]);
  const [selectedDocuments, setSelectedDocuments] = useState<string[]>([]);
  const [documentFiles, setDocumentFiles] = useState<Record<string, File>>({});
  const [otherDocumentName, setOtherDocumentName] = useState('');
  const [taskDetails, setTaskDetails] = useState('');
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [serviceOptions, setServiceOptions] = useState<Record<string, string>>({});
  const [bookingConsent, setBookingConsent] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsAcceptedAt, setTermsAcceptedAt] = useState<string | null>(null);
  const [refundAccepted, setRefundAccepted] = useState(false);
  const [refundAcceptedAt, setRefundAcceptedAt] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMode, setPaymentMode] = useState<'AUTO_PAY'>('AUTO_PAY');
  const [pendingCheckoutOrderId, setPendingCheckoutOrderId] = useState('');
  const [pendingPaymentSessionId, setPendingPaymentSessionId] = useState('');
  const [pendingCashfreeMode, setPendingCashfreeMode] = useState<'sandbox' | 'production'>('sandbox');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [quickSelectedTasks, setQuickSelectedTasks] = useState<string[]>([]);
  const [documentPickerOpen, setDocumentPickerOpen] = useState(false);
  const [documentSearch, setDocumentSearch] = useState('');
  const [draftReady, setDraftReady] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);
  const draftStateRef = useRef<Record<string, unknown>>({});
  const completedRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const manuallyEditedHindiFieldsRef = useRef<Set<string>>(new Set());
  const autoResumeAttemptedRef = useRef(false);
  const remoteDraftQueueRef = useRef<Promise<unknown>>(Promise.resolve());
  useEffect(() => {
    if (step !== 2 || !applicant.name.trim()) return;
    const applicantNameKey = service.id === 'aadhaar-address-doc'
      ? 'aadhaarApplicantName'
      : service.id === 'pan-new' ? 'panApplicantName'
      : COMPACT_NAME_FIELD_SERVICES.has(service.id) ? 'applicantName' : '';
    if (!applicantNameKey) return;
    setFieldValues((old) => {
      const next = { ...old };
      if (!String(next[applicantNameKey] || '').trim()) next[applicantNameKey] = applicant.name.trim();
      const hindiKey = `${applicantNameKey}Hindi`;
      if (!String(next[hindiKey] || '').trim() && !manuallyEditedHindiFieldsRef.current.has(applicantNameKey)) {
        next[hindiKey] = suggestHindiTransliteration(next[applicantNameKey]);
      }
      return next;
    });
  }, [step, applicant.name, service.id]);
  useEffect(() => { const key = Object.keys(fieldErrors)[0]; if (!key) return; const target = formRef.current?.querySelector<HTMLElement>(`[data-validation-key="${key}"]`); if (target) { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); target.focus({ preventScroll: true }); } }, [fieldErrors]);

  useEffect(() => {
    let active = true;
    completedRef.current = false;
    setDraftReady(false);
    setDraftRestored(false);
    loadDigitalSevaDraft(service.id).then((saved) => {
      if (!active) return;
      const savedData = saved?.data as any;
      const savedOrderId = String(savedData?.pendingCheckoutOrderId || '');
      const incomingOrderId = String(prepaidPayment?.orderId || '');
      const restoredData = recoveredDraft
        ? { ...(savedData || {}), ...recoveredDraft, documentFiles: savedData?.documentFiles || {} }
        : savedData && (!incomingOrderId || savedOrderId === incomingOrderId) ? savedData : null;
      if (restoredData) {
        const d = restoredData as any;
        setStep(Number.isInteger(d.step) ? d.step : 0);
        setRequesterType(d.requesterType || '');
        setApplicationFor(d.applicationFor || 'SELF');
        setOperator(d.operator || emptyContact());
        setCenterName(d.centerName || '');
        setCenterAddress(d.centerAddress || '');
        setAgencyName(d.agencyName || '');
        setAgencyAddress(d.agencyAddress || '');
        setApplicant(d.applicant || emptyContact());
        setCorrections(Array.isArray(d.corrections) ? d.corrections : []);
        setSelectedDocuments(Array.isArray(d.selectedDocuments) ? d.selectedDocuments : []);
        setDocumentFiles(d.documentFiles || {});
        setOtherDocumentName(d.otherDocumentName || '');
        setTaskDetails(d.taskDetails || '');
        setFieldValues(d.fieldValues || {});
        manuallyEditedHindiFieldsRef.current = new Set(Array.isArray(d.manualHindiFields) ? d.manualHindiFields : []);
        setServiceOptions(d.serviceOptions || {});
        setBookingConsent(Boolean(d.bookingConsent));
        const currentPolicyVersions = d.termsPolicyVersion === TERMS_POLICY_VERSION && d.refundPolicyVersion === REFUND_POLICY_VERSION;
        setTermsAccepted(currentPolicyVersions && Boolean(d.termsAccepted));
        setTermsAcceptedAt(currentPolicyVersions && typeof d.termsAcceptedAt === 'string' ? d.termsAcceptedAt : null);
        setRefundAccepted(currentPolicyVersions && Boolean(d.refundAccepted));
        setRefundAcceptedAt(currentPolicyVersions && typeof d.refundAcceptedAt === 'string' ? d.refundAcceptedAt : null);
        setPaymentMode('AUTO_PAY');
        setPendingCheckoutOrderId(typeof d.pendingCheckoutOrderId === 'string' ? d.pendingCheckoutOrderId : '');
        setPendingPaymentSessionId(typeof d.pendingPaymentSessionId === 'string' ? d.pendingPaymentSessionId : '');
        setPendingCashfreeMode(d.pendingCashfreeMode === 'production' ? 'production' : 'sandbox');
        setDraftRestored(true);
      }
      if (prepaidPayment && !restoredData) {
        setApplicant({ name: prepaidPayment.customerName, phone: prepaidPayment.customerPhone, email: prepaidPayment.customerEmail });
        setBookingConsent(Boolean(prepaidPayment.consent));
        const currentPolicyVersions = prepaidPayment.termsPolicyVersion === TERMS_POLICY_VERSION && prepaidPayment.refundPolicyVersion === REFUND_POLICY_VERSION;
        setTermsAccepted(currentPolicyVersions && Boolean(prepaidPayment.termsAccepted));
        setTermsAcceptedAt(currentPolicyVersions && prepaidPayment.termsAccepted ? prepaidPayment.termsAcceptedAt : null);
        setRefundAccepted(currentPolicyVersions && Boolean(prepaidPayment.refundPolicyAccepted));
        setRefundAcceptedAt(currentPolicyVersions && prepaidPayment.refundPolicyAccepted ? prepaidPayment.refundAcceptedAt : null);
        setPaymentMode('AUTO_PAY');
        setPendingCheckoutOrderId(prepaidPayment.orderId);
        setPendingPaymentSessionId('');
        setPendingCashfreeMode('sandbox');
      }
      setDraftReady(true);
    }).catch(() => {
      if (active) setDraftReady(true);
    });
    return () => { active = false; };
  }, [service.id, prepaidPayment?.orderId, recoveredDraft]);

  useEffect(() => {
    if (!draftReady || completedRef.current) return;
    const data = {
      step, requesterType, applicationFor, operator, centerName, centerAddress,
      agencyName, agencyAddress, applicant, corrections, selectedDocuments,
      documentFiles, otherDocumentName, taskDetails, fieldValues, serviceOptions,
      manualHindiFields: Array.from(manuallyEditedHindiFieldsRef.current), bookingConsent, termsAccepted, termsAcceptedAt, refundAccepted, refundAcceptedAt, termsPolicyVersion: TERMS_POLICY_VERSION, refundPolicyVersion: REFUND_POLICY_VERSION,
      paymentMode, pendingCheckoutOrderId, pendingPaymentSessionId
    };
    draftStateRef.current = data;
    const persist = () => {
      if (!completedRef.current) void saveDigitalSevaDraft(service.id, draftStateRef.current).catch(() => {});
    };
    const timer = window.setTimeout(persist, 300);
    const onPageHide = () => persist();
    const onVisibilityChange = () => { if (document.visibilityState === 'hidden') persist(); };
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [service.id, draftReady, step, requesterType, applicationFor, operator, centerName, centerAddress, agencyName, agencyAddress, applicant, corrections, selectedDocuments, documentFiles, otherDocumentName, taskDetails, fieldValues, serviceOptions, bookingConsent, termsAccepted, termsAcceptedAt, refundAccepted, refundAcceptedAt, paymentMode, pendingCheckoutOrderId, pendingPaymentSessionId]);

  useEffect(() => () => {
    if (!completedRef.current && Object.keys(draftStateRef.current).length) {
      void saveDigitalSevaDraft(service.id, draftStateRef.current).catch(() => {});
    }
  }, [service.id]);

  // Keep a server-side encrypted copy of paid, incomplete requests so they can
  // be recovered on another browser/device. Uploaded File objects remain in
  // this browser's IndexedDB and may need to be selected again on another device.
  useEffect(() => {
    if (!draftReady || completedRef.current || !pendingCheckoutOrderId ||
        !applicant.name.trim() || !phoneValid(applicant.phone) || !emailValid(applicant.email)) return;
    const persistRemote = (keepalive = false) => {
      if (completedRef.current) return;
      const snapshot = {
        serviceId: service.id, step, requesterType, applicationFor, operator, centerName, centerAddress,
        agencyName, agencyAddress, applicant, corrections, selectedDocuments, otherDocumentName,
        taskDetails, fieldValues, serviceOptions, bookingConsent, termsAccepted, termsAcceptedAt,
        refundAccepted, refundAcceptedAt, termsPolicyVersion: TERMS_POLICY_VERSION,
        refundPolicyVersion: REFUND_POLICY_VERSION, pendingCheckoutOrderId,
        paymentContactPhone: prepaidPayment?.customerPhone || applicant.phone.replace(/\D/g, '')
      };
      remoteDraftQueueRef.current = remoteDraftQueueRef.current.catch(() => undefined).then(() =>
        fetch('/api/digital-seva/request-draft', {
          method: 'POST', credentials: 'same-origin', keepalive,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'save', orderId: pendingCheckoutOrderId, draft: snapshot })
        })
      ).then(async (response: any) => {
        if (!response?.ok) {
          const result = await response.json().catch(() => ({}));
          throw new Error(result.error || 'Could not sync the recovery draft.');
        }
      }).catch((cause) => {
        // Local IndexedDB autosave remains available if remote sync is offline.
        console.warn('Digital Seva remote draft sync deferred:', cause);
      });
    };
    const timer = window.setTimeout(() => persistRemote(), 1200);
    const onPageHide = () => persistRemote(true);
    const onVisibilityChange = () => { if (document.visibilityState === 'hidden') persistRemote(true); };
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [service.id, draftReady, pendingCheckoutOrderId, step, requesterType, applicationFor, operator, centerName, centerAddress, agencyName, agencyAddress, applicant, corrections, selectedDocuments, otherDocumentName, taskDetails, fieldValues, serviceOptions, bookingConsent, termsAccepted, termsAcceptedAt, refundAccepted, refundAcceptedAt, prepaidPayment?.customerPhone]);

  const correctionsForService = CORRECTION_OPTIONS[service.id] || [];
  const documents = useMemo(() => getServiceDocumentOptions(service.id, corrections, prepaidPayment?.quickTaskLabel || '')
    .filter((item) => item.id !== 'previous-certificate' || ['SDO', 'DM'].includes(serviceOptions.level)),
    [service.id, corrections, serviceOptions.level, prepaidPayment?.quickTaskLabel]);
  const intermediary = requesterType !== '' && requesterType !== 'DIRECT_CUSTOMER';
  const isOwnWork = !intermediary || applicationFor === 'SELF';
  const requesterOptions = [
    { value: 'DIRECT_CUSTOMER', label: 'Direct Customer', hi: 'सीधे ग्राहक' },
    { value: 'CYBER_CAFE', label: 'Cyber Cafe Operator', hi: 'साइबर कैफे संचालक' },
    { value: 'CSC_CENTER', label: 'CSC Center Operator', hi: 'CSC सेंटर संचालक' },
    { value: 'INDEPENDENT_AGENT', label: 'Independent Agent', hi: 'स्वतंत्र एजेंट' }
  ];
  const updateContact = (setter: React.Dispatch<React.SetStateAction<Contact>>, key: keyof Contact, value: string) =>
    setter((old) => ({ ...old, [key]: value }));
  const updateOperator = (key: keyof Contact, value: string) => {
    updateContact(setOperator, key, value);
    if (applicationFor === 'SELF') updateContact(setApplicant, key, value);
  };
  const changeApplicationFor = (value: ApplicationFor) => {
    setApplicationFor(value);
    setApplicant(value === 'SELF' ? { ...operator } : emptyContact());
  };
  const clearFieldError = (key: string) => { setError(''); setFieldErrors((old) => { if (!old[key]) return old; const next = { ...old }; delete next[key]; return next; }); };
  const setField = (key: string, value: string) => { setFieldValues((old) => ({ ...old, [key]: value })); clearFieldError(key); };
  const setBilingualEnglish = (key: string, value: string) => {
    setField(key, value);
    if (!manuallyEditedHindiFieldsRef.current.has(key)) setField(`${key}Hindi`, suggestHindiTransliteration(value));
  };
  const setBilingualHindi = (key: string, value: string) => {
    if (value.trim()) manuallyEditedHindiFieldsRef.current.add(key);
    else manuallyEditedHindiFieldsRef.current.delete(key);
    setField(`${key}Hindi`, value);
  };
  const setOption = (key: string, value: string) => { setServiceOptions((old) => ({ ...old, [key]: value })); clearFieldError(key); };
  const formatFieldOnBlur = (key: string, value: string) => {
    const normalizedKey = key.toLowerCase();
    // Keep identifiers, contact fields, dates and numeric-only values unchanged.
    if (/(email|mobile|phone|aadhaar(number)?|uid|pan(number)?|pin|dob|date|count|copies|page(range)?|targetsize|otp|reference|amount|number)$/.test(normalizedKey)) return value;
    return normalizedKey === 'familymembernames'
      ? value.split(/\r?\n/).map((line) => formatEnglishTitleCase(line)).join('\n')
      : formatEnglishTitleCase(value);
  };
  const startNewApplication = async () => {
    completedRef.current = true;
    try { await deleteDigitalSevaDraft(service.id); } catch { /* continue with a fresh in-memory form */ }
    setStep(0);
    setRequesterType('');
    setApplicationFor('SELF');
    setOperator(emptyContact());
    setCenterName('');
    setCenterAddress('');
    setAgencyName('');
    setAgencyAddress('');
    setApplicant(emptyContact());
    setCorrections([]);
    setSelectedDocuments([]);
    setDocumentFiles({});
    setOtherDocumentName('');
    setTaskDetails('');
    setFieldValues({});
    manuallyEditedHindiFieldsRef.current.clear();
    setServiceOptions({});
    setBookingConsent(false);
    setTermsAccepted(false);
    setTermsAcceptedAt(null);
    setRefundAccepted(false);
    setRefundAcceptedAt(null);
    setPaymentMode('AUTO_PAY');
    setPendingCheckoutOrderId('');
    setPendingPaymentSessionId('');
    setError('');
    setFieldErrors({});
    setDraftRestored(false);
    draftStateRef.current = {};
    completedRef.current = false;
  };

  const changeCorrection = (id: string, checked: boolean) => {
    const next = checked ? [...corrections, id] : corrections.filter((value) => value !== id);
    setCorrections(next);
    const validDocuments = new Set(getServiceDocumentOptions(service.id, next, prepaidPayment?.quickTaskLabel || '').map((item) => item.id));
    setSelectedDocuments((old) => old.filter((value) => value === 'other' || validDocuments.has(value)));
    setDocumentFiles((old) => Object.fromEntries(Object.entries(old).filter(([key]) => key === 'other' || validDocuments.has(key))));
  };

  const validateStep = () => {
    setFieldErrors({});
    const reject = (key: string, message: string) => { setFieldErrors({ [key]: message }); setError(message); return message; };
    const requiredMessages: Record<string, string> = {
      existingPanNumber: 'मौजूदा PAN नंबर भरें।', aadhaarNumber: '12 अंकों का Aadhaar नंबर भरें।', hofAadhaarNumber: 'परिवार के मुखिया का 12 अंकों का Aadhaar नंबर भरें।', panApplicantName: 'आवेदक का सही नाम भरें।', panDob: 'जन्मतिथि भरें।', panAddress: 'पत्राचार का पूरा पता भरें।',
      newMobile: 'नया मोबाइल नंबर भरें।', newEmail: 'नई ईमेल आईडी भरें।', incomeFatherName: 'पिता का नाम भरें।',
      casteFatherName: 'पिता का नाम भरें।', casteCategory: 'श्रेणी / जाति भरें।', casteName: 'जाति का नाम भरें।',
      certificateDistrict: 'जिला भरें।', certificateSubdivision: 'अनुमंडल भरें।', certificateBlock: 'प्रखंड भरें।', certificateVillage: 'गाँव / मोहल्ला भरें।', certificatePin: '6 अंकों का PIN कोड भरें।',
      aadhaarHouse: 'मकान / बिल्डिंग / अपार्टमेंट का विवरण भरें।', aadhaarStreet: 'गली / सड़क / लेन भरें।', aadhaarArea: 'एरिया / मोहल्ला / लोकैलिटी भरें।', aadhaarVillage: 'गाँव / कस्बा / शहर भरें।', aadhaarBlock: 'प्रखंड / ब्लॉक भरें।', aadhaarSubdivision: 'अनुमंडल / सब-डिवीजन भरें।', aadhaarDistrict: 'जिला भरें।', aadhaarPoliceStation: 'थाना भरें।', aadhaarState: 'राज्य भरें।', aadhaarPin: 'सही 6 अंकों का PIN कोड भरें।', certificatePurpose: 'प्रमाणपत्र का उद्देश्य भरें।', residenceDistrict: 'जिला भरें।', residenceSubdivision: 'अनुमंडल भरें।', residenceBlock: 'प्रखंड भरें।', residenceVillageWard: 'गाँव / मोहल्ला / वार्ड भरें।', residencePin: '6 अंकों का PIN कोड भरें।',
      voterDob: 'जन्मतिथि भरें।', voterAddress: 'निवास का पूरा पता भरें।', voterRelativeName: 'रिश्तेदार का नाम भरें।',
      familyMemberCount: 'परिवार के सदस्यों की संख्या भरें।', familyMemberNames: 'परिवार के सदस्यों के नाम भरें।', rationDistrict: 'जिला भरें।', rationBlock: 'प्रखंड भरें।', rationVillageWard: 'गाँव / वार्ड / मोहल्ला भरें।', rationPin: '6 अंकों का PIN कोड भरें।',
      hofRelation: 'परिवार के मुखिया से संबंध चुनें।', hofName: 'मुखिया का नाम भरें।', currentCo: 'मौजूदा C/O विवरण भरें।',
      certificateNumber: 'प्रमाणपत्र संख्या भरें।', issuingOffice: 'जारी करने वाला कार्यालय भरें।', issueDate: 'जारी करने की तारीख भरें।',
      schemeName: 'योजना का नाम भरें।', formName: 'फॉर्म / भर्ती का नाम भरें।', websiteScope: 'वेबसाइट सेवा का प्रकार चुनें।', rationAction: 'राशन कार्ड बदलाव का प्रकार चुनें।'
    };
    const valueOf = (key: string) => fieldValues[key] ?? serviceOptions[key] ?? '';
    if (step === 0 && !requesterType) return reject('requesterType', 'कृपया आवेदन करने की श्रेणी चुनें।');
    if (step === 1) {
      if (intermediary) {
        if (!isValidName(operator.name)) return reject('operator.name', 'संचालक / एजेंट का सही नाम लिखें। हिंदी और अंग्रेज़ी दोनों स्वीकार हैं।');
        if (!isValidMobile(operator.phone)) return reject('operator.phone', 'संचालक का 10 अंकों का सही भारतीय मोबाइल नंबर लिखें।');
        if (!isValidEmail(operator.email)) return reject('operator.email', 'संचालक की सही ईमेल आईडी लिखें।');
      }
      if (intermediary && ['CYBER_CAFE', 'CSC_CENTER'].includes(requesterType)) {
        if (centerName.trim().length < 2) return reject('centerName', 'सेंटर का नाम भरें।');
        if (!isValidAddress(centerAddress)) return reject('centerAddress', 'सेंटर का पूरा पता लिखें।');
      }
      if (requesterType === 'INDEPENDENT_AGENT' && agencyName.trim().length < 2) return reject('agencyName', 'एजेंट / व्यवसाय का नाम भरें।');
      if (requesterType === 'INDEPENDENT_AGENT' && agencyAddress.trim() && !isValidAddress(agencyAddress)) return reject('agencyAddress', 'व्यवसाय का पूरा पता सही लिखें।');
      if (!isValidName(applicant.name)) return reject('applicant.name', 'आवेदक का सही नाम लिखें। हिंदी और अंग्रेज़ी दोनों स्वीकार हैं।');
      if (!isValidMobile(applicant.phone)) return reject('applicant.phone', 'आवेदक का 10 अंकों का सही भारतीय मोबाइल नंबर लिखें।');
      if (!isValidEmail(applicant.email)) return reject('applicant.email', 'आवेदक की सही ईमेल आईडी लिखें।');
    }
    if (step === 2) {
      if (correctionsForService.length && corrections.length === 0 && !['aadhaar-address-doc', 'aadhaar-co'].includes(service.id)) return reject('corrections', 'कृपया बताएं कि किस विवरण में सुधार चाहिए।');
      if (service.id === 'voter-correction' && corrections.length > 4) return reject('corrections', 'Form 8 में अधिकतम चार सुधार चुनें।');
      if (['aadhaar-address-doc', 'aadhaar-address-hof', 'aadhaar-co'].includes(service.id) && (containsForbiddenAadhaarAddressInstruction(taskDetails) || Object.values(fieldValues).some(containsForbiddenAadhaarAddressInstruction) || Object.values(serviceOptions).some(containsForbiddenAadhaarAddressInstruction))) return reject('taskDetails', 'यह निर्देशात्मक वाक्य एड्रेस या आवेदन विवरण में स्वीकार नहीं है। कृपया केवल वास्तविक और सही जानकारी लिखें।');
      const correctionKeys = getRequiredCorrectionFieldKeys(corrections.filter((id) => !(['aadhaar-address-doc', 'aadhaar-address-hof'].includes(service.id) && id === 'address')), service.id);
      for (const key of correctionKeys) {
        if (!String(fieldValues[key] || '').trim()) return reject(key, key.endsWith('-current') ? 'मौजूदा विवरण भरें।' : 'सही नया विवरण भरें।');
      }
      if (!COMPACT_REQUEST_SERVICE_IDS.has(service.id) && !isMeaningfulDescription(taskDetails)) return reject('taskDetails', 'काम का स्पष्ट विवरण कम-से-कम 10 अक्षरों में, जैसे “PAN correction” या “नाम में सुधार”, लिखें।');
      if (selectedDocuments.includes('other') && otherDocumentName.trim().length < 2) return reject('otherDocumentName', 'अन्य दस्तावेज़ का नाम लिखें।');
      const attachedFiles = Object.values(documentFiles);
      const requiredForRequest = ['aadhaar-download', 'aadhaar-pvc-assistance'].includes(service.id)
        ? []
        : documents.filter((item) => item.required).map((item) => item.id);
      if (service.id === 'pan-photo-signature' && corrections.includes('photo')) requiredForRequest.push('photo');
      if (service.id === 'pan-photo-signature' && corrections.includes('signature')) requiredForRequest.push('signature');
      for (const documentId of requiredForRequest) {
        if (!selectedDocuments.includes(documentId) || !documentFiles[documentId]) {
          return reject('documentFiles', 'कृपया सूची में बताए गए आवश्यक दस्तावेज़ चुनकर अपलोड करें।');
        }
      }
      if (attachedFiles.length > 8) return reject('documentFiles', 'एक बार में अधिकतम 8 दस्तावेज़ अपलोड करें।');
      if (attachedFiles.some((file) => file.size > 5 * 1024 * 1024)) return reject('documentFiles', 'हर दस्तावेज़ 5 MB या उससे कम होना चाहिए।');
      if (attachedFiles.reduce((sum, file) => sum + file.size, 0) > 20 * 1024 * 1024) return reject('documentFiles', 'सभी दस्तावेज़ों का कुल आकार 20 MB से अधिक नहीं होना चाहिए।');
      if (attachedFiles.some((file) => file.type && !['application/pdf', 'image/jpeg', 'image/png'].includes(file.type))) return reject('documentFiles', 'केवल PDF, JPG और PNG फ़ाइल अपलोड करें।');

      for (const key of getRequiredServiceFieldKeys(service.id, serviceOptions)) {
        if (!String(valueOf(key)).trim()) return reject(key, requiredMessages[key] || 'यह जानकारी भरना अनिवार्य है।');
      }
      for (const [key, value] of Object.entries(fieldValues)) { const issue = validateFieldByKey(key, value); if (issue) return reject(key, issue); }
      for (const [key, value] of Object.entries(serviceOptions)) { const issue = validateFieldByKey(key, value); if (issue) return reject(key, issue); }
    }
    if (step === 3 && !bookingConsent) return reject('bookingConsent', 'संपर्क की सहमति स्वीकार करें।');
    if (step === 3 && !termsAccepted) return reject('termsAccepted', 'Terms & Conditions स्वीकार करें।');
    if (step === 3 && !refundAccepted) return reject('refundAccepted', 'Refund Policy की सहमति अलग से स्वीकार करें।');
    return '';
  };
  const next = () => {
    const message = validateStep();
    if (message) { setError(message); return; }
    setError('');
    setStep((n) => Math.min(3, n + 1));
  };
  const submitQuickRequest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!prepaidPayment?.orderId || !applicant.name.trim() || !phoneValid(applicant.phone) || !emailValid(applicant.email)) {
      setError(hi ? 'ग्राहक की सही जानकारी और सफल भुगतान जरूरी है।' : 'Valid customer details and a confirmed payment are required.');
      return;
    }
    if (!quickSelectedTasks.length) { setError(hi ? 'कृपया टिक करके अपना काम चुनें।' : 'Please tick the work you need.'); return; }
    const filesToUpload = Object.entries(documentFiles).filter(([id, file]) => selectedDocuments.includes(id) && file);
    if (filesToUpload.length > 8 || filesToUpload.some(([, file]) => file.size > 5 * 1024 * 1024) ||
        filesToUpload.reduce((sum, [, file]) => sum + file.size, 0) > 20 * 1024 * 1024 ||
        filesToUpload.some(([, file]) => file.type && !['application/pdf', 'image/jpeg', 'image/png'].includes(file.type))) {
      setError(hi ? 'PDF, JPG या PNG चुनें। हर फ़ाइल 5 MB और कुल अपलोड 20 MB तक होना चाहिए।' : 'Use PDF, JPG or PNG. Each file must be up to 5 MB and total uploads up to 20 MB.'); return;
    }
    const selectedTaskLabels = quickSelectedTasks.map((id) => id === 'address-doc' ? 'Aadhaar Address Update – Document Based' : id === 'address-no-father-change' ? 'Address Update Without Father Name Removal' : id === 'address-other' ? 'Other Address-related Assistance' : id === service.id ? service.name : `Other assistance under ${service.name}`);
    setSubmitting(true); setError('');
    try {
      const payload = {
        quickRequest: true, serviceId: service.id, requesterType: 'DIRECT_CUSTOMER', applicationFor: 'SELF',
        applicant, customerName: applicant.name.trim(), customerPhone: applicant.phone.replace(/\D/g, ''),
        paymentContactPhone: prepaidPayment.customerPhone, customerEmail: applicant.email.trim(),
        corrections: [], fieldValues: {}, serviceOptions: { quickSelectedTasks: quickSelectedTasks.join('|'), quickSelectedTaskLabels: selectedTaskLabels.join('; ') },
        selectedDocuments, otherDocumentName: '', taskDetails: selectedTaskLabels.join('; '),
        consent: true, termsAccepted: prepaidPayment.termsAccepted, termsAcceptedAt: prepaidPayment.termsAcceptedAt,
        termsPolicyVersion: prepaidPayment.termsPolicyVersion,
        refundPolicyAccepted: prepaidPayment.refundPolicyAccepted, refundAcceptedAt: prepaidPayment.refundAcceptedAt,
        refundPolicyVersion: prepaidPayment.refundPolicyVersion, idempotencyKey: window.crypto.randomUUID(),
        paymentMode: 'AUTO_PAY', paymentOrderId: prepaidPayment.orderId
      };
      const formData = new FormData();
      formData.append('payload', JSON.stringify(payload));
      formData.append('documentTypes', JSON.stringify(filesToUpload.map(([id]) => id)));
      filesToUpload.forEach(([id, file]) => formData.append('documentFile', file as File, (file as File).name));
      const response = await fetch('/api/digital-seva/bookings', { method: 'POST', credentials: 'same-origin', body: formData });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success || !data.bookingReference) {
        const failure: any = new Error(data.error || 'Booking could not be saved.'); failure.status = response.status; throw failure;
      }
      completedRef.current = true;
      await deleteDigitalSevaDraft(service.id);
      onSubmitted(String(data.bookingReference), {
        paymentMode: 'AUTO_PAY', paymentOrderId: prepaidPayment.orderId,
        customerName: applicant.name.trim(), customerPhone: applicant.phone.replace(/\D/g, ''),
        customerEmail: applicant.email.trim(), fieldValues: {}, serviceOptions: { quickSelectedTasks: quickSelectedTasks.join('|'), quickSelectedTaskLabels: selectedTaskLabels.join('; ') },
        corrections: [], selectedDocuments: [...selectedDocuments], otherDocumentName: '',
        taskDetails: selectedTaskLabels.join('; '), submittedAt: new Date().toISOString(),
        termsAccepted: true, termsAcceptedAt: prepaidPayment.termsAcceptedAt,
        termsPolicyVersion: prepaidPayment.termsPolicyVersion, refundAccepted: true,
        refundAcceptedAt: prepaidPayment.refundAcceptedAt, refundPolicyVersion: prepaidPayment.refundPolicyVersion
      });
    } catch (cause: any) {
      setError(cause?.status === 402
        ? (hi ? 'पेमेंट की पुष्टि अभी नहीं हुई है। दोबारा भुगतान न करें; थोड़ी देर बाद भुगतान जाँचें।' : 'Payment is not confirmed yet. Do not pay again; check payment status shortly.')
        : (cause?.message || (hi ? 'अनुरोध जमा नहीं हो सका। दोबारा कोशिश करें।' : 'Could not submit the request. Please retry.')));
    } finally { setSubmitting(false); }
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = validateStep();
    if (message) { setError(message); return; }
    if (!getAutoPaymentQuote(service)) {
      setError(hi ? 'इस सेवा का ऑनलाइन शुल्क अभी तय नहीं है। बुकिंग फिलहाल उपलब्ध नहीं है।' : 'Online pricing is not enabled for this service yet. Booking is temporarily unavailable.');
      return;
    }
    if (!pendingCheckoutOrderId) {
      setError(hi ? 'पहले Pay Now केंद्र से भुगतान पूरा करें, फिर आवेदन जमा करें।' : 'Complete payment in the Pay Now center before submitting this application.');
      return;
    }
    setSubmitting(true);
    setError('');
    let paymentMayHaveCompleted = Boolean(
      pendingCheckoutOrderId && new URLSearchParams(window.location.search).get('cashfree_order_id') === pendingCheckoutOrderId
    );
    try {
      const payload: any = {
        serviceId: service.id, requesterType, applicationFor: isOwnWork ? 'SELF' : 'CUSTOMER',
        operator: intermediary ? {
          ...operator,
          centerName: ['CYBER_CAFE', 'CSC_CENTER'].includes(requesterType) ? centerName.trim() : null,
          centerAddress: ['CYBER_CAFE', 'CSC_CENTER'].includes(requesterType) ? centerAddress.trim() : null,
          agencyName: requesterType === 'INDEPENDENT_AGENT' ? agencyName.trim() : null,
          agencyAddress: requesterType === 'INDEPENDENT_AGENT' ? agencyAddress.trim() : null
        } : null,
        applicant, customerName: applicant.name.trim(), customerPhone: applicant.phone.replace(/\\D/g, ''), paymentContactPhone: prepaidPayment?.customerPhone || applicant.phone.replace(/\\D/g, ''),
        customerEmail: applicant.email.trim(), corrections, fieldValues, serviceOptions,
        selectedDocuments, otherDocumentName: otherDocumentName.trim(), taskDetails: taskDetails.trim() || (COMPACT_REQUEST_SERVICE_IDS.has(service.id) ? `${service.name} request: ${corrections.join(', ') || 'supporting documents attached'}` : ''),
        consent: bookingConsent, termsAccepted, termsAcceptedAt, termsPolicyVersion: TERMS_POLICY_VERSION,
        refundPolicyAccepted: refundAccepted, refundAcceptedAt, refundPolicyVersion: REFUND_POLICY_VERSION,
        idempotencyKey: window.crypto.randomUUID(),
        paymentMode
      };

      // Persist the paid-order recovery snapshot before attempting booking creation.
      // The autosave effect is intentionally debounced; Submit must not race that timer.
      await remoteDraftQueueRef.current.catch(() => undefined);
      try {
        const recoverySnapshot = {
          serviceId: service.id, step, requesterType, applicationFor, operator, centerName, centerAddress,
          agencyName, agencyAddress, applicant, corrections, selectedDocuments, otherDocumentName,
          taskDetails, fieldValues, serviceOptions, bookingConsent, termsAccepted, termsAcceptedAt,
          refundAccepted, refundAcceptedAt, termsPolicyVersion: TERMS_POLICY_VERSION,
          refundPolicyVersion: REFUND_POLICY_VERSION, pendingCheckoutOrderId,
          paymentContactPhone: prepaidPayment?.customerPhone || applicant.phone.replace(/\\D/g, '')
        };
        const recoveryResponse = await fetch('/api/digital-seva/request-draft', {
          method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'save', orderId: pendingCheckoutOrderId, draft: recoverySnapshot })
        });
        if (!recoveryResponse.ok) {
          const recoveryResult = await recoveryResponse.json().catch(() => ({}));
          console.warn('Digital Seva recovery snapshot could not be confirmed before booking:', recoveryResult.error || recoveryResponse.status);
        }
      } catch (recoveryError) {
        // Never block an already-paid customer from booking submission because autosave is offline.
        console.warn('Digital Seva recovery snapshot sync failed before booking:', recoveryError);
      }

      if (paymentMode === 'AUTO_PAY' && getAutoPaymentQuote(service)) {
        const preflight = await fetch('/api/digital-seva/bookings', {
          method: 'POST', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, paymentMode: 'AUTO_PAY', validateOnly: true })
        });
        const preflightData = await preflight.json().catch(() => ({}));
        if (!preflight.ok || !preflightData.success || !preflightData.validated) {
          throw new Error(preflightData.error || 'Please review the form details before starting payment. No payment has been taken.');
        }
      }

      const sendBooking = async (bookingPayload: any) => {
        const formData = new FormData();
        formData.append('payload', JSON.stringify(bookingPayload));
        const filesToUpload = Object.entries(documentFiles).filter(([documentType, file]) => selectedDocuments.includes(documentType) && file);
        formData.append('documentTypes', JSON.stringify(filesToUpload.map(([documentType]) => documentType)));
        filesToUpload.forEach(([, file]) => formData.append('documentFile', file as File, (file as File).name));
        const response = await fetch('/api/digital-seva/bookings', { method: 'POST', credentials: 'same-origin', body: formData });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.success || !data.bookingReference) {
          const failure: any = new Error(data.error || 'Booking could not be saved. Please try again later.');
          failure.status = response.status;
          throw failure;
        }
        return data;
      };

      let data: any;
      if (paymentMode === 'AUTO_PAY' && getAutoPaymentQuote(service)) {
        let orderId = pendingCheckoutOrderId;
        let paymentSessionId = pendingPaymentSessionId;
        let checkoutMode: 'sandbox' | 'production' = pendingCashfreeMode;
        if (orderId) paymentMayHaveCompleted = true;
        payload.paymentMode = 'AUTO_PAY';

        // If an earlier attempt was paid but the booking response was interrupted,
        // the server can complete the booking from that same verified order.
        if (orderId) {
          try {
            data = await sendBooking({ ...payload, paymentOrderId: orderId });
          } catch (error: any) {
            if (error?.status !== 402) throw error;
          }
        }

        if (!data) {
          throw new Error(hi
            ? 'भुगतान अभी पुष्टि नहीं हुआ है। दोबारा भुगतान न करें। Pay Now केंद्र में जाकर “भुगतान जाँचें” करें।'
            : 'Payment is not confirmed yet. Do not pay again. Return to the Pay Now center and use “Check payment”.');
        }
      } else {
        throw new Error(hi ? 'इस सेवा के लिए सुरक्षित ऑनलाइन भुगतान उपलब्ध नहीं है।' : 'Secure online payment is not available for this service yet.');
      }

      completedRef.current = true;
      await deleteDigitalSevaDraft(service.id);
      onSubmitted(String(data.bookingReference), { paymentMode, paymentOrderId: pendingCheckoutOrderId, customerName: applicant.name.trim(), customerPhone: applicant.phone.replace(/\\D/g, ''), customerEmail: applicant.email.trim(), fieldValues: { ...fieldValues }, serviceOptions: { ...serviceOptions }, corrections: [...corrections], selectedDocuments: [...selectedDocuments], otherDocumentName: otherDocumentName.trim(), taskDetails: taskDetails.trim(), submittedAt: new Date().toISOString(), termsAccepted, termsAcceptedAt: termsAccepted ? (termsAcceptedAt || new Date().toISOString()) : null, termsPolicyVersion: TERMS_POLICY_VERSION, refundAccepted, refundAcceptedAt: refundAccepted ? (refundAcceptedAt || new Date().toISOString()) : null, refundPolicyVersion: REFUND_POLICY_VERSION });
    } catch (e: any) {
      const detail = String(e?.message || (hi ? 'नेटवर्क समस्या। दोबारा कोशिश करें।' : 'Network error. Please try again.'));
      if (e?.status === 402 || /payment is not confirmed yet/i.test(detail)) {
        setError(hi
          ? 'भुगतान की पुष्टि अभी Cashfree से नहीं मिली है। दोबारा भुगतान न करें। कुछ देर बाद Pay Now केंद्र में “भुगतान जाँचें” करें।'
          : 'Cashfree has not confirmed this payment yet. Do not pay again. Wait briefly, then use “Check payment” in the Pay Now center.');
      } else if (paymentMayHaveCompleted) {
        setError(hi
          ? `आपके भुगतान ऑर्डर से यह आवेदन जुड़ा है। दोबारा भुगतान न करें। सबमिशन में समस्या: ${detail} इसी फॉर्म में फिर कोशिश करें या सहायता से संपर्क करें।`
          : `A payment order is already linked to this application. Do not pay again. Submission issue: ${detail} Retry this form or contact support.`);
      } else {
        setError(detail);
      }
    } finally { setSubmitting(false); }
  };

  useEffect(() => {
    const returnedOrderId = new URLSearchParams(window.location.search).get('cashfree_order_id');
    if (!draftReady || !draftRestored || !returnedOrderId || returnedOrderId !== pendingCheckoutOrderId || step !== 3 || autoResumeAttemptedRef.current) return;
    autoResumeAttemptedRef.current = true;
    formRef.current?.requestSubmit();
  }, [draftReady, draftRestored, pendingCheckoutOrderId, step]);


  const textInput = (key: string, label: string, labelHi: string) => {
    const bilingual = BILINGUAL_FIELD_KEYS.has(key) || /^(name|address|father-name|mother-name|relation-name)(-current|-correct)$/i.test(key);
    const isPin = /pin$/i.test(key);
    const isAadhaar = /aadhaarNumber/i.test(key);
    const isPan = /PanNumber/i.test(key);
    const englishValue = Object.prototype.hasOwnProperty.call(fieldValues, key) ? (fieldValues[key] || '') : (key === 'applicantName' ? applicant.name : '');
    const englishControl = key === 'familyMemberNames'
      ? <textarea data-validation-key={key} aria-invalid={Boolean(fieldErrors[key])} value={englishValue} onChange={(e) => setField(key, e.target.value)} onBlur={(e) => setField(key, formatFieldOnBlur(key, e.target.value))} rows={3} />
      : <input className={isPin ? 'ds-pin-input' : undefined} data-validation-key={key} aria-invalid={Boolean(fieldErrors[key])} inputMode={isPin || isAadhaar ? 'numeric' : undefined} maxLength={isPin ? 6 : isAadhaar ? 12 : isPan ? 10 : undefined} value={englishValue} onChange={(e) => setField(key, isPin || isAadhaar ? e.target.value.replace(/\D/g, '').slice(0, isPin ? 6 : 12) : isPan ? e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) : e.target.value)} onBlur={(e) => bilingual ? setBilingualEnglish(key, formatFieldOnBlur(key, e.target.value)) : setField(key, formatFieldOnBlur(key, e.target.value))} />;
    if (!bilingual) return <label key={key} className={fieldErrors[key] ? 'ds-field-invalid' : ''}>{hi ? labelHi : label}{englishControl}{fieldErrors[key] && <small className="ds-field-error" role="alert">{fieldErrors[key]}</small>}</label>;
    return <div key={key} className="ds-bilingual-pair">
      <label className={fieldErrors[key] ? 'ds-field-invalid' : ''}><span>English — {label}</span><input data-validation-key={key} aria-invalid={Boolean(fieldErrors[key])} value={englishValue} onChange={(e) => setBilingualEnglish(key, e.target.value)} onBlur={(e) => setBilingualEnglish(key, formatFieldOnBlur(key, e.target.value))} />{fieldErrors[key] && <small className="ds-field-error" role="alert">{fieldErrors[key]}</small>}</label>
      <label><span>हिंदी — {labelHi}</span><input data-validation-key={`${key}Hindi`} value={fieldValues[`${key}Hindi`] || ''} onChange={(e) => setBilingualHindi(key, e.target.value)} /></label>
    </div>;
  };
  const selectInput = (key: string, label: string, labelHi: string, opts: { value: string; label: string; hi: string }[]) => (
    <label key={key} className={fieldErrors[key] ? 'ds-field-invalid' : ''}>{hi ? labelHi : label}<select data-validation-key={key} aria-invalid={Boolean(fieldErrors[key])} value={serviceOptions[key] || ''} onChange={(e) => setOption(key, e.target.value)}><option value="">{hi ? 'चुनें' : 'Select'}</option>{opts.map((o) => <option key={o.value} value={o.value}>{hi ? o.hi : o.label}</option>)}</select>{fieldErrors[key] && <small className="ds-field-error" role="alert">{fieldErrors[key]}</small>}</label>
  );

  const renderServiceFields = () => (
    <>
      {COMPACT_NAME_FIELD_SERVICES.has(service.id) && <div className="ds-application-field-grid">
        {textInput('applicantName', 'Applicant name', 'आवेदक का नाम')}
      </div>}
      {service.id === 'pan-new' && <div className="ds-application-field-grid">
        {textInput('panApplicantName', 'Applicant name', 'आवेदक का नाम')}
        {textInput('panFatherName', "Father's name", 'पिता का नाम')}
        {textInput('panDob', 'Date of birth (DD/MM/YYYY)', 'जन्मतिथि (DD/MM/YYYY)')}
        {selectInput('panParentPrint', 'Parent name to print on PAN', 'PAN पर किसका नाम छपे', [
          { value: 'FATHER', label: 'Father', hi: 'पिता' }, { value: 'MOTHER', label: 'Mother', hi: 'माता' }
        ])}
      </div>}
      {service.id === 'aadhaar-address-hof' && textInput('aadhaarNumber', 'Applicant Aadhaar number (12 digits)', 'आवेदक का आधार नंबर (12 अंक)')}
      {service.id === 'aadhaar-mobile' && textInput('newMobile', 'New mobile number (do not enter OTP)', 'नया मोबाइल नंबर (OTP न लिखें)')}
      {service.id === 'aadhaar-email' && textInput('newEmail', 'New email address', 'नई ईमेल आईडी')}
      {service.id === 'certificate-income' && <div className="ds-application-field-grid">
        {textInput('incomeFatherName', "Father's name", 'पिता का नाम')}
        {textInput('certificateVillage', 'Village', 'गाँव')}
        {textInput('certificatePostOffice', 'Post office', 'डाकघर')}
        {textInput('certificatePin', 'PIN code', 'पिन कोड')}
      </div>}
      {service.id === 'certificate-caste' && <div className="ds-application-field-grid">
        {textInput('casteFatherName', "Father's name", 'पिता का नाम')}
        {textInput('casteCategory', 'Category', 'श्रेणी')}
        {textInput('casteName', 'Caste name', 'जाति का नाम')}
        {textInput('certificateVillage', 'Village', 'गाँव')}
        {textInput('certificatePostOffice', 'Post office', 'डाकघर')}
        {textInput('certificatePin', 'PIN code', 'पिन कोड')}
      </div>}
      {service.id === 'certificate-residence' && <div className="ds-application-field-grid">
        {selectInput('residenceType', 'Residence type', 'निवास का प्रकार', [
          { value: 'PERMANENT', label: 'Permanent', hi: 'स्थायी' }, { value: 'TEMPORARY', label: 'Temporary', hi: 'अस्थायी' }
        ])}
        {textInput('certificatePurpose', 'Purpose of certificate', 'प्रमाणपत्र का उद्देश्य')}
        {textInput('residenceVillageWard', 'Village / Mohalla', 'गाँव / मोहल्ला')}
        {textInput('residencePostOffice', 'Post office', 'डाकघर')}
        {textInput('residencePin', 'PIN code', 'पिन कोड')}
      </div>}
      {service.id === 'voter-new' && textInput('voterDob', 'Date of birth (DD/MM/YYYY)', 'जन्मतिथि (DD/MM/YYYY)')}
      {service.id === 'voter-new' && <div className="ds-application-field-grid">
        {textInput('voterAddress', 'Village / locality', 'गाँव / मोहल्ला')}
        {textInput('aadhaarPostOffice', 'Post office', 'डाकघर')}
        {textInput('aadhaarPin', 'PIN code', 'पिन कोड')}
      </div>}
      {service.id === 'ration-new' && <div className="ds-application-field-grid">
        {textInput('familyMemberCount', 'Number of family members', 'परिवार के सदस्यों की संख्या')}
        {textInput('rationVillageWard', 'Village / Ward / Mohalla', 'गाँव / वार्ड / मोहल्ला')}
        {textInput('rationPostOffice', 'Post office', 'डाकघर')}
        {textInput('rationPin', 'PIN code', 'पिन कोड')}
      </div>}
      {service.id === 'aadhaar-lost' && textInput('aadhaarRecordedName', 'Name as recorded in Aadhaar (no Aadhaar number)', 'आधार में दर्ज नाम (आधार नंबर नहीं)')}
      {correctionsForService.length > 0 && !['aadhaar-address-doc', 'aadhaar-co'].includes(service.id) && <div className="ds-application-field-grid">
        {corrections.filter((id) => !(['aadhaar-address-doc', 'aadhaar-address-hof'].includes(service.id) && id === 'address') &&
          (!['pan-correction', 'pan-photo-signature', 'voter-correction', 'certificate-correction', 'ration-update'].includes(service.id) || ['name', 'father-name', 'relation-name'].includes(id))).map((id) => {
          const item = correctionsForService.find((x) => x.id === id);
          if (!item) return null;
          return <div className="ds-application-correction-fields" key={id}>
            <strong>{hi ? item.hindi : item.label}</strong>
            {textInput(id + '-current', 'Current detail', 'मौजूदा विवरण')}
            {textInput(id + '-correct', 'Correct detail', 'सही विवरण')}
          </div>;
        })}
      </div>}
      {['certificate-income', 'certificate-caste', 'certificate-residence'].includes(service.id) && <div className="ds-application-field-grid">
        {selectInput('level', 'Certificate level', 'प्रमाणपत्र का स्तर', [
          { value: 'CO', label: 'CO / Revenue Officer', hi: 'CO / राजस्व अधिकारी' },
          { value: 'SDO', label: 'SDO', hi: 'SDO' }, { value: 'DM', label: 'DM', hi: 'DM' }
        ])}
      </div>}
      {service.id === 'aadhaar-address-hof' && <div className="ds-application-field-grid">
        {selectInput('hofRelation', 'Eligible relation to Head of Family', 'परिवार के मुखिया से संबंध चुनें', [
          { value: 'FATHER', label: 'Father', hi: 'पिता' }, { value: 'MOTHER', label: 'Mother', hi: 'माता' },
          { value: 'GUARDIAN', label: 'Legal guardian', hi: 'कानूनी अभिभावक' }, { value: 'SPOUSE', label: 'Spouse', hi: 'पति / पत्नी' },
          { value: 'CHILD', label: 'Child / ward', hi: 'बच्चा / आश्रित' }, { value: 'SIBLING', label: 'Sibling', hi: 'भाई / बहन' }
        ])}
        {textInput('hofName', 'Head of Family full name', 'परिवार के मुखिया का पूरा नाम')}
        {textInput('hofAadhaarNumber', 'Head of Family Aadhaar number (12 digits)', 'परिवार के मुखिया का आधार नंबर (12 अंक)')}
      </div>}
      {service.id === 'aadhaar-address-doc' && <>
      <div className="ds-address-choice-panel">
        <h4>{hi ? 'सेवा का प्रकार चुनें' : 'Select service type'}</h4>
        <label className="ds-address-choice-option">
          <input type="checkbox" checked={serviceOptions.addressChoice === 'Address Update Document Based'} onChange={(event) => setOption('addressChoice', event.target.checked ? 'Address Update Document Based' : '')} />
          <span>{hi ? 'एड्रेस अपडेट डॉक्यूमेंट बेस्ड' : 'Address Update Document Based'}</span>
        </label>
      </div>
      <div className="ds-application-profile">
        <h4>{hi ? 'आवेदक और पिता के नाम' : 'Applicant and father name details'}</h4>
        <div className="ds-application-field-grid">
          {textInput('aadhaarApplicantName', 'Applicant name', 'आवेदक का नाम')}
          {textInput('aadhaarFatherNameCurrent', "Father's old name", 'पिता का पुराना नाम')}
          {textInput('aadhaarFatherNameCorrect', "Father's new name", 'पिता का नया नाम')}
        </div>
      </div>
      <div className="ds-application-profile">
        <h4>{hi ? 'पते का विवरण' : 'Address details'}</h4>
        <div className="ds-application-field-grid">
          {textInput('aadhaarPin', 'Address PIN code', 'पता पिन कोड')}
          {textInput('aadhaarVillage', 'Village', 'गाँव')}
          {textInput('aadhaarPostOffice', 'Post office', 'डाकघर')}
        </div>
      </div>
      </>}
      {service.id === 'aadhaar-address-hof' && <div className="ds-application-profile ds-address-profile">
        <div className="ds-address-profile-heading">
          <span className="ds-address-step">ADDRESS DETAILS</span>
          <h4>{hi ? 'परिवार के मुखिया के माध्यम से पता विवरण भरें' : 'Enter address details for the Head of Family request'}</h4>
          <p>{hi ? 'OLD या NEW—दोनों विकल्पों में पता भरना आवश्यक है। हर जानकारी सही और अलग-अलग भरें।' : 'Address details are required for both OLD and NEW selections. Enter each part accurately in its own field.'}</p>
        </div>
        <div className="ds-address-form-grid">
          {textInput('aadhaarHouse', 'House / Building / Apartment', 'मकान / बिल्डिंग / अपार्टमेंट')}
          {textInput('aadhaarStreet', 'Street / Road / Lane', 'गली / सड़क / लेन')}
          {textInput('aadhaarArea', 'Area / Locality / Mohalla', 'एरिया / लोकैलिटी / मोहल्ला')}
          {textInput('aadhaarLandmark', 'Landmark (optional)', 'लैंडमार्क (वैकल्पिक)')}
          {textInput('aadhaarVillage', 'Village / Town / City', 'गाँव / कस्बा / शहर')}
          {textInput('aadhaarBlock', 'Block (if applicable)', 'प्रखंड / ब्लॉक (यदि लागू हो)')}
          {textInput('aadhaarSubdivision', 'Sub-division (if applicable)', 'अनुमंडल (यदि लागू हो)')}
          {textInput('aadhaarDistrict', 'District', 'जिला')}
          {textInput('aadhaarPoliceStation', 'Police Station', 'थाना')}
          {textInput('aadhaarPostOffice', 'Post Office (if applicable)', 'डाकघर (यदि लागू हो)')}
          {textInput('aadhaarState', 'State', 'राज्य')}
          {textInput('aadhaarPin', '6-digit PIN code', '6 अंकों का PIN कोड')}
        </div>
        <div className="ds-application-upload-notice" role="note">
          <span>{hi
            ? 'PIN कोड, जिला, राज्य और डाकघर का विवरण दस्तावेज़ से मिलाकर भरें। सरकारी पोर्टल पर उपलब्ध विकल्पों के अनुसार अंतिम जानकारी की पुष्टि की जाएगी।'
            : 'Match the PIN code, district, state and post office with the supporting document. Final details should be checked against the options available on the official portal.'}</span>
        </div>
      </div>}
      {service.id === 'aadhaar-co' && <div className="ds-application-field-grid">
        {selectInput('coRelation', 'Relation of the person named in C/O', 'C/O में नामित व्यक्ति से संबंध', [
          { value: 'FATHER', label: 'Father', hi: 'पिता' }, { value: 'MOTHER', label: 'Mother', hi: 'माता' },
          { value: 'HUSBAND', label: 'Husband', hi: 'पति' }, { value: 'WIFE', label: 'Wife', hi: 'पत्नी' },
          { value: 'UNCLE', label: 'Uncle (Chacha)', hi: 'चाचा' }, { value: 'MATERNAL_UNCLE', label: 'Maternal uncle (Mama)', hi: 'मामा' },
          { value: 'MAUSA', label: 'Mausa', hi: 'मौसा' }, { value: 'OTHER', label: 'Other relation', hi: 'अन्य रिश्ता' }
        ])}
        {textInput('requestedCo', "Person's name for C/O", 'C/O में जोड़े जाने वाले व्यक्ति का नाम')}
        <small>{hi ? 'UIDAI के वर्तमान प्रारूप में C/O वैकल्पिक है; अन्य पुराने prefix विकल्प यहाँ नहीं दिखाए जाएँगे।' : 'C/O is optional in the current UIDAI format; legacy prefix options are not shown here.'}</small>
      </div>}
      {service.id === 'ration-update' && <div className="ds-application-field-grid">
        {textInput('rationVillageWard', 'Village / Ward / Mohalla', 'गाँव / वार्ड / मोहल्ला')}
        {textInput('rationPostOffice', 'Post office', 'डाकघर')}
        {textInput('rationPin', 'PIN code', 'पिन कोड')}
      </div>}
      {service.id === 'certificate-correction' && <div className="ds-application-field-grid">
        {textInput('certificateNumber', 'Existing certificate number', 'मौजूदा प्रमाणपत्र संख्या')}
        {textInput('issuingOffice', 'Issuing office / authority', 'जारी करने वाला कार्यालय / प्राधिकरण')}
        {textInput('issueDate', 'Issue date', 'जारी करने की तारीख')}
      </div>}
      {service.id === 'scheme-check' && textInput('schemeName', 'Scheme name', 'योजना का नाम')}
      {service.id === 'online-form' && <div className="ds-application-field-grid">
        {textInput('formName', 'Form / recruitment / scheme name', 'फॉर्म / भर्ती / योजना का नाम')}
        {textInput('formLink', 'Official notification link (if available)', 'आधिकारिक अधिसूचना लिंक (यदि हो)')}
      </div>}
      {service.id === 'website-services' && <div className="ds-application-field-grid">
        {selectInput('websiteScope', 'Website service', 'वेबसाइट सेवा', [
          { value: 'DESIGN_ONLY', label: 'Website design only', hi: 'केवल वेबसाइट डिज़ाइन' },
          { value: 'COMPLETE_SETUP', label: 'Complete setup and launch', hi: 'पूरा सेटअप और लॉन्च' }
        ])}
        {selectInput('hosting', 'Hosting preference', 'होस्टिंग की पसंद', [
          { value: 'FREE', label: 'Free', hi: 'फ्री' }, { value: 'PAID', label: 'Paid', hi: 'पेड' }, { value: 'ADVICE', label: 'Need advice', hi: 'सलाह चाहिए' }
        ])}
        {selectInput('domain', 'Domain preference', 'डोमेन की पसंद', [
          { value: 'FREE_SUBDOMAIN', label: 'Free subdomain', hi: 'फ्री सबडोमेन' },
          { value: 'CUSTOM_DOMAIN', label: 'Paid custom domain', hi: 'पेड कस्टम डोमेन' }, { value: 'ADVICE', label: 'Need advice', hi: 'सलाह चाहिए' }
        ])}
      </div>}
      {service.id.startsWith('pdf-') && <div className="ds-application-field-grid">
        {textInput('pageRange', 'Page number / range', 'पेज नंबर / रेंज')}
        {textInput('targetSize', 'Target size / output format', 'लक्ष्य साइज / आउटपुट फॉर्मेट')}
      </div>}
      {['image-compress', 'signature-resize'].includes(service.id) && textInput('targetSize', 'Target KB / dimensions', 'लक्ष्य KB / आयाम')}
      {service.id === 'typing-format' && <div className="ds-application-field-grid">
        {selectInput('language', 'Typing language', 'टाइपिंग की भाषा', [
          { value: 'HINDI', label: 'Hindi', hi: 'हिंदी' }, { value: 'ENGLISH', label: 'English', hi: 'अंग्रेज़ी' },
          { value: 'BOTH', label: 'Hindi + English', hi: 'हिंदी + अंग्रेज़ी' }
        ])}
        {selectInput('outputFormat', 'Output format', 'आउटपुट फॉर्मेट', [
          { value: 'PDF', label: 'PDF', hi: 'PDF' }, { value: 'DOCX', label: 'Word (DOCX)', hi: 'Word (DOCX)' },
          { value: 'PRINT', label: 'Print copy', hi: 'प्रिंट कॉपी' }
        ])}
      </div>}
      {['bw-print', 'colour-print'].includes(service.id) && <div className="ds-application-field-grid">
        {textInput('pageRange', 'Page range', 'पेज रेंज')}{textInput('copies', 'Number of copies', 'कितनी कॉपी')}
        {selectInput('paper', 'Paper type', 'पेपर का प्रकार', [
          { value: 'A4', label: 'A4 normal paper', hi: 'A4 सामान्य पेपर' }, { value: 'PHOTO', label: 'Photo paper', hi: 'फोटो पेपर' },
          { value: 'OTHER', label: 'Other / confirm later', hi: 'अन्य / बाद में पुष्टि' }
        ])}
      </div>}
      {!COMPACT_REQUEST_SERVICE_IDS.has(service.id) && <label className={`ds-application-wide ${fieldErrors.taskDetails ? 'ds-field-invalid' : ''}`}>{hi ? 'काम का पूरा विवरण / निर्देश' : 'Exact work / instructions'}
        <textarea data-validation-key="taskDetails" aria-invalid={Boolean(fieldErrors.taskDetails)} value={taskDetails} onChange={(e) => { setTaskDetails(e.target.value); clearFieldError('taskDetails'); }} onBlur={(e) => setTaskDetails(formatEnglishTitleCase(e.target.value))} rows={3} required placeholder={hi ? 'क्या काम करवाना है और कौन-सा विवरण सही होना चाहिए...' : 'What work is requested and what details should be correct...'} />
        {fieldErrors.taskDetails && <small className="ds-field-error" role="alert">{fieldErrors.taskDetails}</small>}
      </label>}
    </>
  );

  if (!draftReady) return <div className="ds-application-upload-notice" role="status">{hi ? 'आपका सुरक्षित किया गया फॉर्म खोला जा रहा है…' : 'Restoring your saved application…'}</div>;

  if (prepaidPayment) return <form className="ds-booking-form ds-application-form ds-quick-payment-request" onSubmit={submitQuickRequest} noValidate>
    <div className="ds-application-form-brand" style={{display:'flex',alignItems:'center',gap:12,marginBottom:16,padding:'10px 12px',border:'1px solid #e2e8f0',borderRadius:12,background:'#fff'}}>{applicationFormLogo && <img src={applicationFormLogo} alt="TANSHU ONLINE Digital Seva application form logo" style={{width:44,height:44,objectFit:'contain',borderRadius:8,background:'#fff'}} />}<div><strong style={{display:'block',fontSize:13,letterSpacing:'.04em',color:'#0f172a'}}>TANSHU ONLINE</strong><span style={{fontSize:11,color:'#64748b'}}>{hi ? 'डिजिटल सेवा आवेदन फॉर्म' : 'Digital Seva Application Form'}</span></div></div>
    <div className="ds-application-step">
      <span className="ds-kicker">{hi ? 'भुगतान सफल' : 'PAYMENT CONFIRMED'}</span>
      <h3>{hi ? 'अब बस अपना काम टिक करके चुनें' : 'Just tick the work you need'}</h3>
      <p>{hi ? 'आपकी पहचान और संपर्क जानकारी भुगतान के समय मिल गई है। यहाँ कुछ लिखने की जरूरत नहीं है।' : 'Your contact details were captured during payment. No long application form is needed.'}</p>
      <div className="ds-application-review">
        <div><small>{hi ? 'ग्राहक का नाम' : 'Customer name'}</small><strong>{prepaidPayment.customerName}</strong></div>
        <div><small>{hi ? 'मोबाइल' : 'Mobile'}</small><strong>{prepaidPayment.customerPhone}</strong></div>
        <div><small>{hi ? 'ईमेल' : 'Email'}</small><strong>{prepaidPayment.customerEmail}</strong></div>
        <div><small>{hi ? 'भुगतान की गई सेवा' : 'Paid service'}</small><strong>{hi ? service.hindi : service.name}</strong></div>
      </div>
      <div className="ds-application-profile">
        <h4>{hi ? 'आपको कौन-सा काम करवाना है? *' : 'Which work do you need? *'}</h4>
        <div className="ds-application-doc-list">
          {(service.id === 'aadhaar-address-doc'
            ? [{id:'address-doc',label:'Aadhaar address update – document based',hindi:'आधार एड्रेस अपडेट – डॉक्यूमेंट बेस्ड'},
               {id:'address-no-father-change',label:'Address update without father-name removal',hindi:'पिता का नाम हटाए बिना एड्रेस अपडेट'},
               {id:'address-other',label:'Other address-related assistance',hindi:'एड्रेस से जुड़ी अन्य सहायता'}]
            : [{id:service.id,label:service.name,hindi:service.hindi},{id:'other-assistance',label:'Other assistance under this service',hindi:'इस सेवा से जुड़ा अन्य काम'}]
          ).map((item) => <label key={item.id} className="ds-application-doc-option">
            <input type="checkbox" checked={quickSelectedTasks.includes(item.id)} onChange={(event) => setQuickSelectedTasks((old) => event.target.checked ? [...old,item.id] : old.filter((value) => value !== item.id))}/>
            <span><strong>{hi ? item.hindi : item.label}</strong></span>
          </label>)}
        </div>
      </div>
      <div className="ds-application-profile">
        <h4>{hi ? 'दस्तावेज़ अपलोड करें (वैकल्पिक)' : 'Upload documents (optional)'}</h4>
        <p>{hi ? 'सर्च करके या नीचे एरो खोलकर सूची में से दस्तावेज़ चुनें। फ़ाइल अपलोड करना जरूरी नहीं है।' : 'Search or open the arrow to choose from the available document list. Uploading a file is optional.'}</p>
        <div className="ds-quick-document-picker" style={{display:'grid',gap:12}}>
          {selectedDocuments.length > 0 && <div className="ds-quick-document-selected" style={{display:'flex',flexWrap:'wrap',gap:8}}>
            {selectedDocuments.map((id) => {
              const item = documents.find((doc) => doc.id === id);
              if (!item) return null;
              return <span key={id} style={{display:'inline-flex',alignItems:'center',gap:7,padding:'7px 10px',borderRadius:999,border:'1px solid var(--ds-border, #cbd5e1)',background:'var(--ds-surface-soft, #f1f5f9)',fontSize:13}}>
                {hi ? item.hindi : item.label}
                <button type="button" aria-label={hi ? item.hindi + ' हटाएँ' : 'Remove ' + item.label} onClick={() => {
                  setSelectedDocuments((old) => old.filter((value) => value !== id));
                  setDocumentFiles((old) => { const next = { ...old }; delete next[id]; return next; });
                }} style={{display:'inline-flex',alignItems:'center',justifyContent:'center',border:0,background:'transparent',padding:0,cursor:'pointer'}}><X size={14}/></button>
              </span>;
            })}
          </div>}
          <div style={{position:'relative',display:'flex',alignItems:'center',gap:8}}>
            <div style={{position:'relative',flex:1,minWidth:0}}>
              <Search size={17} aria-hidden="true" style={{position:'absolute',left:13,top:'50%',transform:'translateY(-50%)',opacity:.65,pointerEvents:'none'}}/>
              <input type="search" value={documentSearch} onChange={(event) => { setDocumentSearch(event.target.value); setDocumentPickerOpen(true); }} onFocus={() => setDocumentPickerOpen(true)} placeholder={hi ? 'दस्तावेज़ खोजें…' : 'Search available documents…'} aria-label={hi ? 'दस्तावेज़ खोजें' : 'Search available documents'} aria-expanded={documentPickerOpen} aria-controls="ds-quick-document-options" style={{width:'100%',boxSizing:'border-box',padding:'12px 14px 12px 40px',borderRadius:12,border:'1px solid var(--ds-border, #cbd5e1)',background:'var(--ds-input-bg, #fff)',fontSize:14}}/>
            </div>
            <button type="button" onClick={() => setDocumentPickerOpen((open) => !open)} aria-label={hi ? 'दस्तावेज़ सूची खोलें या बंद करें' : 'Open or close document list'} aria-expanded={documentPickerOpen} style={{flex:'0 0 44px',height:44,display:'inline-flex',alignItems:'center',justifyContent:'center',borderRadius:12,border:'1px solid var(--ds-border, #cbd5e1)',background:'var(--ds-surface-soft, #f1f5f9)',cursor:'pointer'}}>
              <ChevronDown size={18} style={{transform:documentPickerOpen ? 'rotate(180deg)' : 'none',transition:'transform .18s ease'}}/>
            </button>
          </div>
          {documentPickerOpen && <div id="ds-quick-document-options" role="listbox" aria-multiselectable="true" style={{maxHeight:230,overflowY:'auto',border:'1px solid var(--ds-border, #cbd5e1)',borderRadius:12,background:'var(--ds-card-bg, #fff)',padding:6,boxShadow:'0 10px 24px rgba(15,23,42,.10)'}}>
            {documents.filter((item) => {
              const query = documentSearch.trim().toLocaleLowerCase();
              return !query || item.label.toLocaleLowerCase().includes(query) || item.hindi.toLocaleLowerCase().includes(query);
            }).map((item) => {
              const chosen = selectedDocuments.includes(item.id);
              return <button type="button" role="option" aria-selected={chosen} key={item.id} onClick={() => {
                setSelectedDocuments((old) => chosen ? old.filter((value) => value !== item.id) : [...old, item.id]);
                if (chosen) setDocumentFiles((old) => { const next = { ...old }; delete next[item.id]; return next; });
                setDocumentSearch('');
                setDocumentPickerOpen(false);
              }} style={{width:'100%',display:'flex',alignItems:'center',gap:10,textAlign:'left',padding:'10px 11px',border:0,borderRadius:9,background:chosen ? 'var(--ds-selected-bg, #e0f2fe)' : 'transparent',cursor:'pointer',fontSize:14}}>
                <span aria-hidden="true" style={{width:18,height:18,flex:'0 0 18px',display:'inline-flex',alignItems:'center',justifyContent:'center',borderRadius:5,border:'1px solid var(--ds-border, #94a3b8)',background:chosen ? 'var(--ds-accent, #2563eb)' : 'transparent',color:'#fff',fontSize:12}}>{chosen ? '✓' : ''}</span>
                <span style={{display:'grid',gap:2,minWidth:0}}><strong style={{fontWeight:600}}>{hi ? item.hindi : item.label}{item.required ? ' *' : ''}</strong><small style={{opacity:.72}}>{hi ? item.purposeHindi : item.purpose}</small></span>
              </button>;
            })}
            {documents.filter((item) => {
              const query = documentSearch.trim().toLocaleLowerCase();
              return !query || item.label.toLocaleLowerCase().includes(query) || item.hindi.toLocaleLowerCase().includes(query);
            }).length === 0 && <p role="status" style={{margin:0,padding:14,fontSize:13,opacity:.7}}>{hi ? 'इस नाम से कोई दस्तावेज़ सूची में नहीं है।' : 'No matching document in the available list.'}</p>}
          </div>}
          {selectedDocuments.length > 0 && <div style={{display:'grid',gap:10}}>
            {selectedDocuments.map((id) => {
              const item = documents.find((doc) => doc.id === id);
              if (!item) return null;
              return <div key={id} className="ds-application-doc-row">
                <div className="ds-application-doc-option">
                  <span><strong>{hi ? item.hindi : item.label}</strong><small>{hi ? item.purposeHindi : item.purpose}</small></span>
                </div>
                <label className="ds-application-file-upload">{hi ? 'फ़ाइल चुनें (वैकल्पिक)' : 'Choose file (optional)'}
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(event) => {
                    const selectedFile = event.target.files?.[0];
                    setDocumentFiles((old) => { const next = { ...old }; if (selectedFile) next[id] = selectedFile; else delete next[id]; return next; });
                  }}/>
                  {documentFiles[id] && <small>{documentFiles[id].name} · {(documentFiles[id].size/1024/1024).toFixed(2)} MB</small>}
                </label>
              </div>;
            })}
          </div>}
        </div>
      </div>
      <div className="ds-booking-privacy"><ShieldCheck size={18}/><span>{hi ? 'नीचे दिए गए Terms & Conditions, Refund Policy और संपर्क सहमति को ध्यान से जाँचें। आवश्यक सहमति देने के बाद ही आवेदन सबमिट होगा। भुगतान का सत्यापन सर्वर पर दोबारा होगा।' : 'Review the Terms & Conditions, Refund Policy and contact consent below. The application can be submitted only after the required consents are explicitly confirmed. Payment is verified again on the server.'}</span></div>
    </div>
    {error && <p className="ds-booking-error" role="alert">{error}</p>}
    <div className="ds-application-nav"><span>{hi ? 'अंतिम चरण' : 'Final step'}</span>
      <button className="ds-modal-book" type="submit" disabled={submitting || !quickSelectedTasks.length}>{submitting ? (hi ? 'जमा हो रहा है…' : 'Submitting…') : (hi ? 'फॉर्म सबमिट करें' : 'Submit Request')} <ArrowRight className="tanshu-cta-arrow" size={16}/></button>
    </div>
  </form>;

  return <form ref={formRef} className="ds-booking-form ds-application-form" onSubmit={submit} noValidate>
    <div className="ds-application-form-brand" style={{display:'flex',alignItems:'center',gap:12,marginBottom:16,padding:'10px 12px',border:'1px solid #e2e8f0',borderRadius:12,background:'#fff'}}>{applicationFormLogo && <img src={applicationFormLogo} alt="TANSHU ONLINE Digital Seva application form logo" style={{width:44,height:44,objectFit:'contain',borderRadius:8,background:'#fff'}} />}<div><strong style={{display:'block',fontSize:13,letterSpacing:'.04em',color:'#0f172a'}}>TANSHU ONLINE</strong><span style={{fontSize:11,color:'#64748b'}}>{hi ? 'डिजिटल सेवा आवेदन फॉर्म' : 'Digital Seva Application Form'}</span></div></div>
    {draftRestored && <div className="ds-application-upload-notice" role="status">
      <span>{hi ? 'आपका पिछला अधूरा फॉर्म इसी ब्राउज़र में वापस खुला है। आप जानकारी बदल सकते हैं। यदि यह नया ग्राहक है, तो नया आवेदन शुरू करें।' : 'Your previous unfinished application has been restored on this device. You can edit any details.'}</span>
      <button type="button" className="ds-application-copy" onClick={startNewApplication}>{hi ? 'नया आवेदन शुरू करें' : 'Start a new application'}</button>
    </div>}
    <div className="ds-application-progress">
      {['Submitting party', 'Contacts', 'Work & documents', 'Review & consent'].map((label, i) =>
        <div key={label} className={step === i ? 'active' : step > i ? 'complete' : ''}>
          <span>{step > i ? <CheckCircle2 size={14} /> : i + 1}</span><small>{hi ? ['कौन आवेदन कर रहा है', 'संपर्क जानकारी', 'काम और दस्तावेज़', 'जाँच और सहमति'][i] : label}</small>
        </div>)}
    </div>

    {step === 0 && <section className="ds-application-step">
      <span className="ds-kicker">{hi ? 'चरण 1' : 'STEP 1'}</span>
      <h3>{hi ? 'आप किस रूप में आवेदन कर रहे हैं?' : 'Who is submitting this request?'}</h3>
      <div className="ds-application-role-grid">
        {requesterOptions.map((o) => <button type="button" data-validation-key="requesterType" key={o.value} className={requesterType === o.value ? 'selected' : ''} onClick={() => { setRequesterType(o.value as RequesterType); setApplicationFor('SELF'); setError(''); }}>
          <strong>{hi ? o.hi : o.label}</strong><small>{o.value === 'DIRECT_CUSTOMER' ? (hi ? 'अपना काम सीधे करवाएँ' : 'Request your own service directly') : (hi ? 'अपना या किसी ग्राहक का काम' : 'Submit for yourself or a customer')}</small>
        </button>)}
      </div>
      {intermediary && <div className="ds-application-choice">
        <strong>{hi ? 'आप किसका काम करवाना चाहते हैं?' : 'Whose work are you arranging?'}</strong>
        <label><input type="radio" name="applicationFor" checked={applicationFor === 'SELF'} onChange={() => setApplicationFor('SELF')} /> {hi ? 'अपना काम' : 'My own work'}</label>
        <label><input type="radio" name="applicationFor" checked={applicationFor === 'CUSTOMER'} onChange={() => changeApplicationFor('CUSTOMER')} /> {hi ? 'किसी दूसरे ग्राहक का काम' : 'Another customer’s work'}</label>
      </div>}
    </section>}

    {step === 1 && <section className="ds-application-step">
      <span className="ds-kicker">{hi ? 'चरण 2' : 'STEP 2'}</span><h3>{hi ? 'संचालक और वास्तविक आवेदक की जानकारी' : 'Submitter and actual applicant details'}</h3>
      {intermediary && <div className="ds-application-profile">
        <h4>{hi ? 'संचालक / एजेंट की जानकारी' : 'Operator / agent details'}</h4>
        <div className="ds-application-field-grid">
          <label className={fieldErrors['operator.name'] ? 'ds-field-invalid' : ''}>{hi ? 'पूरा नाम *' : 'Full name *'}<input data-validation-key="operator.name" aria-invalid={Boolean(fieldErrors['operator.name'])} value={operator.name} onChange={(e) => { updateOperator('name', e.target.value); clearFieldError('operator.name'); }} onBlur={(e) => updateOperator('name', formatEnglishTitleCase(e.target.value))} required />{fieldErrors['operator.name'] && <small className="ds-field-error">{fieldErrors['operator.name']}</small>}</label>
          <label className={fieldErrors['operator.phone'] ? 'ds-field-invalid' : ''}>{hi ? 'मोबाइल नंबर *' : 'Mobile number *'}<input data-validation-key="operator.phone" aria-invalid={Boolean(fieldErrors['operator.phone'])} inputMode="numeric" value={operator.phone} onChange={(e) => { updateOperator('phone', e.target.value); clearFieldError('operator.phone'); }} required />{fieldErrors['operator.phone'] && <small className="ds-field-error">{fieldErrors['operator.phone']}</small>}</label>
          <label className={fieldErrors['operator.email'] ? 'ds-field-invalid' : ''}>{hi ? 'ईमेल आईडी *' : 'Email address *'}<input data-validation-key="operator.email" aria-invalid={Boolean(fieldErrors['operator.email'])} type="email" value={operator.email} onChange={(e) => { updateOperator('email', e.target.value); clearFieldError('operator.email'); }} required />{fieldErrors['operator.email'] && <small className="ds-field-error">{fieldErrors['operator.email']}</small>}</label>
          {['CYBER_CAFE', 'CSC_CENTER'].includes(requesterType) && <>
            <label className={fieldErrors.centerName ? 'ds-field-invalid' : ''}>{hi ? 'सेंटर का नाम *' : 'Centre name *'}<input data-validation-key="centerName" value={centerName} onChange={(e) => { setCenterName(e.target.value); clearFieldError('centerName'); }} onBlur={(e) => setCenterName(formatEnglishTitleCase(e.target.value))} required />{fieldErrors.centerName && <small className="ds-field-error">{fieldErrors.centerName}</small>}</label>
            <label className={`ds-application-wide ${fieldErrors.centerAddress ? 'ds-field-invalid' : ''}`}>{hi ? 'सेंटर का पूरा पता *' : 'Full centre address *'}<textarea data-validation-key="centerAddress" value={centerAddress} onChange={(e) => { setCenterAddress(e.target.value); clearFieldError('centerAddress'); }} onBlur={(e) => setCenterAddress(formatEnglishTitleCase(e.target.value))} rows={2} required />{fieldErrors.centerAddress && <small className="ds-field-error">{fieldErrors.centerAddress}</small>}</label>
          </>}
          {requesterType === 'INDEPENDENT_AGENT' && <>
            <label className={fieldErrors.agencyName ? 'ds-field-invalid' : ''}>{hi ? 'एजेंसी / व्यवसाय का नाम *' : 'Agency / business name *'}<input data-validation-key="agencyName" value={agencyName} onChange={(e) => { setAgencyName(e.target.value); clearFieldError('agencyName'); }} onBlur={(e) => setAgencyName(formatEnglishTitleCase(e.target.value))} required />{fieldErrors.agencyName && <small className="ds-field-error">{fieldErrors.agencyName}</small>}</label>
            <label className={`ds-application-wide ${fieldErrors.agencyAddress ? 'ds-field-invalid' : ''}`}>{hi ? 'व्यवसाय का पता (वैकल्पिक)' : 'Business address (optional)'}<textarea data-validation-key="agencyAddress" value={agencyAddress} onChange={(e) => { setAgencyAddress(e.target.value); clearFieldError('agencyAddress'); }} onBlur={(e) => setAgencyAddress(formatEnglishTitleCase(e.target.value))} rows={2} />{fieldErrors.agencyAddress && <small className="ds-field-error">{fieldErrors.agencyAddress}</small>}</label>
          </>}
        </div>
      </div>}
      <div className="ds-application-profile">
        <div className="ds-application-profile-heading"><h4>{hi ? 'वास्तविक आवेदक / ग्राहक' : 'Actual applicant / customer'}</h4>
          {intermediary && <button type="button" className="ds-application-copy" onClick={() => setApplicant({ ...operator })} disabled={!isOwnWork}>{hi ? 'संचालक की जानकारी कॉपी करें' : 'Copy operator details'}</button>}
        </div>
        <div className="ds-application-field-grid">
          <label className={fieldErrors['applicant.name'] ? 'ds-field-invalid' : ''}>{hi ? 'पूरा नाम *' : 'Full name *'}<input data-validation-key="applicant.name" aria-invalid={Boolean(fieldErrors['applicant.name'])} value={applicant.name} onChange={(e) => { updateContact(setApplicant, 'name', e.target.value); clearFieldError('applicant.name'); }} onBlur={(e) => updateContact(setApplicant, 'name', formatEnglishTitleCase(e.target.value))} required />{fieldErrors['applicant.name'] && <small className="ds-field-error">{fieldErrors['applicant.name']}</small>}</label>
          <label className={fieldErrors['applicant.phone'] ? 'ds-field-invalid' : ''}>{hi ? 'मोबाइल नंबर *' : 'Mobile number *'}<input data-validation-key="applicant.phone" aria-invalid={Boolean(fieldErrors['applicant.phone'])} inputMode="numeric" value={applicant.phone} onChange={(e) => { updateContact(setApplicant, 'phone', e.target.value); clearFieldError('applicant.phone'); }} required />{fieldErrors['applicant.phone'] && <small className="ds-field-error">{fieldErrors['applicant.phone']}</small>}</label>
          <label className={fieldErrors['applicant.email'] ? 'ds-field-invalid' : ''}>{hi ? 'ईमेल आईडी *' : 'Email address *'}<input data-validation-key="applicant.email" aria-invalid={Boolean(fieldErrors['applicant.email'])} type="email" value={applicant.email} onChange={(e) => { updateContact(setApplicant, 'email', e.target.value); clearFieldError('applicant.email'); }} required />{fieldErrors['applicant.email'] && <small className="ds-field-error">{fieldErrors['applicant.email']}</small>}</label>
        </div>
        {isOwnWork && intermediary && <p className="ds-application-note">{hi ? 'अपना काम चुनने पर संचालक की जानकारी कॉपी करें, ताकि दोनों रिकॉर्ड सही रहें।' : 'For your own work, copy the operator details so both records are retained separately.'}</p>}
      </div>
    </section>}

    {step === 2 && <section className="ds-application-step">
      <span className="ds-kicker">{hi ? 'चरण 3' : 'STEP 3'}</span><h3>{hi ? 'काम का विवरण और उपलब्ध दस्तावेज़' : 'Work details and available documents'}</h3>
      {correctionsForService.length > 0 && service.id !== 'aadhaar-address-doc' && <div className="ds-application-profile">
        <h4>{hi ? 'किस विवरण में सुधार करवाना है?' : 'Which details need correction?'}</h4>
        <p>{hi ? 'एक या एक से अधिक विकल्प चुनें। उसी के अनुसार दस्तावेज़ों की सूची बदलेगी।' : 'Select one or more options. The document checklist will update to match your selections.'}</p>
        <div className="ds-application-doc-list">
          {correctionsForService.map((option) => <label key={option.id} className="ds-application-doc-option">
            <input type="checkbox" checked={corrections.includes(option.id)} disabled={!corrections.includes(option.id) && service.id === 'voter-correction' && corrections.length >= 4} onChange={(e) => changeCorrection(option.id, e.target.checked)} />
            <span><strong>{hi ? option.hindi : option.label}</strong></span>
          </label>)}
        </div>
      </div>}
      {renderServiceFields()}
      <div className="ds-application-profile">
        <h4>{hi ? 'आपके पास कौन-कौन से दस्तावेज़ उपलब्ध हैं?' : 'Which documents do you currently have?'}</h4>
        <p>{hi ? 'सिर्फ वही विकल्प टिक करें जो वास्तव में आपके पास हैं। अंतिम स्वीकार्यता विभाग के नियमों से जाँची जाएगी।' : 'Tick only documents you actually have. Final acceptance is checked against the current official rules.'}</p>
        <div className="ds-application-doc-list">
          {documents.map((item) => <div key={item.id} className="ds-application-doc-row">
            <label className="ds-application-doc-option">
              <input type="checkbox" checked={selectedDocuments.includes(item.id)} onChange={(e) => {
                const checked = e.target.checked;
                setSelectedDocuments((old) => checked ? [...old, item.id] : old.filter((x) => x !== item.id));
                if (!checked) setDocumentFiles((old) => { const next = { ...old }; delete next[item.id]; return next; });
              }} />
              <span><strong>{hi ? item.hindi : item.label}{item.required ? ' *' : ''}</strong><small>{hi ? item.purposeHindi : item.purpose}</small></span>
            </label>
            {selectedDocuments.includes(item.id) && <label className="ds-application-file-upload">{item.required ? (hi ? 'फ़ाइल चुनें (अनिवार्य)' : 'Choose file (required)') : (hi ? 'फ़ाइल चुनें (वैकल्पिक)' : 'Choose file (optional)')}
              <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => {
                const file = e.target.files?.[0];
                setDocumentFiles((old) => { const next = { ...old }; if (file) next[item.id] = file; else delete next[item.id]; return next; });
                clearFieldError('documentFiles');
              }} />
              {documentFiles[item.id] && <small>{documentFiles[item.id].name} · {(documentFiles[item.id].size / 1024 / 1024).toFixed(2)} MB</small>}
            </label>}
          </div>)}
          <label className="ds-application-doc-option"><input type="checkbox" checked={selectedDocuments.includes('other')} onChange={(e) => {
            const checked = e.target.checked;
            setSelectedDocuments((old) => checked ? [...old, 'other'] : old.filter((x) => x !== 'other'));
            if (!checked) setDocumentFiles((old) => { const next = { ...old }; delete next.other; return next; });
          }} /><span><strong>{hi ? 'अन्य दस्तावेज़' : 'Other document'}</strong><small>{hi ? 'सूची में नहीं है तो उसका नाम लिखें।' : 'If it is not listed, enter its exact name.'}</small></span></label>
        </div>
        {selectedDocuments.includes('other') && <label className={fieldErrors.otherDocumentName ? "ds-application-wide ds-field-invalid" : "ds-application-wide"}>{hi ? 'अन्य दस्तावेज़ का नाम' : 'Name of other document'}<input aria-invalid={Boolean(fieldErrors.otherDocumentName)} data-validation-key="otherDocumentName" value={otherDocumentName} onChange={(e) => { setOtherDocumentName(e.target.value); clearFieldError("otherDocumentName"); }} required /></label>}
        {selectedDocuments.includes('other') && <label className="ds-application-file-upload">{hi ? 'अन्य दस्तावेज़ की फ़ाइल (वैकल्पिक)' : 'Other document file (optional)'}<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => { const file = e.target.files?.[0]; setDocumentFiles((old) => { const next = { ...old }; if (file) next.other = file; else delete next.other; return next; }); clearFieldError('documentFiles'); }} />{documentFiles.other && <small>{documentFiles.other.name} · {(documentFiles.other.size / 1024 / 1024).toFixed(2)} MB</small>}</label>}
        <div className="ds-application-upload-notice"><ShieldCheck size={18} /><span>{hi ? 'फॉर्म की जानकारी और चुनी गई फ़ाइलें इस ब्राउज़र में अधिकतम 7 दिनों तक सेव रहेंगी। यदि इसी सेवा के लिए इस ब्राउज़र पर नया ग्राहक आवेदन कर रहा है, तो इस सेवा का पुराना ड्राफ्ट हटाने के लिए नया आवेदन शुरू करें। फ़ाइलें Submit करने पर ही निजी Preview स्टोरेज में अपलोड होंगी। PDF, JPG या PNG स्वीकार हैं; हर फ़ाइल अधिकतम 5 MB और कुल 20 MB तक।' : 'Your form progress is saved in this browser for up to 7 days, including selected files. If another customer is using this same service on this browser, choose Start a new application to clear the saved draft for this service. Files are uploaded to private Preview storage only when you submit. PDF, JPG and PNG only; up to 5 MB per file and 20 MB total. Uploading is optional.'}</span></div>
      </div>
    </section>}

    {step === 3 && <section className="ds-application-step">
      <span className="ds-kicker">{hi ? 'चरण 4' : 'STEP 4'}</span><h3>{hi ? 'आवेदन की जाँच और सहमति' : 'Review and confirmations'}</h3>
      <div className="ds-application-review">
        <div><small>{hi ? 'सेवा' : 'Service'}</small><strong>{hi ? service.hindi : service.name}</strong></div>
        <div><small>{hi ? 'आवेदन करने वाला' : 'Submitting party'}</small><strong>{requesterOptions.find((x) => x.value === requesterType)?.[hi ? 'hi' : 'label']}</strong></div>
        {intermediary && <div><small>{hi ? 'संचालक / एजेंट' : 'Operator / agent'}</small><strong>{operator.name} · {operator.phone} · {operator.email}</strong></div>}
        <div><small>{hi ? 'वास्तविक आवेदक' : 'Actual applicant'}</small><strong>{applicant.name} · {applicant.phone} · {applicant.email}</strong></div>
        <div><small>{hi ? 'चुने गए सुधार' : 'Selected corrections'}</small><strong>{corrections.map((id) => correctionsForService.find((x) => x.id === id)?.[hi ? 'hindi' : 'label'] || id).join(', ') || (hi ? 'लागू नहीं' : 'Not applicable')}</strong></div>
        <div><small>{hi ? 'उपलब्ध दस्तावेज़' : 'Available documents'}</small><strong>{selectedDocuments.map((id) => documents.find((x) => x.id === id)?.[hi ? 'hindi' : 'label'] || (id === 'other' ? otherDocumentName : id)).join(', ') || (hi ? 'कोई दस्तावेज़ नहीं चुना' : 'None selected')}</strong></div>
        <div><small>{hi ? 'काम के निर्देश' : 'Work instructions'}</small><strong>{taskDetails}</strong></div>
      </div>
      <div className="ds-booking-privacy"><ShieldCheck size={18} /><span>{hi ? 'आपका भुगतान Pay Now केंद्र में पहले ही सुरक्षित किया गया है। आवेदन जमा करने के बाद ही यह Admin Panel में जाएगा।' : 'Your payment was completed in the Pay Now center. The application reaches the Admin Panel after you submit this form.'}</span></div>
      {getAutoPaymentQuote(service) ? <div className="ds-application-profile">
        <h4>{hi ? 'भुगतान की पुष्टि' : 'Payment confirmed'}</h4>
        <div className="ds-application-upload-notice"><ShieldCheck size={18} /><span>{hi ? `सरकारी / प्रदाता शुल्क ₹${getAutoPaymentQuote(service)!.governmentFee} + TANSHU ONLINE शुल्क ₹${getAutoPaymentQuote(service)!.tanshuFee} = कुल ₹${getAutoPaymentQuote(service)!.totalAmount}। ${getAutoPaymentQuote(service)!.note} भुगतान Pay Now केंद्र में सत्यापित हो चुका है। अब आवेदन जमा करें।` : `Official/provider fee ₹${getAutoPaymentQuote(service)!.governmentFee} + TANSHU ONLINE fee ₹${getAutoPaymentQuote(service)!.tanshuFee} = total ₹${getAutoPaymentQuote(service)!.totalAmount}. ${getAutoPaymentQuote(service)!.note} Payment was verified in the Pay Now center. Submit this application to complete your request.`}</span></div>
      </div> : <div className="ds-application-profile">
        <h4>{hi ? 'ऑनलाइन भुगतान फिलहाल उपलब्ध नहीं' : 'Online payment not available yet'}</h4>
        <div className="ds-application-upload-notice"><ShieldCheck size={18} /><span>{hi ? 'इस सेवा का शुल्क अभी सत्यापित नहीं हुआ है। बिना भुगतान बुकिंग स्वीकार नहीं की जाएगी। कृपया बाद में दोबारा देखें।' : 'Pricing for this service has not been confirmed yet. Unpaid bookings are not accepted. Please check again later.'}</span></div>
      </div>}
      <BookingPolicyConsent language={language} termsAccepted={termsAccepted} refundAccepted={refundAccepted} onTermsChange={(value) => { setTermsAccepted(value); setTermsAcceptedAt(value ? new Date().toISOString() : null); clearFieldError("termsAccepted"); }} onRefundChange={(value) => { setRefundAccepted(value); setRefundAcceptedAt(value ? new Date().toISOString() : null); clearFieldError("refundAccepted"); }} termsError={fieldErrors.termsAccepted} refundError={fieldErrors.refundAccepted} />
      <label className={fieldErrors.bookingConsent ? "ds-booking-consent ds-field-invalid" : "ds-booking-consent"}><input data-validation-key="bookingConsent" aria-invalid={Boolean(fieldErrors.bookingConsent)} type="checkbox" checked={bookingConsent} onChange={(e) => { setBookingConsent(e.target.checked); clearFieldError("bookingConsent"); }} required /><span>{hi ? 'मैं सहमत हूँ कि TANSHU ONLINE इस सेवा अनुरोध के बारे में मुझसे संपर्क कर सकता है। मैं समझता/समझती हूँ कि यह स्वतंत्र सहायता सेवा है, सरकारी विभाग नहीं।' : 'I agree that TANSHU ONLINE may contact me about this service request. I understand this is an independent assistance service, not a government department.'}</span></label>
    </section>}

    {error && <p className="ds-booking-error" role="alert">{error}</p>}
    <div className="ds-application-nav">
      {step > 0 && <button type="button" className="ds-application-back" onClick={() => { setError(''); setStep((n) => n - 1); }} disabled={submitting}><ArrowLeft size={15} /> {hi ? 'पीछे' : 'Back'}</button>}
      <span>{hi ? 'चरण ' + (step + 1) + ' / 4' : 'Step ' + (step + 1) + ' of 4'}</span>
      {step < 3 ? <button type="button" className="ds-modal-book" onClick={next}>{hi ? 'आगे बढ़ें' : 'Continue'} <ArrowRight className="tanshu-cta-arrow" size={16} /></button> :
        <button className="ds-modal-book" type="submit" disabled={submitting || !getAutoPaymentQuote(service) || !pendingCheckoutOrderId}>{submitting ? (hi ? 'आवेदन जमा हो रहा है…' : 'Submitting application…') : (pendingCheckoutOrderId ? (hi ? 'आवेदन जमा करें' : 'Submit Application') : (hi ? 'पहले Pay Now करें' : 'Pay Now required'))} <ArrowRight className="tanshu-cta-arrow" size={16} /></button>}
    </div>
  </form>;
}

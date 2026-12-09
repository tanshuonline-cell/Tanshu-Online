import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ClipboardList, Copy, LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { SEVA_SERVICES } from './serviceCatalog';
import { buildDigitalSevaReceiptHtml, buildDigitalSevaCompletionReceiptHtml } from './digitalSevaReceipt';
import { getAutoPaymentQuote } from './autoPaymentPricing';
import { CORRECTION_OPTIONS, getServiceDocumentOptions } from './serviceApplicationSchema';
import './digitalSeva.css';
import { useSiteMedia } from '../../context/SiteMediaContext';

type BookingStatus = 'RECEIVED' | 'IN_REVIEW' | 'IN_PROGRESS' | 'COMPLETED' | 'WAITING_FOR_CUSTOMER' | 'CANCELLED';
interface BookingDocument { id: string; documentType: string; fileName: string; contentType: string; sizeBytes: number; createdAt: string; }
interface Booking {
  id: string;
  booking_reference: string;
  service_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  requester_type?: string | null;
  application_for?: string | null;
  operator_name?: string | null;
  operator_phone?: string | null;
  operator_email?: string | null;
  centre_name?: string | null;
  centre_address?: string | null;
  agency_name?: string | null;
  agency_address?: string | null;
  application_details_json?: string | null;
  consent_at?: string | null;
  terms_accepted_at?: string | null;
  terms_policy_version?: string | null;
  refund_policy_accepted_at?: string | null;
  refund_policy_version?: string | null;
  status: BookingStatus;
  estimated_completion_at?: string | null;
  completion_date?: string | null;
  completion_time?: string | null;
  completion_document_id?: string | null;
  completion_confirmed_at?: string | null;
  payment_amount?: number | null;
  payment_status?: string | null;
  payment_link_url?: string | null;
  cashfree_link_id?: string | null;
  payment_paid_at?: string | null;
  government_fee?: number | null;
  tanshu_service_fee?: number | null;
  government_payment_status?: 'UNVERIFIED' | 'NOT_REQUIRED' | 'PENDING' | 'PAID' | 'CUSTOMER_DIRECT' | 'CUSTOMER_DIRECT_PAID' | null;
  government_payment_reference?: string | null;
  government_paid_at?: string | null;
  government_evidence_id?: string | null;
  created_at: string;
  updated_at: string;
  documents?: BookingDocument[];
}
interface RecoveryPaymentOrder {
  order_id: string;
  service_id: string;
  customer_phone: string;
  customer_name?: string;
  customer_email?: string;
  amount: number;
  currency: string;
  status: string;
  paid_at?: string | null;
  created_at: string;
}
interface PaymentHistoryEvent {
  eventType: string;
  paymentStatus: string;
  paymentId?: string | null;
  message?: string | null;
  amount?: number | null;
  currency: string;
  eventTime?: string | null;
}
interface PaymentHistoryRefund { refundId: string; amount: number; status: string; cashfreeRefundId?: string | null; createdAt: string; }
interface PaymentHistoryOrder {
  orderId: string;
  serviceId: string;
  customerPhone: string;
  amount: number;
  currency: string;
  status: string;
  paidAt?: string | null;
  createdAt: string;
  bookingReference?: string | null;
  events: PaymentHistoryEvent[];
  refunds?: PaymentHistoryRefund[];
}
const STATUS_OPTIONS: BookingStatus[] = ['RECEIVED', 'IN_REVIEW', 'IN_PROGRESS', 'COMPLETED'];

interface ApplicationDetails {
  corrections?: string[];
  selectedDocuments?: string[];
  fieldValues?: Record<string, unknown>;
  serviceOptions?: Record<string, unknown>;
  otherDocumentName?: string;
  taskDetails?: string;
}

function parseApplicationDetails(raw?: string | null): ApplicationDetails {
  if (!raw) return {};
  try {
    let parsed: any = JSON.parse(raw);
    if (typeof parsed === 'string') parsed = JSON.parse(parsed);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const source = parsed.applicationDetails && typeof parsed.applicationDetails === 'object' ? parsed.applicationDetails : parsed;
    return { ...source, selectedDocuments: Array.isArray(source.selectedDocuments) ? source.selectedDocuments : Array.isArray(source.selectedDocunents) ? source.selectedDocunents : [] } as ApplicationDetails;
  } catch { return {}; }
}

const FIELD_LABELS: Record<string, string> = {
  docRelationName: "Father's name / पिता का नाम",
  aadhaarNumber: 'Aadhaar Number / आधार नंबर',
  hofAadhaarNumber: 'Head of Family Aadhaar Number / मुखिया का आधार नंबर',
  existingPanNumber: 'Existing PAN Number / मौजूदा PAN नंबर',
  hofRelation: 'Relationship to Head of Family',
  hofName: 'Head of Family name',
  aadhaarHouse: 'House / Building / Apartment',
  aadhaarStreet: 'Street / Road / Lane',
  aadhaarArea: 'Area / Locality / Mohalla',
  aadhaarLandmark: 'Landmark',
  aadhaarVillage: 'Village / Town / City',
  aadhaarBlock: 'Block',
  aadhaarSubdivision: 'Sub-division',
  aadhaarDistrict: 'District',
  aadhaarPoliceStation: 'Police Station',
  aadhaarPostOffice: 'Post Office',
  aadhaarState: 'State',
  aadhaarPin: 'PIN Code',
  panApplicantName: 'Applicant name / आवेदक का नाम',
  panFatherName: "Father's name / पिता का नाम",
  panMotherName: "Mother's name / माता का नाम",
  panDob: 'Date of birth',
  panParentPrint: 'Parent name to print',
  panAddress: 'Communication address',
  newMobile: 'New mobile number',
  newEmail: 'New email address',
  certificateDistrict: 'District',
  certificateSubdivision: 'Sub-division',
  certificateBlock: 'Block',
  certificateVillage: 'Village / Mohalla',
  certificatePin: 'PIN Code',
  residenceDistrict: 'District',
  residenceSubdivision: 'Sub-division',
  residenceBlock: 'Block',
  residenceVillageWard: 'Village / Ward',
  residencePin: 'PIN Code',
  voterDob: 'Date of birth',
  voterAddress: 'Address',
  voterRelativeName: "Relative's name",
  familyMemberCount: 'Number of family members',
  familyMemberNames: 'Family members',
  otherDocumentName: 'Other document name'
};

const FIELD_LABELS_HI: Record<string, string> = {
  aadhaarHouse: 'मकान / भवन / अपार्टमेंट',
  aadhaarStreet: 'गली / सड़क / लेन',
  aadhaarArea: 'क्षेत्र / लोकैलिटी / मोहल्ला',
  aadhaarLandmark: 'पहचान की जगह',
  aadhaarVillage: 'गाँव / कस्बा / शहर',
  aadhaarBlock: 'प्रखंड / ब्लॉक',
  aadhaarSubdivision: 'अनुमंडल / सब-डिवीजन',
  aadhaarDistrict: 'जिला',
  aadhaarPoliceStation: 'थाना',
  aadhaarPostOffice: 'डाकघर',
  aadhaarState: 'राज्य',
  aadhaarPin: 'पिन कोड'
};

function humanizeKey(key: string): string {
  const hindi = key.endsWith('Hindi');
  const baseKey = hindi ? key.slice(0, -5) : key;
  const label = FIELD_LABELS[baseKey] || baseKey.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').replace(/^./, (letter) => letter.toUpperCase());
  return hindi ? `${label} — हिंदी` : label;
}

function displayAdminFieldValue(key: string, value: unknown): string {
  const text = String(value ?? '').trim();
  const normalized = key.toLowerCase();
  if (/aadhaar|uid/.test(normalized)) {
    const digits = text.replace(/\D/g, '');
    return digits.length >= 4 ? `XXXX XXXX ${digits.slice(-4)}` : text.startsWith('enc:v1:') ? 'Encrypted / protected' : text;
  }
  if (/pan(number|no)?$|existingpan/.test(normalized)) return text.length >= 4 ? `XXXXXX${text.slice(-4)}` : text;
  return text.startsWith('enc:v1:') ? 'Encrypted / protected' : text;
}

function displayOptionValue(key: string, value: unknown): string {
  const text = String(value ?? '').trim();
  if (key === 'addressChoice') return text === 'NEW' ? 'New Address — new address entered below' : text === 'OLD' ? 'Old Address — existing address entered below' : text;
  const options: Record<string, Record<string, string>> = {
    hofRelation: { FATHER: 'Father', MOTHER: 'Mother', GUARDIAN: 'Legal guardian', SPOUSE: 'Spouse', CHILD: 'Child / ward', SIBLING: 'Sibling' },
    panParentPrint: { FATHER: 'Father', MOTHER: 'Mother' },
    level: { CO: 'CO / Revenue Officer', SDO: 'SDO', DM: 'DM' },
    residenceType: { PERMANENT: 'Permanent', TEMPORARY: 'Temporary' },
    applicationType: { GENERAL: 'General', TATKAL: 'Tatkal' }
  };
  return options[key]?.[text] || text;
}


function formatSlipTime(value?: string | null): string {
  if (!value) return 'Not recorded';
  const date = new Date(value.endsWith('Z') ? value : `${value.replace(' ', 'T')}Z`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
}


function toLocalDateTimeInput(value?: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function printBookingSlip(booking: Booking, serviceName: string, logoUrl?: string) {
  const popup = window.open('', '_blank');
  if (!popup) return false;
  const details = parseApplicationDetails(booking.application_details_json);
  const correctionOptions = CORRECTION_OPTIONS[booking.service_id] || [];
  const correctionLabels = (details.corrections || []).map((id) => correctionOptions.find((item) => item.id === id)?.label || id);
  const quickSelectedTaskLabels = typeof details.serviceOptions?.quickSelectedTaskLabels === 'string' ? details.serviceOptions.quickSelectedTaskLabels : '';
  const documentOptions = getServiceDocumentOptions(booking.service_id, details.corrections || [], quickSelectedTaskLabels || details.taskDetails || '');
  const documentLabels = (details.selectedDocuments || []).map((id) =>
    id === 'other' ? details.otherDocumentName || 'Other document' : documentOptions.find((item) => item.id === id)?.label || id
  );
  const feeQuote = getAutoPaymentQuote(booking.service_id);
  const feeBreakdown = feeQuote && booking.payment_amount != null && Number(booking.payment_amount) === feeQuote.totalAmount
    ? { governmentFee: Number(booking.government_fee ?? feeQuote.governmentFee), tanshuFee: Number(booking.tanshu_service_fee ?? feeQuote.tanshuFee), totalAmount: feeQuote.totalAmount, paymentStatus: booking.payment_status === 'PAID' ? 'PAID — Cashfree verified / भुगतान सत्यापित' : 'PENDING / भुगतान बाकी', governmentDepositStatus: booking.government_payment_status === 'CUSTOMER_DIRECT' ? 'CUSTOMER TO PAY DIRECTLY (NOT IN CASHFREE)' : booking.government_payment_status === 'CUSTOMER_DIRECT_PAID' ? 'PAID DIRECTLY — OFFICIAL RECEIPT RECORDED' : booking.government_payment_status || (feeQuote.governmentFee > 0 ? 'PENDING' : 'CUSTOMER_DIRECT'), governmentFeeIncludedInCashfree: !['CUSTOMER_DIRECT','CUSTOMER_DIRECT_PAID'].includes(String(booking.government_payment_status || '')) && feeQuote.governmentFee > 0, estimatedCustomerTotal: feeQuote.totalAmount + (['CUSTOMER_DIRECT','CUSTOMER_DIRECT_PAID'].includes(String(booking.government_payment_status || '')) ? Number(booking.government_fee || 0) : 0), governmentPaymentReference: booking.government_payment_reference || null, governmentPaidAt: booking.government_paid_at || null }
    : null;
  const html = buildDigitalSevaReceiptHtml({
    bookingReference: booking.booking_reference,
    logoUrl: logoUrl || null,
    customerName: booking.customer_name,
    customerPhone: booking.customer_phone,
    customerEmail: booking.customer_email,
    serviceName,
    status: booking.status,
    estimatedCompletionAt: booking.estimated_completion_at,
    contactConsentAt: booking.consent_at,
    submittedAt: booking.created_at,
    termsAcceptedAt: booking.terms_accepted_at,
    termsPolicyVersion: booking.terms_policy_version,
    refundPolicyAcceptedAt: booking.refund_policy_accepted_at,
    refundPolicyVersion: booking.refund_policy_version,
    fieldValues: details.fieldValues || {},
    serviceOptions: details.serviceOptions || {},
    selectedWork: correctionLabels,
    documents: documentLabels,
    customerInstructions: details.taskDetails || '',
    feeBreakdown
  });
  popup.document.open();
  popup.document.write(html);
  popup.document.close();
  popup.focus();
  return true;
}

function BookingApplicationDetails({ booking }: { booking: Booking }) {
  const details = parseApplicationDetails(booking.application_details_json);
  const fieldValues = details.fieldValues || {};
  const serviceOptions = details.serviceOptions || {};
  const corrections = Array.isArray(details.corrections) ? details.corrections : [];
  const selectedDocuments = Array.isArray(details.selectedDocuments) ? details.selectedDocuments : [];
  const correctionOptions = CORRECTION_OPTIONS[booking.service_id] || [];
  const documentOptions = getServiceDocumentOptions(booking.service_id, corrections);
  const fieldKeys = Array.from(new Set(Object.keys(fieldValues).map((key) => key.endsWith('Hindi') ? key.slice(0, -5) : key)));
  const rows = fieldKeys.filter((key) => String(fieldValues[key] ?? '').trim() || String(fieldValues[`${key}Hindi`] ?? '').trim()).map((key) => [key, fieldValues[key]] as [string, unknown]);
  const optionRows = Object.entries(serviceOptions).filter(([, value]) => String(value ?? '').trim());
  const correctionLabels = corrections.map((id) => correctionOptions.find((item) => item.id === id)?.label || id);
  const documentLabels = selectedDocuments.map((id) => {
    if (id === 'other') return details.otherDocumentName || 'Other document';
    return documentOptions.find((item) => item.id === id)?.label || id.replace(/-/g, ' ');
  });

  return <div className="dsa-detail-panel">
    {correctionLabels.length > 0 && <section><h3>Selected corrections</h3><div className="dsa-detail-chips">{correctionLabels.map((label, index) => <span key={index}>{label}</span>)}</div></section>}
    {rows.length > 0 && <section><h3>Customer-provided details / ग्राहक द्वारा दी गई जानकारी</h3><dl className="dsa-detail-grid">{rows.map(([key, value]) => { const hindiValue = String(fieldValues[`${key}Hindi`] ?? '').trim(); return <div key={key}><dt>{humanizeKey(key)}{FIELD_LABELS_HI[key] && <small className="dsa-field-label-hi">{FIELD_LABELS_HI[key]}</small>}</dt><dd>{displayAdminFieldValue(key, value) || '—'}{hindiValue && <small className="dsa-bilingual-value"><span>हिंदी</span>{hindiValue}</small>}</dd></div>; })}</dl></section>}
    {Object.entries(fieldValues).some(([key, value]) => /aadhaar|uid|pan/i.test(key) && String(value ?? '').startsWith('enc:v1:')) && <p className="dsa-no-details">Aadhaar / PAN value is encrypted and protected. Check only the masked identifier in the application slip.</p>}
    {optionRows.length > 0 && <section><h3>Service options</h3><dl className="dsa-detail-grid">{optionRows.map(([key, value]) => <div key={key}><dt>{humanizeKey(key)}</dt><dd>{displayOptionValue(key, value)}</dd></div>)}</dl></section>}
    {documentLabels.length > 0 && <section><h3>Selected documents</h3><div className="dsa-detail-chips">{documentLabels.map((label, index) => <span key={index}>{label}</span>)}</div></section>}
    {details.taskDetails && <section><h3>Customer instructions / work requested</h3><p className="dsa-task-details">{details.taskDetails}</p></section>}
    {!rows.length && !optionRows.length && !correctionLabels.length && !documentLabels.length && !details.taskDetails && <p className="dsa-no-details">No additional service details were recorded for this request.</p>}
  </div>;
}

export default function DigitalSevaAdminPage() {
  const { media } = useSiteMedia();
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [orphanedPayments, setOrphanedPayments] = useState<RecoveryPaymentOrder[]>([]);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryOrder[]>([]);
  const [copiedRecoveryOrder, setCopiedRecoveryOrder] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState('');
  const [documentActionId, setDocumentActionId] = useState('');
  const [search, setSearch] = useState('');
  const [searchSubmitted, setSearchSubmitted] = useState(false);
  const [requestCategory, setRequestCategory] = useState<'new' | 'completed' | 'test' | 'search'>('new');
  const [draftStatuses, setDraftStatuses] = useState<Record<string, BookingStatus>>({});
  const [draftEstimates, setDraftEstimates] = useState<Record<string, string>>({});
  const [draftCompletionDates, setDraftCompletionDates] = useState<Record<string, string>>({});
  const [draftCompletionTimes, setDraftCompletionTimes] = useState<Record<string, string>>({});
  const [draftCompletionFiles, setDraftCompletionFiles] = useState<Record<string, File | null>>({});
  const [draftCompletionDocumentIds, setDraftCompletionDocumentIds] = useState<Record<string, string>>({});
  const [draftCompletionFileNames, setDraftCompletionFileNames] = useState<Record<string, string>>({});
  const [draftPaymentAmounts, setDraftPaymentAmounts] = useState<Record<string, string>>({});
  const [draftGovernmentReferences, setDraftGovernmentReferences] = useState<Record<string, string>>({});
  const [draftGovernmentAmounts, setDraftGovernmentAmounts] = useState<Record<string, string>>({});
  const [draftGovernmentEvidence, setDraftGovernmentEvidence] = useState<Record<string, File | null>>({});
  const [paymentSavingId, setPaymentSavingId] = useState('');
  const [paymentMessage, setPaymentMessage] = useState('');

  const serviceNames = useMemo(() => new Map(SEVA_SERVICES.map((service) => [service.id, service.name])), []);
  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/digital-seva/admin', { credentials: 'same-origin', cache: 'no-store' });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) { setAuthenticated(false); throw new Error('Your admin session has expired. Please sign in again.'); }
      if (!response.ok || !data.success) throw new Error(data.error || 'Could not load booking requests.');
      const rows = Array.isArray(data.bookings) ? data.bookings as Booking[] : [];
      setBookings(rows);
      setOrphanedPayments(Array.isArray(data.orphanedPayments) ? data.orphanedPayments as RecoveryPaymentOrder[] : []);
      setPaymentHistory(Array.isArray(data.paymentHistory) ? data.paymentHistory as PaymentHistoryOrder[] : []);
      setDraftStatuses(Object.fromEntries(rows.map((row) => [row.id, row.status])));
      setDraftEstimates(Object.fromEntries(rows.map((row) => [row.id, toLocalDateTimeInput(row.estimated_completion_at)])));
      setDraftPaymentAmounts(Object.fromEntries(rows.map((row) => [row.id, row.payment_amount != null ? String(row.payment_amount) : ''])));
      setDraftCompletionDates(Object.fromEntries(rows.map((row) => [row.id, row.completion_date || ''])));
      setDraftCompletionTimes(Object.fromEntries(rows.map((row) => [row.id, row.completion_time || ''])));
      setDraftCompletionDocumentIds(Object.fromEntries(rows.map((row) => [row.id, row.completion_document_id || ''])));
      setDraftCompletionFileNames(Object.fromEntries(rows.map((row) => [row.id, row.documents?.find((doc) => doc.id === row.completion_document_id)?.fileName || ''])));
      setDraftCompletionFiles({});
    } catch (e: any) { setError(e?.message || 'Could not load booking requests.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth', { credentials: 'same-origin', cache: 'no-store' })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (active && data?.authenticated) { setAuthenticated(true); void loadBookings(); } })
      .catch(() => {})
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [loadBookings]);

  const login = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    try {
      const response = await fetch('/api/admin/auth', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.error || 'Admin login failed.');
      setAuthenticated(true);
      setPassword('');
      await loadBookings();
    } catch (e: any) { setError(e?.message || 'Admin login failed.'); }
  };

  const openDocument = async (document: BookingDocument, download = false) => {
    const tab = window.open('about:blank', '_blank');
    if (!tab) { setError('Please allow pop-ups to open a secure document link.'); return; }
    setDocumentActionId(document.id);
    setError('');
    try {
      const response = await fetch('/api/digital-seva/admin', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: document.id, download: download ? document.fileName : false })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success || !data.url) throw new Error(data.error || 'Could not open this document.');
      tab.location.href = String(data.url);
    } catch (e: any) {
      tab.close();
      setError(e?.message || 'Could not open this document.');
    } finally { setDocumentActionId(''); }
  };

  const downloadSlip = (booking: Booking) => {
    const serviceName = serviceNames.get(booking.service_id) || booking.service_id;
    if (!printBookingSlip(booking, serviceName, media['logo.digital-seva.receipt']?.imageUrl)) setError('Please allow pop-ups to open the application slip. You can then choose Save as PDF in the print dialog.');
  };

  const removeDocument = async (document: BookingDocument) => {
    if (!window.confirm(`Permanently delete "${document.fileName}" from private storage?`)) return;
    setDocumentActionId(document.id);
    setError('');
    try {
      const response = await fetch('/api/digital-seva/admin', {
        method: 'DELETE', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: document.id })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.error || 'Could not delete this document.');
      await loadBookings();
    } catch (e: any) { setError(e?.message || 'Could not delete this document.'); }
    finally { setDocumentActionId(''); }
  };

  const updateStatus = async (booking: Booking) => {
    const status = draftStatuses[booking.id] || booking.status;
    const completionDate = draftCompletionDates[booking.id] || '';
    const completionTime = draftCompletionTimes[booking.id] || '';
    let completionDocumentId = draftCompletionDocumentIds[booking.id] || booking.completion_document_id || '';
    const completionFile = draftCompletionFiles[booking.id] || null;
    let uploadedFileName = draftCompletionFileNames[booking.id] || '';
    let receiptPopup: Window | null = null;

    if (status === 'COMPLETED') {
      if (!completionDate || !completionTime) { setError('Please select the actual completion date and time.'); return; }
      if (!completionDocumentId && !completionFile) { setError('Please choose and upload the completed customer document before saving Completed.'); return; }
      receiptPopup = window.open('', '_blank');
      if (!receiptPopup) { setError('Please allow pop-ups to open the completion receipt. No completion changes were saved.'); return; }
    }

    setSavingId(booking.id);
    setError('');
    try {
      if (status === 'COMPLETED' && completionFile) {
        const form = new FormData();
        form.append('bookingId', booking.id);
        form.append('file', completionFile);
        const uploadResponse = await fetch('/api/digital-seva/admin', { method: 'POST', credentials: 'same-origin', body: form });
        const uploadData = await uploadResponse.json().catch(() => ({}));
        if (!uploadResponse.ok || !uploadData.success) {
          throw new Error(uploadData.error || `Completed document upload failed (HTTP ${uploadResponse.status}).`);
        }
        completionDocumentId = String(uploadData.documentId || '');
        uploadedFileName = String(uploadData.fileName || completionFile.name);
        if (!completionDocumentId) throw new Error('The server did not return a completion document ID. Please retry the upload.');
        setDraftCompletionDocumentIds((old) => ({ ...old, [booking.id]: completionDocumentId }));
        setDraftCompletionFileNames((old) => ({ ...old, [booking.id]: uploadedFileName }));
        setDraftCompletionFiles((old) => ({ ...old, [booking.id]: null }));
      }
      if (status === 'COMPLETED' && !completionDocumentId) {
        throw new Error('Please choose and upload the completed customer document before saving Completed.');
      }

      const response = await fetch('/api/digital-seva/admin', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: booking.id,
          status,
          completionDate: status === 'COMPLETED' ? completionDate : '',
          completionTime: status === 'COMPLETED' ? completionTime : '',
          completionDocumentId: status === 'COMPLETED' ? completionDocumentId : ''
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.error || `Status update failed (HTTP ${response.status}).`);
      await loadBookings();
      if (status === 'COMPLETED') {
        const completedBooking = {
          ...booking,
          status: 'COMPLETED' as BookingStatus,
          completion_date: completionDate,
          completion_time: completionTime,
          completion_document_id: completionDocumentId,
          documents: [
            ...(booking.documents || []),
            ...(completionFile ? [{
              id: completionDocumentId,
              documentType: 'COMPLETION_RESULT',
              fileName: uploadedFileName || completionFile.name,
              contentType: completionFile.type,
              sizeBytes: completionFile.size,
              createdAt: new Date().toISOString()
            }] : [])
          ]
        };
        await openCompletionReceipt(completedBooking, receiptPopup);
      }
    } catch (e: any) {
      if (receiptPopup && !receiptPopup.closed) receiptPopup.close();
      setError(e?.message || 'Could not save the completion details. Please retry.');
    } finally {
      setSavingId('');
    }
  };

  const openCompletionReceipt = async (booking: Booking, existingPopup?: Window | null) => {
    if (!booking.completion_document_id || !booking.completion_date || !booking.completion_time) { setError('Completion receipt details are not available for this request.'); return; }
    const popup = existingPopup || window.open('', '_blank');
    if (!popup) { setError('Please allow pop-ups to open the completion receipt.'); return; }
    try {
      const response = await fetch('/api/digital-seva/admin', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ documentId: booking.completion_document_id, download: 'completed-document' }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success || !data.url) throw new Error(data.error || 'Could not open the completed document.');
      const document = booking.documents?.find((item) => item.id === booking.completion_document_id);
      const html = buildDigitalSevaCompletionReceiptHtml({ bookingReference: booking.booking_reference, customerName: booking.customer_name, customerPhone: booking.customer_phone, serviceName: serviceNames.get(booking.service_id) || booking.service_id, completionDate: booking.completion_date, completionTime: booking.completion_time, documentUrl: String(data.url), documentName: document?.fileName || 'Completed document', contentType: document?.contentType || 'application/pdf', logoUrl: media['logo.digital-seva.completion']?.imageUrl || media['logo.digital-seva.receipt']?.imageUrl || media['logo.homepage.header']?.imageUrl || media['logo.digital-seva.header']?.imageUrl || null });
      popup.document.open(); popup.document.write(html); popup.document.close(); popup.focus();
    } catch (e: any) { popup.close(); setError(e?.message || 'Could not open the completion receipt.'); }
  };

  const markCompletionDone = async (booking: Booking) => {
    if (booking.status !== 'COMPLETED' || !booking.completion_document_id) {
      setError('Save the completed work and generate its customer receipt before marking Done.');
      return;
    }
    if (!window.confirm('Have you downloaded the Completion Receipt PDF and sent the completed document to the customer on WhatsApp? Only then move this request to Completed / Old Requests.')) return;
    setSavingId(booking.id);
    setError('');
    try {
      const response = await fetch('/api/digital-seva/admin', {
        method: 'PATCH', credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'CONFIRM_COMPLETION_DELIVERY', bookingId: booking.id })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.error || 'Could not mark this request Done.');
      await loadBookings();
      setRequestCategory('new');
    } catch (e: any) {
      setError(e?.message || 'Could not mark this request Done.');
    } finally {
      setSavingId('');
    }
  };

  const markGovernmentFeePaid = async (booking: Booking) => {
    const reference = (draftGovernmentReferences[booking.id] || '').trim();
    const receipt = draftGovernmentEvidence[booking.id];
    const directAmount = Number(draftGovernmentAmounts[booking.id] || 0);
    const isDirectPayment = booking.government_payment_status === 'CUSTOMER_DIRECT';
    if (isDirectPayment && (!Number.isFinite(directAmount) || directAmount <= 0 || directAmount > 100000)) { setError('Enter the exact official amount paid directly by the customer.'); return; }
    if (!reference || reference.length < 6) { setError('Enter the official receipt/reference (at least 6 characters).'); return; }
    if (!receipt) { setError('Attach the actual government department receipt (PDF, JPG or PNG, maximum 5 MB).'); return; }
    setSavingId(booking.id);
    setError('');
    try {
      const form = new FormData();
      form.append('bookingId', booking.id);
      form.append('governmentPaymentReference', reference);
      if (isDirectPayment) form.append('governmentFeePaidAmount', String(directAmount));
      form.append('receipt', receipt);
      const response = await fetch('/api/digital-seva/admin/government-deposit-evidence', {
        method: 'POST', credentials: 'same-origin', body: form
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.error || 'Could not securely record the government receipt.');
      setDraftGovernmentReferences((old) => ({ ...old, [booking.id]: '' }));
      setDraftGovernmentAmounts((old) => ({ ...old, [booking.id]: '' }));
      setDraftGovernmentEvidence((old) => ({ ...old, [booking.id]: null }));
      setPaymentMessage(`Official receipt evidence securely stored for ${booking.booking_reference}. The upload is recorded; the department payment itself is not independently verified by TANSHU ONLINE.`);
      await loadBookings();
    } catch (e: any) { setError(e?.message || 'Could not securely record the government receipt.'); }
    finally { setSavingId(''); }
  };

  const openGovernmentEvidence = async (booking: Booking) => {
    const tab = window.open('about:blank', '_blank');
    if (!tab) { setError('Please allow pop-ups to view the official receipt.'); return; }
    try {
      const response = await fetch(`/api/digital-seva/admin/government-deposit-evidence?bookingId=${encodeURIComponent(booking.id)}`, { credentials: 'same-origin', cache: 'no-store' });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success || !data.url) throw new Error(data.error || 'Could not open the stored official receipt.');
      tab.location.href = String(data.url);
    } catch (e: any) { tab.close(); setError(e?.message || 'Could not open the stored official receipt.'); }
  };

  const refreshCashfreeRefund = async (refundId: string) => {
    setError('');
    try {
      const response = await fetch('/api/digital-seva/admin', {
        method: 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'REFRESH_CASHFREE_REFUND', refundId })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.error || 'Could not refresh Cashfree refund status.');
      setPaymentMessage(`Cashfree refund ${refundId}: ${data.status}. Bank credit may take additional time.`);
      await loadBookings();
    } catch (e: any) { setError(e?.message || 'Could not refresh refund status.'); }
  };

  const requestCashfreeRefund = async (order: PaymentHistoryOrder) => {
    const remaining = Math.max(0, Number(order.amount) - (order.refunds || []).filter((item) => ['PENDING','SUCCESS','UNKNOWN'].includes(item.status)).reduce((sum, item) => sum + Number(item.amount || 0), 0));
    if (remaining <= 0) { setError('No refundable balance remains, or a previous refund needs reconciliation.'); return; }
    const entered = window.prompt(`Enter refund amount in INR (maximum ₹${remaining.toFixed(2)}). A refund request will be sent to Cashfree Sandbox/Live according to this Preview environment configuration.`, remaining.toFixed(2));
    if (entered === null) return;
    const amount = Number(entered);
    if (!Number.isFinite(amount) || amount <= 0 || Math.round(amount * 100) !== amount * 100 || amount > remaining) { setError('Enter a valid refund amount up to the remaining refundable balance.'); return; }
    const note = window.prompt('Refund note. For Cashfree Sandbox simulation only, enter exactly SUCCESS, FAILED or PENDING. Otherwise enter the actual refund reason.', 'TANSHU ONLINE Digital Seva customer refund');
    if (note === null) return;
    if (!window.confirm(`Confirm Cashfree refund request of ₹${amount.toFixed(2)} for order ${order.orderId}?`)) return;
    setPaymentMessage('');
    setError('');
    setPaymentSavingId(order.orderId);
    try {
      const response = await fetch('/api/digital-seva/admin', {
        method: 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'REQUEST_CASHFREE_REFUND', orderId: order.orderId, amount, note: note.trim() || 'TANSHU ONLINE Digital Seva customer refund' })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.error || `Refund status: ${data.status || 'not confirmed'}. Check Cashfree dashboard before retrying.`);
      setPaymentMessage(`Cashfree refund ${data.status}: ₹${amount.toFixed(2)} · Refund ID ${data.refundId}. This is a gateway status, not a bank-credit confirmation.`);
      await loadBookings();
    } catch (e: any) { setError(e?.message || 'Could not request Cashfree refund. Reconcile with Cashfree before retrying.'); }
    finally { setPaymentSavingId(''); }
  };

  const createPaymentLink = async (booking: Booking) => {
    const amount = Number(draftPaymentAmounts[booking.id] || 0);
    if (!Number.isFinite(amount) || amount < 1 || amount > 100000 || Math.round(amount * 100) !== amount * 100) {
      setError('Enter a valid service fee between ₹1 and ₹1,00,000 (up to 2 decimal places).');
      return;
    }
    setPaymentSavingId(booking.id);
    setError('');
    setPaymentMessage('');
    try {
      const response = await fetch('/api/digital-seva/admin/payment', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: booking.id, amount })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success || !data.linkUrl) throw new Error(data.error || 'Could not create Cashfree payment link.');
      await loadBookings();
      setPaymentMessage(`Payment link created for ${booking.booking_reference}. Copy it below and share it with the customer.`);
    } catch (e: any) {
      setError(e?.message || 'Could not create Cashfree payment link.');
    } finally { setPaymentSavingId(''); }
  };

  const copyPaymentLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setPaymentMessage('Payment link copied. You can now share it with the customer.');
    } catch {
      setError('Could not copy automatically. Open the payment link and copy it from the address bar.');
    }
  };

  const logout = async () => {
    await fetch('/api/admin/auth?action=logout', { method: 'POST', credentials: 'same-origin' }).catch(() => null);
    setAuthenticated(false);
    setBookings([]);
    setOrphanedPayments([]);
    setPaymentHistory([]);
  };

  const normalizeSearchText = (value: unknown) => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase('en-IN').replace(/[^\p{L}\p{N}@._+-]+/gu, ' ').replace(/\s+/g, ' ');
  const normalizeSearchPhone = (value: unknown) => String(value ?? '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
  const levenshteinWithin = (left: string, right: string, limit: number) => {
    if (Math.abs(left.length - right.length) > limit) return limit + 1;
    let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
    for (let i = 1; i <= left.length; i++) {
      const current = [i];
      let rowMin = i;
      for (let j = 1; j <= right.length; j++) {
        const cost = left[i - 1] === right[j - 1] ? 0 : 1;
        current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + cost);
        rowMin = Math.min(rowMin, current[j]);
      }
      if (rowMin > limit) return limit + 1;
      previous = current;
    }
    return previous[right.length];
  };
  const getBookingSearchValues = (booking: Booking): string[] => {
    const values: unknown[] = [booking.customer_name, booking.customer_phone, booking.customer_email, booking.booking_reference, booking.id, booking.service_id];
    const details = parseApplicationDetails(booking.application_details_json);
    const visit = (value: unknown) => {
      if (typeof value === 'string' || typeof value === 'number') values.push(String(value));
      else if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') Object.values(value as Record<string, unknown>).forEach(visit);
    };
    visit(details);
    return values.map((value) => String(value ?? '').trim()).filter(Boolean);
  };
  const isCloseSpelling = (left: string, right: string, limit: number) => {
    if (levenshteinWithin(left, right, limit) <= limit) return true;
    if (left.length === right.length) {
      for (let index = 0; index < left.length - 1; index++) {
        if (left[index] !== right[index] && left[index] === right[index + 1] && left[index + 1] === right[index]) {
          const swapped = left.slice(0, index) + left[index + 1] + left[index] + left.slice(index + 2);
          if (levenshteinWithin(swapped, right, limit) <= limit) return true;
        }
      }
    }
    return false;
  };
  const searchNeedle = normalizeSearchText(search);
  const searchDigits = normalizeSearchPhone(search);
  const searchMatchScore = (booking: Booking, query: string): number => {
    if (!query) return 0;
    const values = getBookingSearchValues(booking);
    const normalizedValues = values.map(normalizeSearchText);
    if (normalizedValues.some((value) => value.includes(query))) return 100;
    if (searchDigits.length >= 4 && values.some((value) => normalizeSearchPhone(value).includes(searchDigits))) return 95;
    const queryTokens = query.split(/\s+/).filter(Boolean);
    const candidateTokens = normalizedValues.flatMap((value) => value.split(/[\s@._+-]+/)).filter((token) => token.length >= 3);
    let score = 0;
    for (const token of queryTokens) {
      if (candidateTokens.some((candidate) => candidate.startsWith(token))) score += 20;
      else if (token.length >= 4) {
        const maxDistance = token.length >= 8 ? 2 : 1;
        if (candidateTokens.some((candidate) => isCloseSpelling(token, candidate, maxDistance))) score += 10;
        else return 0;
      } else if (!candidateTokens.some((candidate) => candidate.includes(token))) return 0;
    }
    return score;
  };
  const scoredSearchMatches = searchNeedle ? bookings.map((booking) => ({ booking, score: searchMatchScore(booking, searchNeedle) })).filter((item) => item.score > 0).sort((a, b) => b.score - a.score) : [];
  const searchSuggestions = !searchSubmitted && searchNeedle.length >= 2 ? scoredSearchMatches.slice(0, 6).map((item) => item.booking) : [];
  const exactSearchMatches = searchSubmitted ? scoredSearchMatches.map((item) => item.booking) : [];
  // Keep test/review submissions out of the real customer workflow.
  // These markers cover the admin-created test records used during review.
  const isTestRequest = (booking: Booking) => /test|testing|review|demo|sample/i.test([
    booking.requester_type, booking.application_for, booking.booking_reference,
    booking.customer_name, booking.customer_email
  ].filter(Boolean).join(' '));
  // New Requests are only freshly submitted applications awaiting operator review.
  // Keep every active request in the same New Requests list, including IN_REVIEW, IN_PROGRESS,
  // and COMPLETED items whose receipt has not yet been acknowledged with Done.
  const isNewRequest = (booking: Booking) => !isTestRequest(booking) && booking.status !== 'CANCELLED' && !booking.completion_confirmed_at;
  // Only move a request to the archive after the operator explicitly confirms delivery.
  const isCompletedRequest = (booking: Booking) => !isTestRequest(booking) && (booking.status === 'CANCELLED' || Boolean(booking.completion_confirmed_at));
  const testRequests = bookings.filter(isTestRequest);
  const newRequests = bookings.filter(isNewRequest);
  const completedRequests = bookings.filter(isCompletedRequest);
  const filtered = searchSubmitted
    ? exactSearchMatches
    : requestCategory === 'new' ? newRequests
    : requestCategory === 'completed' ? completedRequests
    : requestCategory === 'test' ? testRequests
    : [];

  if (checking) return <div className="dsa-shell"><p>Checking admin session…</p></div>;
  if (!authenticated) return <div className="dsa-shell"><div className="dsa-login"><a href="/digital-seva"><ArrowLeft size={16} /> Back to Digital Seva</a><span className="ds-kicker">RESTRICTED ADMIN AREA</span><h1>Digital Seva Admin</h1><p>Sign in with your existing TANSHU ONLINE administrator credentials.</p><form onSubmit={login}><label>Username<input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>{error && <p className="dsa-error" role="alert">{error}</p>}<button type="submit">Sign in securely</button></form></div></div>;

  return <div className="dsa-shell"><header className="dsa-header"><div>{media['logo.digital-seva.admin']?.imageUrl && <img src={media['logo.digital-seva.admin'].imageUrl} alt="Digital Seva Admin logo" style={{ width: 42, height: 42, objectFit: 'contain', background: '#fff', borderRadius: 8, padding: 3, marginBottom: 6 }} />}<span className="ds-kicker">TANSHU ONLINE • DIGITAL SEVA</span><h1><ClipboardList size={25} /> Booking Admin</h1><p><ShieldCheck size={15} /> Private administrator workspace</p></div><div className="dsa-header-actions"><button onClick={() => void loadBookings()} disabled={loading}><RefreshCw size={15} /> Refresh</button><button onClick={() => void logout()}><LogOut size={15} /> Sign out</button></div></header><form className="dsa-toolbar dsa-admin-search" onSubmit={(event) => { event.preventDefault(); setSearchSubmitted(true); setRequestCategory('search'); }}><label className="dsa-admin-search-field"><span className="sr-only">Search customer name, mobile, Gmail, application number or any submitted form detail</span><input autoComplete="off" aria-label="Search customer name, mobile, Gmail, application number or any submitted form detail" placeholder="Name, mobile, Gmail, application number or form detail… (typos supported)" value={search} onChange={(e) => { setSearch(e.target.value); setSearchSubmitted(false); if (requestCategory === 'search') setRequestCategory('new'); }} /></label><button type="submit" disabled={!search.trim()}>⌕ Search</button><button type="button" className="dsa-search-clear" onClick={() => { setSearch(''); setSearchSubmitted(false); setRequestCategory('new'); }}>Clear</button><span>{searchSubmitted ? filtered.length + ' matching form(s)' : bookings.length + ' total requests'}</span>{searchSuggestions.length > 0 && <div className="dsa-search-suggestions" role="listbox" aria-label="Matching customer forms">{searchSuggestions.map((booking) => <button type="button" role="option" key={booking.id} onClick={() => { setSearch(booking.booking_reference); setSearchSubmitted(true); setRequestCategory('search'); }}><strong>{booking.customer_name || 'Customer'}</strong><span>{booking.customer_phone} · {booking.customer_email || 'No Gmail recorded'}</span><small>{booking.booking_reference} · {(serviceNames.get(booking.service_id) || booking.service_id)} · {booking.status.replaceAll('_', ' ')}</small></button>)}</div>}</form><nav className="dsa-request-tabs" aria-label="Request categories"><button type="button" className={requestCategory === 'new' ? 'active' : ''} onClick={() => { setRequestCategory('new'); setSearchSubmitted(false); setSearch(''); }}><span>01</span> New Requests <b>{newRequests.length}</b></button><button type="button" className={requestCategory === 'completed' ? 'active' : ''} onClick={() => { setRequestCategory('completed'); setSearchSubmitted(false); setSearch(''); }}><span>02</span> Completed / Old Requests <b>{completedRequests.length}</b></button><button type="button" className={requestCategory === 'test' ? 'active' : ''} onClick={() => { setRequestCategory('test'); setSearchSubmitted(false); setSearch(''); }}><span>03</span> Test / Review Requests <b>{testRequests.length}</b></button></nav><details className="dsa-admin-payment-archive"><summary>Payment recovery &amp; history / भुगतान रिकॉर्ड ({orphanedPayments.length + paymentHistory.length})</summary>{orphanedPayments.length > 0 && <section className="dsa-payment-panel" style={{ marginBottom: 20, border: '1px solid #d97706' }}>
  <div className="dsa-payment-panel-heading"><strong>Paid but Booking Missing / भुगतान हुआ, बुकिंग बाकी ({orphanedPayments.length})</strong><small>These Cashfree orders are verified as PAID in the local checkout register but are not attached to a booking. No new payment is needed.</small></div>
  <div className="dsa-booking-list">{orphanedPayments.map((order) => <article className="dsa-booking-card" key={order.order_id}>
    <div className="dsa-booking-card-top"><strong>{order.order_id}</strong><span>{formatSlipTime(order.paid_at || order.created_at)} IST</span></div>
    <h2>{serviceNames.get(order.service_id) || order.service_id}</h2>
    <div className="dsa-customer-grid"><div><small>Payment reference / ऑर्डर नंबर</small><b>{order.order_id}</b></div>{order.customer_name && <div><small>Cashfree payer name</small><b>{order.customer_name}</b></div>}<div><small>Customer mobile</small><b>{order.customer_phone}</b></div>{order.customer_email && <div><small>Cashfree payer email</small><b>{order.customer_email}</b></div>}<div><small>Paid amount</small><b>₹{Number(order.amount).toFixed(2)} {order.currency}</b></div><div><small>Payment status</small><b>{order.status} · Booking not created</b></div></div>
    <div className="dsa-payment-link"><button type="button" onClick={() => { void navigator.clipboard.writeText(order.order_id).then(() => setCopiedRecoveryOrder(order.order_id)).catch(() => setError('Could not copy the payment reference.')); }}><Copy size={14} /> Copy payment / request reference</button>{copiedRecoveryOrder === order.order_id && <small>Copied / कॉपी हो गया</small>}</div>
    <p className="dsa-payment-policy-warning">Important: the checkout register does not contain the original application form, applicant name/email or uploaded PDF. This reference identifies the payment only; do not mark it as a completed booking until the customer application details are recovered.</p>
  </article>)}</div>
</section>}{paymentHistory.length > 0 && <section className="dsa-payment-panel" style={{ marginBottom: 20 }}>
  <div className="dsa-payment-panel-heading"><strong>Payment History / भुगतान इतिहास ({paymentHistory.length})</strong><small>Recent Cashfree checkout orders, including pending, failed attempts, expired orders and successful payments.</small></div>
  <div className="dsa-booking-list">{paymentHistory.map((order) => <article className="dsa-booking-card" key={order.orderId}>
    <div className="dsa-booking-card-top"><strong>{order.orderId}</strong><span>{formatSlipTime(order.paidAt || order.createdAt)} IST</span></div>
    <h2>{serviceNames.get(order.serviceId) || order.serviceId}</h2>
    <div className="dsa-customer-grid">
      <div><small>Customer mobile</small><b>{order.customerPhone || 'Not available'}</b></div>
      <div><small>Amount</small><b>₹{Number(order.amount).toFixed(2)} {order.currency}</b></div>
      <div><small>Order status</small><b>{order.status}</b></div>
      <div><small>Booking reference</small><b>{order.bookingReference || 'Not created'}</b></div>
    </div>
    {order.events.length > 0 ? <div className="dsa-detail-panel"><strong>Payment attempts / भुगतान प्रयास</strong>{order.events.map((event, index) => <p key={`${order.orderId}-${event.paymentId || index}`}><b>{event.paymentStatus}</b> · {event.eventType}{event.message ? ` — ${event.message}` : ''}{event.paymentId ? ` · Payment ID: ${event.paymentId}` : ''}<small> · {formatSlipTime(event.eventTime || order.createdAt)} IST</small></p>)}</div> : <p className="dsa-payment-policy-warning">No payment-attempt webhook has been recorded for this order yet. The order may still be awaiting payment or the gateway has not sent an attempt event.</p>}
    {(order.refunds || []).length > 0 && <div className="dsa-detail-panel"><strong>Refund history</strong>{order.refunds!.map((refund) => <p key={refund.refundId}><b>{refund.status}</b> · ₹{refund.amount.toFixed(2)} · {refund.refundId}{refund.cashfreeRefundId ? ` · Cashfree ID: ${refund.cashfreeRefundId}` : ''}<small> · {formatSlipTime(refund.createdAt)} IST</small>{!['SUCCESS','FAILED'].includes(refund.status) && <button type="button" onClick={() => void refreshCashfreeRefund(refund.refundId)}>Refresh from Cashfree</button>}</p>)}</div>}
    {['PAID','CLAIMED'].includes(order.status) && <div className="dsa-payment-link"><button type="button" onClick={() => void requestCashfreeRefund(order)} disabled={paymentSavingId === order.orderId}>{paymentSavingId === order.orderId ? 'Sending refund request…' : 'Request Cashfree refund'}</button><small>Only verified paid orders; refund amount is checked against the remaining balance. Reconcile any pending/unknown refund before retrying.</small></div>}
  </article>)}</div>
</section>}</details>{error && <p className="dsa-error" role="alert">{error}</p>}{paymentMessage && <p className="dsa-payment-message" role="status">{paymentMessage}</p>}{loading && <p>Loading booking requests…</p>}{!loading && filtered.length === 0 && <div className="dsa-empty"><ClipboardList size={30} /><h2>{searchSubmitted ? 'No matching customer form found' : requestCategory === 'new' ? 'No new requests' : requestCategory === 'completed' ? 'No completed / old requests' : 'No test / review requests'}</h2><p>{searchSubmitted ? 'Try another spelling, a few mobile digits, part of the Gmail address, an application number or any detail entered in the submitted form.' : 'Requests appear here according to their work status. Test/review entries are kept separate.'}</p></div>}{filtered.length > 0 && <div className="dsa-request-section-heading"><span>{searchSubmitted ? 'SEARCH RESULTS' : requestCategory === 'new' ? '01 · NEW REQUESTS' : requestCategory === 'completed' ? '03 · COMPLETED / OLD REQUESTS' : '04 · TEST / REVIEW REQUESTS'}</span><strong>{filtered.length} {searchSubmitted ? 'matching form(s)' : 'application(s)'}</strong></div>}<div className="dsa-booking-list">{filtered.map((booking, index) => <article className="dsa-booking-card" key={booking.id}><div className={`dsa-request-card-heading ${booking.status === 'COMPLETED' ? 'is-completed' : ''}`}><span>FORM {String(index + 1).padStart(2, '0')}</span><strong>{serviceNames.get(booking.service_id) || booking.service_id}</strong><small className={booking.status === 'COMPLETED' ? 'dsa-status-completed' : ''}>{booking.status === 'COMPLETED' ? 'COMPLETED' : booking.status.replaceAll('_', ' ')}</small></div><div className="dsa-booking-card-top"><strong>{booking.booking_reference}</strong><span>{new Date(booking.created_at + (booking.created_at.endsWith('Z') ? '' : 'Z')).toLocaleString()}</span></div><h2>{serviceNames.get(booking.service_id) || booking.service_id}</h2><div className="dsa-slip-action"><div><strong>Service request receipt</strong><small>Customer details, complete address and submitted documents</small></div><button type="button" onClick={() => downloadSlip(booking)}>Download / Print Service Request PDF · रसीद</button></div><div className="dsa-customer-grid"><div><small>Applicant / Customer</small><b>{booking.customer_name}</b></div><div><small>Applicant mobile</small><b>{booking.customer_phone}</b></div>{booking.customer_email && <div><small>Applicant email</small><b>{booking.customer_email}</b></div>}<div><small>Submitted by</small><b>{booking.requester_type || 'Legacy request'} · {booking.application_for || '—'}</b></div>{booking.operator_name && <div><small>Operator / Agent</small><b>{booking.operator_name} · {booking.operator_phone} · {booking.operator_email}</b></div>}{booking.centre_name && <div><small>Centre</small><b>{booking.centre_name} · {booking.centre_address}</b></div>}{booking.agency_name && <div><small>Agency</small><b>{booking.agency_name} · {booking.agency_address}</b></div>}</div><details className="dsa-application-details" open><summary>Service details &amp; selected documents / सेवा विवरण और चुने गए दस्तावेज़</summary><BookingApplicationDetails booking={booking} /></details><section className="dsa-documents"><h3>Customer documents ({(booking.documents || []).length})</h3>{(booking.documents || []).length === 0 ? <p>No files uploaded.</p> : <div className="dsa-document-list">{booking.documents!.map((document) => <div className="dsa-document-row" key={document.id}><div><b>{document.fileName}</b><small>{document.documentType} · {document.contentType} · {(document.sizeBytes / 1024 / 1024).toFixed(2)} MB</small></div><div><button type="button" onClick={() => void openDocument(document, false)} disabled={documentActionId === document.id}>View</button><button type="button" onClick={() => void openDocument(document, true)} disabled={documentActionId === document.id}>Download</button><button type="button" onClick={() => void openDocument(document, false)} disabled={documentActionId === document.id}>Print</button><button type="button" className="dsa-document-delete" onClick={() => void removeDocument(document)} disabled={documentActionId === document.id}>Delete</button></div></div>)}</div>}</section><div className="dsa-policy-audit"><span><b>Terms &amp; Conditions:</b> {booking.terms_accepted_at ? `Accepted / स्वीकार किया · ${formatSlipTime(booking.terms_accepted_at)} IST · ${booking.terms_policy_version || 'version missing'}` : 'Not recorded / दर्ज नहीं'}</span><span><b>Refund Policy:</b> {booking.refund_policy_accepted_at ? `Accepted / स्वीकार किया · ${formatSlipTime(booking.refund_policy_accepted_at)} IST · ${booking.refund_policy_version || 'version missing'}` : 'Not recorded'}</span></div><section className="dsa-payment-panel">
  <div className="dsa-payment-panel-heading"><strong>Payment &amp; Service Fee</strong><small>Review the request, set the final amount manually, then create a one-time Cashfree payment link.</small></div>
  <div className="dsa-payment-controls">
    <label>Final fee (₹)<input type="number" min="1" max="100000" step="0.01" inputMode="decimal" value={draftPaymentAmounts[booking.id] || ''} onChange={(e) => setDraftPaymentAmounts((old) => ({ ...old, [booking.id]: e.target.value }))} placeholder="Enter service fee" /></label>
    <button type="button" onClick={() => void createPaymentLink(booking)} disabled={paymentSavingId === booking.id || booking.payment_status === 'PAID' || !booking.consent_at || !booking.terms_accepted_at || booking.terms_policy_version !== 'terms-2026-11-14-v1' || !booking.refund_policy_accepted_at || booking.refund_policy_version !== 'refund-2026-11-14-v1'}>{paymentSavingId === booking.id ? 'Creating link…' : 'Create Cashfree Pay Link'}</button>{booking.payment_status === 'PAID' ? <small className="dsa-payment-policy-warning">This booking is already PAID. A new payment link is disabled.</small> : (!booking.consent_at || !booking.terms_accepted_at || booking.terms_policy_version !== 'terms-2026-11-14-v1' || !booking.refund_policy_accepted_at || booking.refund_policy_version !== 'refund-2026-11-14-v1') ? <small className="dsa-payment-policy-warning">Payment link locked: current Terms &amp; Conditions and Refund Policy consent must be recorded first.</small> : null}
  </div>
  <div className="dsa-payment-status"><span><b>Customer payment status:</b> {booking.payment_status || 'AWAITING PRICE'}</span>{booking.payment_amount != null && <span><b>Total collected:</b> ₹{Number(booking.payment_amount).toFixed(2)}</span>}{booking.payment_paid_at && <span><b>Customer paid at:</b> {formatSlipTime(booking.payment_paid_at)} IST</span>}</div>
  <div className="dsa-payment-status"><span><b>Official government/provider fee recorded (separate when direct):</b> ₹{Number(booking.government_fee || 0).toFixed(2)}</span><span><b>TANSHU ONLINE service fee:</b> ₹{Number(booking.tanshu_service_fee || 0).toFixed(2)}</span><span><b>Official fee payment status:</b> {booking.government_payment_status === 'CUSTOMER_DIRECT' ? 'CUSTOMER TO PAY DIRECTLY (NOT IN CASHFREE)' : booking.government_payment_status === 'CUSTOMER_DIRECT_PAID' ? 'PAID DIRECTLY — OFFICIAL RECEIPT RECORDED' : booking.government_payment_status || 'UNVERIFIED'}</span></div>
  {(booking.government_payment_status === 'CUSTOMER_DIRECT' || (Number(booking.government_fee || 0) > 0 && booking.government_payment_status !== 'PAID')) && booking.government_payment_status !== 'CUSTOMER_DIRECT_PAID'
    ? <div className="dsa-payment-link">{booking.government_payment_status === 'CUSTOMER_DIRECT' && <input aria-label="Official government fee amount paid directly" type="number" min="0.01" max="100000" step="0.01" placeholder="Official fee paid directly (₹)" value={draftGovernmentAmounts[booking.id] || ''} onChange={(e) => setDraftGovernmentAmounts((old) => ({ ...old, [booking.id]: e.target.value }))} />}<input aria-label="Official government payment receipt reference" placeholder="Official receipt / transaction reference" minLength={6} maxLength={120} value={draftGovernmentReferences[booking.id] || ''} onChange={(e) => setDraftGovernmentReferences((old) => ({ ...old, [booking.id]: e.target.value }))} /><input aria-label="Upload official government receipt" type="file" accept="application/pdf,image/jpeg,image/png" onChange={(e) => setDraftGovernmentEvidence((old) => ({ ...old, [booking.id]: e.target.files?.[0] || null }))} /><button type="button" onClick={() => void markGovernmentFeePaid(booking)} disabled={savingId === booking.id || booking.payment_status !== 'PAID' || !draftGovernmentEvidence[booking.id]}>Upload official receipt &amp; record direct payment / deposit</button><small>{booking.payment_status !== 'PAID' ? 'Customer payment must be confirmed first.' : 'Required: genuine department receipt (PDF/JPG/PNG, max 5 MB) plus its official reference. Stored privately; upload records operator evidence, it does not independently verify the department payment.'}</small></div>
    : booking.government_evidence_id ? <div className="dsa-payment-status"><span><b>Official payment reference:</b> {booking.government_payment_reference || 'Recorded'}</span>{booking.government_paid_at && <span><b>Evidence uploaded:</b> {formatSlipTime(booking.government_paid_at)} IST</span>}<button type="button" onClick={() => void openGovernmentEvidence(booking)}>View official receipt evidence</button></div> : <div className="dsa-payment-policy-warning">Legacy reference-only record. No receipt evidence is on file; re-upload the official receipt to verify the record.</div>} 
  {booking.payment_link_url && <div className="dsa-payment-link"><a href={booking.payment_link_url} target="_blank" rel="noreferrer">Open payment link</a><button type="button" onClick={() => void copyPaymentLink(String(booking.payment_link_url))}>Copy link to share</button></div>}
</section><div className="dsa-status-row dsa-completion-controls"><label>Status<select disabled={booking.status === 'COMPLETED' || Boolean(booking.completion_confirmed_at)} value={draftStatuses[booking.id] || booking.status} onChange={(e) => setDraftStatuses((old) => ({ ...old, [booking.id]: e.target.value as BookingStatus }))}>{STATUS_OPTIONS.map((status) => <option value={status} key={status}>{status.replaceAll('_', ' ')}</option>)}</select></label>{(draftStatuses[booking.id] || booking.status) === 'COMPLETED' ? <><label>Work completion date<input type="date" value={draftCompletionDates[booking.id] || ''} onChange={(e) => setDraftCompletionDates((old) => ({ ...old, [booking.id]: e.target.value }))} /></label><label>Work completion time<input type="time" value={draftCompletionTimes[booking.id] || ''} onChange={(e) => setDraftCompletionTimes((old) => ({ ...old, [booking.id]: e.target.value }))} /></label><label className="dsa-completion-file">Completed customer document (PDF / JPG / PNG)<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => setDraftCompletionFiles((old) => ({ ...old, [booking.id]: e.target.files?.[0] || null }))} /><small>{draftCompletionFiles[booking.id]?.name || draftCompletionFileNames[booking.id] || 'Choose the final slip / document you are sending to the customer'}</small></label></> : null}<button onClick={() => void updateStatus(booking)} disabled={savingId === booking.id || Boolean(booking.completion_confirmed_at)}>{savingId === booking.id ? 'Saving…' : 'Save & Update'}</button>{booking.status === 'COMPLETED' && booking.completion_document_id && !booking.completion_confirmed_at && <><button type="button" className="dsa-completion-download" onClick={() => void openCompletionReceipt(booking)}>Open / Download Completion Receipt PDF</button><small className="dsa-completion-next-step">Download the PDF, send the completed document to the customer on WhatsApp, then click Done.</small><button type="button" className="dsa-completion-done" onClick={() => void markCompletionDone(booking)} disabled={savingId === booking.id}>{savingId === booking.id ? 'Saving…' : 'Done – Move to Old Requests'}</button></>}</div></article>)}</div><footer className="dsa-footer"><a href="/digital-seva">← Back to Digital Seva</a><span>Booking records are private. Do not share customer contact details.</span></footer></div>;
}

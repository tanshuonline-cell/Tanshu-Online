import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react';
import type { SevaService } from './serviceCatalog';
import { SEVA_SERVICES } from './serviceCatalog';
import { getServiceFeeDisclosure } from './serviceFeeRegistry';
import { getAutoPaymentQuote } from './autoPaymentPricing';
import BookingPolicyConsent, { TERMS_POLICY_VERSION, REFUND_POLICY_VERSION } from './BookingPolicyConsent';

declare global {
  interface Window {
    Cashfree?: (options: { mode: 'sandbox' | 'production' }) => {
      checkout: (options: { paymentSessionId: string; redirectTarget: '_modal' }) => Promise<any>;
    };
  }
}

function normalizeIndianMobile(value: string): string {
  const digits = value.replace(/\D/g, '');
  return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
}

async function loadCashfreeSdk(): Promise<void> {
  if (window.Cashfree) return;
  await new Promise<void>((resolve, reject) => {
    const source = 'https://sdk.cashfree.com/js/v3/cashfree.js';
    let script = document.querySelector<HTMLScriptElement>(`script[src="${source}"]`);
    const created = !script;
    if (!script) script = document.createElement('script');
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener('error', () => reject(new Error('Cashfree Checkout could not be loaded. Please check your connection and retry.')), { once: true });
    if (created) { script.src = source; script.async = true; document.head.appendChild(script); }
  });
  if (!window.Cashfree) throw new Error('Cashfree Checkout did not initialise. Please retry.');
}

export interface PrepaidDigitalSevaPayment {
  orderId: string;
  customerName: string;
  customerNameHindi?: string;
  quickRequest?: boolean;
  quickTaskKey?: string;
  quickTaskLabel?: string;
  customerPhone: string;
  customerEmail: string;
  consent: boolean;
  termsAccepted: boolean;
  termsAcceptedAt: string;
  refundPolicyAccepted: boolean;
  refundAcceptedAt: string;
  termsPolicyVersion: string;
  refundPolicyVersion: string;
}

export interface RecoveredDigitalSevaCheckout {
  orderId: string;
  serviceId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
}
interface Props {
  language: 'en' | 'hi';
  recoveredCheckout?: RecoveredDigitalSevaCheckout | null;
  onClose: () => void;
  initialServiceId?: string;
  serviceScope?: 'aadhaar-pan';
  quickRequest?: boolean;
  quickTaskKey?: string;
  quickTaskLabel?: string;
  onPaid: (service: SevaService, payment: PrepaidDigitalSevaPayment) => void;
}

export default function DigitalSevaPayNow({ language, onClose, initialServiceId, serviceScope, quickRequest = false, quickTaskKey, quickTaskLabel, recoveredCheckout, onPaid }: Props) {
  const hi = language === 'hi';
  const [selectedId, setSelectedId] = useState(initialServiceId || (serviceScope === 'aadhaar-pan' ? 'aadhaar-address-doc' : 'pan-new'));
  const [name, setName] = useState('');
  const [nameHindi, setNameHindi] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [contactConsent, setContactConsent] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [refundAccepted, setRefundAccepted] = useState(false);
  const [termsAcceptedAt, setTermsAcceptedAt] = useState('');
  const [refundAcceptedAt, setRefundAcceptedAt] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [pendingOrderId, setPendingOrderId] = useState('');
  const [cashfreeMode, setCashfreeMode] = useState<'sandbox' | 'production'>('sandbox');
  const [draftReady, setDraftReady] = useState(false);

  const selected = useMemo(() => SEVA_SERVICES.find((service) => service.id === selectedId) || null, [selectedId]);
  const quickTaskDisplayLabel = (quickTaskLabel || '').split(' / ')[hi ? 1 : 0]?.trim() || quickTaskLabel || '';
  const quote = selected ? getAutoPaymentQuote(selected) : null;
  const disclosure = selected ? getServiceFeeDisclosure(selected) : null;
  const QUICK_AADHAAR_PAN_IDS = ['aadhaar-address-doc', 'aadhaar-co', 'aadhaar-lost', 'aadhaar-download', 'pan-correction', 'pan-photo-signature', 'certificate-income', 'certificate-caste', 'certificate-residence', 'state-income-certificate', 'state-caste-certificate', 'state-residence-certificate', 'state-ration-card', 'state-certificate-complex'];
  const enabledServices = serviceScope === 'aadhaar-pan' ? SEVA_SERVICES.filter((service) => QUICK_AADHAAR_PAN_IDS.includes(service.id)) : SEVA_SERVICES;

  useEffect(() => {
    if (recoveredCheckout) {
      const recoveredService = enabledServices.find((service) => service.id === recoveredCheckout.serviceId);
      if (recoveredService) {
        setSelectedId(recoveredService.id);
        setName(recoveredCheckout.customerName);
        setPhone(recoveredCheckout.customerPhone);
        setEmail(recoveredCheckout.customerEmail);
        setPendingOrderId(recoveredCheckout.orderId);
        setContactConsent(true);
        // Require the customer to review and accept the current policy versions again.
        setTermsAccepted(false);
        setRefundAccepted(false);
        setTermsAcceptedAt('');
        setRefundAcceptedAt('');
      }
      setDraftReady(true);
      return;
    }
    try {
      const draftRaw = window.localStorage.getItem('tanshu-ds-quick-checkout-draft-v1');
      if (draftRaw) {
        const draft = JSON.parse(draftRaw) as { serviceId?: string; name?: string; nameHindi?: string; phone?: string; email?: string; contactConsent?: boolean; termsAccepted?: boolean; refundAccepted?: boolean; termsAcceptedAt?: string; refundAcceptedAt?: string };
        if (draft.serviceId && (!initialServiceId || draft.serviceId === initialServiceId) && enabledServices.some((service) => service.id === draft.serviceId)) {
          setSelectedId(draft.serviceId); setName(draft.name || ''); setNameHindi(draft.nameHindi || ''); setPhone(draft.phone || ''); setEmail(draft.email || '');
          setContactConsent(Boolean(draft.contactConsent)); setTermsAccepted(Boolean(draft.termsAccepted)); setRefundAccepted(Boolean(draft.refundAccepted));
          setTermsAcceptedAt(draft.termsAcceptedAt || ''); setRefundAcceptedAt(draft.refundAcceptedAt || '');
        }
      }
      const saved = window.localStorage.getItem('tanshu-ds-pending-checkout-v1') || window.sessionStorage.getItem('tanshu-ds-pending-checkout-v1');
      setDraftReady(true);
      if (!saved) return;
      const data = JSON.parse(saved) as { orderId?: string; serviceId?: string; name?: string; nameHindi?: string; phone?: string; email?: string; termsAcceptedAt?: string; refundAcceptedAt?: string; termsPolicyVersion?: string; refundPolicyVersion?: string };
      if (!data.orderId || !data.serviceId || !enabledServices.some((service) => service.id === data.serviceId)) return;
      if (initialServiceId && data.serviceId !== initialServiceId) return;
      setSelectedId(data.serviceId);
      setName(data.name || '');
      setNameHindi(data.nameHindi || '');
      setPhone(data.phone || '');
      setEmail(data.email || '');
      setPendingOrderId(data.orderId);
      setContactConsent(true);
      const currentPolicyVersions = data.termsPolicyVersion === TERMS_POLICY_VERSION && data.refundPolicyVersion === REFUND_POLICY_VERSION;
      setTermsAccepted(currentPolicyVersions);
      setRefundAccepted(currentPolicyVersions);
      setTermsAcceptedAt(currentPolicyVersions ? (data.termsAcceptedAt || new Date().toISOString()) : '');
      setRefundAcceptedAt(currentPolicyVersions ? (data.refundAcceptedAt || new Date().toISOString()) : '');
    } catch { /* invalid recovery data is ignored */ }
  }, [recoveredCheckout]);

  useEffect(() => {
    if (!draftReady) return;
    try {
      window.localStorage.setItem('tanshu-ds-quick-checkout-draft-v1', JSON.stringify({ serviceId: selectedId, name, nameHindi, phone, email, contactConsent, termsAccepted, refundAccepted, termsAcceptedAt, refundAcceptedAt }));
    } catch { /* draft recovery is best-effort when browser storage is unavailable */ }
  }, [draftReady, selectedId, name, nameHindi, phone, email, contactConsent, termsAccepted, refundAccepted, termsAcceptedAt, refundAcceptedAt]);

  const verifyAndContinue = async (orderId: string) => {
    if (!termsAccepted || !refundAccepted) throw new Error(hi ? 'भुगतान आगे बढ़ाने से पहले अपडेटेड Terms & Conditions और Refund Policy पढ़कर दोनों बॉक्स टिक करें।' : 'Before continuing, read the updated Terms & Conditions and Refund Policy and accept both checkboxes.');
    const response = await fetch('/api/digital-seva/verify-checkout', {
      method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success || !data.paid) {
      throw new Error(data.error || (hi ? 'भुगतान अभी Cashfree से पुष्टि नहीं हुआ है। दोबारा भुगतान न करें; कुछ देर बाद जाँचें।' : 'Cashfree has not confirmed this payment yet. Do not pay again; check again shortly.'));
    }
    if (!selected || data.serviceId !== selected.id) throw new Error('The verified payment does not match the selected service.');
    const payment: PrepaidDigitalSevaPayment = {
      orderId,
      customerName: name.trim(),
      customerNameHindi: nameHindi.trim(),
      quickRequest,
      quickTaskKey: quickRequest ? quickTaskKey : undefined,
      quickTaskLabel: quickRequest ? quickTaskLabel : undefined,
      customerPhone: normalizeIndianMobile(phone),
      customerEmail: email.trim(),
      consent: true,
      termsAccepted: true,
      termsAcceptedAt: termsAcceptedAt || new Date().toISOString(),
      refundPolicyAccepted: true,
      refundAcceptedAt: refundAcceptedAt || new Date().toISOString(),
      termsPolicyVersion: TERMS_POLICY_VERSION,
      refundPolicyVersion: REFUND_POLICY_VERSION
    };
    const paidMarker = JSON.stringify({ serviceId: selected.id, payment, quickRequest });
    try {
      window.localStorage.setItem('tanshu-ds-paid-checkout-v1', paidMarker);
      window.sessionStorage.setItem('tanshu-ds-paid-checkout-v1', paidMarker);
      window.localStorage.removeItem('tanshu-ds-pending-checkout-v1');
      window.sessionStorage.removeItem('tanshu-ds-pending-checkout-v1');
    } catch { /* the verified payment remains in memory for this session */ }
    onPaid(selected, payment);
  };

  const pay = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!selected || !quote) {
      setError(hi ? 'इस सेवा का निश्चित ऑनलाइन शुल्क अभी सक्रिय नहीं है।' : 'A fixed online price is not enabled for this service yet.');
      return;
    }
    if (!name.trim()) { setError(hi ? 'English नाम खाली है। कृपया अपना नाम English में लिखें।' : 'Your English name is missing. Enter your name in English.'); return; }
    if (!/^[\p{L}\p{M} .'-]{2,100}$/u.test(name.trim())) { setError(hi ? 'English नाम में केवल अक्षर, स्पेस, हाइफ़न या apostrophe इस्तेमाल करें।' : 'The English name contains unsupported characters. Use letters, spaces, hyphens or apostrophes only.'); return; }
    if (quickRequest && nameHindi.trim().length < 2) { setError(hi ? 'हिंदी नाम खाली या अधूरा है। कृपया अपना नाम हिंदी में लिखें।' : 'Your Hindi name is missing or too short. Enter your name in Hindi.'); return; }
    const normalizedPhone = normalizeIndianMobile(phone);
    if (!/^\d{10}$/.test(normalizedPhone)) { setError(hi ? 'मोबाइल नंबर में 10 अंक होने चाहिए। यदि +91 लगाया है, तो +91 के बाद के 10 अंक दर्ज करें।' : 'Mobile number must contain exactly 10 digits. If you included +91, enter the 10 digits after the country code.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.trim().length > 120) { setError(hi ? 'ईमेल पता सही नहीं है। उदाहरण: name@example.com' : 'Email address is invalid. Use a format such as name@example.com.'); return; }
    if (!contactConsent || !termsAccepted || !refundAccepted) {
      setError(hi ? 'आगे बढ़ने से पहले संपर्क सहमति, नियम और रिफंड नीति स्वीकार करें।' : 'Accept the contact consent, Terms & Conditions and Refund Policy before continuing.');
      return;
    }
    setBusy(true);
    try {
      let orderId = pendingOrderId;
      let checkoutMode: 'sandbox' | 'production' = cashfreeMode;
      if (!orderId) {
        const idempotencyKey = window.crypto.randomUUID();
        const response = await fetch('/api/digital-seva/checkout', {
          method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            serviceId: selected.id, customerName: name.trim(), customerPhone: normalizeIndianMobile(phone),
            customerEmail: email.trim(), idempotencyKey, quickTaskLabel: quickRequest ? quickTaskLabel : '', consent: contactConsent,
            termsAccepted, termsPolicyVersion: TERMS_POLICY_VERSION,
            refundPolicyAccepted: refundAccepted, refundPolicyVersion: REFUND_POLICY_VERSION
          })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.success || !data.orderId || !data.paymentSessionId) throw new Error(data.error || 'Could not prepare secure payment.');
        orderId = String(data.orderId);
        setPendingOrderId(orderId);
        checkoutMode = data.cashfreeMode === 'production' ? 'production' : 'sandbox';
        setCashfreeMode(checkoutMode);
        const pendingMarker = JSON.stringify({
          orderId, serviceId: selected.id, name: name.trim(), nameHindi: nameHindi.trim(),
          phone, email: email.trim(), quickRequest, quickTaskKey, quickTaskLabel,
          termsAcceptedAt, refundAcceptedAt, termsPolicyVersion: TERMS_POLICY_VERSION,
          refundPolicyVersion: REFUND_POLICY_VERSION
        });
        try {
          window.localStorage.setItem('tanshu-ds-pending-checkout-v1', pendingMarker);
          window.sessionStorage.setItem('tanshu-ds-pending-checkout-v1', pendingMarker);
        } catch { /* preserve the in-memory checkout if browser storage is unavailable */ }
      }
      await loadCashfreeSdk();
      const sessionResponse = await fetch('/api/digital-seva/checkout', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceId: selected.id, customerName: name.trim(), customerPhone: normalizeIndianMobile(phone), customerEmail: email.trim(), quickTaskLabel: quickRequest ? quickTaskLabel : '', idempotencyKey: orderId.replace(/^ds_/, '').replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5'), consent: contactConsent, termsAccepted, termsPolicyVersion: TERMS_POLICY_VERSION, refundPolicyAccepted: refundAccepted, refundPolicyVersion: REFUND_POLICY_VERSION })
      });
      const session = await sessionResponse.json().catch(() => ({}));
      if (!sessionResponse.ok || !session.paymentSessionId) throw new Error(session.error || 'Could not restore the secure payment session. Please use payment recovery before retrying.');
      checkoutMode = session.cashfreeMode === 'production' ? 'production' : 'sandbox';
      setCashfreeMode(checkoutMode);
      const checkout = window.Cashfree!({ mode: checkoutMode });
      const result = await checkout.checkout({ paymentSessionId: String(session.paymentSessionId), redirectTarget: '_modal' });
      if (result?.error) {
        setError(result.error.message || (hi ? 'भुगतान पूरा नहीं हुआ। यदि राशि कट गई है तो दोबारा भुगतान न करें; भुगतान जाँचें।' : 'Payment was not completed. If money was deducted, do not pay again; check payment status.'));
        return;
      }
      await verifyAndContinue(orderId);
    } catch (e: any) {
      setError(e?.message || (hi ? 'भुगतान की पुष्टि नहीं हो सकी। दोबारा भुगतान करने से पहले स्थिति जाँचें।' : 'Payment could not be confirmed. Check its status before trying again.'));
    } finally { setBusy(false); }
  };

  return (
    <div className="ds-modal-backdrop" role="presentation" onClick={onClose}>
      <section className="ds-detail-modal ds-paynow-modal" role="dialog" aria-modal="true" aria-label={hi ? 'अभी भुगतान करें' : 'Pay Now'} onClick={(event) => event.stopPropagation()}>
        <button className="ds-modal-close" type="button" onClick={onClose} aria-label="Close">×</button>
        <span className="ds-kicker">{hi ? 'एक सुरक्षित भुगतान केंद्र' : 'ONE SECURE PAYMENT CENTER'}</span>
        <h2>{hi ? 'अपनी सर्विस चुनें और भुगतान करें' : 'Choose your service and pay'}</h2>
        <p>{quickRequest ? (hi ? 'चुनी गई सर्विस की पुष्टि करें, अपना नाम और संपर्क विवरण भरें, फिर दोनों नीतियाँ स्वीकार करके भुगतान करें। सफल भुगतान के बाद सेवा अनुरोध रसीद अपने-आप बनेगी।' : 'Review the selected service, enter your name and contact details, accept both policies, and pay. A service-request receipt is created automatically after verified payment.') : (hi ? 'एक बार में एक सर्विस चुनें। भुगतान सफल होने पर उसी सर्विस का आवेदन फॉर्म खुलेगा।' : 'Choose one service per payment. Its application form opens after Cashfree confirms payment.')}</p>
        <form onSubmit={(event) => void pay(event)}>
          {quickRequest ? (
            <div className="ds-paynow-field">
              <span>{hi ? 'आपकी चुनी हुई सेवा' : 'Select your service'}</span>
              <div className="ds-booking-fee-summary">
                <strong>{quickRequest && quickTaskLabel ? quickTaskDisplayLabel : (hi ? (selected?.hindi || selected?.name) : (selected?.name || selectedId))}</strong>
                {quickRequest && <p className="ds-booking-help">{hi ? 'आपने Document सूची में यही सेवा चुनी है।' : 'This is the exact service selected in the Document list.'}</p>}
              </div>
            </div>
          ) : (
            <label className="ds-paynow-field">{hi ? 'अपनी सर्विस चुनें' : 'Select your service'}
              <select value={selectedId} disabled={Boolean(pendingOrderId)} onChange={(event) => { setSelectedId(event.target.value); setError(''); }}>
                {enabledServices.map((service) => <option key={service.id} value={service.id}>{hi ? service.hindi : service.name}{getAutoPaymentQuote(service) ? '' : (hi ? ' — शुल्क पुष्टि बाकी' : ' — quote required')}</option>)}
              </select>
            </label>
          )}
          {selected && disclosure && <div className="ds-booking-fee-summary">
            <strong>{quickRequest && quickTaskLabel ? quickTaskDisplayLabel : (hi ? selected.hindi : selected.name)}</strong>
            {quickRequest && quickTaskLabel && <p className="ds-booking-help">{hi ? 'Document सूची से चुनी गई सेवा और राज्य का यही रूट लागू होगा।' : 'The selected Document service and state route will be used for this request.'}</p>}
            <p><b>{quote && quote.governmentFee > 0 ? (hi ? 'सरकारी / प्रदाता शुल्क (Cashfree में शामिल):' : 'Government / provider fee (included in Cashfree):') : (hi ? 'सरकारी / प्रदाता शुल्क (Cashfree में शामिल नहीं):' : 'Government / provider fee (not included in Cashfree):')}</b> {quote && quote.governmentFee > 0 ? `₹${quote.governmentFee} — ${hi ? 'TANSHU ONLINE द्वारा लेकर संबंधित विभाग/प्रदाता में जमा किया जाएगा' : 'collected by TANSHU ONLINE and deposited with the relevant department/provider'}` : disclosure.governmentFee}</p>
            <p><b>{hi ? 'TANSHU ONLINE सेवा शुल्क:' : 'TANSHU ONLINE service fee:'}</b> {quote ? `₹${quote.tanshuFee}` : disclosure.serviceFee}</p>
            {quote ? <p className="ds-paynow-total"><b>{quote.governmentFee > 0 ? (hi ? 'TANSHU ONLINE को कुल भुगतान (सरकारी + सेवा शुल्क):' : 'Total payment to TANSHU ONLINE (government + service fee):') : (hi ? 'Cashfree में TANSHU ONLINE सेवा शुल्क:' : 'Cashfree payment (TANSHU ONLINE service fee only):')} ₹{quote.totalAmount}</b></p> : <p className="ds-booking-help">{hi ? 'इस सेवा का सरकारी शुल्क अभी सत्यापित नहीं है। सही सरकारी शुल्क जोड़कर कुल रकम तय होने के बाद ही भुगतान खुलेगा।' : 'The official fee for this route is not yet verified. Payment stays disabled until the exact government charge is confirmed and added to the total.'}</p>}
            {quote?.note && <p>{quote.note}</p>}
            {quote && <p className="ds-important-note">{quote.governmentFee > 0 ? (hi ? 'Cashfree में सरकारी/प्रदाता शुल्क और TANSHU ONLINE सेवा शुल्क दोनों शामिल हैं।' : 'Cashfree includes both the government/provider fee and the TANSHU ONLINE service fee.') : (hi ? 'Cashfree में केवल TANSHU ONLINE सेवा शुल्क लिया जाएगा। कोई भी लागू सरकारी / प्रदाता / डॉक्यूमेंट शुल्क इसमें शामिल नहीं है; ग्राहक उसे संबंधित आधिकारिक पोर्टल या अधिकृत प्रदाता पर सीधे जमा करेगा। यदि वहाँ कोई शुल्क लागू नहीं है, तो अतिरिक्त भुगतान नहीं होगा।' : 'Cashfree collects only the TANSHU ONLINE service fee. Any applicable government / provider / document charge is excluded and must be paid directly by the customer to the official portal or authorised provider. If no official charge applies, no extra payment is due.')}</p>}
          </div>}
          <div className="ds-paynow-contact">
            <label>{hi ? 'आपका नाम (English)' : 'Your name (English)'}<input value={name} onChange={(event) => { setName(event.target.value); setError(''); }} autoComplete="name" required /></label>
            {quickRequest && <label>{hi ? 'आपका नाम (हिंदी)' : 'Your name (Hindi)'}<input value={nameHindi} onChange={(event) => { setNameHindi(event.target.value); setError(''); }} autoComplete="off" required /></label>}
            <label>{hi ? 'मोबाइल नंबर' : 'Mobile number'}<input value={phone} onChange={(event) => { setPhone(event.target.value); setError(''); }} inputMode="tel" autoComplete="tel" placeholder="9876543210" required /></label>
            <label>{hi ? 'ईमेल' : 'Email address'}<input type="email" value={email} onChange={(event) => { setEmail(event.target.value); setError(''); }} autoComplete="email" required /></label>
          </div>
          <BookingPolicyConsent language={language} termsAccepted={termsAccepted} refundAccepted={refundAccepted} onTermsChange={(value) => { setTermsAccepted(value); setContactConsent(value); if (value) setTermsAcceptedAt(new Date().toISOString()); }} onRefundChange={(value) => { setRefundAccepted(value); if (value) setRefundAcceptedAt(new Date().toISOString()); }} />
          {quickRequest && <p className="ds-booking-help">{hi ? 'दोनों नीतियों को पढ़कर स्वीकार करने के बाद ही भुगतान / UPI QR का विकल्प खुलेगा।' : 'The payment / UPI QR option unlocks only after both policies are read and accepted.'}</p>}
          {error && <p className="ds-booking-error" role="alert">{error}</p>}
          {pendingOrderId && <p className="ds-booking-help">{hi ? 'यदि भुगतान हो चुका है तो “भुगतान जाँचें” दबाएँ। दोबारा भुगतान न करें।' : 'If you already completed payment, check it before attempting another payment.'}</p>}
          <div className="ds-modal-actions">
            <button className="ds-modal-book" type="submit" disabled={busy || !quote || (quickRequest && (!contactConsent || !termsAccepted || !refundAccepted))}>{busy ? (hi ? 'कृपया प्रतीक्षा करें…' : 'Please wait…') : <>{hi ? 'Pay Now' : 'Pay Now'} <CreditCard size={16} /></>}</button>
            {pendingOrderId && <button className="ds-modal-done" type="button" disabled={busy} onClick={() => void verifyAndContinue(pendingOrderId)}><CheckCircle2 size={15} /> {hi ? 'भुगतान जाँचें' : 'Check payment'}</button>}
            <button className="ds-modal-done" type="button" onClick={onClose}>{hi ? 'बंद करें' : 'Close'}</button>
          </div>
          <p className="ds-booking-help"><ShieldCheck size={14} /> {hi ? 'कोई ऑटो-डिडक्शन नहीं। ग्राहक खुद Cashfree पर भुगतान करता है।' : 'No automatic deduction. The customer manually approves payment in Cashfree.'}</p>
        </form>
      </section>
    </div>
  );
}

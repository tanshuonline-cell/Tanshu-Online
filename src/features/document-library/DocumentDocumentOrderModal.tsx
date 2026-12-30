import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, CreditCard, MessageCircle, RefreshCw, X } from 'lucide-react';

type Props = {
  guideId: string;
  guideTitle: string;
  documentId: string;
  documentTitle: string;
  hindiDocumentTitle: string;
  isHindi: boolean;
  orderType: 'DEMO' | 'CUSTOM_ASSISTANCE';
  initialOrderId?: string;
  onClose: () => void;
};

export const DocumentDocumentOrderModal: React.FC<Props> = ({ guideId, guideTitle, documentId, documentTitle, hindiDocumentTitle, isHindi, orderType, initialOrderId = '', onClose }) => {
  const amount = orderType === 'DEMO' ? 10 : 149;
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [terms, setTerms] = useState(false);
  const [refund, setRefund] = useState(false);
  const [purpose, setPurpose] = useState(false);
  const [feeDisclosureAccepted, setFeeDisclosureAccepted] = useState(false);
  const [orderId, setOrderId] = useState(initialOrderId);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [paid, setPaid] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const validPhone = phone.replace(/\D/g, '').slice(-10);

  const openWhatsApp = (url: string) => {
    setWhatsappUrl(url);
    // Navigate the current tab only after server-side Cashfree verification; no blank WhatsApp tab.
    window.location.assign(url);
    setPaid(true);
    setMessage('Payment verified. WhatsApp में आपका order message तैयार है।');
  };

  const verifyAndContinue = async (id: string, restore = false) => {
    const response = await fetch(restore ? '/api/document-guide/document-restore-payment' : '/api/document-guide/document-verify-payment', {
      method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: id, customerName: name.trim(), customerPhone: validPhone }),
    });
    const data = await response.json();
    if (!response.ok || !data.success || !data.paid || !data.whatsappUrl) throw new Error(data.error || 'Cashfree payment is not confirmed. WhatsApp remains locked.');
    setOrderId(id);
    openWhatsApp(data.whatsappUrl);
  };

  const launchCashfree = (sessionId: string, id: string, environment: 'PRODUCTION' | 'SANDBOX') => {
    const start = async () => {
      const sdk = (window as any).Cashfree?.({ mode: environment === 'PRODUCTION' ? 'production' : 'sandbox' });
      if (!sdk) { setBusy(false); setError('Cashfree checkout load नहीं हुआ। Order सुरक्षित है; Restore Payment से जाँचें।'); return; }
      try {
        // Popup checkout keeps this page alive so its promise can trigger server verification
        // and then navigate the user-gesture-reserved tab to WhatsApp.
        const result = await sdk.checkout({ paymentSessionId: sessionId, redirectTarget: '_modal' });
        if (result?.redirect) {
          
          setBusy(false);
          setError('Cashfree ने सुरक्षित redirect fallback लिया है। वापस आने पर इसी order को Restore Payment से जाँचें; दोबारा भुगतान न करें।');
          return;
        }
        // paymentDetails means an attempt completed, not necessarily a successful payment.
        // Always ask our server to verify the exact order with Cashfree before WhatsApp.
        await verifyAndContinue(id);
      } catch (e: any) {
        // A checkout error/close can race with a successful authorization; check Cashfree
        // once before showing recovery, and never unlock WhatsApp from the browser result.
        try { await verifyAndContinue(id); }
        catch (verifyError: any) {
          
          setError(verifyError?.message || e?.message || 'Payment verification pending है। Restore Payment से दोबारा जाँचें।');
        }
      } finally { setBusy(false); }
    };
    const idScript = 'cashfree-js-sdk-v3';
    let script = document.getElementById(idScript) as HTMLScriptElement | null;
    if ((window as any).Cashfree) { void start(); return; }
    if (!script) {
      script = document.createElement('script'); script.id = idScript; script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
      script.onload = () => { void start(); }; script.onerror = () => { setBusy(false); setError('Cashfree SDK लोड नहीं हुआ। Restore Payment से order जाँचें।'); };
      document.body.appendChild(script);
    } else {
      script.addEventListener('load', () => { void start(); }, { once: true });
      script.addEventListener('error', () => { setBusy(false); setError('Cashfree SDK लोड नहीं हुआ।'); }, { once: true });
    }
  };

  const startPurchase = async (event: React.FormEvent) => {
    event.preventDefault(); setError('');
    if (name.trim().length < 2 || validPhone.length !== 10 || !terms || !refund || !purpose || (orderType === 'CUSTOM_ASSISTANCE' && !feeDisclosureAccepted)) {
      setError(orderType === 'CUSTOM_ASSISTANCE' ? 'नाम, मोबाइल और सभी सेवा-शुल्क संबंधी घोषणाएँ स्वीकार करना जरूरी है।' : 'नाम, 10-digit मोबाइल और सभी declarations स्वीकार करना जरूरी है।'); return;
    }
    // Reserve a user-gesture tab now; navigate it to WhatsApp only after server verification.
    setBusy(true); setMessage('पुराने order और Cashfree payment status जाँचे जा रहे हैं…');
    try {
      const response = await fetch('/api/document-guide/document-create-order', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guideId, documentId, orderType, customerName: name.trim(), customerPhone: validPhone, customerEmail: email.trim() || undefined, informationalPurposeAccepted: purpose, termsAccepted: terms, refundPolicyAccepted: refund }),
      });
      const data = await response.json();
      if (data.orderId) setOrderId(data.orderId);
      if (!response.ok || !data.success) throw new Error(data.error || 'Order नहीं बन पाया।');
      setOrderId(data.orderId || '');
      if (data.alreadyPaid && data.whatsappUrl) { openWhatsApp(data.whatsappUrl); setBusy(false); return; }
      setMessage('Cashfree secure checkout खुल रहा है…');
      launchCashfree(data.paymentSessionId, data.orderId, data.environment === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX');
    } catch (e: any) {
      
      setBusy(false); setError(e?.message || 'Checkout शुरू नहीं हुआ।');
    }
  };

  const restorePayment = async () => {
    setError('');
    if (!orderId.trim() || name.trim().length < 2 || validPhone.length !== 10) { setError('Restore के लिए order reference, वही customer name और registered mobile number भरें।'); return; }
    setBusy(true); setMessage('Cashfree से पुराने order का payment फिर verify हो रहा है…');
    try { await verifyAndContinue(orderId.trim(), true); }
    catch (e: any) {
      
      setError(e?.message || 'Order restore नहीं हुआ।');
    } finally { setBusy(false); }
  };

  const title = isHindi ? (hindiDocumentTitle || documentTitle) : documentTitle;
  return <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Per-document checkout">
    <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-amber-200 bg-white shadow-2xl">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
        <div><p className="text-[10px] font-black tracking-[.16em] text-rose-700">TANSHU ONLINE · DOCUMENT ORDER</p><h2 className="mt-1 text-base font-black text-slate-950">{title}</h2></div>
        <button type="button" onClick={onClose} className="rounded-full border border-slate-200 p-2 text-slate-600" aria-label="Close"><X size={18}/></button>
      </div>
      <div className="space-y-4 p-5">
        {paid ? <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center"><CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600"/><h3 className="mt-2 text-sm font-black text-emerald-900">Cashfree payment verified</h3><p className="mt-1 text-xs leading-6 text-emerald-800">WhatsApp में order message खुल गया है। Tanshu Online टीम आगे आपसे संपर्क करेगी।</p><p className="mt-2 break-all text-[10px] text-emerald-800">Order: {orderId}</p><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#20c96b] px-4 py-2.5 text-xs font-black text-white"><MessageCircle size={15}/> WhatsApp खोलें</a><button type="button" onClick={onClose} className="mt-3 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-black text-white">Close</button></div> : <>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
            <div className="flex items-center justify-between gap-3"><div className="text-xs font-bold text-amber-950">{orderType === 'DEMO' ? 'सिर्फ नमूना देखना है · DEMO SAMPLE' : 'अपने नाम से तैयार करवाने में मदद'}</div><strong className="text-2xl font-black text-rose-700">₹{amount}</strong></div>
            {orderType === 'DEMO' ? <p className="mt-2 text-[11px] leading-5 text-amber-950">{isHindi ? '₹10 में केवल काल्पनिक जानकारी वाला DEMO / SAMPLE मिलेगा। यह सरकारी जारी दस्तावेज़/प्रमाणपत्र नहीं है और किसी आधिकारिक काम में उपयोग नहीं किया जा सकता।' : '₹10 provides a DEMO / SAMPLE using fictional information only. It is not a government-issued document or certificate and cannot be used for any official purpose.'}</p> : <div className="mt-3 space-y-2 text-[11px] leading-5 text-slate-800">{isHindi ? <><p>₹149 केवल <strong>Tanshu Online की सेवा फीस</strong> है। इसमें सरकारी विभाग, आधिकारिक पोर्टल या किसी अन्य सेवा प्रदाता द्वारा निर्धारित अतिरिक्त शुल्क शामिल नहीं हैं।</p><p>यदि इस प्रक्रिया में कोई अतिरिक्त शुल्क लागू होता है, तो उसकी उपलब्ध जानकारी और राशि आपको आवेदन या आगे की प्रक्रिया शुरू करने से पहले स्पष्ट रूप से बताई जाएगी। कुछ शुल्क संबंधित विभाग/सेवा प्रदाता के नियमों या आपके मामले के अनुसार बदल सकते हैं। ऐसे शुल्क का भुगतान आप सीधे संबंधित विभाग या सेवा प्रदाता को करेंगे, जहाँ लागू हो।</p><p className="font-semibold">आपकी सहमति के बिना कोई अतिरिक्त भुगतान या वैकल्पिक प्रक्रिया आगे नहीं बढ़ाई जाएगी। Tanshu Online सरकारी दस्तावेज़/प्रमाणपत्र जारी नहीं करता।</p></> : <><p>₹149 is <strong>Tanshu Online’s service fee only</strong>. It does not include any additional fee charged by a government department, official portal or another service provider.</p><p>If additional charges apply to this process, the available details and amount will be clearly disclosed before the application or next step begins. Some charges may vary according to the relevant department’s/service provider’s rules or the particulars of your case. Where applicable, you will pay those charges separately and directly to the relevant department or service provider.</p><p className="font-semibold">No additional payment or optional process will proceed without your consent. Tanshu Online does not issue government documents or certificates.</p></>}</div>}
          </div>
          <div className="grid gap-3">
            <label className="text-xs font-bold text-slate-700">Customer name<input value={name} onChange={e=>setName(e.target.value)} maxLength={100} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="नाम लिखें"/></label>
            <label className="text-xs font-bold text-slate-700">Mobile number<input value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,'').slice(0,10))} inputMode="numeric" maxLength={10} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="10-digit मोबाइल"/></label>
            <label className="text-xs font-bold text-slate-700">Email (optional)<input value={email} onChange={e=>setEmail(e.target.value)} type="email" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="Email"/></label>
          </div>
          <form onSubmit={startPurchase} className="space-y-3 rounded-xl border border-slate-200 p-3">
            <label className="flex items-start gap-2 text-[11px] leading-5 text-slate-700"><input type="checkbox" checked={purpose} onChange={e=>setPurpose(e.target.checked)} className="mt-1 h-4 w-4 accent-slate-900"/><span>मैं समझता/समझती हूँ कि यह केवल informational/demo या lawful preparation assistance है, सरकारी जारी दस्तावेज़ नहीं। कोई नकली/जाली दस्तावेज़ नहीं माँगूँगा/माँगूँगी।</span></label>
            {orderType === 'CUSTOM_ASSISTANCE' && <label className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-[11px] leading-5 text-slate-800"><input type="checkbox" checked={feeDisclosureAccepted} onChange={e=>setFeeDisclosureAccepted(e.target.checked)} className="mt-1 h-4 w-4 accent-rose-700"/><span>{isHindi ? 'मैंने पुष्टि की है कि ₹149 केवल Tanshu Online की सेवा फीस है। संभावित अतिरिक्त सरकारी/बाहरी शुल्क अलग हो सकते हैं और उनकी जानकारी आवेदन से पहले दी जाएगी। लागू अतिरिक्त शुल्क संबंधित विभाग/सेवा प्रदाता को अलग से देना होगा।' : 'I understand that ₹149 is Tanshu Online’s service fee only. Any applicable government or external charges are separate and will be disclosed before the application proceeds. Such charges must be paid separately to the relevant department or service provider.'}</span></label>}
            <label className="flex items-start gap-2 text-[11px] leading-5 text-slate-700"><input type="checkbox" checked={terms} onChange={e=>setTerms(e.target.checked)} className="mt-1 h-4 w-4 accent-slate-900"/><span>मैं <a href="/terms-and-conditions" target="_blank" rel="noopener noreferrer" className="font-bold text-blue-700 underline">Terms & Conditions</a> स्वीकार करता/करती हूँ।</span></label>
            <label className="flex items-start gap-2 text-[11px] leading-5 text-slate-700"><input type="checkbox" checked={refund} onChange={e=>setRefund(e.target.checked)} className="mt-1 h-4 w-4 accent-slate-900"/><span>मैं <a href="/refund-policy" target="_blank" rel="noopener noreferrer" className="font-bold text-blue-700 underline">Refund Policy</a> स्वीकार करता/करती हूँ।</span></label>
            <button disabled={busy} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 py-3 text-sm font-black text-white disabled:opacity-60"><CreditCard size={16}/> Pay ₹{amount} securely</button>
          </form>
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-xs font-black text-slate-900">पहले भुगतान किया था? Restore करें</p>
            <label className="mt-2 block text-[11px] font-bold text-slate-700">Cashfree order reference<input value={orderId} onChange={e=>setOrderId(e.target.value)} maxLength={64} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm" placeholder="TANSHU_DGD_…"/></label>
            <button type="button" disabled={busy} onClick={restorePayment} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-black text-slate-800 disabled:opacity-60"><RefreshCw size={14} className="mr-1 inline"/> Restore payment & open WhatsApp</button>
          </div>
        </>}
        {busy && <p className="flex items-center gap-2 text-xs font-semibold text-slate-600"><RefreshCw size={14} className="animate-spin"/>{message || 'Please wait…'}</p>}
        {!busy && message && !paid && <p className="text-xs text-slate-600">{message}</p>}
        {error && <p className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800"><AlertCircle size={15} className="mt-0.5 shrink-0"/>{error}</p>}
        <p className="text-[10px] leading-5 text-slate-500">Guide: {guideTitle} · Document ID: {documentId}. Payment for this document does not unlock any other document or the complete guide. No customer documents are uploaded to or stored on this website; share details only through the agreed WhatsApp process.</p>
      </div>
    </div>
  </div>;
};

import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import { AlertCircle, CheckCircle2, CreditCard, ChevronDown, Download, ExternalLink, LockKeyhole, RefreshCw, X } from 'lucide-react';
import { useSiteMedia } from '../../context/SiteMediaContext';

type GuideId = 'address-update' | 'father-name-update' | 'co-update';
type ReceiptData = { customerName: string; customerPhone: string; orderId: string; amount: number; paymentDate: string; guideTitle: string; accessType: string; cfPaymentId?: string };
type OrderRow = { orderId: string; amount: number; status: string; createdAt?: string; paymentAttempts?: Array<{ status: string; amount: number; currency: string; paymentTime?: string | null }> };
type Props = { guideId: GuideId; guideTitle: string; amount: number; initialTab?: 'purchase' | 'restore'; onClose: () => void; onAccessGranted: () => void };

const formatDate = (value: string) => { const date = new Date(value); return Number.isNaN(date.getTime()) ? value : date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }); };

export const DocumentGuideCheckoutModal: React.FC<Props> = ({ guideId, guideTitle, amount, initialTab = 'purchase', onClose, onAccessGranted }) => {
  const { media } = useSiteMedia();
  const [tab, setTab] = useState<'purchase' | 'restore'>(initialTab);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [terms, setTerms] = useState(false);
  const [refund, setRefund] = useState(false);
  const [informationalPurpose, setInformationalPurpose] = useState(false);
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const validPhone = phone.replace(/\D/g, '').slice(-10);

  const verifyOrder = async (orderId: string) => {
    setBusy(true); setError(''); setMessage('Cashfree से payment की server-side पुष्टि की जा रही है…');
    try {
      const response = await fetch('/api/document-guide/verify-payment', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId, customerName: name.trim(), customerPhone: validPhone }) });
      const data = await response.json();
      if (!response.ok || !data.success || !data.paid || !data.receipt) throw new Error(data.error || 'Payment अभी Cashfree से confirmed नहीं है। Access locked रहेगा।');
      setReceipt(data.receipt); onAccessGranted(); setMessage('Payment verified. आपकी 365-दिन की guide access चालू हो गई है।');
    } catch (e: any) { setError(e?.message || 'Payment verify नहीं हो पाया। Restore Payment से दोबारा जाँचें।'); }
    finally { setBusy(false); }
  };

  const launchCashfree = (sessionId: string, orderId: string, env: 'PRODUCTION' | 'SANDBOX') => {
    const start = () => {
      const sdk = (window as any).Cashfree?.({ mode: env === 'PRODUCTION' ? 'production' : 'sandbox' });
      if (!sdk) { setError('Cashfree checkout load नहीं हुआ। Order सुरक्षित है; Restore Payment से status जाँच सकते हैं।'); setBusy(false); return; }
      sdk.checkout({ paymentSessionId: sessionId }).then((result: any) => {
        if (result?.error) { setError(result.error.message || 'Cashfree checkout बंद हुआ। Payment status verify करें।'); setBusy(false); return; }
        // Do not trust browser completion. The server independently checks Cashfree.
        void verifyOrder(orderId);
      }).catch((e: any) => { setError(e?.message || 'Cashfree checkout शुरू नहीं हो पाया।'); setBusy(false); });
    };
    const id = 'cashfree-js-sdk-v3';
    let script = document.getElementById(id) as HTMLScriptElement | null;
    if ((window as any).Cashfree) { start(); return; }
    if (!script) {
      script = document.createElement('script'); script.id = id; script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
      script.onload = start; script.onerror = () => { setBusy(false); setError('Cashfree SDK लोड नहीं हुआ। कोई payment confirmed नहीं है।'); };
      document.body.appendChild(script);
    } else {
      script.addEventListener('load', start, { once: true });
      script.addEventListener('error', () => { setBusy(false); setError('Cashfree SDK लोड नहीं हुआ।'); }, { once: true });
    }
  };

  const startPurchase = async (event: React.FormEvent) => {
    event.preventDefault(); setError('');
    if (!name.trim() || validPhone.length !== 10 || !terms || !refund || !informationalPurpose) { setError('नाम, सही 10-digit मोबाइल और तीनों सहमतियाँ स्वीकार करना जरूरी है।'); return; }
    setBusy(true); setMessage('पहले पुराने payment attempts जाँचे जा रहे हैं…');
    try {
      const response = await fetch('/api/document-guide/create-order', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ guideId, customerName: name.trim(), customerPhone: validPhone, customerEmail: email.trim() || undefined, informationalPurposeAccepted: informationalPurpose, termsAccepted: terms, refundPolicyAccepted: refund }) });
      const data = await response.json();
      if (!response.ok || !data.success) {
        if (data.recoveryRequired || data.alreadyPurchased) { setTab('restore'); await findOrders(); }
        throw new Error(data.error || 'Payment order नहीं बन पाया।');
      }
      setMessage('Cashfree checkout खुल रहा है…');
      launchCashfree(data.paymentSessionId, data.orderId, data.environment === 'PRODUCTION' ? 'PRODUCTION' : 'SANDBOX');
    } catch (e: any) { setBusy(false); setError(e?.message || 'Checkout शुरू नहीं हुआ।'); }
  };

  const findOrders = async () => {
    if (!name.trim() || validPhone.length !== 10) { setError('Restore के लिए वही customer name और registered 10-digit mobile भरें।'); return; }
    setBusy(true); setError(''); setMessage('सभी पुराने attempts Cashfree से verify किए जा रहे हैं…');
    try {
      const response = await fetch('/api/document-guide/restore-access', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'list_orders', guideId, customerName: name.trim(), customerPhone: validPhone }) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Payment history नहीं मिल सकी।');
      setOrders(Array.isArray(data.orders) ? data.orders : []);
      setMessage(data.orders?.length ? 'नीचे अपने पुराने payment attempts देखें।' : 'इस guide के लिए कोई पुराना payment attempt नहीं मिला।');
    } catch (e: any) { setError(e?.message || 'Restore check असफल रहा।'); }
    finally { setBusy(false); }
  };

  const restoreOrder = async (orderId: string) => {
    setBusy(true); setError(''); setMessage('चुने हुए order को Cashfree से दोबारा verify किया जा रहा है…');
    try {
      const response = await fetch('/api/document-guide/restore-access', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'restore_by_order', guideId, orderId, customerName: name.trim(), customerPhone: validPhone }) });
      const data = await response.json();
      if (!response.ok || !data.success || !data.authorized || !data.receipt) throw new Error(data.error || 'Cashfree payment confirmed नहीं है। Access restore नहीं हुआ।');
      setReceipt(data.receipt); onAccessGranted(); setMessage('Payment दोबारा verify हुआ और 365-दिन का access restore हो गया।');
    } catch (e: any) { setError(e?.message || 'Access restore नहीं हो पाया।'); }
    finally { setBusy(false); }
  };

  const downloadReceipt = async () => {
    if (!receipt) return;
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    const w = pdf.internal.pageSize.getWidth(), m = 16;
    pdf.setFillColor(142, 18, 42); pdf.rect(0, 0, w, 37, 'F');
    pdf.setFillColor(178, 34, 58); pdf.rect(0, 34, w, 3, 'F');
    pdf.setTextColor(255, 255, 255); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(19);
    pdf.text('TANSHU', m, 17); const tw = pdf.getTextWidth('TANSHU'); pdf.setTextColor(255, 220, 225); pdf.text('ONLINE', m + tw + 2, 17);
    pdf.setFontSize(8); pdf.setTextColor(255, 238, 240); pdf.text('DOCUMENT GUIDANCE LIBRARY  |  PAYMENT RECEIPT', m, 25);
    const logoUrl = media['logo.video.receipt']?.imageUrl || '';
    if (logoUrl) {
      try { const res = await fetch(logoUrl, { credentials: 'same-origin' }); if (res.ok) { const blob = await res.blob(); const dataUrl = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(); reader.onerror = () => reject(); reader.readAsDataURL(blob); }); pdf.addImage(dataUrl, 'PNG', 174, 9, 18, 18, undefined, 'FAST'); } } catch { /* branded text header remains */ }
    }
    pdf.setFillColor(225, 29, 72); pdf.rect(m, 43, 34, 1.5, 'F');
    pdf.setFont('helvetica','bold'); pdf.setFontSize(15); pdf.setTextColor(10,19,36); pdf.text('Payment receipt',m,57);
    pdf.setFontSize(9); pdf.setTextColor(5,150,105); pdf.text('PAYMENT VERIFIED  •  SUCCESSFUL',m,65);
    pdf.setDrawColor(226,232,240); pdf.setFillColor(250,251,253); pdf.roundedRect(14,73,182,75,3,3,'FD');
    const rows: Array<[string,string]> = [['Customer name',receipt.customerName],['Registered mobile','+91 '+receipt.customerPhone],['Cashfree order reference',receipt.orderId],['Payment date',formatDate(receipt.paymentDate)],['Amount paid','INR '+Number(receipt.amount).toFixed(2)]];
    let y=85; rows.forEach(([label,value])=>{pdf.setFont('helvetica','normal');pdf.setFontSize(8);pdf.setTextColor(100,116,139);pdf.text(label,20,y);pdf.setFont('helvetica','bold');pdf.setTextColor(15,23,42);pdf.text(value,83,y);y+=11;});
    pdf.setFont('helvetica','bold');pdf.setFontSize(10);pdf.setTextColor(10,19,36);pdf.text('Purchased informational guide',m,157);
    pdf.setFont('helvetica','normal');pdf.setFontSize(9);pdf.setTextColor(51,65,85);pdf.text(pdf.splitTextToSize(receipt.guideTitle,178),m,165);
    pdf.setFont('helvetica','bold');pdf.setFontSize(9);pdf.setTextColor(10,19,36);pdf.text('Access granted',m,184);
    pdf.setFont('helvetica','normal');pdf.setFontSize(9);pdf.setTextColor(51,65,85);pdf.text(receipt.accessType || 'One-time payment · 365 days access',m,192);
    pdf.setFontSize(8);pdf.setTextColor(71,85,105);pdf.text(pdf.splitTextToSize('This receipt confirms payment for informational document-guidance content published by Tanshu Online. It is not a government fee receipt and does not represent an Aadhaar application submission or approval.',178),m,207);
    pdf.setFont('helvetica','bold');pdf.setFontSize(8);pdf.setTextColor(154,52,18);const policyLines=pdf.splitTextToSize('Access is delivered after verified payment. Any access-delivery issue will be handled under Tanshu Online\'s Refund Policy and applicable consumer law.',178);pdf.text(policyLines,m,233);
    pdf.setFont('helvetica','normal');pdf.setFontSize(8);pdf.setTextColor(100,116,139);pdf.text('Support: tanshuonline@gmail.com  |  Keep your order reference for assistance.',m,270);
    pdf.save('Tanshu-Online-Document-Guide-Receipt-'+receipt.orderId+'.pdf');
  };

  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Document guide secure checkout">
    <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
        <div><p className="text-[10px] font-black tracking-[.16em] text-rose-700">TANSHU ONLINE · SECURE ACCESS</p><h2 className="mt-1 text-base font-black text-slate-950">{receipt ? 'Payment receipt' : guideTitle}</h2></div>
        <button type="button" onClick={onClose} className="rounded-full border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" aria-label="Close"><X size={18}/></button>
      </div>
      <div className="space-y-4 p-5">
        {receipt ? <>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center"><CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600"/><h3 className="mt-2 text-sm font-black text-emerald-900">365-day access verified</h3><p className="mt-1 text-xs text-emerald-800">आपकी guide access चालू है। नीचे payment receipt डाउनलोड करें।</p></div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs"><p className="font-black text-slate-900">{receipt.guideTitle}</p><p className="mt-2 text-slate-600">Customer: {receipt.customerName}</p><p className="mt-1 text-slate-600">Mobile: +91 {receipt.customerPhone}</p><p className="mt-1 text-slate-600">Order: {receipt.orderId}</p><p className="mt-1 font-black text-slate-900">Paid ₹{receipt.amount}</p><p className="mt-1 text-slate-600">Date: {formatDate(receipt.paymentDate)}</p></div>
          <button type="button" onClick={downloadReceipt} className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white"><Download size={16}/> Download branded PDF receipt</button>
          <button type="button" onClick={onClose} className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-700">Continue to guide</button>
        </> : <>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
            <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2 text-xs font-bold text-amber-950"><LockKeyhole size={16}/> 365-day access to this guide</div><strong className="text-xl font-black text-rose-700">₹{amount}</strong></div>
            <button type="button" onClick={() => setDetailsExpanded(value => !value)} aria-expanded={detailsExpanded} className="mt-2 flex w-full items-center justify-between border-t border-amber-200 pt-2 text-left text-xs font-bold text-slate-700 hover:text-rose-700">
              <span>Payment details</span><ChevronDown size={16} className={detailsExpanded ? 'rotate-180 transition-transform' : 'transition-transform'}/>
            </button>
            {detailsExpanded && <div className="mt-2 space-y-1.5 text-[11px] leading-5 text-slate-700">
              <p>• One payment gives 365 days of access to this selected learning guide.</p>
              <p>• This is not a government fee or a government application.</p>
              <p>• Optional document-preparation help and any external charges are separate. Applicable amounts will be disclosed before you choose to proceed.</p>
              <p>• The guide is for information only. Government eligibility and approval depend on the relevant authority.</p>
            </div>}
          </div>
          <div className="grid grid-cols-2 gap-2"><button type="button" onClick={()=>{setTab('purchase');setError('');}} className={tab==='purchase'?'rounded-xl bg-slate-950 px-3 py-2 text-xs font-black text-white':'rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600'}>Buy guide</button><button type="button" onClick={()=>{setTab('restore');setError('');}} className={tab==='restore'?'rounded-xl bg-slate-950 px-3 py-2 text-xs font-black text-white':'rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600'}>Restore payment</button></div>
          <div className="grid gap-3"><label className="text-xs font-bold text-slate-700">Customer name<input value={name} onChange={e=>setName(e.target.value)} maxLength={100} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-amber-500" placeholder="Enter name used for payment"/></label><label className="text-xs font-bold text-slate-700">Mobile number<input value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,'').slice(0,10))} inputMode="numeric" maxLength={10} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-amber-500" placeholder="10-digit mobile number"/></label>
          {tab==='purchase' && <label className="text-xs font-bold text-slate-700">Email (optional)<input value={email} onChange={e=>setEmail(e.target.value)} type="email" className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-amber-500" placeholder="Email address"/></label>}</div>
          {tab==='purchase' ? <form onSubmit={startPurchase} className="space-y-3">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs leading-5 text-slate-700"><input type="checkbox" checked={terms} onChange={e=>setTerms(e.target.checked)} className="h-4 w-4 shrink-0 accent-slate-900"/><span>I agree to the <a href="/terms-and-conditions" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-blue-700 underline underline-offset-2">Terms &amp; Conditions <ExternalLink size={12}/></a></span></label>
              <div className="border-t border-slate-100"/>
              <label className="flex cursor-pointer items-center gap-2.5 text-xs leading-5 text-slate-700"><input type="checkbox" checked={refund} onChange={e=>setRefund(e.target.checked)} className="h-4 w-4 shrink-0 accent-slate-900"/><span>I agree to the <a href="/refund-policy" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-blue-700 underline underline-offset-2">Refund Policy <ExternalLink size={12}/></a></span></label>
              <div className="border-t border-slate-100"/>
              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-5 text-slate-700"><input type="checkbox" checked={informationalPurpose} onChange={e=>setInformationalPurpose(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-slate-900"/><span>I understand this is a learning guide only, not a government service or official document.</span></label>
            </div>
            <button disabled={busy} type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 py-3 text-sm font-black text-white disabled:opacity-60"><CreditCard size={16}/> Pay ₹{amount} securely</button>
          </form> : <div className="space-y-3"><button type="button" disabled={busy} onClick={findOrders} className="w-full rounded-xl bg-slate-950 px-4 py-3 text-sm font-black text-white disabled:opacity-60">Find my payment attempts</button>
            {orders.map(order=><div key={order.orderId} className="rounded-xl border border-slate-200 p-3 text-xs"><div className="flex items-center justify-between gap-2"><strong className="break-all text-slate-900">{order.orderId}</strong><span className="font-bold text-slate-600">{order.status}</span></div><p className="mt-1 text-slate-500">₹{order.amount} · {order.createdAt ? formatDate(order.createdAt) : 'Date unavailable'}</p>{order.paymentAttempts?.length ? <p className="mt-1 text-slate-500">Attempts: {order.paymentAttempts.map(a=>a.status).join(', ')}</p> : null}{order.status==='PAID_CONFIRMED' && <button type="button" disabled={busy} onClick={()=>restoreOrder(order.orderId)} className="mt-2 w-full rounded-lg bg-emerald-700 px-3 py-2 font-black text-white disabled:opacity-60">Restore 365-day access</button>}</div>)}
          </div>}
        </>}
        {busy && <p className="flex items-center gap-2 text-xs font-semibold text-slate-600"><RefreshCw size={14} className="animate-spin"/>{message || 'Please wait…'}</p>}
        {!busy && message && !receipt && <p className="text-xs text-slate-600">{message}</p>}
        {error && <p className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800"><AlertCircle size={15} className="mt-0.5 shrink-0"/>{error}</p>}

      </div>
    </div>
  </div>;
};

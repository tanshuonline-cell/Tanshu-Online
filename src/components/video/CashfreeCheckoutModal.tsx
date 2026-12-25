import React, { useEffect, useState } from 'react';
import { Shield, Lock, CheckCircle, AlertCircle, Clock, RefreshCw, X, CreditCard, Smartphone, ArrowRight, Sparkles } from 'lucide-react';
import { VideoGuide } from '../../types';
import { VideoPaymentReceipt, VideoPaymentReceiptData } from './VideoPaymentReceipt';

interface Props {
  video: VideoGuide;
  onClose: () => void;
  onPaymentSuccess: (videoId: string, phone: string, sessionToken?: string) => void;
}

type ModalTab = 'purchase' | 'restore';
type PaymentStep = 'form' | 'creating' | 'cashfree_checkout' | 'verifying' | 'success' | 'failed';
type RestoreOrder = { orderId: string; cfOrderId?: string | null; customerName: string; amount: number; currency: string; createdAt: string | null; status: string; nameMatches?: boolean; paymentAttempts?: { cfPaymentId?: string | null; status: string; paymentTime?: string | null; amount: number; currency: string }[] };

export const CashfreeCheckoutModal: React.FC<Props> = ({ video, onClose, onPaymentSuccess }) => {
  const [activeTab, setActiveTab] = useState<ModalTab>('purchase');
  const [step, setStep] = useState<PaymentStep>('form');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [paymentSessionId, setPaymentSessionId] = useState<string | null>(null);
  const [isGatewayLive, setIsGatewayLive] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [refundPolicyAccepted, setRefundPolicyAccepted] = useState(false);
  const [receiptInfo, setReceiptInfo] = useState<VideoPaymentReceiptData | null>(null);
  const [receiptSessionToken, setReceiptSessionToken] = useState<string>('');
  const [priorOrders, setPriorOrders] = useState<RestoreOrder[]>([]);
  const [allowNewPurchase, setAllowNewPurchase] = useState(false);


  // Validate 10-digit Indian mobile number
  const sanitizedPhone = customerPhone.replace(/\D/g, '').slice(-10);
  const isPhoneValid = sanitizedPhone.length === 10;

  // 1. Create Cashfree Order
  const handleInitiatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) { setErrorMessage('Please enter the customer name for the payment receipt.'); return; }
    if (!declarationAccepted || !termsAccepted || !refundPolicyAccepted) { setErrorMessage('Please accept the learning declaration, Terms & Conditions and Refund Policy separately before payment.'); return; }
    if (!isPhoneValid) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }

    setErrorMessage(null);
    setStep('verifying');
    setStatusMessage('Checking previous payments first to prevent a duplicate charge...');

    try {
      if (!allowNewPurchase) {
        const historyResponse = await fetch('/api/video/restore-access', {
          method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'list_orders', videoId: video.id, customerPhone: sanitizedPhone, customerName: customerName.trim() }),
        });
        const history = await historyResponse.json();
        if (!historyResponse.ok || !history.success) throw new Error(history.error || 'Previous payment check is unavailable. No new payment was started.');
        const foundOrders = Array.isArray(history.orders) ? history.orders as RestoreOrder[] : [];
        if (foundOrders.length) {
          setPriorOrders(foundOrders);
          setActiveTab('restore');
          setStep('form');
          setStatusMessage('Previous payment attempts were found. Select a Cashfree-confirmed paid order to restore, or continue only if none is paid or pending.');
          return;
        }
      }
      setStep('creating');
      setStatusMessage('Initiating secure Cashfree payment order...');
      const response = await fetch('/api/video/create-order', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videoId: video.id,
          customerPhone: sanitizedPhone,
          customerEmail: customerEmail.trim() || undefined,
          customerName: customerName.trim() || undefined,
          declarationAccepted,
          termsAccepted,
          refundPolicyAccepted,
        }),
      });

      const data = await response.json();

      // A duplicate purchase must never create another charge or unlock by phone alone.
      if (data.alreadyPurchased) {
        setActiveTab('restore');
        setStep('form');
        setErrorMessage('A previous purchase was found. Review the payment list and restore the confirmed order. No new payment was created.');
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to create payment order.');
      }

      setActiveOrderId(data.orderId);
      setPaymentSessionId(data.paymentSessionId);
      setIsGatewayLive(Boolean(data.gatewayConfigured));
      setStep('cashfree_checkout');

      // Attempt to load and trigger Cashfree Web SDK if in browser
      if (data.gatewayConfigured && typeof window !== 'undefined') {
        launchCashfreeSdk(data.paymentSessionId, data.orderId, data.environment);
      }
    } catch (err: any) {
      setStep('failed');
      setErrorMessage(err.message || 'Could not initiate payment order.');
    }
  };

  // Launch Cashfree SDK if available
  const launchCashfreeSdk = (sessionId: string, orderId: string, env: string) => {
    const cfScriptId = 'cashfree-js-sdk-v3';
    let script = document.getElementById(cfScriptId) as HTMLScriptElement;

    const onScriptLoaded = () => {
      const cashfreeInstance = (window as any).Cashfree?.({
        mode: env === 'PRODUCTION' ? 'production' : 'sandbox',
      });

      if (!cashfreeInstance) {
        setStep('failed');
        setErrorMessage('Cashfree checkout could not be loaded. Please check your connection and try again. No payment has been confirmed.');
        return;
      }

      cashfreeInstance.checkout({
        paymentSessionId: sessionId,
      }).then((result: any) => {
        if (result?.error) {
          setStep('failed');
          setErrorMessage(result.error.message || 'Cashfree could not open the payment page. Please try again.');
          return;
        }
        if (result?.paymentDetails) {
          handleVerifyPayment(orderId);
        }
      }).catch((error: any) => {
        setStep('failed');
        setErrorMessage(error?.message || 'Cashfree checkout could not be started. Please try again.');
      });
    };

    if (!script) {
      script = document.createElement('script');
      script.id = cfScriptId;
      script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
      script.onload = onScriptLoaded;
      script.onerror = () => {
        setStep('failed');
        setErrorMessage('Cashfree checkout could not be loaded. Please check your internet connection and try again.');
      };
      document.body.appendChild(script);
    } else if ((window as any).Cashfree) {
      onScriptLoaded();
    } else {
      script.addEventListener('load', onScriptLoaded, { once: true });
      script.addEventListener('error', () => {
        setStep('failed');
        setErrorMessage('Cashfree checkout could not be loaded. Please check your internet connection and try again.');
      }, { once: true });
    }
  };

  // 2. Server-side Payment Verification
  const handleVerifyPayment = async (orderIdToVerify?: string) => {
    const targetOrderId = orderIdToVerify || activeOrderId;
    if (!targetOrderId) return;

    setStep('verifying');
    setStatusMessage('Verifying payment confirmation with Cashfree...');
    setErrorMessage(null);

    try {
      const response = await fetch('/api/video/verify-payment', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          orderId: targetOrderId,
          customerPhone: sanitizedPhone,
          customerEmail: customerEmail.trim() || undefined,
          videoId: video.id,
        }),
      });

      const data = await response.json();

      if (response.ok && data.isPaid) {
        setReceiptSessionToken(data.sessionToken || '');
        setReceiptInfo({ customerName: customerName.trim(), customerPhone: sanitizedPhone, orderId: String(data.orderId || targetOrderId), paymentDate: new Date(data.paymentDate || Date.now()).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }), amount: Number(data.orderAmount || videoPrice), videoTitle: video.title, declarationAccepted: true });
        setStep('success');
        setStatusMessage('Cashfree payment verified successfully. Download your receipt or continue to the video.');
      } else {
        setStep('failed');
        setErrorMessage(
          data.error ||
          data.message ||
          'Payment verification failed: The payment was not completed or was cancelled.'
        );
      }
    } catch (err: any) {
      setStep('failed');
      setErrorMessage(err.message || 'Network error verifying payment.');
    }
  };

  // List matching orders without granting access; each Restore action re-verifies its selected order.
  const handleRestoreAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !isPhoneValid) { setErrorMessage('Enter the same customer name and 10-digit mobile number used during payment.'); return; }
    setStep('verifying'); setStatusMessage('Finding your payment attempts and checking each with Cashfree...'); setErrorMessage(null);
    try {
      const response = await fetch('/api/video/restore-access', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'list_orders', videoId: video.id, customerPhone: sanitizedPhone, customerName: customerName.trim() }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Could not retrieve payment history.');
      setPriorOrders(Array.isArray(data.orders) ? data.orders : []);
      setStep('form');
      setStatusMessage(data.orders?.length ? 'Choose the exact payment you want to restore.' : 'No previous payment attempts were found for this video and mobile number.');
    } catch (err: any) { setStep('form'); setErrorMessage(err.message || 'Network error while checking payment history.'); }
  };

  const handleRestoreSelectedOrder = async (orderId: string) => {
    setStep('verifying'); setStatusMessage('Re-verifying the selected order directly with Cashfree...'); setErrorMessage(null);
    try {
      const response = await fetch('/api/video/restore-access', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restore_by_order', orderId, videoId: video.id, customerPhone: sanitizedPhone, customerName: customerName.trim() }),
      });
      const data = await response.json();
      if (response.ok && data.success && data.authorized && data.sessionToken && data.receipt) {
        setReceiptSessionToken(data.sessionToken);
        setReceiptInfo({
          customerName: String(data.receipt.customerName || customerName.trim()),
          customerPhone: String(data.receipt.customerPhone || sanitizedPhone),
          orderId: String(data.receipt.orderId || orderId),
          paymentDate: data.receipt.paymentDate
            ? new Date(data.receipt.paymentDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
            : 'Date unavailable',
          amount: Number(data.receipt.amount),
          videoTitle: video.title,
          declarationAccepted: true,
        });
        setStep('success');
        setStatusMessage('Cashfree payment re-verified. Your video access is restored. Download your original payment receipt or continue to the video.');
      } else { setStep('form'); setErrorMessage(data.error || 'The selected payment could not be verified. No access was restored.'); }
    } catch (err: any) { setStep('form'); setErrorMessage(err.message || 'Network error while restoring access.'); }
  };

  const canStartNewPayment = priorOrders.length > 0 && priorOrders.every((order) => order.nameMatches === true && ['EXPIRED', 'TERMINATED', 'TERMINAL_ATTEMPTS_ACTIVE', 'ACTIVE_NO_PAYMENT_ATTEMPTS'].includes(String(order.status).toUpperCase()));

  const videoPrice = video.price || 99;

  return (
    <>
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Top Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white flex justify-between items-center border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                Tanshu Premium Video Unlock
              </div>
              <h3 className="text-sm font-extrabold text-white truncate max-w-xs">
                {video.title}
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 text-xs">
          <button
            type="button"
            onClick={() => {
              setActiveTab('purchase');
              setStep('form');
              setErrorMessage(null);
            }}
            className={`flex-1 py-3 text-center font-bold transition-colors cursor-pointer border-b-2 ${
              activeTab === 'purchase'
                ? 'border-amber-500 text-slate-900 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Buy Masterclass (₹{videoPrice})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('restore');
              setStep('form');
              setErrorMessage(null);
            }}
            className={`flex-1 py-3 text-center font-bold transition-colors cursor-pointer border-b-2 ${
              activeTab === 'restore'
                ? 'border-blue-600 text-slate-900 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Already Purchased? Restore
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Video Summary Card */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-3">
            <div className="w-16 h-12 bg-slate-900 rounded-lg flex items-center justify-center shrink-0 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-600/40 to-slate-950" />
              <Lock className="w-4 h-4 text-amber-400 relative z-10" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold text-slate-500 mb-0.5">
                Instructor: {video.instructor} • {video.category}
              </div>
              <h4 className="text-xs font-bold text-slate-900 leading-tight truncate">
                {video.title}
              </h4>
              <div className="flex items-center gap-2 mt-1 text-[11px]">
                <span className="flex items-center gap-1 text-slate-500 font-mono">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span>Full Duration: {video.duration}</span>
                </span>
                <span className="text-slate-300">·</span>
                <span className="font-extrabold text-emerald-700">
                  ₹{videoPrice} (One-Time)
                </span>
              </div>
            </div>
          </div>

          {/* Error Message Banner */}
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {/* State: Form */}
          {step === 'form' && (
            <>
              {activeTab === 'purchase' ? (
                <form onSubmit={handleInitiatePayment} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-500">
                        +91
                      </span>
                      <input
                        type="tel"
                        maxLength={10}
                        required
                        value={customerPhone}
                        onChange={(e) => { setCustomerPhone(e.target.value); setAllowNewPurchase(false); }}
                        placeholder="98765 43210"
                        className="w-full pl-12 pr-3 py-2.5 bg-white border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 rounded-xl text-xs font-mono font-semibold text-slate-900 placeholder:text-slate-400 transition-all outline-hidden"
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Your video access entitlement will be linked directly to this mobile number.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Customer Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => { setCustomerName(e.target.value); setAllowNewPurchase(false); setPriorOrders([]); }}
                        placeholder="Ramesh Kumar"
                        className="w-full px-3 py-2 bg-white border border-slate-300 focus:border-amber-500 rounded-xl text-xs text-slate-900 outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Email Receipt (Optional)
                      </label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="ramesh@gmail.com"
                        className="w-full px-3 py-2 bg-white border border-slate-300 focus:border-amber-500 rounded-xl text-xs text-slate-900 outline-hidden"
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="video-consent-option relative overflow-hidden rounded-xl border border-slate-200 bg-white px-3 py-3">
                      <label className="video-consent-label relative z-10 flex items-start gap-2.5 text-[11px] leading-relaxed text-slate-800 cursor-pointer">
                        <input type="checkbox" checked={declarationAccepted} onChange={(e) => setDeclarationAccepted(e.target.checked)} required className="video-consent-checkbox relative z-10 mt-0.5 h-4 w-4 shrink-0 accent-rose-800" />
                        <span className="font-semibold">I confirm that this purchase is for educational, informational and learning purposes.</span>
                      </label>
                    </div>
                    <div className="video-consent-option relative overflow-hidden rounded-xl border border-slate-200 bg-white px-3 py-3">
                      <label className="video-consent-label relative z-10 flex items-start gap-2.5 text-[11px] leading-relaxed text-slate-800 cursor-pointer">
                        <input type="checkbox" checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} required className="video-consent-checkbox relative z-10 mt-0.5 h-4 w-4 shrink-0 accent-rose-800" />
                        <span className="font-semibold">I agree to the Terms &amp; Conditions</span>
                      </label>
                      <a href="/video-learning-terms" target="_blank" rel="noopener noreferrer" aria-label="Read full Video Learning Center Terms and Conditions (opens in a new tab)" className="video-policy-link mt-2.5 ml-6 inline-flex items-center gap-1.5 text-[10px] font-bold text-rose-900 hover:text-rose-700 focus:outline-none focus:underline">
                        <span aria-hidden="true" className="video-policy-arrow">›</span> Read full Terms &amp; Conditions
                      </a>
                    </div>
                    <div className="video-consent-option relative overflow-hidden rounded-xl border border-slate-200 bg-white px-3 py-3">
                      <label className="video-consent-label relative z-10 flex items-start gap-2.5 text-[11px] leading-relaxed text-slate-800 cursor-pointer">
                        <input type="checkbox" checked={refundPolicyAccepted} onChange={(e) => setRefundPolicyAccepted(e.target.checked)} required className="video-consent-checkbox relative z-10 mt-0.5 h-4 w-4 shrink-0 accent-rose-800" />
                        <span className="font-semibold">I agree to the Refund Policy</span>
                      </label>
                      <a href="/video-learning-refund-policy" target="_blank" rel="noopener noreferrer" aria-label="Read full Video Learning Center Refund Policy (opens in a new tab)" className="video-policy-link mt-2.5 ml-6 inline-flex items-center gap-1.5 text-[10px] font-bold text-rose-900 hover:text-rose-700 focus:outline-none focus:underline">
                        <span aria-hidden="true" className="video-policy-arrow">›</span> Read full Refund Policy
                      </a>
                    </div>
                  </div>

                  {/* Payment Features Checklist */}
                  <div className="p-3 bg-amber-50/60 border border-amber-200/70 rounded-xl space-y-1.5 text-[11px] text-amber-950">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>Premium video playback after payment verification</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>Supported Payment Methods: UPI (PhonePe, GPay, Paytm), Cards, NetBanking</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>Secured by Cashfree Payments 256-Bit SSL encryption</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={!isPhoneValid || !customerName.trim() || !declarationAccepted || !termsAccepted || !refundPolicyAccepted}
                    className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Pay ₹{videoPrice} Securely via Cashfree</span>
                    <ArrowRight className="w-4 h-4 tanshu-cta-arrow" />
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-[11px] text-blue-900 leading-relaxed">
                    <strong className="block font-bold text-blue-950 mb-0.5">Secure purchase recovery:</strong>
                    Enter the same mobile number used during payment. We will automatically find recent orders for this video and verify them directly with Cashfree. Your video unlocks only after a successful payment is confirmed.
                  </div>
                  <form onSubmit={handleRestoreAccess} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Customer Name <span className="text-red-500">*</span></label>
                      <input type="text" maxLength={100} required value={customerName} onChange={(e) => { setCustomerName(e.target.value); setPriorOrders([]); setAllowNewPurchase(false); }} placeholder="Enter the same name used during payment" className="w-full px-3 py-2.5 bg-white border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 rounded-xl text-xs font-semibold text-slate-900 placeholder:text-slate-400 transition-all outline-hidden" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Registered Mobile Number <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-500">+91</span>
                        <input type="tel" maxLength={10} required value={customerPhone} onChange={(e) => { setCustomerPhone(e.target.value); setAllowNewPurchase(false); }} placeholder="98765 43210" className="w-full pl-12 pr-3 py-2.5 bg-white border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 rounded-xl text-xs font-mono font-semibold text-slate-900 placeholder:text-slate-400 transition-all outline-hidden" />
                      </div>
                    </div>
                    <button type="submit" disabled={!isPhoneValid || !customerName.trim()} className="w-full py-3 px-4 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed">
                      <span>Find My Payment & Restore Access</span><ArrowRight className="w-4 h-4 tanshu-cta-arrow" />
                    </button>
                  </form>
                  {priorOrders.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <div className="text-xs font-extrabold text-slate-900">Your payment attempts ({priorOrders.length})</div>
                      {priorOrders.map((order) => {
                        const paid = order.status === 'PAID_CONFIRMED';
                        const nameMatches = order.nameMatches !== false;
                        const pending = order.status === 'PENDING' || order.status === 'ACTIVE';
                        const unavailable = order.status === 'VERIFICATION_UNAVAILABLE';
                        return (
                          <div key={order.orderId} className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900">{order.customerName}</div>
                                <div className="mt-1 break-all text-[10px] font-mono text-slate-600">Order ID: {order.orderId}</div>
                                {order.cfOrderId && <div className="mt-1 break-all text-[10px] font-mono text-slate-600">Cashfree Order ID: {order.cfOrderId}</div>}
                                <div className="mt-1 text-[10px] text-slate-500">{order.createdAt ? new Date(order.createdAt.replace(' ', 'T') + (order.createdAt.includes('Z') ? '' : 'Z')).toLocaleString('en-IN') : 'Date unavailable'}</div>
                              </div>
                              <div className="shrink-0 text-right">
                                <div className="text-sm font-black text-slate-900">₹{order.amount}</div>
                                <div className={`mt-1 text-[9px] font-extrabold uppercase ${paid ? 'text-emerald-700' : pending ? 'text-amber-700' : unavailable ? 'text-red-700' : 'text-slate-500'}`}>{paid ? 'Paid — Cashfree Confirmed' : pending ? 'Pending' : unavailable ? 'Could Not Verify' : order.status}</div>
                              </div>
                            </div>
                            {order.paymentAttempts?.length ? <div className="space-y-1 border-t border-slate-100 pt-2">{order.paymentAttempts.map((attempt, index) => <div key={order.orderId + '-' + (attempt.cfPaymentId || index)} className="flex items-center justify-between gap-2 text-[10px] text-slate-600"><span>{attempt.paymentTime ? new Date(attempt.paymentTime).toLocaleString('en-IN') : 'Payment attempt ' + (index + 1)}</span><span className={attempt.status === 'SUCCESS' ? 'font-bold text-emerald-700' : attempt.status === 'PENDING' ? 'font-bold text-amber-700' : 'font-semibold text-slate-500'}>{attempt.status}{attempt.cfPaymentId ? ' · ' + attempt.cfPaymentId : ''}</span></div>)}</div> : null}
                            {paid && nameMatches && (
                              <button type="button" onClick={() => handleRestoreSelectedOrder(order.orderId)} className="w-full rounded-lg bg-emerald-700 px-3 py-2 text-[11px] font-bold text-white hover:bg-emerald-800">
                                Restore this payment
                              </button>
                            )}
                            {paid && !nameMatches && <p className="text-[10px] text-amber-700">Customer name does not match the name entered above. Use the same name from the original payment.</p>}
                          </div>
                        );
                      })}
                      {canStartNewPayment && (
                        <button type="button" onClick={() => { setAllowNewPurchase(true); setActiveTab('purchase'); setErrorMessage(null); setStep('form'); }} className="w-full rounded-lg border border-amber-300 bg-amber-50 px-3 py-2.5 text-[11px] font-bold text-amber-900">
                          No payment is pending — Close old order and continue
                        </button>
                      )}
                      {priorOrders.some((order) => ['PENDING', 'ACTIVE'].includes(String(order.status).toUpperCase())) && (
                        <p className="text-[10px] text-amber-800">A payment is still pending or the old Cashfree order is still open. A new charge remains blocked until Cashfree confirms it is safe to close.</p>
                      )}
                      {priorOrders.some((order) => order.status === 'VERIFICATION_UNAVAILABLE') && (
                        <p className="text-[10px] text-red-700">Some orders could not be checked with Cashfree. Please retry before making another payment.</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* State: Creating Order */}
          {step === 'creating' && (
            <div className="py-8 flex flex-col items-center justify-center text-center gap-3">
              <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
              <div className="text-sm font-bold text-slate-900">Creating Order Session...</div>
              <div className="text-xs text-slate-500">{statusMessage}</div>
            </div>
          )}

          {/* State: Cashfree Checkout Active */}
          {step === 'cashfree_checkout' && (
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">
                  Payment Order Initiated
                </h4>
                <div className="text-xs text-slate-600 font-mono mt-0.5">
                  Order ID: <strong className="text-slate-900">{activeOrderId}</strong>
                </div>
                <div className="text-sm font-black text-emerald-700 mt-1">
                  Amount: ₹{videoPrice} INR
                </div>
              </div>

              {isGatewayLive ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600">
                    Cashfree payment window is opening. Please complete payment using UPI QR, Card, or Netbanking.
                  </p>
                  <button
                    onClick={() => handleVerifyPayment()}
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors cursor-pointer"
                  >
                    I Have Completed Payment — Verify Now
                  </button>
                </div>
              ) : (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-left space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                    <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Gateway Credentials Pending</span>
                  </div>
                  <p className="text-[11px] text-amber-900 leading-relaxed">
                    Live Cashfree API keys (CASHFREE_APP_ID & CASHFREE_SECRET_KEY) are awaiting configuration in Cloudflare Pages settings. Online checkout is temporarily disabled. Simulated payments are strictly prohibited for security.
                  </p>
                  <div className="text-[10px] text-slate-600 bg-white p-2 rounded-lg border border-amber-200">
                    For purchase inquiries or manual activation, please contact <strong className="text-slate-900">tanshuonline@gmail.com</strong>.
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setStep('form');
                  setErrorMessage(null);
                }}
                className="text-xs text-slate-500 hover:text-slate-700 underline cursor-pointer"
              >
                Cancel and Return
              </button>
            </div>
          )}

          {/* State: Verifying */}
          {step === 'verifying' && (
            <div className="py-8 flex flex-col items-center justify-center text-center gap-3">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
              <div className="text-sm font-bold text-slate-900">Verifying Payment...</div>
              <div className="text-xs text-slate-500">{statusMessage}</div>
            </div>
          )}

          {/* State: Success */}
          {step === 'success' && (
            receiptInfo ? (
              <VideoPaymentReceipt receipt={receiptInfo} onPlayNow={() => onPaymentSuccess(video.id, sanitizedPhone, receiptSessionToken)} />
            ) : (
              <div className="py-6 flex flex-col items-center justify-center text-center gap-3 text-emerald-700">
                <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 animate-bounce">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h4 className="text-base font-extrabold text-slate-900">Payment Confirmed & Access Granted!</h4>
                <p className="text-xs text-slate-600 max-w-xs">{statusMessage}</p>
              </div>
            )
          )}

          {/* State: Failed */}
          {step === 'failed' && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStep('form');
                    setErrorMessage(null);
                  }}
                  className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer transition-colors"
                >
                  Try Again
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
};

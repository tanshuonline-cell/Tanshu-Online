import React, { useState } from 'react';
import { Shield, Lock, CheckCircle, AlertCircle, Clock, RefreshCw, X, CreditCard, Smartphone, ArrowRight, Sparkles, FileText, MessageCircle, Printer } from 'lucide-react';
import { VideoGuide } from '../../types';

interface Props {
  video: VideoGuide;
  onClose: () => void;
  onPaymentSuccess: (videoId: string, phone: string, sessionToken?: string) => void;
  initialTab?: ModalTab;
}

type ModalTab = 'purchase' | 'restore';
type PaymentStep = 'form' | 'creating' | 'cashfree_checkout' | 'verifying' | 'success' | 'failed';

interface PurchaseReceipt {
  orderId: string;
  videoTitle: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
  amountPaid: number;
  currency: string;
  paymentDate: string;
  receiptReference: string;
  payerName?: string | null;
  payerNameSource?: string | null;
  cfPaymentId?: string | null;
}

export const CashfreeCheckoutModal: React.FC<Props> = ({ video, onClose, onPaymentSuccess, initialTab = 'purchase' }) => {
  const [activeTab, setActiveTab] = useState<ModalTab>(initialTab);
  const [step, setStep] = useState<PaymentStep>('form');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [termsAccepted, setTermsAccepted] = useState<boolean>(false);
  const [refundPolicyAccepted, setRefundPolicyAccepted] = useState<boolean>(false);
  const [receipt, setReceipt] = useState<PurchaseReceipt | null>(null);
  const [verifiedSessionToken, setVerifiedSessionToken] = useState<string | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [paymentSessionId, setPaymentSessionId] = useState<string | null>(null);
  const [isGatewayLive, setIsGatewayLive] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Validate 10-digit Indian mobile number
  const sanitizedPhone = customerPhone.replace(/\D/g, '').slice(-10);
  const isPhoneValid = sanitizedPhone.length === 10;
  const isNameValid = customerName.trim().replace(/\s+/g, ' ').length >= 2 && customerName.trim().length <= 100;
  const isFormValid = isPhoneValid && isNameValid && termsAccepted && refundPolicyAccepted;

  // 1. Create Cashfree Order
  const handleInitiatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isNameValid) {
      setErrorMessage('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!isPhoneValid) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!termsAccepted || !refundPolicyAccepted) {
      setErrorMessage('Please accept both the Terms & Conditions and Refund Policy to continue.');
      return;
    }

    setErrorMessage(null);
    setStep('creating');
    setStatusMessage('Initiating secure Cashfree payment order...');

    try {
      const response = await fetch('/api/video/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videoId: video.id,
          customerPhone: sanitizedPhone,
          customerEmail: customerEmail.trim() || undefined,
          customerName: customerName.trim().replace(/\s+/g, ' '),
          termsAccepted,
          refundPolicyAccepted,
        }),
      });

      const data = await response.json();

      // A duplicate purchase must never create another charge or unlock by phone alone.
      // Route the customer to the Cashfree order-reference recovery flow instead.
      if (data.alreadyPurchased) {
        setActiveTab('restore');
        if (data.orderId) setRestoreOrderId(String(data.orderId));
        setStep('form');
        setErrorMessage('A previous purchase was found. Verify the saved Cashfree order to restore access. No new payment was created.');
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
        setVerifiedSessionToken(data.sessionToken || null);
        setReceipt({
          orderId: data.orderId || targetOrderId,
          videoTitle: data.videoTitle || video.title,
          customerName: data.customerName || customerName.trim(),
          customerPhone: data.customerPhone || sanitizedPhone,
          customerEmail: data.customerEmail || null,
          amountPaid: Number(data.amountPaid ?? videoPrice),
          currency: data.currency || 'INR',
          paymentDate: data.paymentDate || new Date().toISOString(),
          receiptReference: data.receiptReference || data.orderId || targetOrderId,
          payerName: data.payerName || null,
          payerNameSource: data.payerNameSource || null,
          cfPaymentId: data.cfPaymentId || null,
        });
        setStep('success');
        setStatusMessage('Payment verified. Your purchase receipt is ready. Continue to open your video.');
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

  // Restore only after matching the Cashfree order and registered phone.
  const [restoreOrderId, setRestoreOrderId] = useState<string>('');
  const handleRestoreAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPhoneValid || !restoreOrderId.trim()) { setErrorMessage('Enter the registered mobile number and Cashfree order reference.'); return; }
    setStep('verifying'); setStatusMessage('Re-checking your paid order securely with Cashfree...'); setErrorMessage(null);
    try {
      const response = await fetch('/api/video/restore-access', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restore_by_order', orderId: restoreOrderId.trim(), videoId: video.id, customerPhone: sanitizedPhone }),
      });
      const data = await response.json();
      if (response.ok && data.success && data.authorized && data.sessionToken) {
        setStep('success'); setStatusMessage('Payment re-verified. Your video access is restored.');
        setTimeout(() => onPaymentSuccess(video.id, sanitizedPhone, data.sessionToken), 700);
      } else { setStep('form'); setErrorMessage(data.error || 'We could not verify this paid order. Check the order reference and mobile number.'); }
    } catch (err: any) { setStep('form'); setErrorMessage(err.message || 'Network error while restoring access.'); }
  };

  const videoPrice = video.price || 99;

  return (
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
              setReceipt(null);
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
              setReceipt(null);
              setVerifiedSessionToken(null);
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
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      autoComplete="name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 rounded-xl text-xs text-slate-900 outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-500">+91</span>
                      <input
                        type="tel"
                        maxLength={10}
                        required
                        autoComplete="tel-national"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="98765 43210"
                        className="w-full pl-12 pr-3 py-2.5 bg-white border border-slate-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 rounded-xl text-xs font-mono font-semibold text-slate-900 placeholder:text-slate-400 transition-all outline-hidden"
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Video access and purchase records will be linked to this mobile number.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="email"
                      autoComplete="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2.5 bg-white border border-slate-300 focus:border-amber-500 rounded-xl text-xs text-slate-900 outline-hidden"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">You can leave this blank if you do not have an email address.</p>
                  </div>

                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-2.5 text-[11px] leading-relaxed text-amber-950">
                    <div className="flex items-center gap-2 font-extrabold text-amber-900"><FileText className="w-4 h-4" /> Important Disclaimer</div>
                    <p>This video is provided only for educational and informational purposes. It does not guarantee that an Aadhaar update or any other application will be accepted or completed. Results depend on your documents, eligibility, current UIDAI rules and the decision of the concerned authority.</p>
                    <div className="border-t border-amber-200 pt-2">
                      <div className="font-extrabold mb-1">Video availability support</div>
                      <p>If your payment is successful but the video link is not shown, the video does not play, or it is temporarily unavailable on this website, please do not worry. Contact Tanshu Online on WhatsApp with your purchase reference. We will help you access the video and share an available video link through WhatsApp where needed.</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-3 text-[11px] leading-relaxed text-slate-700">
                    <div>
                      <div className="font-extrabold text-slate-900 mb-1">Terms & Conditions</div>
                      <p>The video is a one-time educational purchase. Viewing, understanding or applying the information is the customer's responsibility. No successful Aadhaar update, government approval, or specific result is promised.</p>
                      <label className="mt-2 flex items-start gap-2 cursor-pointer">
                        <input type="checkbox" required checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} className="mt-0.5 h-4 w-4 accent-amber-600 shrink-0" />
                        <span>I have read and agree to the Terms & Conditions. <strong className="text-red-600">*</strong></span>
                      </label>
                    </div>
                    <div className="border-t border-slate-200 pt-3">
                      <div className="font-extrabold text-slate-900 mb-1">Refund Policy</div>
                      <p>After successful video access is provided, the purchase is generally non-refundable. A refund is not available merely because the customer does not watch or complete the video, does not learn the process, changes their mind, or an application outcome is unsuccessful. If access is not delivered or a technical playback issue occurs, contact us first so we can provide access or an alternative WhatsApp video link. This policy does not limit rights available under applicable law, or remedies for duplicate/failed transactions.</p>
                      <label className="mt-2 flex items-start gap-2 cursor-pointer">
                        <input type="checkbox" required checked={refundPolicyAccepted} onChange={(e) => setRefundPolicyAccepted(e.target.checked)} className="mt-0.5 h-4 w-4 accent-amber-600 shrink-0" />
                        <span>I have read and agree to the Refund Policy. <strong className="text-red-600">*</strong></span>
                      </label>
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
                    disabled={!isFormValid}
                    className="w-full py-3 px-4 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Pay ₹{videoPrice} Securely via Cashfree</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-[11px] text-blue-900 leading-relaxed">
                    <strong className="block font-bold text-blue-950 mb-0.5">Secure purchase recovery:</strong>
                    Enter the Cashfree order reference from your payment receipt and the same mobile number used at checkout. We verify the paid order directly with Cashfree before restoring access.
                  </div>
                  <form onSubmit={handleRestoreAccess} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Registered Mobile Number <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-500">+91</span>
                        <input type="tel" maxLength={10} required value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="98765 43210" className="w-full pl-12 pr-3 py-2.5 bg-white border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 rounded-xl text-xs font-mono font-semibold text-slate-900 placeholder:text-slate-400 transition-all outline-hidden" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Cashfree Order Reference <span className="text-red-500">*</span></label>
                      <input type="text" required maxLength={64} value={restoreOrderId} onChange={(e) => setRestoreOrderId(e.target.value)} placeholder="TANSHU_..." className="w-full px-3 py-2.5 bg-white border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 rounded-xl text-xs font-mono font-semibold text-slate-900 placeholder:text-slate-400 outline-hidden" />
                      <p className="text-[10px] text-slate-500 mt-1">Find this reference in your Cashfree payment confirmation or receipt.</p>
                    </div>
                    <button type="submit" disabled={!isPhoneValid || !restoreOrderId.trim()} className="w-full py-3 px-4 bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed">
                      <span>Verify Paid Order & Restore Access</span><ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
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
            <div className="py-4 space-y-4">
              <div className="flex flex-col items-center justify-center text-center gap-2 text-emerald-700">
                <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h4 className="text-base font-extrabold text-slate-900">
                  {receipt ? 'Payment Successful – Your Receipt' : 'Payment Confirmed & Access Restored!'}
                </h4>
                <p className="text-xs text-slate-600 max-w-xs">{statusMessage}</p>
              </div>
              {receipt && (
                <>
                <style>{`@media print {
                  body * { visibility: hidden !important; }
                  #tanshu-video-purchase-receipt, #tanshu-video-purchase-receipt * { visibility: visible !important; }
                  #tanshu-video-purchase-receipt { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; box-shadow: none !important; }
                }`}</style>
                <div id="tanshu-video-purchase-receipt" className="rounded-xl border border-emerald-200 bg-white p-4 text-xs text-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <div className="font-black text-slate-900">TANSHU ONLINE · PURCHASE RECEIPT</div>
                    <span className="rounded-full bg-emerald-100 px-2 py-1 font-bold text-emerald-800">PAID</span>
                  </div>
                  <div className="text-[11px] text-slate-500">Receipt Reference</div>
                  <div className="font-mono font-extrabold text-emerald-800 break-all">{receipt.receiptReference}</div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div><div className="text-[10px] text-slate-500">Customer Name</div><div className="font-bold">{receipt.customerName}</div></div>
                    <div><div className="text-[10px] text-slate-500">Mobile</div><div className="font-bold">+91 {receipt.customerPhone}</div></div>
                    <div><div className="text-[10px] text-slate-500">Email</div><div className="font-semibold break-all">{receipt.customerEmail || 'Not provided'}</div></div>
                    <div><div className="text-[10px] text-slate-500">Payment Date</div><div className="font-semibold">{new Date(receipt.paymentDate).toLocaleString('en-IN')}</div></div>
                  </div>
                  <div className="border-t border-slate-200 pt-2">
                    <div className="text-[10px] text-slate-500">Video Purchased</div>
                    <div className="font-bold">{receipt.videoTitle}</div>
                  </div>
                  {receipt.payerName && (
                    <div><div className="text-[10px] text-slate-500">Name reported by Cashfree</div><div className="font-bold">{receipt.payerName}</div><div className="text-[9px] text-slate-500">Gateway-reported detail; availability depends on payment method.</div></div>
                  )}
                  <div className="flex items-center justify-between border-t border-slate-200 pt-2">
                    <span className="font-bold">Amount Paid</span>
                    <span className="text-lg font-black text-emerald-700">₹{receipt.amountPaid.toFixed(2)}</span>
                  </div>
                  <div><div className="text-[10px] text-slate-500">Cashfree Payment ID</div><div className="font-mono break-all">{receipt.cfPaymentId || 'See Cashfree confirmation'}</div></div>
                  <p className="border-t border-slate-200 pt-2 text-[10px] leading-relaxed text-slate-500">This receipt confirms payment for educational video access only. It is not proof of any Aadhaar update or government approval.</p>
                </div>
                </>
              )}
              {receipt && (
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => window.print()} className="py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5">
                    <Printer className="w-4 h-4" /> Print / Save PDF
                  </button>
                  <a href={`https://wa.me/919360714846?text=${encodeURIComponent(`Hello Tanshu Online, my video payment is successful. Receipt Reference: ${receipt.receiptReference}. Please help me if the video link is unavailable.`)}`} target="_blank" rel="noopener noreferrer" className="py-2.5 rounded-xl bg-green-600 text-white text-xs font-bold flex items-center justify-center gap-1.5">
                    <MessageCircle className="w-4 h-4" /> WhatsApp Help
                  </a>
                </div>
              )}
              <button type="button" onClick={() => receipt ? onPaymentSuccess(video.id, sanitizedPhone, verifiedSessionToken || undefined) : onClose()} className="w-full py-3 rounded-xl bg-slate-950 text-white text-xs font-extrabold">
                {receipt ? 'Continue to Watch Video' : 'Close'}
              </button>
            </div>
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
  );
};

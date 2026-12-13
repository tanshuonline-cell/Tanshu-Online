import React, { useEffect, useRef, useState } from 'react';
import { X, ShieldCheck, Mail, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface Props { isOpen: boolean; onClose: () => void; onAuthenticated: () => void; category?: string; }
declare global { interface Window { google?: any; } }

export const CustomerContactAuthModal: React.FC<Props> = ({ isOpen, onClose, onAuthenticated, category = 'contact' }) => {
  const { isHindi } = useLanguage();
  const [clientId, setClientId] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const onAuthenticatedRef = useRef(onAuthenticated);
  const authInProgressRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep the latest completion callback without restarting Google's sign-in client.
  useEffect(() => {
    onAuthenticatedRef.current = onAuthenticated;
  }, [onAuthenticated]);

  useEffect(() => {
    if (!isOpen) return;
    setIsClosing(false);
    setSuccess(false);
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
    };
  }, [isOpen]);

  const closeWithAnimation = () => {
    if (loading || success || isClosing) return;
    setIsClosing(true);
    closeTimerRef.current = setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 190);
  };

  useEffect(() => {
    if (!isOpen) {
      authInProgressRef.current = false;
      return;
    }
    let active = true;
    setError('');
    setReady(false);
    setLoading(false);
    setSuccess(false);
    authInProgressRef.current = false;
    fetch('/api/customer-contact/config', { cache: 'no-store' })
      .then(async response => {
        const data = await response.json();
        if (!response.ok || !data.googleConfigured || !data.googleClientId) throw new Error('Google Sign-In is not configured on this preview yet. The website administrator must add the Google OAuth Client ID.');
        if (active) setClientId(data.googleClientId);
      })
      .catch(err => { if (active) setError(err instanceof Error ? err.message : 'Unable to load Google sign-in.'); });
    return () => { active = false; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !clientId) return;
    let active = true;
    const render = () => {
      if (!active || !window.google?.accounts?.id) return;
      const mount = document.getElementById('tanshu-google-contact-button');
      if (!mount) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        auto_select: false,
        cancel_on_tap_outside: true,
        callback: async (response: { credential?: string }) => {
          if (!response.credential || authInProgressRef.current) return;
          authInProgressRef.current = true;
          setLoading(true);
          setError('');
          try {
            const result = await fetch('/api/customer-contact/auth', {
              method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ credential: response.credential, category })
            });
            const data = await result.json();
            if (!result.ok || !data.success) throw new Error(data.error || 'Google sign-in failed.');
            window.dispatchEvent(new Event('tanshu:customer-authenticated'));
            setSuccess(true);
            successTimerRef.current = setTimeout(() => onAuthenticatedRef.current(), 1050);
          } catch (err) {
            authInProgressRef.current = false;
            setError(err instanceof Error ? err.message : 'Unable to complete sign-in.');
          } finally {
            setLoading(false);
          }
        }
      });

      mount.innerHTML = '';
      window.google.accounts.id.renderButton(mount, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', width: 320, logo_alignment: 'left' });
      setReady(true);
    };

    if (window.google?.accounts?.id) render();
    else {
      let script = document.querySelector<HTMLScriptElement>('script[data-tanshu-google-identity]');
      if (!script) {
        script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.dataset.tanshuGoogleIdentity = 'true';
        document.head.appendChild(script);
      }
      script.addEventListener('load', render);
      script.addEventListener('error', () => {
        if (active) setError('Google Sign-In could not be loaded. Please check your connection and try again.');
      }, { once: true });
      return () => { active = false; script?.removeEventListener('load', render); };
    }
    return () => { active = false; };
  }, [isOpen, clientId]);

  if (!isOpen) return null;
  return (
    <>
      <style>{`
        @keyframes tanshu-auth-backdrop-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes tanshu-auth-backdrop-out { from { opacity: 1; } to { opacity: 0; } }
        @keyframes tanshu-auth-card-in { from { opacity: 0; transform: translateY(14px) scale(.965); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes tanshu-auth-card-out { from { opacity: 1; transform: translateY(0) scale(1); } to { opacity: 0; transform: translateY(8px) scale(.98); } }
        @keyframes tanshu-auth-success-pop { 0% { opacity: 0; transform: scale(.65); } 70% { opacity: 1; transform: scale(1.08); } 100% { opacity: 1; transform: scale(1); } }
        @media (prefers-reduced-motion: reduce) { .tanshu-auth-motion { animation-duration: 1ms !important; } }
      `}</style>
      <div className={`fixed inset-0 z-[10050] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm tanshu-auth-motion ${isClosing ? 'animate-[tanshu-auth-backdrop-out_190ms_ease_forwards]' : 'animate-[tanshu-auth-backdrop-in_220ms_ease-out_both]'}`} role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) closeWithAnimation(); }}>
        <section className={`w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl tanshu-auth-motion ${isClosing ? 'animate-[tanshu-auth-card-out_190ms_ease_forwards]' : 'animate-[tanshu-auth-card-in_280ms_cubic-bezier(0.16,1,0.3,1)_both]'}`} role="dialog" aria-modal="true" aria-labelledby="contact-auth-title">
          <div className="flex items-center justify-between bg-[#0A1324] px-5 py-4 text-white">
            <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600"><ShieldCheck className="h-5 w-5" /></span><div><h2 id="contact-auth-title" className="text-sm font-extrabold">{isHindi ? 'संपर्क करने के लिए साइन इन करें' : 'Sign in to Contact Us'}</h2><p className="text-[10px] text-slate-300">TANSHU ONLINE · Free Customer Account</p></div></div>
            <button type="button" onClick={closeWithAnimation} disabled={loading || success || isClosing} className="rounded-lg p-2 text-slate-300 transition-colors duration-200 hover:bg-white/10 hover:text-white disabled:opacity-50" aria-label="Close"><X className="h-5 w-5" /></button>
          </div>
          {success ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center gap-3 px-6 py-8 text-center">
              <div className="animate-[tanshu-auth-success-pop_480ms_cubic-bezier(0.16,1,0.3,1)_both] rounded-full bg-emerald-50 p-4 text-emerald-600 shadow-sm shadow-emerald-100"><CheckCircle2 className="h-12 w-12" strokeWidth={2.2} /></div>
              <h3 className="text-lg font-extrabold text-slate-900">{isHindi ? 'साइन-इन सफल!' : 'Sign-in Successful!'}</h3>
              <p className="text-sm text-slate-600">{isHindi ? 'आपका Google खाता सुरक्षित रूप से सत्यापित हो गया है।' : 'Your Google account has been verified successfully.'}</p>
              <span className="mt-1 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{isHindi ? 'आगे बढ़ रहे हैं…' : 'Continuing securely…'}</span>
            </div>
          ) : (
            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs leading-5 text-emerald-950"><strong>{isHindi ? '100% मुफ्त साइन-इन' : '100% Free Sign-In'}</strong><p>{isHindi ? 'WhatsApp, ईमेल, Instagram या Facebook पर हमसे संपर्क करने से पहले एक बार Google से साइन इन करें।' : 'Sign in once with your Google account before contacting us through WhatsApp, email, Instagram or Facebook.'}</p></div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700"><Mail className="h-4 w-4 text-rose-600" />{isHindi ? 'अपना Gmail खाता चुनें' : 'Choose your Gmail account'}</div>
              <div className="flex min-h-11 flex-col items-center justify-center"><div className="flex min-h-11 items-center justify-center">{!ready && !error && <Loader2 className="h-5 w-5 animate-spin text-slate-400" />}</div><div id="tanshu-google-contact-button" className="flex justify-center" /></div>
              {loading && <p className="text-center text-xs text-slate-500">{isHindi ? 'आपका खाता सत्यापित हो रहा है…' : 'Verifying your Google account…'}</p>}
              {error && <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-900"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" /><span>{error}</span></div>}
              <p className="text-center text-[10px] leading-4 text-slate-500">{isHindi ? 'ब्राउज़र में पहले से लॉगिन Google खाते भी चुन सकते हैं। कोई OTP या भुगतान नहीं।' : 'You can choose a Google account already signed in to this browser. No OTP or payment required.'}</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
};

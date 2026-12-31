import React, { useEffect, useState } from 'react';
import { SkipForward, Sparkles } from 'lucide-react';

/**
 * Temporary New Year 2027 opening. The previous HomepageOpeningExperience
 * remains intact in the codebase and can be restored through the switch in App.tsx.
 */
export const NewYear2027Intro: React.FC = () => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (window.location.pathname !== '/') {
      setVisible(false);
      return;
    }

    try {
      if (window.sessionStorage.getItem('tanshu-new-year-2027-intro-seen') === '1') {
        setVisible(false);
        return;
      }
      window.sessionStorage.setItem('tanshu-new-year-2027-intro-seen', '1');
    } catch {
      // Continue with the short intro if session storage is unavailable.
    }

    const timer = window.setTimeout(() => setVisible(false), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="new-year-2027-intro fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-[#071329] px-4 py-5 text-white"
      role="status"
      aria-label="Tanshu Online wishes you a Happy New Year 2027"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_48%,rgba(132,76,22,.35),transparent_60%),linear-gradient(135deg,#061329_0%,#101d3c_52%,#210d22_100%)]" />
      <div className="absolute inset-0 opacity-35 new-year-stars" />
      <div className="absolute left-1/2 top-1/2 h-[min(90vw,680px)] w-[min(90vw,680px)] -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-200/15" />
      <div className="relative z-10 mx-auto grid w-full max-w-5xl items-center gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(220px,310px)] sm:gap-8">
        <div className="order-2 text-center sm:order-1 sm:text-left">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-200/35 bg-amber-100/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.22em] text-amber-100 sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" /> Tanshu Online wishes you
          </div>
          <h1 className="new-year-title text-4xl font-black leading-[1.05] tracking-tight text-transparent sm:text-5xl lg:text-6xl">
            Happy New Year <span className="block text-amber-300">2027</span>
          </h1>
          <div className="my-4 h-px w-full max-w-sm bg-gradient-to-r from-transparent via-amber-300/80 to-transparent sm:mx-0 mx-auto" />
          <p className="mx-auto max-w-xl text-base font-semibold leading-relaxed text-white sm:mx-0 sm:text-lg">
            आपको और आपके परिवार को
            <span className="block text-amber-200">Tanshu Online की ओर से</span>
            नए साल की हार्दिक शुभकामनाएँ।
          </p>
          <p className="mt-4 text-xs font-medium tracking-[.16em] text-slate-300">नया साल • नई उम्मीदें • नई शुरुआत</p>
          <div className="mx-auto mt-5 h-1 w-44 overflow-hidden rounded-full bg-white/15 sm:mx-0">
            <span className="new-year-progress block h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-100 to-orange-400" />
          </div>
        </div>
        <div className="order-1 mx-auto w-full max-w-[230px] sm:order-2 sm:max-w-[310px]">
          <div className="new-year-portrait relative overflow-hidden rounded-[2rem] border border-amber-200/55 bg-[#321b28] p-1 shadow-[0_0_65px_rgba(245,158,11,.2)]">
            <img
              src="data:image/jpeg;base64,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"
              alt="A woman welcoming everyone with folded hands in Namaste"
              className="aspect-[4/5] w-full rounded-[1.7rem] object-cover object-center"
              fetchPriority="high"
            />
            <div className="pointer-events-none absolute inset-x-1 bottom-1 h-20 rounded-b-[1.7rem] bg-gradient-to-t from-[#160d18]/80 to-transparent" />
            <span className="absolute bottom-3 left-0 right-0 text-center text-xs font-bold tracking-[.2em] text-amber-100">NAMASTE</span>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/20 px-3 py-2 text-[11px] font-semibold text-white/85 backdrop-blur transition hover:border-amber-200/60 hover:bg-white/10 hover:text-white"
        aria-label="Skip New Year greeting"
      >
        Skip <SkipForward className="h-3 w-3" />
      </button>
      <style>{`
        .new-year-2027-intro { animation: new-year-in .35s ease-out both; }
        .new-year-title { animation: new-year-rise .55s .08s both; }
        .new-year-portrait { animation: new-year-portrait .8s cubic-bezier(.2,.8,.2,1) both; }
        .new-year-progress { width: 100%; transform-origin: left; animation: new-year-fill 1.8s linear both; }
        .new-year-stars { background-image: radial-gradient(2px 2px at 15% 25%,#ffe8ad 55%,transparent 70%),radial-gradient(2px 2px at 80% 18%,#fff 55%,transparent 70%),radial-gradient(1.5px 1.5px at 72% 78%,#ffd58a 55%,transparent 70%),radial-gradient(2px 2px at 28% 82%,#fff 55%,transparent 70%); }
        @keyframes new-year-in { from { opacity: 0 } to { opacity: 1 } }
        @keyframes new-year-rise { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes new-year-portrait { from { opacity: 0; transform: translateY(12px) scale(.96) } to { opacity: 1; transform: translateY(0) scale(1) } }
        @keyframes new-year-fill { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        @media (max-height: 620px) { .new-year-2027-intro { overflow-y: auto; } .new-year-2027-intro > div.relative { gap: 1rem; } }
        @media (prefers-reduced-motion: reduce) { .new-year-2027-intro,.new-year-title,.new-year-portrait,.new-year-progress { animation: none !important; } }
      `}</style>
    </div>
  );
};

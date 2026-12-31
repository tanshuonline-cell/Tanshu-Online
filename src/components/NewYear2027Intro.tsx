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
              src="/images/new-year-2027-namaste.webp"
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

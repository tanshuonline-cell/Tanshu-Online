import React, { useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { SkipForward } from 'lucide-react';

/** Short premium Tanshu Online brand intro. The previous intro component remains untouched. */
export const NewYear2027Intro: React.FC = () => {
  const [visible, setVisible] = useState(true);

  useLayoutEffect(() => {
    const boot = document.getElementById('tanshu-intro-boot');
    if (boot) boot.remove();
  }, []);

  useEffect(() => {
    if (window.location.pathname !== '/') {
      setVisible(false);
      return;
    }

    try {
      if (window.sessionStorage.getItem('tanshu-home-intro-seen') === '1') {
        setVisible(false);
        return;
      }
      window.sessionStorage.setItem('tanshu-home-intro-seen', '1');
    } catch {
      // Continue with the short intro if session storage is unavailable.
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(false);
      return;
    }

    const timer = window.setTimeout(() => setVisible(false), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return createPortal((
    <div
      className="tanshu-brand-intro fixed inset-0 z-[2147482999] flex items-center justify-center overflow-hidden bg-[#02040a] px-5 text-white"
      role="status"
      aria-label="Tanshu Online"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(30,64,120,.52),transparent_55%),radial-gradient(ellipse_at_80%_85%,rgba(180,120,35,.13),transparent_38%),linear-gradient(135deg,#030712,#0b1730_58%,#080d1a)]" />
      <div className="absolute inset-0 tanshu-intro-stars opacity-40" />
      <div className="absolute h-[min(72vw,430px)] w-[min(72vw,430px)] rounded-full border border-amber-200/10" />
      <div className="absolute h-[min(58vw,340px)] w-[min(58vw,340px)] rounded-full border border-sky-100/[0.08]" />
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="tanshu-intro-logo relative mb-5 flex h-24 w-24 items-center justify-center rounded-[1.8rem] border border-amber-200/45 bg-white/[0.06] p-2 shadow-[0_0_65px_rgba(217,164,65,.19)] backdrop-blur-sm sm:h-28 sm:w-28">
          <span className="absolute -inset-1 rounded-[2rem] border border-white/[0.08]" />
          <img src="/assets/app-icon.png" alt="Tanshu Online T logo" className="h-full w-full rounded-[1.25rem] object-contain" />
        </div>
        <div className="tanshu-intro-copy">
          <p className="text-[1.65rem] font-extrabold tracking-[.13em] sm:text-3xl">
            TANSHU <span className="text-amber-300">ONLINE</span>
          </p>
          <p className="mt-2 text-[9px] font-semibold uppercase tracking-[.3em] text-slate-300 sm:text-[10px]">
            Digital Services · Creative Solutions
          </p>
        </div>
        <div className="mt-5 flex items-center gap-2">
          <span className="h-px w-9 bg-gradient-to-r from-transparent to-amber-300" />
          <span className="h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_12px_rgba(252,211,77,.9)]" />
          <span className="h-px w-9 bg-gradient-to-l from-transparent to-amber-300" />
        </div>
        <p className="mt-4 text-[11px] font-medium tracking-wide text-slate-300 sm:text-xs">
          Your Digital World, All in One Place
        </p>
        <div className="mt-5 h-[2px] w-36 overflow-hidden rounded-full bg-white/10">
          <span className="tanshu-intro-progress block h-full w-full origin-left rounded-full bg-gradient-to-r from-amber-400 via-yellow-100 to-sky-300" />
        </div>
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="absolute bottom-5 right-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-3.5 py-2 text-[11px] font-semibold text-slate-200 backdrop-blur transition hover:border-amber-200/60 hover:bg-white/10 hover:text-white"
        aria-label="Skip intro"
      >
        Skip intro <SkipForward className="h-3 w-3" />
      </button>
      <style>{`
        .tanshu-brand-intro { animation: tanshu-intro-in .32s ease-out both; }
        .tanshu-intro-logo { animation: tanshu-logo-enter .55s cubic-bezier(.2,.8,.2,1) both; }
        .tanshu-intro-copy { animation: tanshu-copy-enter .5s .12s ease-out both; }
        .tanshu-intro-progress { animation: tanshu-progress 1.5s linear both; }
        .tanshu-intro-stars {
          background-image: radial-gradient(1.5px 1.5px at 18% 22%,#fef3c7 55%,transparent 70%),radial-gradient(1px 1px at 78% 28%,#fff 55%,transparent 70%),radial-gradient(1.5px 1.5px at 70% 78%,#fcd34d 55%,transparent 70%),radial-gradient(1px 1px at 30% 82%,#fff 55%,transparent 70%);
        }
        @keyframes tanshu-intro-in { from { opacity: 0 } to { opacity: 1 } }
        @keyframes tanshu-logo-enter { from { opacity: 0; transform: translateY(9px) scale(.86) } to { opacity: 1; transform: translateY(0) scale(1) } }
        @keyframes tanshu-copy-enter { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes tanshu-progress { from { transform: scaleX(0) } to { transform: scaleX(1) } }
        @media (prefers-reduced-motion: reduce) { .tanshu-brand-intro,.tanshu-intro-logo,.tanshu-intro-copy,.tanshu-intro-progress { animation: none !important; } }
      `}</style>
    </div>
  ), document.body);
};

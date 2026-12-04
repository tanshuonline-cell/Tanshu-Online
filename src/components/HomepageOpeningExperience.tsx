import React, { useEffect, useState } from 'react';
import { Sparkles, SkipForward } from 'lucide-react';

/** Short brand intro followed by a soft cinematic reveal; never moves the page. */
export const HomepageOpeningExperience: React.FC = () => {
  const [revealing, setRevealing] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (window.location.pathname !== '/') return;

    // Play the opening experience once per browser tab, not every time a
    // visitor returns to the homepage from an internal section or page.
    try {
      if (window.sessionStorage.getItem('tanshu-home-intro-seen') === '1') {
        setFinished(true);
        return;
      }
      window.sessionStorage.setItem('tanshu-home-intro-seen', '1');
    } catch {
      // If session storage is unavailable, preserve the normal intro behavior.
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFinished(true);
      return;
    }
    const revealTimer = window.setTimeout(() => {
      setRevealing(true);
      window.setTimeout(() => {
        setFinished(true);
      }, 680);
    }, 1350);
    return () => window.clearTimeout(revealTimer);
  }, []);

  const skip = () => {
    setRevealing(false);
    setFinished(true);
  };

  if (finished) return null;

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#030712] px-5 text-white transition-[opacity,filter,transform] duration-700 ease-out ${revealing ? 'pointer-events-none scale-[1.035] opacity-0 blur-xl' : 'opacity-100 blur-0'}`} role="status" aria-label="TANSHU ONLINE opening animation">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(30,64,175,.38),transparent_58%),radial-gradient(ellipse_at_15%_85%,rgba(16,185,129,.12),transparent_35%)]" />
      <div className="absolute -left-24 top-1/4 h-64 w-64 rounded-full border border-white/10 animate-pulse" />
      <div className="absolute -right-24 bottom-1/4 h-72 w-72 rounded-full border border-amber-300/10 animate-[intro-orbit_5s_linear_infinite]" />
      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-[1.7rem] border border-white/20 bg-white/[0.07] shadow-[0_0_70px_rgba(59,130,246,.28)] backdrop-blur-xl animate-[intro-pop_.7s_cubic-bezier(.2,.8,.2,1)_both]">
          <span className="absolute -top-1 left-4 h-1 w-8 rounded-full bg-[#FF9933]" />
          <span className="absolute -bottom-1 right-4 h-1 w-8 rounded-full bg-[#138808]" />
          <Sparkles className="h-9 w-9 text-amber-300" />
        </div>
        <div className="animate-[intro-rise_.65s_.12s_both]">
          <p className="text-2xl font-black tracking-[.12em] sm:text-3xl">TANSHU <span className="text-sky-300">ONLINE</span></p>
          <p className="mt-2 text-[10px] font-bold uppercase tracking-[.28em] text-slate-300 sm:text-xs">Digital Services · Creative Solutions</p>
        </div>
        <div className="mt-7 flex items-center gap-2">
          <span className="h-1 w-8 rounded-full bg-[#FF9933]" />
          <span className="h-1 w-8 rounded-full bg-white" />
          <span className="h-1 w-8 rounded-full bg-[#138808]" />
        </div>
        <p className="mt-5 text-xs font-semibold tracking-wide text-slate-300">Your Digital World, All in One Place</p>
        <div className="mt-7 h-1 w-40 overflow-hidden rounded-full bg-white/10">
          <span className="block h-full w-full origin-left rounded-full bg-gradient-to-r from-sky-400 via-white to-emerald-400 animate-[intro-progress_1.25s_linear_both]" />
        </div>
        <button onClick={skip} className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white">
          <SkipForward className="h-3 w-3" /> Skip intro
        </button>
      </div>
      <style>{`
        @keyframes intro-pop { from { opacity: 0; transform: scale(.72) rotate(-9deg); } to { opacity: 1; transform: scale(1) rotate(0); } }
        @keyframes intro-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes intro-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes intro-orbit { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
      `}</style>
    </div>
  );
};

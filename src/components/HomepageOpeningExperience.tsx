import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, ArrowDown, SkipForward } from 'lucide-react';

/**
 * A lightweight first-visit-on-page-load brand intro and homepage overview.
 * The tour is deliberately interruptible and never runs on dedicated routes.
 */
export const HomepageOpeningExperience: React.FC = () => {
  const [introVisible, setIntroVisible] = useState(true);
  const [tourVisible, setTourVisible] = useState(false);
  const [finished, setFinished] = useState(false);
  const cancelled = useRef(false);
  const frame = useRef<number | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (window.location.pathname !== '/') return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setIntroVisible(false);
      setFinished(true);
      return;
    }

    const cancelTour = () => {
      cancelled.current = true;
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      timers.current.forEach(window.clearTimeout);
      setIntroVisible(false);
      setTourVisible(false);
      setFinished(true);
    };

    const startTour = () => {
      if (cancelled.current) return;
      setIntroVisible(false);
      setTourVisible(true);
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (maxScroll < 120) {
        setTourVisible(false);
        setFinished(true);
        return;
      }

      const animateLeg = (from: number, to: number, duration: number, done: () => void) => {
        const start = performance.now();
        const tick = (now: number) => {
          if (cancelled.current) return;
          const progress = Math.min(1, (now - start) / duration);
          const eased = progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;
          window.scrollTo(0, from + (to - from) * eased);
          if (progress < 1) frame.current = requestAnimationFrame(tick);
          else done();
        };
        frame.current = requestAnimationFrame(tick);
      };

      animateLeg(window.scrollY, maxScroll, 3100, () => {
        timers.current.push(window.setTimeout(() => {
          if (cancelled.current) return;
          animateLeg(window.scrollY, 0, 1900, () => {
            setTourVisible(false);
            setFinished(true);
          });
        }, 260));
      });
    };

    const introTimer = window.setTimeout(startTour, 1450);
    timers.current.push(introTimer);
    const interruptEvents: Array<keyof WindowEventMap> = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    interruptEvents.forEach((eventName) => window.addEventListener(eventName, cancelTour, { passive: true }));
    return () => {
      cancelled.current = true;
      timers.current.forEach(window.clearTimeout);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      interruptEvents.forEach((eventName) => window.removeEventListener(eventName, cancelTour));
    };
  }, []);

  const skip = () => {
    cancelled.current = true;
    timers.current.forEach(window.clearTimeout);
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIntroVisible(false);
    setTourVisible(false);
    setFinished(true);
  };

  if (finished || (!introVisible && !tourVisible)) return null;

  return (
    <>
      {introVisible && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#030712] px-5 text-white" role="status" aria-label="TANSHU ONLINE opening animation">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(30,64,175,.38),transparent_58%),radial-gradient(ellipse_at_15%_85%,rgba(16,185,129,.12),transparent_35%)]" />
          <div className="absolute -left-24 top-1/4 h-64 w-64 rounded-full border border-white/10 animate-ping [animation-duration:1.8s]" />
          <div className="absolute -right-24 bottom-1/4 h-72 w-72 rounded-full border border-amber-300/10 animate-pulse" />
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
              <span className="block h-full w-full origin-left rounded-full bg-gradient-to-r from-sky-400 via-white to-emerald-400 animate-[intro-progress_1.35s_linear_both]" />
            </div>
            <button onClick={skip} className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white">
              <SkipForward className="h-3 w-3" /> Skip intro
            </button>
          </div>
          <style>{`
            @keyframes intro-pop { from { opacity: 0; transform: scale(.72) rotate(-9deg); } to { opacity: 1; transform: scale(1) rotate(0); } }
            @keyframes intro-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
            @keyframes intro-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
          `}</style>
        </div>
      )}
      {tourVisible && (
        <div className="pointer-events-none fixed bottom-5 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/15 bg-[#07152f]/90 px-4 py-2 text-xs font-semibold text-white shadow-2xl backdrop-blur-xl">
          <ArrowDown className="h-4 w-4 animate-bounce text-amber-300" />
          Discover TANSHU ONLINE
          <button onClick={skip} className="pointer-events-auto rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold hover:bg-white/20">Skip tour</button>
        </div>
      )}
    </>
  );
};

import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Landmark } from 'lucide-react';

const SARKARI_TALK_URL = 'https://portal.sarkaritalk.workers.dev/';

export const SarkariTalkFloatingBadge: React.FC = () => {
  const [visible, setVisible] = useState(() =>
    window.location.pathname === '/' && !document.documentElement.dataset.tanshuActiveTool
  );
  const [expanded, setExpanded] = useState(false);

  // Keep this tiny promotion exclusive to the idle homepage. Existing tools,
  // editors, login and other workspaces must never be covered by the badge.
  useEffect(() => {
    const updateVisibility = () => {
      const shouldShow = window.location.pathname === '/' && !document.documentElement.dataset.tanshuActiveTool;
      setVisible(shouldShow);
      if (!shouldShow) setExpanded(false);
    };
    updateVisibility();
    const observer = new MutationObserver(updateVisibility);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tanshu-active-tool'] });
    window.addEventListener('popstate', updateVisibility);
    return () => {
      observer.disconnect();
      window.removeEventListener('popstate', updateVisibility);
    };
  }, []);

  // Start halfway through the CSC & Cyber Cafe Tools badge's cycle.
  // This keeps the two invitations alternating, with a clear gap between them.
  useEffect(() => {
    if (!visible) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setExpanded(false);
      return;
    }
    let openTimer = 0;
    let closeTimer = 0;
    let cycleTimer = 0;
    let mounted = true;
    const cycle = () => {
      if (!mounted) return;
      setExpanded(false);
      openTimer = window.setTimeout(() => {
        if (!mounted) return;
        setExpanded(true);
        closeTimer = window.setTimeout(() => {
          if (!mounted) return;
          setExpanded(false);
          cycleTimer = window.setTimeout(cycle, 5600);
        }, 3900);
      }, 1700);
    };
    // CSC starts first; New Sarkari Talk begins 5.6s later.
    const initialTimer = window.setTimeout(cycle, 5600);
    return () => {
      mounted = false;
      window.clearTimeout(initialTimer);
      window.clearTimeout(openTimer);
      window.clearTimeout(closeTimer);
      window.clearTimeout(cycleTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <aside className="pointer-events-none fixed bottom-[max(14px,env(safe-area-inset-bottom))] left-3 z-[85] sm:bottom-5 sm:left-4" aria-label="Explore Sarkari Talk">
      <a
        href={SARKARI_TALK_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Explore New Sarkari Talk — opens in a new tab"
        title="Explore New Sarkari Talk"
        className={`sarkari-talk-float pointer-events-auto group flex h-[38px] items-center overflow-hidden rounded-full border border-white/15 bg-slate-950/90 text-white shadow-[0_7px_24px_rgba(15,23,42,.22)] backdrop-blur-xl transition-[width,box-shadow,background-color,transform] duration-700 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-[0_10px_28px_rgba(15,23,42,.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 ${expanded ? 'w-[212px] sm:w-[220px]' : 'w-[38px]'}`}
      >
        <span className="relative ml-[3px] flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-300 via-teal-500 to-emerald-700 text-white shadow-[0_0_13px_rgba(45,212,191,.28)]">
          <Landmark className="h-[15px] w-[15px]" strokeWidth={2.1} />
          <span className="absolute right-0 top-0 h-2 w-2 rounded-full border border-slate-950 bg-amber-300" />
        </span>
        <span className={`flex min-w-0 items-center gap-2 whitespace-nowrap pl-2.5 pr-3 transition-[opacity,transform] duration-300 ${expanded ? 'translate-x-0 opacity-100' : 'pointer-events-none -translate-x-1 opacity-0'}`}>
          <span className="flex min-w-0 flex-col leading-none">
            <span className="text-[9px] font-extrabold tracking-[0.11em] text-white">NEW SARKARI TALK</span>
            <span className="mt-1 text-[8px] font-medium text-teal-100/80">सरकारी योजनाएँ और सेवाएँ</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-teal-300/25 bg-teal-400/15 px-2 py-1 text-[8px] font-bold tracking-wide text-teal-100">
            EXPLORE <ArrowUpRight className="h-2.5 w-2.5 tanshu-cta-arrow" />
          </span>
        </span>
      </a>
    </aside>
  );
};

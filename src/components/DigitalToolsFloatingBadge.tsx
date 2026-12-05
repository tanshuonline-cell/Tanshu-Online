import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Layers } from 'lucide-react';

const DIGITAL_TOOLS_URL = 'https://tanshu-digital-tools.pages.dev';

export const DigitalToolsFloatingBadge: React.FC = () => {
  const [visible, setVisible] = useState(() =>
    window.location.pathname === '/' && !document.documentElement.dataset.tanshuActiveTool
  );
  const [expanded, setExpanded] = useState(false);

  // Match the Sarkari Talk pill: show only on the idle homepage, never over a workspace.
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

  // Reuse the same gentle expand/collapse rhythm and reduced-motion support.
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
    cycle();
    return () => {
      mounted = false;
      window.clearTimeout(openTimer);
      window.clearTimeout(closeTimer);
      window.clearTimeout(cycleTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <aside className="pointer-events-none fixed bottom-[max(14px,env(safe-area-inset-bottom))] right-3 z-[85] sm:bottom-5 sm:right-4" aria-label="Explore CSC and Cyber Cafe Tools">
      <a
        href={DIGITAL_TOOLS_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Explore CSC and Cyber Cafe Tools — opens in a new tab"
        title="Explore CSC & Cyber Cafe Tools"
        className={`digital-tools-float pointer-events-auto group flex h-[38px] items-center justify-end overflow-hidden rounded-full border border-white/15 bg-slate-950/90 text-white shadow-[0_7px_24px_rgba(15,23,42,.22)] backdrop-blur-xl transition-[width,box-shadow,background-color,transform] duration-700 ease-[cubic-bezier(.22,1,.36,1)] hover:-translate-y-0.5 hover:bg-slate-900 hover:shadow-[0_10px_28px_rgba(15,23,42,.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 ${expanded ? 'w-[232px] sm:w-[246px]' : 'w-[38px]'}`}
      >
        <span className={`flex min-w-0 items-center gap-2 whitespace-nowrap pl-3 pr-2 transition-[opacity,transform] duration-300 ${expanded ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-1 opacity-0'}`}>
          <span className="flex min-w-0 flex-col leading-none">
            <span className="text-[9px] font-extrabold tracking-[0.08em] text-white">CSC & CYBER CAFE TOOLS</span>
            <span className="mt-1 text-[8px] font-medium text-violet-100/85">Smart tools for your digital work</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-violet-300/25 bg-violet-400/15 px-2 py-1 text-[8px] font-bold tracking-wide text-violet-100">
            EXPLORE <ArrowUpRight className="h-2.5 w-2.5 tanshu-cta-arrow" />
          </span>
        </span>
        <span className="relative mr-[3px] flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-300 via-indigo-500 to-blue-700 text-white shadow-[0_0_13px_rgba(129,140,248,.32)]">
          <Layers className="h-[15px] w-[15px]" strokeWidth={2.1} />
          <span className="absolute right-0 top-0 h-2 w-2 rounded-full border border-slate-950 bg-amber-300" />
        </span>
      </a>
    </aside>
  );
};

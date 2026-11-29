import React, { useCallback, useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

type VisitorResponse = { success?: boolean; total?: number };

function getPersistentVisitorId(): string {
  const key = 'tanshu_unique_visitor_id';
  try {
    let id = localStorage.getItem(key);
    if (!id) {
      id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : 'visitor-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36);
      localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return 'visitor-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36);
  }
}

export const TotalVisitorsCounter: React.FC = () => {
  const { isHindi } = useLanguage();
  const [total, setTotal] = useState<number | null>(null);
  const [visible, setVisible] = useState(() => window.location.pathname === '/' && !document.documentElement.dataset.tanshuActiveTool);
  const visitorId = getPersistentVisitorId();

  const updateVisibility = useCallback(() => {
    setVisible(window.location.pathname === '/' && !document.documentElement.dataset.tanshuActiveTool);
  }, []);

  const recordVisit = useCallback(async () => {
    if (document.visibilityState === 'hidden') return;
    const path = window.location.pathname;
    if (path === '/admin' || path === '/digital-seva-admin') return;
    try {
      const response = await fetch('/api/visitors', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId }),
        keepalive: true,
      });
      const data = await response.json() as VisitorResponse;
      if (response.ok && data.success && Number.isFinite(data.total)) setTotal(data.total as number);
    } catch {
      // Visitor counting is best-effort and must never interrupt the site.
    }
  }, [visitorId]);

  const refreshTotal = useCallback(async () => {
    try {
      const response = await fetch('/api/visitors', { credentials: 'same-origin', cache: 'no-store' });
      const data = await response.json() as VisitorResponse;
      if (response.ok && data.success && Number.isFinite(data.total)) setTotal(data.total as number);
    } catch {
      // Keep the last known count if the network is unavailable.
    }
  }, []);

  useEffect(() => {
    const observer = new MutationObserver(updateVisibility);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tanshu-active-tool'] });
    const routeTimer = window.setInterval(updateVisibility, 1000);
    const refreshTimer = window.setInterval(() => { void refreshTotal(); }, 60000);
    const onVisible = () => { if (document.visibilityState === 'visible') { updateVisibility(); void recordVisit(); } };
    window.addEventListener('popstate', updateVisibility);
    document.addEventListener('visibilitychange', onVisible);
    void recordVisit();
    return () => {
      observer.disconnect();
      window.clearInterval(routeTimer);
      window.clearInterval(refreshTimer);
      window.removeEventListener('popstate', updateVisibility);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [recordVisit, refreshTotal, updateVisibility]);

  if (!visible || total === null) return null;

  return (
    <aside className="pointer-events-none fixed right-3 top-[112px] z-[39] sm:right-5" aria-live="polite" aria-label={isHindi ? 'कुल वेबसाइट विजिटर' : 'Total website visitors'}>
      <div className="flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-3 py-2 text-slate-800 shadow-[0_5px_20px_rgba(15,23,42,.12)] backdrop-blur-xl">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-700">
          <Users className="h-4 w-4" />
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[9px] font-bold uppercase tracking-[.12em] text-slate-500">{isHindi ? 'कुल विजिटर' : 'TOTAL VISITORS'}</span>
          <span className="text-sm font-black tabular-nums text-slate-900">{total.toLocaleString(isHindi ? 'hi-IN' : 'en-IN')}</span>
        </span>
      </div>
    </aside>
  );
};

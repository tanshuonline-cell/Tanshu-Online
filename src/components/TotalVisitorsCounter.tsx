import React, { useCallback, useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

type VisitorResponse = { success?: boolean; total?: number };

// Display baseline: production visitor count will build on top of 10,000.
const VISITOR_STARTING_BASELINE = 10_000;
const VISITOR_DISPLAY_REFRESH_MS = 12 * 60 * 60 * 1000;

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

interface TotalVisitorsCounterProps { trackerOnly?: boolean; }

export const TotalVisitorsCounter: React.FC<TotalVisitorsCounterProps> = ({ trackerOnly = false }) => {
  const { isHindi } = useLanguage();
  const [total, setTotal] = useState<number | null>(null);
  const [visible, setVisible] = useState(() => !trackerOnly && window.location.pathname === '/' && !document.documentElement.dataset.tanshuActiveTool);
  const visitorId = getPersistentVisitorId();

  const updateVisibility = useCallback(() => {
    setVisible(!trackerOnly && window.location.pathname === '/' && !document.documentElement.dataset.tanshuActiveTool);
  }, [trackerOnly]);

  const refreshTotal = useCallback(async () => {
    try {
      const response = await fetch('/api/visitors', { credentials: 'same-origin', cache: 'no-store' });
      const data = await response.json() as VisitorResponse;
      if (response.ok && data.success && Number.isFinite(data.total)) setTotal(VISITOR_STARTING_BASELINE + (data.total as number));
    } catch {
      // Keep the last known count if the network is unavailable.
    }
  }, []);

  const recordVisit = useCallback(async () => {
    if (document.visibilityState === 'hidden') return;
    const path = window.location.pathname;
    if (trackerOnly ? path === '/' : path !== '/') return;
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
      // Tracking remains active; only the displayed total is refreshed from the 12-hour cached GET.
      if (response.ok && data.success && !trackerOnly) void refreshTotal();
    } catch {
      // Visitor counting is best-effort and must never interrupt the site.
    }
  }, [refreshTotal, trackerOnly, visitorId]);

  useEffect(() => {
    const observer = new MutationObserver(updateVisibility);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tanshu-active-tool'] });
    const routeTimer = window.setInterval(updateVisibility, 1000);
    // The displayed total is refreshed every 12 hours; the API also caches COUNT(*) at the edge.
    const refreshTimer = trackerOnly ? 0 : window.setInterval(() => { void refreshTotal(); }, VISITOR_DISPLAY_REFRESH_MS);
    const onVisible = () => { if (document.visibilityState === 'visible') { updateVisibility(); void recordVisit(); } };
    window.addEventListener('popstate', updateVisibility);
    document.addEventListener('visibilitychange', onVisible);
    void recordVisit();
    return () => {
      observer.disconnect();
      window.clearInterval(routeTimer);
      if (refreshTimer) window.clearInterval(refreshTimer);
      window.removeEventListener('popstate', updateVisibility);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [recordVisit, refreshTotal, trackerOnly, updateVisibility]);

  if (trackerOnly || !visible || total === null) return null;

  return (
    <aside className="inline-flex shrink-0" aria-live="polite" aria-label={isHindi ? 'कुल वेबसाइट विजिटर' : 'Total website visitors'} title={isHindi ? 'कुल वेबसाइट विजिटर' : 'Total website visitors'}>
      <div className="flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/90 px-2 text-emerald-900 shadow-sm sm:gap-2 sm:px-2.5">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-700">
          <Users className="h-3.5 w-3.5" />
        </span>
        <span className="flex flex-col justify-center leading-[1.05]">
          <span className="hidden text-[8px] font-bold uppercase tracking-[.08em] text-emerald-700 sm:block">{isHindi ? 'कुल विजिटर' : 'TOTAL VISITORS'}</span>
          <span className="text-xs font-black tabular-nums text-slate-900">{total.toLocaleString(isHindi ? 'hi-IN' : 'en-IN')}</span>
        </span>
      </div>
    </aside>
  );
};

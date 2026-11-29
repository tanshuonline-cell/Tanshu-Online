import React, { useCallback, useEffect, useState } from 'react';
import { Activity, ChevronDown, ChevronUp, Circle, Users, X } from 'lucide-react';

type ActivityUser = { display_name: string; tool_label: string; page_path: string; last_seen_at: string };
type ActivityResponse = { success?: boolean; total?: number; users?: ActivityUser[]; admin?: boolean };

const routeToolNames: Record<string, string> = {
  '/advanced-photo-studio-preview': 'Instant Passport Photo Studio',
  '/instant-passport-photo-studio': 'Instant Passport Photo Studio',
  '/csp-pvc-studio': 'Instant PVC Card Maker',
  '/instant-pvc-card-maker': 'Instant PVC Card Maker',
  '/whatsapp-selfie-passport-photo': 'WhatsApp Selfie to Passport Photo',
  '/whatsapp-selfie-to-passport-photo': 'WhatsApp Selfie to Passport Photo',
  '/instant-multi-customer-photo-maker': 'Instant Multi Customer Photo Maker',
  '/instant-multi-customer-photo-maker-studio': 'Instant Multi Customer Photo Maker',
  '/digital-seva': 'Digital Seva Center',
  '/digital-seva-admin': 'Digital Seva Admin',
  '/videos': 'Video Learning Center',
  '/photo-signature-resizer': 'Photo & Signature Resizer',
  '/auto-document-cropper': 'Auto Document Cropper',
  '/photo-background-remover': 'Photo Background Remover',
};

function getVisitorId(): string {
  try {
    let id = sessionStorage.getItem('tanshu_live_activity_id');
    if (!id) {
      id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : 'visitor-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36);
      sessionStorage.setItem('tanshu_live_activity_id', id);
    }
    return id;
  } catch {
    return 'visitor-' + Math.random().toString(36).slice(2) + '-' + Date.now().toString(36);
  }
}

function currentToolLabel(): string {
  const modalTool = document.documentElement.dataset.tanshuActiveTool;
  if (modalTool) return modalTool;
  const path = window.location.pathname;
  return routeToolNames[path] || (path.startsWith('/video/') ? 'Video Masterclass' : path === '/' ? 'Browsing Homepage' : 'Browsing Website');
}

export const LiveActivityWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [activity, setActivity] = useState<ActivityResponse>({ total: 0, users: [] });
  const [ready, setReady] = useState(false);
  const visitorId = getVisitorId();

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/activity/active', { credentials: 'include', cache: 'no-store' });
      const data = await response.json() as ActivityResponse;
      if (response.ok && data.success) {
        setActivity(data);
        setReady(true);
      } else {
        setReady(false);
      }
    } catch {
      setReady(false);
    }
  }, []);

  const heartbeat = useCallback(async () => {
    if (document.visibilityState === 'hidden') return;
    const path = window.location.pathname;
    if (path === '/admin' || path === '/digital-seva-admin') return;
    try {
      await fetch('/api/activity/ping', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId, tool: currentToolLabel(), path }),
        keepalive: true,
      });
    } catch {
      // Presence is best-effort and must never interrupt the website.
    }
  }, [visitorId]);

  useEffect(() => {
    void heartbeat();
    void refresh();
    const heartbeatTimer = window.setInterval(() => { void heartbeat(); }, 20000);
    const refreshTimer = window.setInterval(() => { void refresh(); }, 15000);
    const onVisible = () => { if (document.visibilityState === 'visible') { void heartbeat(); void refresh(); } };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(heartbeatTimer);
      window.clearInterval(refreshTimer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [heartbeat, refresh]);

  if (!ready) return null;

  return (
    <div className="fixed right-3 top-1/2 z-[90] -translate-y-1/2 sm:right-5" aria-live="polite">
      {open && (
        <section className="mb-2 w-[min(340px,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
          <header className="flex items-center justify-between bg-[#101C2E] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" /></span>
              <div>
                <h2 className="text-sm font-extrabold">Live Website Activity</h2>
                <p className="text-[10px] text-slate-300">{activity.total || 0} users active now</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white" aria-label="Close live activity"><X className="h-4 w-4" /></button>
          </header>
          {activity.admin ? (
            <div className="max-h-[55vh] space-y-1 overflow-y-auto p-2">
              {activity.users?.length ? activity.users.map((user, index) => (
                <article key={user.page_path + user.last_seen_at + index} className="flex items-start gap-3 rounded-xl px-2 py-3 hover:bg-slate-50">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-sm font-black text-teal-800">{(user.display_name || 'G').slice(0, 1).toUpperCase()}</div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold text-slate-900">{user.display_name}</p>
                    <p className="mt-0.5 text-[11px] leading-4 text-slate-600">{user.tool_label}</p>
                    <p className="mt-1 truncate text-[9px] text-slate-400">{user.page_path}</p>
                  </div>
                  <span className="mt-1 flex shrink-0 items-center gap-1 text-[9px] font-bold text-emerald-700"><Circle className="h-2 w-2 fill-current" /> Live</span>
                </article>
              )) : <p className="px-3 py-6 text-center text-xs text-slate-500">अभी कोई सक्रिय विजिटर नहीं है।</p>}
            </div>
          ) : (
            <div className="p-4 text-center">
              <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-teal-50 text-teal-700"><Users className="h-5 w-5" /></div>
              <p className="text-sm font-bold text-slate-800">{activity.total || 0} लोग अभी वेबसाइट पर सक्रिय हैं</p>
              <p className="mt-1 text-[10px] leading-4 text-slate-500">विजिटर्स की पहचान और इस्तेमाल किए जा रहे टूल्स की पूरी सूची केवल Admin देख सकता है।</p>
            </div>
          )}
          <footer className="border-t border-slate-100 px-3 py-2 text-center text-[9px] text-slate-400">हर 15–20 सेकंड में अपडेट · निजी जानकारी छिपी रहती है</footer>
        </section>
      )}
      <div className="flex justify-end">
        <button type="button" onClick={() => setOpen(value => !value)} className="group flex items-center gap-2 rounded-full border border-white/20 bg-[#0D9488] px-3.5 py-2.5 text-white shadow-[0_8px_28px_rgba(13,148,136,.35)] transition hover:-translate-y-0.5 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-300" aria-expanded={open} aria-label="Open live website activity">
          <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-50" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" /></span>
          <span className="text-xs font-extrabold tabular-nums">{activity.total || 0} Live</span>
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
};

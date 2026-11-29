import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Circle, Users } from 'lucide-react';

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
  const [activity, setActivity] = useState<ActivityResponse>({ total: 0, users: [] });
  const [ready, setReady] = useState(false);
  const [noticeIndex, setNoticeIndex] = useState(0);
  const [noticeVisible, setNoticeVisible] = useState(true);
  const [noticeExpanded, setNoticeExpanded] = useState(false);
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
    const refreshTimer = window.setInterval(() => { void refresh(); }, 10000);
    const onVisible = () => { if (document.visibilityState === 'visible') { void heartbeat(); void refresh(); } };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(heartbeatTimer);
      window.clearInterval(refreshTimer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [heartbeat, refresh]);

  const adminUsers = useMemo(() => activity.admin ? (activity.users || []) : [], [activity.admin, activity.users]);
  const currentUser = adminUsers.length ? adminUsers[noticeIndex % adminUsers.length] : null;

  // Start as a round message bubble, expand to reveal activity, then collapse again.
  useEffect(() => {
    let openTimer = 0;
    let closeTimer = 0;
    let nextTimer = 0;
    let mounted = true;

    const cycle = () => {
      if (!mounted) return;
      setNoticeVisible(true);
      setNoticeExpanded(false);
      openTimer = window.setTimeout(() => {
        if (!mounted) return;
        setNoticeExpanded(true);
        closeTimer = window.setTimeout(() => {
          if (!mounted) return;
          setNoticeExpanded(false);
          nextTimer = window.setTimeout(cycle, 2400);
        }, 5600);
      }, 950);
    };

    cycle();
    return () => {
      mounted = false;
      window.clearTimeout(openTimer);
      window.clearTimeout(closeTimer);
      window.clearTimeout(nextTimer);
    };
  }, [activity.admin, adminUsers.length]);

  if (!ready) return null;

  return (
    <aside className="pointer-events-none fixed right-3 top-1/2 z-[90] -translate-y-1/2 sm:right-5" aria-live="polite" aria-atomic="true">
      <div
        className={`overflow-hidden border border-white/70 bg-[linear-gradient(105deg,rgba(255,255,255,.94)_0%,rgba(248,250,252,.88)_78%,rgba(15,23,42,.78)_78%,rgba(15,23,42,.72)_100%)] text-slate-900 shadow-[0_8px_26px_rgba(15,23,42,.18)] backdrop-blur-2xl transition-[width,height,border-radius,box-shadow] duration-[900ms] ease-[cubic-bezier(.2,.7,.2,1)] ${noticeVisible ? 'translate-x-0 opacity-100' : 'translate-x-2 opacity-0'} ${noticeExpanded ? 'h-[56px] w-[min(176px,calc(100vw-1.25rem))] rounded-full' : 'h-9 w-9 rounded-full'}`}
      >
        {noticeExpanded ? (
          <div className="flex h-[56px] items-center gap-2 px-3 py-2">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-black tracking-[0.12em] text-emerald-700">LIVE</span>
                <span className="text-[11px] font-extrabold tabular-nums text-slate-900">{activity.total || 0}</span>
                <span className="text-[9px] font-semibold text-slate-700">{(activity.total || 0) === 1 ? 'online' : 'online'}</span>
              </div>
              {activity.admin && currentUser ? (
                <div key={currentUser.display_name + currentUser.last_seen_at} className="mt-1 border-t border-slate-300/70 pt-1">
                  <p className="truncate text-[10px] font-bold leading-tight text-slate-900">{currentUser.display_name || 'Guest User'}</p>
                  <p className="truncate text-[9px] font-medium text-slate-600">{currentUser.tool_label || 'Browsing Website'}</p>
                </div>
              ) : (
                <p className="mt-1 flex items-center gap-1 text-[9px] font-medium text-slate-600">
                  <Users className="h-2.5 w-2.5" /> Live visitor activity
                </p>
              )}
            </div>
            {activity.admin && currentUser && <Circle className="mr-1 h-2 w-2 shrink-0 fill-emerald-400 text-emerald-400" />}
          </div>
        ) : (
          <div className="flex h-9 w-9 items-center justify-center" aria-label={`Live ${activity.total || 0}`}>
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,.9)]" />
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};

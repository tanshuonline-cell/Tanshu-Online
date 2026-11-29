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

  // Cycle the compact toast for every viewer: show briefly, hide, then refresh.
  useEffect(() => {
    const rotationTimer = window.setInterval(() => {
      setNoticeVisible(false);
      window.setTimeout(() => {
        if (activity.admin && adminUsers.length > 1) {
          setNoticeIndex(index => (index + 1) % adminUsers.length);
        }
        setNoticeVisible(true);
      }, 320);
    }, 4800);
    return () => window.clearInterval(rotationTimer);
  }, [activity.admin, adminUsers.length]);

  if (!ready) return null;

  return (
    <aside className="pointer-events-none fixed right-3 top-1/2 z-[90] -translate-y-1/2 sm:right-5" aria-live="polite" aria-atomic="true">
      <div className={`w-[min(150px,calc(100vw-1.25rem))] overflow-hidden rounded-xl border border-white/25 bg-slate-950/55 text-white shadow-[0_6px_20px_rgba(2,6,23,.20)] backdrop-blur-xl transition-all duration-500 ${noticeVisible ? 'translate-x-0 opacity-100' : 'translate-x-3 opacity-0'}`}>
        <div className="flex items-center gap-1.5 px-2 py-1.5">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-black tracking-[0.12em] text-emerald-300">LIVE</span>
              <span className="text-[11px] font-extrabold tabular-nums">{activity.total || 0}</span>
              <span className="text-[9px] text-white/65">{(activity.total || 0) === 1 ? 'visitor online' : 'visitors online'}</span>
            </div>
            {activity.admin && currentUser ? (
              <div key={currentUser.display_name + currentUser.last_seen_at} className="mt-1 animate-[liveNoticeIn_.35s_ease-out] border-t border-white/15 pt-1">
                <p className="truncate text-[10px] font-bold leading-tight text-white">{currentUser.display_name || 'Guest User'}</p>
                <p className="truncate text-[10px] text-white/65">{currentUser.tool_label || 'Browsing Website'}</p>
              </div>
            ) : (
              <p className="mt-1 flex items-center gap-1 text-[8px] text-white/55">
                <Users className="h-2.5 w-2.5" /> Live visitor activity
              </p>
            )}
          </div>
          {activity.admin && currentUser && <Circle className="h-1.5 w-1.5 shrink-0 fill-emerald-400 text-emerald-400" />}
        </div>
      </div>
      <style>{`@keyframes liveNoticeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </aside>
  );
};

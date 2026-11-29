import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
export type SiteMediaValue = { imageUrl?: string; title?: string; hindiTitle?: string };
type MediaMap = Record<string, SiteMediaValue>;
type ContextValue = { media: MediaMap; ready: boolean; previewMode: boolean };
const SiteMediaContext = createContext<ContextValue>({ media: {}, ready: false, previewMode: false });
export const SiteMediaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [media, setMedia] = useState<MediaMap>({});
  const [ready, setReady] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  useEffect(() => {
    let active = true;
    const wantsPreview = new URLSearchParams(window.location.search).get('mediaPreview') === '1';
    fetch(wantsPreview ? '/api/site-media?preview=1' : '/api/site-media', { credentials: 'include', cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (active && data?.success && data.assets && typeof data.assets === 'object') { setMedia(data.assets as MediaMap); setPreviewMode(Boolean(data.previewMode)); } })
      .catch(() => {})
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);
  const value = useMemo(() => ({ media, ready, previewMode }), [media, ready, previewMode]);
  return <SiteMediaContext.Provider value={value}>{children}{previewMode && <div role="status" className="fixed bottom-3 left-1/2 z-[9999] -translate-x-1/2 rounded-full border border-amber-300 bg-slate-950/95 px-4 py-2 text-xs font-bold text-amber-200 shadow-xl">PREVIEW MODE · केवल Admin को ड्राफ्ट दिख रहा है</div>}</SiteMediaContext.Provider>;
};
export const useSiteMedia = () => useContext(SiteMediaContext);
export const siteMediaValue = (media: MediaMap, key: string): SiteMediaValue | undefined => media[key];

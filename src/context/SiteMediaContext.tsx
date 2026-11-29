import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
export type SiteMediaValue = { imageUrl?: string; title?: string; hindiTitle?: string };
type MediaMap = Record<string, SiteMediaValue>;
type ContextValue = { media: MediaMap; ready: boolean };
const SiteMediaContext = createContext<ContextValue>({ media: {}, ready: false });
export const SiteMediaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [media, setMedia] = useState<MediaMap>({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    fetch('/api/site-media', { cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (active && data?.success && data.assets && typeof data.assets === 'object') setMedia(data.assets as MediaMap); })
      .catch(() => {})
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);
  const value = useMemo(() => ({ media, ready }), [media, ready]);
  return <SiteMediaContext.Provider value={value}>{children}</SiteMediaContext.Provider>;
};
export const useSiteMedia = () => useContext(SiteMediaContext);
export const siteMediaValue = (media: MediaMap, key: string): SiteMediaValue | undefined => media[key];

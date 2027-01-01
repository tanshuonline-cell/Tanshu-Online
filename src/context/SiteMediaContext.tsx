import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
export type SiteMediaValue = { courses?: Record<string, { title?: string; hindiTitle?: string; subtitle?: string; hindiSubtitle?: string; description?: string; hindiDescription?: string; topics?: string[]; hindiTopics?: string[]; level?: string }>; documentTopics?: Array<{id:string;title:string;hindiTitle?:string;description?:string;hindiDescription?:string;intro?:string;hindiIntro?:string;officialUrl?:string;enabled?:boolean;documents?:Array<{id:string;title?:string;hindiTitle?:string;description?:string;hindiDescription?:string;imageUrl?:string;officialUrl?:string}>}>; items?: Array<{id:string;title:string;hindiTitle?:string;description?:string;hindiDescription?:string;imageUrl?:string;enabled?:boolean;documents?:string[];hindiDocuments?:string[];steps?:string[];hindiSteps?:string[];officialUrl?:string;serviceId?:string;taskKey?:string;pending?:boolean}>; videos?: Array<{id:string;title:string;hindiTitle?:string;imageUrl?:string;videoUrl?:string}>; vlcDigitalSkillsEyebrow?: { title?: string; hindiTitle?: string }; vlcDigitalSkills?: { title?: string; hindiTitle?: string }; vlcAadhaarGuides?: { title?: string; hindiTitle?: string }; vlcLearnGrowEyebrow?: { title?: string; hindiTitle?: string }; vlcVideoLearningCenter?: { title?: string; hindiTitle?: string }; vlcVideoLearningCenterDescription?: { title?: string; hindiTitle?: string }; governmentServices?: { title?: string; hindiTitle?: string }; governmentServicesGuide?: { title?: string; hindiTitle?: string }; coreServices?: { title?: string; hindiTitle?: string }; homepageOverview?: { title?: string; hindiTitle?: string }; readyTools?: { title?: string; hindiTitle?: string }; highlights?: { title?: string; hindiTitle?: string }; heroEyebrow?: { title?: string; hindiTitle?: string }; heroHeadline?: { title?: string; hindiTitle?: string }; heroIntro?: { title?: string; hindiTitle?: string }; findService?: { title?: string; hindiTitle?: string }; readyToolsSubtitle?: { title?: string; hindiTitle?: string }; readyToolsDescription?: { title?: string; hindiTitle?: string }; highlightsEyebrow?: { title?: string; hindiTitle?: string }; highlightsDescription?: { title?: string; hindiTitle?: string }; overviewDescription?: { title?: string; hindiTitle?: string }; imageUrl?: string; aspect?: '9:16'|'16:9'; imageScale?: number; imageOpacity?: number; blur?: boolean; title?: string; hindiTitle?: string; description?: string; hindiDescription?: string; videoUrl?: string; coursePrices?: Record<string, number | null>; comboPrices?: Record<string, number | null>; allCoursesPrice?: number | null; courseMrpPrices?: Record<string, number | null>; comboMrpPrices?: Record<string, number | null>; allCoursesMrpPrice?: number | null; offerEndsAt?: string; ratingAverage?: number | null; ratingCount?: number | null; topics?: Array<{ id:string; title:string; hindiTitle?:string; description?:string; hindiDescription?:string; imageUrl?:string; videoUrl?:string; enabled?:boolean }> };
type MediaMap = Record<string, SiteMediaValue>;
type ContextValue = { media: MediaMap; ready: boolean; previewMode: boolean };
const SiteMediaContext = createContext<ContextValue>({ media: {}, ready: false, previewMode: false });
export const SiteMediaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [media, setMedia] = useState<MediaMap>({});
  const [ready, setReady] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const wantsPreview = params.get('mediaPreview') === '1';
    const previewToken = params.get('previewToken') || '';
    const endpoint = wantsPreview
      ? '/api/site-media?preview=1' + (previewToken ? '&previewToken=' + encodeURIComponent(previewToken) : '')
      : '/api/site-media';
    fetch(endpoint, { credentials: 'include', cache: 'no-store' })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!active) return;
        if (data?.success && data.assets && typeof data.assets === 'object') {
          const nextMedia: MediaMap = {};
          for (const [key, rawAsset] of Object.entries(data.assets as Record<string, unknown>)) {
            if (!rawAsset || typeof rawAsset !== 'object') continue;
            const asset = rawAsset as Record<string, unknown>;
            // Admin responses wrap each asset as { draft, published, ... }.
            // Live pages must consume the published value; preview-token responses
            // already contain the draft value directly.
            if (!data.previewMode && Object.prototype.hasOwnProperty.call(asset, 'published')) {
              const published = asset.published;
              if (published && typeof published === 'object') {
                nextMedia[key] = published as SiteMediaValue;
              }
            } else {
              nextMedia[key] = asset as SiteMediaValue;
            }
          }
          setMedia(nextMedia);
          setPreviewMode(Boolean(data.previewMode));
        } else if (wantsPreview) {
          console.error('Admin media preview could not be authorized or loaded.');
        }
      })
      .catch(error => { if (wantsPreview) console.error('Admin media preview failed:', error); })
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);
  const value = useMemo(() => ({ media, ready, previewMode }), [media, ready, previewMode]);
  return <SiteMediaContext.Provider value={value}>{children}{previewMode && <div role="status" className="fixed bottom-3 left-1/2 z-[9999] -translate-x-1/2 rounded-full border border-amber-300 bg-slate-950/95 px-4 py-2 text-xs font-bold text-amber-200 shadow-xl">PREVIEW MODE · केवल Admin को ड्राफ्ट दिख रहा है</div>}</SiteMediaContext.Provider>;
};
export const useSiteMedia = () => useContext(SiteMediaContext);
export const siteMediaValue = (media: MediaMap, key: string): SiteMediaValue | undefined => media[key];

import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Users, Headphones, Rocket } from 'lucide-react';
import { UniversalSmartSearch } from './UniversalSmartSearch';
import { ToolItem, GovernmentService, GovernmentScheme, VideoGuide } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';

interface Props {
  onSearch: (query: string) => void;
  onExploreTools: () => void;
  onExploreSchemes: () => void;
  onSelectTool: (tool: ToolItem) => void;
  onSelectService: (service: GovernmentService) => void;
  onSelectScheme: (scheme: GovernmentScheme) => void;
  onSelectVideo: (video: VideoGuide) => void;
}

const HERO_IMAGE = 'https://i.ibb.co/GfvxN8Dm/Tanshu-Online-Digital-Studio-Hero.jpg';

export const Hero: React.FC<Props> = ({
  onSearch,
  onExploreTools,
  onExploreSchemes,
  onSelectTool,
  onSelectService,
  onSelectScheme,
  onSelectVideo,
}) => {
  const { t, isHindi } = useLanguage();
  const { media } = useSiteMedia();
  const [content, setContent] = useState<{ heroTitle?: string; heroSubtitle?: string; heroImage?: string }>({});
  useEffect(() => { fetch('/api/homepage-content').then(r => r.ok ? r.json() : null).then(data => { if (data?.success) setContent(data.content || {}); }).catch(() => {}); }, []);
  const heroTitle = content.heroTitle || (isHindi ? 'आपकी डिजिटल दुनिया,|एक ही जगह।' : 'Your Digital World,|All in One Place.');
  const [titleFirst, titleSecond] = heroTitle.split('|');

  return (
    <section id="home" className="relative isolate overflow-hidden border-b border-slate-800 bg-[#050914] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_75%_30%,rgba(80,57,220,.22),transparent_52%),radial-gradient(ellipse_at_10%_90%,rgba(0,190,230,.12),transparent_45%)]" />
      <div className="relative mx-auto grid max-w-[1440px] items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-10 lg:px-10 lg:py-14">
        <div className="relative z-10">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-white/[0.04] px-4 py-2 text-xs font-bold uppercase tracking-[.16em] text-cyan-200">
            <Sparkles className="h-4 w-4 text-violet-300" />
            {t('hero.tools', 'All-in-one digital workspace')}
          </div>
          <h1 className="max-w-2xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl xl:text-6xl">
            {titleFirst}<br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-500 bg-clip-text text-transparent">
              {titleSecond}
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
            {content.heroSubtitle || t('hero.subtitle', 'Discover smart digital tools, useful public services, and clear citizen guides—all in one simple workspace.')}
          </p>

          <div className="mt-7">
            <UniversalSmartSearch
              onSelectTool={onSelectTool}
              onSelectService={onSelectService}
              onSelectScheme={onSelectScheme}
              onSelectVideo={onSelectVideo}
              onDefaultSearch={onSearch}
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button onClick={onExploreTools} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-950/30 transition hover:-translate-y-0.5 hover:brightness-110">
              {t('btn.exploreTools', 'Explore Tools')} <ArrowRight className="h-4 w-4" />
            </button>
            <button onClick={onExploreSchemes} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-cyan-300/50 hover:bg-white/[0.08]">
              {t('hero.viewSchemes', 'View Schemes')} <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid max-w-lg grid-cols-3 gap-3 border-t border-white/10 pt-5">
            <div><Rocket className="mb-2 h-5 w-5 text-violet-400" /><strong className="block text-xl">50+</strong><span className="text-xs text-slate-400">{isHindi ? 'प्रोजेक्ट' : 'Projects'}</span></div>
            <div><Users className="mb-2 h-5 w-5 text-cyan-400" /><strong className="block text-xl">30+</strong><span className="text-xs text-slate-400">{isHindi ? 'संतुष्ट ग्राहक' : 'Happy Clients'}</span></div>
            <div><Headphones className="mb-2 h-5 w-5 text-violet-400" /><strong className="block text-xl">24/7</strong><span className="text-xs text-slate-400">{isHindi ? 'सहायता' : 'Support'}</span></div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-cyan-500/20 via-violet-500/20 to-transparent blur-2xl" />
          <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/15 bg-slate-900 shadow-2xl shadow-black/50">
            <img src={media['homepage.hero']?.imageUrl || content.heroImage || HERO_IMAGE} alt="Tanshu Online Digital Studio team and workspace" className="block h-full w-full object-cover object-center" fetchPriority="high" />
          </div>
          <div className="mt-3 flex items-center justify-between px-1 text-xs text-slate-400">
            <span>{t('hero.brandSubtitle', 'Tanshu Online · Digital Work Studio')}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> {isHindi ? 'ऑनलाइन' : 'Online'}</span>
          </div>
        </div>
      </div>
    </section>
  );
};

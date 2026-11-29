import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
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
  void onExploreTools; void onExploreSchemes;
  const { media } = useSiteMedia();
  const [content, setContent] = useState<{ heroTitle?: string; heroSubtitle?: string; heroImage?: string }>({});
  useEffect(() => { fetch('/api/homepage-content').then(r => r.ok ? r.json() : null).then(data => { if (data?.success) setContent(data.content || {}); }).catch(() => {}); }, []);
  const heroTitle = content.heroTitle || (isHindi ? 'आपके बिज़नेस और डिजिटल काम के लिए|एक ही जगह!' : 'One Place for Your Digital|Business & Online Services');
  const [titleFirst, titleSecond] = heroTitle.split('|');

  return (
    <section id="home" className="relative isolate overflow-hidden border-b border-blue-100 bg-gradient-to-r from-sky-50 via-white to-blue-100 text-slate-950">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_35%,rgba(37,99,235,.16),transparent_52%),radial-gradient(ellipse_at_10%_90%,rgba(14,165,233,.10),transparent_45%)]" />
      <div className="relative mx-auto grid max-w-[1440px] items-center gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:gap-8 lg:px-10 lg:py-8">
        <div className="relative z-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.14em] text-blue-800 shadow-sm">
            <Sparkles className="h-4 w-4 text-violet-300" />
            {isHindi ? 'डिजिटल बिज़नेस और ऑनलाइन सेवाएँ' : 'DIGITAL BUSINESS & ONLINE SERVICES'}
          </div>
          <h1 className="max-w-2xl text-3xl font-black leading-[1.08] tracking-tight text-[#071b55] sm:text-4xl xl:text-5xl">
            {titleFirst}<br />
            <span className="bg-gradient-to-r from-blue-700 via-blue-600 to-cyan-500 bg-clip-text text-transparent">
              {titleSecond}
            </span>
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-700 sm:text-base">
            {content.heroSubtitle || (isHindi ? 'वेबसाइट, मोबाइल ऐप, वेब एप्लीकेशन, वीडियो एडिटिंग और ऑनलाइन सरकारी सेवाओं के लिए हमसे संपर्क करें।' : 'Contact us for website design, mobile apps, web applications, video editing and convenient online services.')}
          </p>

          <div className="mt-4 max-w-xl">
            <UniversalSmartSearch
              onSelectTool={onSelectTool}
              onSelectService={onSelectService}
              onSelectScheme={onSelectScheme}
              onSelectVideo={onSelectVideo}
              onDefaultSearch={onSearch}
            />
          </div>

          <div className="hidden">
            <button onClick={onExploreTools} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-950/30 transition hover:-translate-y-0.5 hover:brightness-110">
              {t('btn.exploreTools', 'Explore Tools')} <ArrowRight className="h-4 w-4" />
            </button>
            <button onClick={onExploreSchemes} className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-cyan-300/50 hover:bg-white/[0.08]">
              {t('hero.viewSchemes', 'View Schemes')} <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="hidden">
            <div><Rocket className="mb-2 h-5 w-5 text-violet-400" /><strong className="block text-xl">50+</strong><span className="text-xs text-slate-400">{isHindi ? 'प्रोजेक्ट' : 'Projects'}</span></div>
            <div><Users className="mb-2 h-5 w-5 text-cyan-400" /><strong className="block text-xl">30+</strong><span className="text-xs text-slate-400">{isHindi ? 'संतुष्ट ग्राहक' : 'Happy Clients'}</span></div>
            <div><Headphones className="mb-2 h-5 w-5 text-violet-400" /><strong className="block text-xl">24/7</strong><span className="text-xs text-slate-400">{isHindi ? 'सहायता' : 'Support'}</span></div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-cyan-500/20 via-violet-500/20 to-transparent blur-2xl" />
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/70 bg-slate-900 shadow-xl shadow-blue-900/15">
            <img src={media['homepage.hero']?.imageUrl || content.heroImage || HERO_IMAGE} alt="Tanshu Online Digital Studio team and workspace" className="block h-full w-full object-cover object-center" fetchPriority="high" />
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-[10px] text-slate-500">
            <span>{t('hero.brandSubtitle', 'TANSHU ONLINE · Digital Services & Creative Solutions')}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> {isHindi ? 'ऑनलाइन' : 'Online'}</span>
          </div>
        </div>
      </div>
    </section>
  );
};

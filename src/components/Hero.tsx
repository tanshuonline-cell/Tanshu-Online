import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { UniversalSmartSearch } from './UniversalSmartSearch';
import { ToolItem, GovernmentService, GovernmentScheme, VideoGuide } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';

interface Props {
  onSearch: (query: string) => void;
  onSelectTool: (tool: ToolItem) => void;
  onSelectService: (service: GovernmentService) => void;
  onSelectScheme: (scheme: GovernmentScheme) => void;
  onSelectVideo: (video: VideoGuide) => void;
}

const HERO_IMAGE = 'https://i.ibb.co/GfvxN8Dm/Tanshu-Online-Digital-Studio-Hero.jpg';

export const Hero: React.FC<Props> = ({
  onSearch,
  onSelectTool,
  onSelectService,
  onSelectScheme,
  onSelectVideo,
}) => {
  const { t, isHindi } = useLanguage();
  const { media } = useSiteMedia();
  const [content, setContent] = useState<{ heroTitle?: string; heroSubtitle?: string; heroImage?: string }>({});
  useEffect(() => { fetch('/api/homepage-content').then(r => r.ok ? r.json() : null).then(data => { if (data?.success) setContent(data.content || {}); }).catch(() => {}); }, []);
  const legacyTitle = content.heroTitle?.includes('Your Digital World') || content.heroTitle?.includes('आपकी डिजिटल दुनिया');
  const heroTitle = content.heroTitle && !legacyTitle ? content.heroTitle : (isHindi ? 'आपके बिज़नेस और डिजिटल काम के लिए|एक ही जगह!' : 'One Place for Your Digital|Business & Online Services');
  const [titleFirst, titleSecond] = heroTitle.split('|');
  const fullTypedTitle = `${titleFirst || ''}|${titleSecond || ''}`;
  const [typedCharacters, setTypedCharacters] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedCharacters(fullTypedTitle.length);
      return;
    }
    setTypedCharacters(0);
    const typingTimer = window.setInterval(() => {
      setTypedCharacters((current) => {
        if (current >= fullTypedTitle.length) {
          window.clearInterval(typingTimer);
          return current;
        }
        return current + 1;
      });
    }, 36);
    return () => window.clearInterval(typingTimer);
  }, [fullTypedTitle]);

  return (
    <section id="home" className="relative isolate overflow-hidden border-b border-slate-800 bg-gradient-to-br from-[#030712] via-[#07152f] to-[#101a35] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_35%,rgba(37,99,235,.28),transparent_52%),radial-gradient(ellipse_at_10%_90%,rgba(14,165,233,.12),transparent_45%)]" />
      <div className="relative mx-auto grid max-w-[1440px] items-center gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:gap-8 lg:px-10 lg:py-8">
        <div className="relative z-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[.14em] text-amber-300 shadow-sm">
            <Sparkles className="h-4 w-4 text-violet-300" />
            {isHindi ? 'डिजिटल बिज़नेस और ऑनलाइन सेवाएँ' : 'DIGITAL BUSINESS & ONLINE SERVICES'}
          </div>
          <h1 className="max-w-2xl text-3xl font-black leading-[1.08] tracking-tight text-white sm:text-4xl xl:text-5xl" aria-label={heroTitle.replace('|', ' ')}>
            {fullTypedTitle.slice(0, typedCharacters).split('|')[0]}<br />
            <span className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">
              {fullTypedTitle.slice(0, typedCharacters).split('|')[1] || ''}
            </span>
            <span className="ml-1 inline-block h-[.9em] w-[2px] translate-y-1 animate-pulse bg-amber-300" aria-hidden="true" />
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-yellow-300 sm:text-base">
            {(content.heroSubtitle && !content.heroSubtitle.includes('Discover smart digital tools') ? content.heroSubtitle : (isHindi ? 'वेबसाइट, मोबाइल ऐप, वेब एप्लीकेशन, वीडियो एडिटिंग और ऑनलाइन सरकारी सेवाओं के लिए हमसे संपर्क करें।' : 'Contact us for website design, mobile apps, web applications, video editing and convenient online services.'))}
          </p>

          <div className="mt-4 max-w-xl">
            <UniversalSmartSearch
              onSelectTool={onSelectTool}
              onSelectService={onSelectService}
              onSelectScheme={onSelectScheme}
              onSelectVideo={onSelectVideo}
              onDefaultSearch={onSearch}
              placeholder={isHindi ? 'अपनी जरूरत का काम चुनें…' : 'Find the service you need…'}
            />
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-cyan-500/25 via-violet-500/20 to-transparent blur-2xl" />
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/20 bg-slate-900 shadow-xl shadow-black/40">
            <img src={media['homepage.hero']?.imageUrl || content.heroImage || HERO_IMAGE} alt="Tanshu Online Digital Studio team and workspace" className="block h-full w-full object-cover object-center" fetchPriority="high" />
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-[10px] text-slate-300">
            <span>{t('hero.brandSubtitle', 'TANSHU ONLINE · Digital Services & Creative Solutions')}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> {isHindi ? 'ऑनलाइन' : 'Online'}</span>
          </div>
        </div>
      </div>
    </section>
  );
};

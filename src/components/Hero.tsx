import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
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
const SERVICE_LINES = ['Website Design', 'Mobile Apps', 'Web Application', 'Video Editing', 'Convenient Online Service'];

export const Hero: React.FC<Props> = ({ onSearch, onSelectTool, onSelectService, onSelectScheme, onSelectVideo }) => {
  const { isHindi } = useLanguage();
  const { media } = useSiteMedia();
  const [content, setContent] = useState<{ heroImage?: string }>({});
  const [typedLine, setTypedLine] = useState(0);
  const [typedCharacters, setTypedCharacters] = useState(0);

  useEffect(() => {
    let active = true;
    fetch('/api/homepage-content')
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (active && data?.success) setContent(data.content || {}); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedLine(SERVICE_LINES.length);
      return;
    }
    const currentLine = SERVICE_LINES[typedLine];
    const timer = window.setTimeout(() => {
      if (typedLine >= SERVICE_LINES.length) {
        setTypedLine(0);
        setTypedCharacters(0);
      } else if (typedCharacters < currentLine.length) {
        setTypedCharacters(value => value + 1);
      } else {
        setTypedLine(value => value + 1);
        setTypedCharacters(0);
      }
    }, typedLine >= SERVICE_LINES.length ? 2600 : typedCharacters < currentLine.length ? 34 : 520);
    return () => window.clearTimeout(timer);
  }, [typedLine, typedCharacters]);

  const selectServicePoint = (query: string) => {
    document.dispatchEvent(new CustomEvent('tanshu:quick-search', { detail: { query, strict: true } }));
    const searchInput = document.querySelector<HTMLInputElement>('[data-tanshu-hero-search] input');
    searchInput?.focus();
  };

  const heroMedia = media['homepage.hero'];
  const heroImage = heroMedia?.imageUrl || content.heroImage || HERO_IMAGE;

  return (
    <section id="home" className="relative isolate w-full overflow-hidden border-b border-slate-900 bg-[#06132c] text-white">
      <div className="absolute inset-0 -z-20">
        <img src={heroImage} alt="" aria-hidden="true" className="absolute right-0 top-0 h-[230px] w-full object-contain object-right sm:h-full" fetchPriority="high" />

      </div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(105deg,rgba(3,10,28,.24)_0%,rgba(4,17,43,.12)_48%,rgba(3,13,35,.04)_100%)]" />
      <div className="absolute inset-y-0 left-0 -z-10 w-full bg-[linear-gradient(90deg,rgba(3,10,28,.78)_0%,rgba(4,17,43,.58)_52%,rgba(3,13,35,.24)_72%,transparent_100%)] lg:w-[68%]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_18%_8%,rgba(37,99,235,.12),transparent_48%),linear-gradient(0deg,rgba(2,8,23,.16),transparent_40%)]" />

      <div className="mx-auto flex min-h-[440px] w-full max-w-[1600px] flex-col items-start justify-center px-5 pb-10 pt-[250px] text-left sm:min-h-[500px] sm:px-8 sm:py-14 lg:min-h-[540px] lg:px-12">
        <div className="w-full max-w-[760px]">
          <div className="mb-3 flex h-5 items-center overflow-hidden sm:mb-3.5" aria-live="off">
            <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[.19em] text-amber-100/90 sm:text-[10px]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,.8)]" aria-hidden="true" />
              <span className="hero-highlight-message">SMART DIGITAL PLATFORM</span>
              <span className="text-white/35" aria-hidden="true">✦</span>
              <span className="text-white/75">CSC TOOLS · DIGITAL SERVICES · LEARN & GROW</span>
            </div>
          </div>
          <style>{".hero-highlight-message{display:inline-block;animation:heroHighlightGlide 5.8s ease-in-out infinite alternate;will-change:transform,opacity}@keyframes heroHighlightGlide{0%,12%{opacity:0;transform:translate3d(-13px,0,0)}22%,76%{opacity:1;transform:translate3d(0,0,0)}88%,100%{opacity:0;transform:translate3d(13px,0,0)}}@media(prefers-reduced-motion:reduce){.hero-highlight-message{animation:none;opacity:1;transform:none}}"} </style>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-200/35 bg-slate-950/35 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[.2em] text-amber-200 shadow-lg backdrop-blur-md sm:text-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.9)]" />
            {isHindi ? 'डिजिटल बिज़नेस और ऑनलाइन सेवाएँ' : 'DIGITAL BUSINESS · CREATIVE SOLUTIONS'}
          </div>

          <p className="max-w-3xl text-xl font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_3px_16px_rgba(0,0,0,.65)] sm:text-3xl lg:text-4xl">
            One place for your <span className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">digital business</span> and online service
          </p>

          <div className="relative z-40 mt-7 w-full max-w-2xl sm:mt-8" data-tanshu-hero-search>
            <UniversalSmartSearch
              onSelectTool={onSelectTool}
              onSelectService={onSelectService}
              onSelectScheme={onSelectScheme}
              onSelectVideo={onSelectVideo}
              onDefaultSearch={onSearch}
              placeholder={isHindi ? 'अपनी जरूरत की सेवा, टूल या कोर्स खोजें…' : 'Search services, courses, tools and more…'}
            />
          </div>

          <div className="relative z-0 mt-7 w-full max-w-2xl rounded-2xl border border-white/15 bg-slate-950/45 px-4 py-5 shadow-[0_18px_55px_rgba(0,0,0,.25)] backdrop-blur-md sm:mt-8 sm:px-7 sm:py-6">
            <p className="mb-4 text-xs font-black uppercase tracking-[.22em] text-amber-200 sm:text-sm">{isHindi ? 'हमसे संपर्क करें' : 'Contact us for'}</p>
            <div className="grid min-h-[250px] grid-cols-1 grid-rows-5 gap-2.5 text-left sm:min-h-0 sm:grid-cols-2 sm:grid-rows-3 sm:gap-3">
              {SERVICE_LINES.map((service, index) => {
                const visible = index < typedLine || (index === typedLine && typedCharacters > 0);
                const label = index < typedLine ? service : service.slice(0, typedCharacters);
                if (!visible) {
                  return <div key={service} aria-hidden="true" className="min-h-11" />;
                }
                return (
                  <button key={service} type="button" onClick={() => selectServicePoint(service)} className="group flex min-h-11 items-center gap-3 rounded-xl border border-white/10 bg-white/[.07] px-3.5 py-2.5 text-left text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-200/70 hover:bg-white/[.13] hover:shadow-[0_8px_24px_rgba(0,0,0,.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-base" aria-label={'Search ' + service}>
                    <span className="service-checkmark h-5 w-5 shrink-0" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><circle className="service-checkmark-circle" cx="12" cy="12" r="9" /><path className="service-checkmark-tick" d="m7.5 12.5 3 3 6-7" /></svg></span>
                    <span className="min-w-0 flex-1">{label}<span className="ml-0.5 animate-pulse text-amber-300" aria-hidden="true">{index === typedLine ? '▍' : ''}</span></span>
                    <ArrowRight className="tanshu-cta-arrow h-4 w-4 shrink-0 text-white/55 transition-colors group-hover:text-amber-200" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

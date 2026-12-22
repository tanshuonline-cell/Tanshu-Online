import React, { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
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
    document.dispatchEvent(new CustomEvent('tanshu:quick-search', { detail: { query } }));
    const searchInput = document.querySelector<HTMLInputElement>('[data-tanshu-hero-search] input');
    searchInput?.focus();
  };

  const heroImage = media['homepage.hero']?.imageUrl || content.heroImage || HERO_IMAGE;

  return (
    <section id="home" className="relative isolate w-full overflow-hidden border-b border-slate-900 bg-[#06132c] text-white">
      <div className="absolute inset-0 -z-20">
        <img src={heroImage} alt="" aria-hidden="true" className="h-full w-full object-cover object-center" fetchPriority="high" />
      </div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(105deg,rgba(3,10,28,.88)_0%,rgba(4,17,43,.77)_48%,rgba(3,13,35,.64)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(37,99,235,.24),transparent_55%),linear-gradient(0deg,rgba(2,8,23,.28),transparent_40%)]" />

      <div className="mx-auto flex min-h-[440px] w-full max-w-[1600px] flex-col items-center justify-center px-4 py-10 text-center sm:min-h-[500px] sm:px-7 sm:py-14 lg:min-h-[540px] lg:px-10">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-200/35 bg-slate-950/35 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[.2em] text-amber-200 shadow-lg backdrop-blur-md sm:text-xs">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.9)]" />
          {isHindi ? 'डिजिटल बिज़नेस और ऑनलाइन सेवाएँ' : 'DIGITAL BUSINESS · CREATIVE SOLUTIONS'}
        </div>

        <p className="max-w-4xl text-xl font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_3px_16px_rgba(0,0,0,.65)] sm:text-3xl lg:text-4xl">
          One place for your <span className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">digital business</span> and online service
        </p>

        <div className="mt-7 w-full max-w-3xl rounded-2xl border border-white/60 bg-white p-1.5 shadow-[0_16px_50px_rgba(0,0,0,.38)] ring-1 ring-white/25 sm:mt-8 sm:p-2" data-tanshu-hero-search>
          <UniversalSmartSearch
            onSelectTool={onSelectTool}
            onSelectService={onSelectService}
            onSelectScheme={onSelectScheme}
            onSelectVideo={onSelectVideo}
            onDefaultSearch={onSearch}
            placeholder={isHindi ? 'अपनी जरूरत की सेवा, टूल या कोर्स खोजें…' : 'Search services, courses, tools and more…'}
          />
        </div>

        <div className="mt-7 w-full max-w-4xl rounded-2xl border border-white/15 bg-slate-950/40 px-4 py-5 shadow-[0_18px_55px_rgba(0,0,0,.25)] backdrop-blur-md sm:mt-8 sm:px-7 sm:py-6">
          <p className="mb-4 text-xs font-black uppercase tracking-[.22em] text-amber-200 sm:text-sm">{isHindi ? 'हमसे संपर्क करें' : 'Contact us for'}</p>
          <div className="mx-auto grid max-w-3xl grid-cols-1 gap-2.5 text-left sm:grid-cols-2 sm:gap-3">
            {SERVICE_LINES.map((service, index) => {
              const visible = index < typedLine || (index === typedLine && typedCharacters > 0);
              if (!visible) return null;
              const label = index < typedLine ? service : service.slice(0, typedCharacters);
              return (
                <button key={service} type="button" onClick={() => selectServicePoint(service)} className="group flex min-h-11 items-center gap-3 rounded-xl border border-white/10 bg-white/[.07] px-3.5 py-2.5 text-left text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-200/70 hover:bg-white/[.13] hover:shadow-[0_8px_24px_rgba(0,0,0,.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-base" aria-label={'Search ' + service}>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300" />
                  <span className="min-w-0 flex-1">{label}<span className="ml-0.5 animate-pulse text-amber-300" aria-hidden="true">{index === typedLine ? '▍' : ''}</span></span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-white/45 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber-200" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

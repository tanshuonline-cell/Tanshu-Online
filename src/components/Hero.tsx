import React, { useEffect, useRef, useState } from 'react';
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
const SERVICE_LINES_EN = ['Website Design', 'Mobile Apps', 'Web Application', 'Video Editing', 'Convenient Online Service'];
const SERVICE_LINES_HI = ['वेबसाइट डिज़ाइन', 'मोबाइल ऐप्स', 'वेब एप्लिकेशन', 'वीडियो एडिटिंग', 'सुविधाजनक ऑनलाइन सेवाएँ'];

export const Hero: React.FC<Props> = ({ onSearch, onSelectTool, onSelectService, onSelectScheme, onSelectVideo }) => {
  const { isHindi } = useLanguage();
  const serviceLines = isHindi ? SERVICE_LINES_HI : SERVICE_LINES_EN;
  const { media } = useSiteMedia();
  const [content, setContent] = useState<{ heroImage?: string; profilePhoto?: string }>({});
  const [typedLine, setTypedLine] = useState(0);
  const [typedCharacters, setTypedCharacters] = useState(0);
  const [heroMotionActive, setHeroMotionActive] = useState(false);
  const heroSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = heroSectionRef.current;
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let delayTimer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        window.clearTimeout(delayTimer);
        delayTimer = window.setTimeout(() => setHeroMotionActive(true), 1200);
      } else {
        window.clearTimeout(delayTimer);
        setHeroMotionActive(false);
      }
    }, { threshold: 0.28 });
    observer.observe(section);
    return () => { window.clearTimeout(delayTimer); observer.disconnect(); };
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/homepage-content')
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (active && data?.success) setContent(data.content || {}); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setTypedLine(0);
    setTypedCharacters(0);
  }, [isHindi]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedLine(serviceLines.length);
      return;
    }
    const currentLine = serviceLines[typedLine];
    const timer = window.setTimeout(() => {
      if (typedLine >= serviceLines.length) {
        setTypedLine(0);
        setTypedCharacters(0);
      } else if (typedCharacters < currentLine.length) {
        setTypedCharacters(value => value + 1);
      } else {
        setTypedLine(value => value + 1);
        setTypedCharacters(0);
      }
    }, typedLine >= serviceLines.length ? 2600 : typedCharacters < currentLine.length ? 34 : 520);
    return () => window.clearTimeout(timer);
  }, [typedLine, typedCharacters, isHindi]);

  const selectServicePoint = (query: string) => {
    document.dispatchEvent(new CustomEvent('tanshu:quick-search', { detail: { query, strict: true } }));
    const searchInput = document.querySelector<HTMLInputElement>('[data-tanshu-hero-search] input');
    searchInput?.focus();
  };

  const heroMedia = media['homepage.hero'];
  const heroImage = heroMedia?.imageUrl || content.heroImage || HERO_IMAGE;
  const profilePhoto = content.profilePhoto || '/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg';

  return (
    <section ref={heroSectionRef} id="home" className={`relative isolate w-full overflow-hidden border-b border-[#D5B56C]/25 bg-[#06132c] text-white ${heroMotionActive ? 'hero-motion-active' : ''}`}>
      <div className="pointer-events-none absolute inset-0 -z-20 opacity-[.13]">
        <img src={heroImage} alt="" aria-hidden="true" className="h-full w-full object-cover object-center" fetchPriority="high" />
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_16%_8%,rgba(35,91,170,.24),transparent_42%),radial-gradient(ellipse_at_86%_72%,rgba(190,145,63,.12),transparent_38%),linear-gradient(115deg,rgba(3,10,28,.97),rgba(5,20,45,.94)_58%,rgba(7,22,43,.96))]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-[.16] [background-image:linear-gradient(rgba(208,183,126,.16)_1px,transparent_1px),linear-gradient(90deg,rgba(208,183,126,.16)_1px,transparent_1px)] [background-size:54px_54px] [mask-image:linear-gradient(90deg,black,transparent_92%)]" />
      <div className="mx-auto grid min-h-[560px] w-full max-w-[1600px] items-center gap-9 px-5 py-10 text-left sm:px-8 sm:py-14 lg:min-h-[620px] lg:grid-cols-[minmax(0,1.12fr)_minmax(320px,.88fr)] lg:gap-12 lg:px-12">
        <div className="w-full max-w-[760px]">
          <div className="relative mb-3 w-full max-w-[630px] sm:mb-3.5">
            <div className="relative max-w-[520px] overflow-hidden bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 px-3.5 py-0.5 shadow-[0_5px_18px_rgba(245,158,11,.2)] sm:px-4 sm:py-1" style={{ clipPath: 'polygon(5% 0, 100% 0, 95% 100%, 0 100%)' }}>
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-rose-500/80 via-rose-600/90 to-rose-500/80" />
              <span aria-hidden="true" className="hero-headline-gold-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3" />
              <p className="hero-text-enter hero-text-enter-1 relative text-[8px] font-black italic uppercase tracking-[.06em] text-[#111827] sm:text-[11px]">{isHindi ? 'तनशु ऑनलाइन की खासियत' : 'THE TANSHU ONLINE DIFFERENCE'}</p>
              <span aria-hidden="true" className="absolute right-[-1px] top-0 flex h-full items-center gap-2 pr-3 sm:pr-5">
                <i className="block h-8 w-[7px] -skew-x-[28deg] bg-amber-500/90" />
                <i className="block h-8 w-[7px] -skew-x-[28deg] bg-amber-500/70" />
                <i className="block h-8 w-[7px] -skew-x-[28deg] bg-amber-500/50" />
              </span>
            </div>
            <div className="relative mt-1 max-w-[610px] border-b border-amber-300/55 pb-1 pl-3 sm:pb-1.5 sm:pl-4">
              <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-[3px] -skew-x-[18deg] bg-gradient-to-b from-rose-500 to-amber-300" />
              <p className="hero-headline-reveal text-[clamp(1.55rem,3.8vw,2.7rem)] font-black italic leading-[1.02] tracking-[-.045em] text-white drop-shadow-[0_3px_12px_rgba(0,0,0,.45)]">
                {isHindi ? <><span className="hero-word-enter hero-word-enter-1">खोजें।</span> <span className="hero-word-enter hero-word-enter-2 text-yellow-400">सीखें।</span> <span className="hero-word-enter hero-word-enter-3">आगे बढ़ें।</span></> : <><span className="hero-word-enter hero-word-enter-1">Explore.</span> <span className="hero-word-enter hero-word-enter-2 text-yellow-400">Learn.</span> <span className="hero-word-enter hero-word-enter-3">Grow.</span></>}
              </p>
              <span aria-hidden="true" className="absolute -bottom-[2px] right-[5%] h-[3px] w-24 -skew-x-[35deg] bg-gradient-to-r from-amber-300 to-yellow-100" />
            </div>
            <div className="relative mt-1 max-w-[590px] overflow-hidden bg-gradient-to-r from-[#102b5b]/95 via-[#123a78]/90 to-[#0b2147]/75 px-3.5 py-0.5 shadow-[0_5px_15px_rgba(2,8,23,.22)] sm:px-4 sm:py-1" style={{ clipPath: 'polygon(0 0, 100% 0, 94% 100%, 0 100%, 2% 50%)' }}>
              <p className="hero-text-enter hero-text-enter-3 text-[9px] font-semibold italic tracking-[.01em] text-white sm:text-sm">{isHindi ? 'डिजिटल टूल्स, सेवाएँ, सहायक और सीख' : 'Digital Tools, Service, Assistant, Learning'}</p>
              <span aria-hidden="true" className="hero-headline-blue-sweep pointer-events-none absolute inset-0" />
              <span aria-hidden="true" className="absolute bottom-0 left-0 h-[3px] w-[58%] bg-gradient-to-r from-amber-300 via-yellow-200 to-transparent" />
            </div>
          </div>
          <button type="button" onClick={() => selectServicePoint('CSC Tools and Digital Services')} className="hero-newsbar group mb-3 flex h-6 w-full max-w-[760px] items-center overflow-hidden rounded-full border border-amber-300/70 bg-gradient-to-r from-[#3b0710] via-[#650b18] to-[#310710] px-3 text-left shadow-[0_0_14px_rgba(245,158,11,.12),inset_0_1px_0_rgba(255,255,255,.1)] transition hover:border-amber-200 hover:shadow-[0_0_18px_rgba(245,158,11,.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:mb-3.5 sm:h-7 sm:px-3.5" aria-label={isHindi ? 'तनशु ऑनलाइन की खासियत जानें: डिजिटल टूल्स, सेवा सहायक और सीखने की सुविधाएँ।' : 'Explore The Tanshu Online Difference: a simple place for digital tools, service assistants and learning, including seven active CSC tools, Digital Seva, bilingual experience, video learning and customers and visitors.'}>
            <span className="min-w-0 flex-1 overflow-hidden whitespace-nowrap text-[9px] font-bold tracking-wide text-amber-50 sm:text-[10px]">
              <span className="hero-newsbar-track inline-flex w-max items-center" aria-hidden="true">
                <span className="inline-flex items-center gap-5 pr-5 sm:gap-7 sm:pr-7">{(isHindi ? ['7 सक्रिय CSC और साइबर कैफ़े टूल्स', 'डिजिटल सेवा सहायक', 'हिंदी और अंग्रेज़ी में सुविधा', 'वीडियो से सीखें और आगे बढ़ें', '1.275K+ ग्राहक और विज़िटर'] : ['7 ACTIVE CSC & CYBER CAFE TOOLS', 'DIGITAL SEVA SERVICE ASSISTANT', 'HINDI & ENGLISH BILINGUAL EXPERIENCE', 'VIDEO LEARNING · LEARN &amp; GROW', '1.275K+ CUSTOMERS &amp; VISITORS']).map((item, index) => <React.Fragment key={index}><span>{item}</span>{index < 4 && <span className="text-amber-300">✦</span>}</React.Fragment>)}<span className="text-amber-300">✦</span></span>
                <span className="inline-flex items-center gap-5 pr-5 sm:gap-7 sm:pr-7">{(isHindi ? ['7 सक्रिय CSC और साइबर कैफ़े टूल्स', 'डिजिटल सेवा सहायक', 'हिंदी और अंग्रेज़ी में सुविधा', 'वीडियो से सीखें और आगे बढ़ें', '1.275K+ ग्राहक और विज़िटर'] : ['7 ACTIVE CSC & CYBER CAFE TOOLS', 'DIGITAL SEVA SERVICE ASSISTANT', 'HINDI & ENGLISH BILINGUAL EXPERIENCE', 'VIDEO LEARNING · LEARN & GROW', '1.275K+ CUSTOMERS & VISITORS']).map((item, index) => <React.Fragment key={index}><span>{item}</span>{index < 4 && <span className="text-amber-300">✦</span>}</React.Fragment>)}<span className="text-amber-300">✦</span></span>
              </span>
            </span>
          </button>
          <style>{" .hero-newsbar{animation:heroNewsbarEnter .85s cubic-bezier(.2,.8,.2,1) both}.hero-newsbar-track{animation:heroNewsTicker 34s linear 1s infinite}.hero-headline-gold-sweep{background:linear-gradient(105deg,transparent 0%,rgba(255,255,255,.08) 38%,rgba(255,255,255,.72) 50%,rgba(255,255,255,.08) 62%,transparent 100%);transform:translateX(-150%);animation:heroPanelSweep 5.8s ease-in-out 1s infinite}.hero-headline-blue-sweep{background:linear-gradient(105deg,transparent 0%,rgba(255,255,255,.04) 42%,rgba(125,180,255,.2) 50%,rgba(255,255,255,.04) 58%,transparent 100%);transform:translateX(-120%);animation:heroPanelSweep 7s ease-in-out 1.8s infinite} .hero-word-enter{display:inline-block}.hero-motion-active .hero-headline-reveal{animation:heroHeadlineReveal 1.2s cubic-bezier(.19,1,.22,1) both}.hero-motion-active .hero-word-enter{opacity:0;animation:heroWordArrive 1.05s cubic-bezier(.19,1,.22,1) both}.hero-motion-active .hero-word-enter-1{animation-delay:.16s}.hero-motion-active .hero-word-enter-2{animation-delay:.34s}.hero-motion-active .hero-word-enter-3{animation-delay:.52s}.hero-motion-active .hero-text-enter{opacity:0;animation:heroTextArrive 1.05s cubic-bezier(.19,1,.22,1) both}.hero-motion-active .hero-text-enter-1{animation-delay:.08s}.hero-motion-active .hero-text-enter-3{animation-delay:.68s}.hero-motion-active .hero-text-enter-4{animation-delay:.82s}.hero-motion-active .hero-text-enter-5{animation-delay:.96s}@keyframes heroWordArrive{from{opacity:0;transform:translate3d(34px,0,0);filter:blur(5px)}to{opacity:1;transform:translate3d(0,0,0);filter:blur(0)}}@keyframes heroTextArrive{from{opacity:0;transform:translate3d(26px,0,0);filter:blur(4px)}to{opacity:1;transform:translate3d(0,0,0);filter:blur(0)}}@keyframes heroNewsbarEnter{from{opacity:0;transform:translate3d(-24px,0,0)}to{opacity:1;transform:translate3d(0,0,0)}}@keyframes heroNewsTicker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}@keyframes heroPanelSweep{0%,18%{transform:translateX(-120%)}58%,100%{transform:translateX(145%)}}@keyframes heroHeadlineReveal{from{opacity:0;transform:translate3d(-18px,0,0);filter:blur(3px)}to{opacity:1;transform:translate3d(0,0,0);filter:blur(0)}}@media(prefers-reduced-motion:reduce){.hero-newsbar,.hero-newsbar-track,.hero-headline-gold-sweep,.hero-headline-blue-sweep, .hero-headline-reveal,.hero-word-enter,.hero-text-enter{animation:none;transform:none;filter:none;opacity:1}}"}</style>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-200/35 bg-slate-950/35 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[.2em] text-amber-200 shadow-lg backdrop-blur-md sm:text-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,.9)]" />
            <span className="hero-text-enter hero-text-enter-4">{isHindi ? 'डिजिटल बिज़नेस और ऑनलाइन सेवाएँ' : 'DIGITAL BUSINESS · CREATIVE SOLUTIONS'}</span>
          </div>

          <p className="hero-text-enter hero-text-enter-5 max-w-3xl text-xl font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_3px_16px_rgba(0,0,0,.65)] sm:text-3xl lg:text-4xl">
            {isHindi ? <>आपके <span className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">डिजिटल बिज़नेस</span> और ऑनलाइन सेवाओं के लिए एक ही जगह</> : <>One place for your <span className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">digital business</span> and online service</>}
          </p>
          <div className="mt-4 grid w-full max-w-[760px] grid-cols-2 gap-1.5 sm:mt-5 sm:grid-cols-3 lg:grid-cols-5">
            <button type="button" onClick={() => selectServicePoint('CSC Tools')} className="flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-200/25 bg-slate-950/55 px-2 py-2 text-left text-[9px] font-bold leading-tight text-amber-50 shadow-sm backdrop-blur-sm transition hover:border-amber-200/70 hover:bg-slate-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-[10px]"><span className="shrink-0 text-amber-300">✦</span><span>{isHindi ? '7 सक्रिय CSC और साइबर कैफ़े टूल्स' : '7 Active CSC & Cyber Cafe Tools'}</span></button>
            <button type="button" onClick={() => selectServicePoint('Digital Seva Service Assistant')} className="flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-200/25 bg-slate-950/55 px-2 py-2 text-left text-[9px] font-bold leading-tight text-amber-50 shadow-sm backdrop-blur-sm transition hover:border-amber-200/70 hover:bg-slate-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-[10px]"><span className="shrink-0 text-amber-300">✦</span><span>{isHindi ? 'डिजिटल सेवा सहायक' : 'Digital Seva Service Assistant'}</span></button>
            <button type="button" onClick={() => selectServicePoint('Hindi English Bilingual Experience')} className="flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-200/25 bg-slate-950/55 px-2 py-2 text-left text-[9px] font-bold leading-tight text-amber-50 shadow-sm backdrop-blur-sm transition hover:border-amber-200/70 hover:bg-slate-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-[10px]"><span className="shrink-0 text-amber-300">✦</span><span>{isHindi ? 'हिंदी और अंग्रेज़ी में सुविधा' : 'Hindi & English Bilingual Experience'}</span></button>
            <button type="button" onClick={() => selectServicePoint('Video Learning Learn and Grow')} className="flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-200/25 bg-slate-950/55 px-2 py-2 text-left text-[9px] font-bold leading-tight text-amber-50 shadow-sm backdrop-blur-sm transition hover:border-amber-200/70 hover:bg-slate-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-[10px]"><span className="shrink-0 text-amber-300">✦</span><span>{isHindi ? 'वीडियो से सीखें और आगे बढ़ें' : 'Video Learning · Learn &amp; Grow'}</span></button>
            <div className="col-span-2 flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-200/35 bg-gradient-to-r from-[#3b0710]/90 to-[#17223b]/90 px-2 py-2 text-[9px] font-extrabold leading-tight text-amber-100 shadow-sm sm:col-span-1 sm:text-[10px]"><span className="shrink-0 text-amber-300">✦</span><span>{isHindi ? '1.275K+ ग्राहक और विज़िटर' : '1.275K+ Customers & Visitors'}</span></div>
          </div>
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
              {serviceLines.map((service, index) => {
                const visible = index < typedLine || (index === typedLine && typedCharacters > 0);
                const label = index < typedLine ? service : service.slice(0, typedCharacters);
                if (!visible) {
                  return <div key={service} aria-hidden="true" className="min-h-11" />;
                }
                return (
                  <button key={service} type="button" onClick={() => selectServicePoint(service)} className="group flex min-h-11 items-center gap-3 rounded-xl border border-white/10 bg-white/[.07] px-3.5 py-2.5 text-left text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-200/70 hover:bg-white/[.13] hover:shadow-[0_8px_24px_rgba(0,0,0,.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-base" aria-label={isHindi ? service + ' खोजें' : 'Search ' + service}>
                    <span className="service-checkmark h-5 w-5 shrink-0" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><circle className="service-checkmark-circle" cx="12" cy="12" r="9" /><path className="service-checkmark-tick" d="m7.5 12.5 3 3 6-7" /></svg></span>
                    <span className="min-w-0 flex-1">{label}<span className="ml-0.5 animate-pulse text-amber-300" aria-hidden="true">{index === typedLine ? '▍' : ''}</span></span>
                    <ArrowRight className="tanshu-cta-arrow h-4 w-4 shrink-0 text-white/55 transition-colors group-hover:text-amber-200" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <aside className="relative mx-auto flex w-full max-w-[470px] items-center justify-center lg:mx-0 lg:ml-auto lg:max-w-[500px]" aria-label={isHindi ? 'तनशु ऑनलाइन संस्थापक की तस्वीर' : 'Tanshu Online founder portrait'}>
          <div aria-hidden="true" className="absolute inset-[8%] rounded-[2.5rem] border border-amber-200/20 bg-gradient-to-br from-[#17345b]/65 via-[#0c1d38]/45 to-[#a47b35]/15 shadow-[0_30px_90px_rgba(0,0,0,.35)]" />
          <div aria-hidden="true" className="absolute -inset-2 rounded-[2.8rem] border border-white/[.06]" />
          <div className="relative w-full overflow-hidden rounded-[2rem] border border-[#D9BD7B]/55 bg-[#101f37] p-2 shadow-[0_28px_85px_rgba(0,0,0,.48)]">
            <img src={profilePhoto} alt={isHindi ? 'तनशु ऑनलाइन संस्थापक' : 'Tanshu Online founder'} className="aspect-square w-full rounded-[1.5rem] object-contain object-center" loading="eager" />
            <div className="pointer-events-none absolute inset-x-2 bottom-2 rounded-b-[1.5rem] bg-gradient-to-t from-[#030b1a]/95 via-[#030b1a]/45 to-transparent px-5 pb-5 pt-16">
              <p className="text-[10px] font-bold uppercase tracking-[.24em] text-amber-200">{isHindi ? 'आपकी डिजिटल सेवा का साथी' : 'YOUR DIGITAL SERVICE PARTNER'}</p>
              <p className="mt-1 text-lg font-extrabold text-white sm:text-xl">TANSHU ONLINE</p>
            </div>
          </div>
          <span aria-hidden="true" className="absolute -right-2 top-[12%] h-16 w-16 rounded-full border border-amber-200/20 bg-amber-200/[.04] blur-[1px]" />
          <span aria-hidden="true" className="absolute -bottom-3 left-[12%] h-20 w-20 rounded-full border border-sky-200/15 bg-sky-200/[.03]" />
        </aside>
      </div>
    </section>
  );
};

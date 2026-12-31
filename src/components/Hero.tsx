import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CreditCard, FileText, ShieldCheck } from 'lucide-react';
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
// Keep the Contact Us auto-typing panel available for a future re-enable, but hidden for now.
const SHOW_HERO_CONTACT_PANEL = false;

export const Hero: React.FC<Props> = ({ onSearch, onSelectTool, onSelectService, onSelectScheme, onSelectVideo }) => {
  const { isHindi } = useLanguage();
  const serviceLines = isHindi ? SERVICE_LINES_HI : SERVICE_LINES_EN;
  const { media } = useSiteMedia();
  const [content, setContent] = useState<{ heroImage?: string }>({});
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
    if (!SHOW_HERO_CONTACT_PANEL) return;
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

  return (
    <section ref={heroSectionRef} id="home" data-visual-editor-key="homepage.hero.image" className={`relative isolate w-full overflow-hidden border-b border-slate-900 bg-[#06132c] text-white ${heroMotionActive ? 'hero-motion-active' : ''}`}>
      <div className="absolute inset-0 -z-20">
        <img data-visual-editor-key="homepage.hero.image" src={heroImage} alt="" aria-hidden="true" className="absolute right-0 top-0 h-[230px] w-full object-contain object-right sm:h-full" fetchPriority="high" />
      </div>
      {/* Subtle technical graph grid sits behind the transparent portrait PNG. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[.16]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,.42) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.42) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          WebkitMaskImage: 'linear-gradient(90deg, #000 0%, #000 42%, transparent 62%)',
          maskImage: 'linear-gradient(90deg, #000 0%, #000 42%, transparent 62%)',
        }}
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(105deg,rgba(3,10,28,.24)_0%,rgba(4,17,43,.12)_48%,rgba(3,13,35,.04)_100%)]" />
      <div className="absolute inset-y-0 left-0 -z-10 w-full bg-[linear-gradient(90deg,rgba(3,10,28,.78)_0%,rgba(4,17,43,.58)_52%,rgba(3,13,35,.24)_72%,transparent_100%)] lg:w-[68%]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_18%_8%,rgba(126,34,70,.24),transparent_48%),radial-gradient(ellipse_at_82%_88%,rgba(180,83,9,.10),transparent_36%),linear-gradient(0deg,rgba(2,8,23,.22),transparent_40%)]" />

      <div className="mx-auto flex min-h-[440px] w-full max-w-[1600px] flex-col items-start justify-center px-5 pb-10 pt-[250px] text-left sm:min-h-[500px] sm:px-8 sm:py-14 lg:min-h-[540px] lg:px-12">
        <div className="w-full max-w-[680px]">
          <div aria-hidden="true" className="hero-visual-constellation relative mb-4 hidden h-[190px] w-[560px] max-w-full md:block">
            <div className="hero-visual-board absolute left-[4px] top-[8px] flex h-[98px] w-[410px] -rotate-[3deg] flex-col justify-between rounded-[20px] border border-amber-200/35 bg-gradient-to-br from-[#172b49]/95 via-[#20213d]/95 to-[#421d36]/95 p-3 shadow-[0_18px_38px_rgba(0,0,0,.42)] backdrop-blur-md">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[8px] font-black uppercase tracking-[.2em] text-amber-200">TANSHU ONLINE · TRUSTED GUIDANCE</span>
                <span className="rounded-full border border-emerald-200/35 bg-emerald-300/10 px-2 py-0.5 text-[7px] font-extrabold tracking-[.12em] text-emerald-100">VERIFY · SECURE</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-lg border border-sky-100/20 bg-sky-100/10 px-2 py-1 text-[9px] font-bold text-sky-50">हिंदी</span>
                <span className="rounded-lg border border-sky-100/20 bg-sky-100/10 px-2 py-1 text-[9px] font-bold text-sky-50">ENGLISH</span>
                <span className="ml-auto flex items-center gap-1 text-[8px] font-bold text-amber-100"><ShieldCheck size={12}/> CLEAR STEPS</span>
              </div>
              <div className="flex items-center gap-1.5 text-[8px] font-semibold text-slate-200"><span className="text-amber-300">✓</span> Official references <span className="text-amber-300">✓</span> Document checklist <span className="text-amber-300">✓</span> Next step guidance</div>
            </div>
            <div className="hero-visual-id hero-visual-id-aadhaar absolute left-[34px] top-[116px] flex h-[58px] w-[108px] -rotate-[10deg] flex-col justify-between rounded-xl border border-rose-100/55 bg-gradient-to-br from-[#fff1e8] via-[#f8dfd2] to-[#e8c0b0] p-2 text-[#51352e] shadow-[0_12px_26px_rgba(0,0,0,.4)]">
              <div className="flex items-center justify-between"><CreditCard size={12}/><span className="text-[6px] font-black tracking-[.1em]">AADHAAR · SAMPLE</span></div>
              <span className="text-[8px] font-black">DEMO CARD</span>
              <span className="text-[5px] font-bold tracking-[.08em]">NOT A REAL ID</span>
            </div>
            <div className="hero-visual-id hero-visual-id-pan absolute left-[160px] top-[124px] flex h-[54px] w-[102px] rotate-[7deg] flex-col justify-between rounded-xl border border-amber-100/60 bg-gradient-to-br from-[#f8e7c2] via-[#f2d8a4] to-[#d8b77b] p-2 text-[#3e3020] shadow-[0_12px_26px_rgba(0,0,0,.4)]">
              <div className="flex items-center justify-between"><FileText size={11}/><span className="text-[6px] font-black tracking-[.12em]">PAN · SAMPLE</span></div>
              <span className="text-[8px] font-black">DEMO CARD</span>
              <span className="text-[5px] font-bold tracking-[.08em]">NOT A REAL ID</span>
            </div>
            <div className="hero-visual-dob absolute left-[432px] top-[4px] grid h-[112px] w-[112px] -rotate-[7deg] place-items-center rounded-full border border-amber-200/65 bg-[radial-gradient(circle_at_35%_25%,rgba(252,211,109,.28),rgba(30,34,59,.96)_62%)] shadow-[0_15px_34px_rgba(0,0,0,.42)]">
              <div className="grid h-[92px] w-[92px] place-items-center rounded-full border border-dashed border-amber-200/60">
                <div className="text-center">
                  <span className="block text-[7px] font-black tracking-[.16em] text-amber-200">AADHAAR</span>
                  <span className="my-0.5 block text-[18px] font-black leading-none text-white">DOB</span>
                  <span className="block text-[7px] font-bold text-sky-100">CORRECTION</span>
                  <span className="mt-1 inline-flex items-center gap-1 text-[6px] font-extrabold text-emerald-200"><ShieldCheck size={9}/> VERIFIED STEPS</span>
                </div>
              </div>
            </div>
          </div>
          <div className="relative mb-4 w-full max-w-[640px]">
            <p data-visual-editor-key="homepage.heading.hero-eyebrow" className="hero-difference-motion hero-text-enter-1 mb-2 text-[9px] font-extrabold uppercase tracking-[.24em] text-amber-200 sm:text-[11px]">
              {isHindi ? (media['homepage.section-headings']?.heroEyebrow?.hindiTitle || 'तनशु ऑनलाइन की खासियत') : (media['homepage.section-headings']?.heroEyebrow?.title || 'THE TANSHU ONLINE DIFFERENCE')}
            </p>
            <div className="relative border-b border-amber-300/45 pb-2 pl-3 sm:pb-2.5 sm:pl-4">
              <span aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-[3px] -skew-x-[18deg] bg-gradient-to-b from-rose-500 to-amber-300" />
              <p style={{fontFamily:"'Playfair Display', Georgia, serif",fontStyle:"italic",fontWeight:700,letterSpacing:"-.025em"}} data-visual-editor-key="homepage.heading.hero-headline" className="hero-headline-reveal text-[clamp(2rem,4.2vw,3.35rem)] leading-[1.08] text-white drop-shadow-[0_3px_12px_rgba(0,0,0,.45)]">
                {isHindi ? (media['homepage.section-headings']?.heroHeadline?.hindiTitle || <><span className="hero-word-enter hero-word-enter-1">खोजें।</span> <span className="hero-word-enter hero-word-enter-2 text-yellow-400">सीखें।</span> <span className="hero-word-enter hero-word-enter-3">आगे बढ़ें।</span></>) : (media['homepage.section-headings']?.heroHeadline?.title || <><span className="hero-word-enter hero-word-enter-1">Explore</span><span className="mx-1.5 text-amber-300">·</span><span className="hero-word-enter hero-word-enter-2 text-yellow-400">Learn</span><span className="mx-1.5 text-amber-300">·</span><span className="hero-word-enter hero-word-enter-3">Grow</span></>)}
              </p>
              <span aria-hidden="true" className="absolute -bottom-[2px] right-[5%] h-[3px] w-20 -skew-x-[35deg] bg-gradient-to-r from-amber-300 to-yellow-100" />
            </div>
          </div>
          <style>{" .hero-word-enter{display:inline-block}.hero-motion-active .hero-headline-reveal{animation:heroHeadlineReveal 1.1s cubic-bezier(.19,1,.22,1) both}.hero-motion-active .hero-word-enter{opacity:0;animation:heroWordArrive .95s cubic-bezier(.19,1,.22,1) both}.hero-motion-active .hero-word-enter-1{animation-delay:.12s}.hero-motion-active .hero-word-enter-2{animation-delay:.28s}.hero-motion-active .hero-word-enter-3{animation-delay:.44s}.hero-motion-active .hero-text-enter{opacity:0;animation:heroTextArrive .9s cubic-bezier(.19,1,.22,1) both}.hero-motion-active .hero-text-enter-1{animation-delay:.06s}.hero-motion-active .hero-text-enter-3{animation-delay:.52s}.hero-motion-active .hero-difference-motion{opacity:0;animation:heroTextArrive .9s cubic-bezier(.19,1,.22,1) both,heroDifferenceDrift 11s ease-in-out 1s infinite alternate}.hero-visual-board{transform-origin:45% 50%;animation:heroBoardFloat 8s ease-in-out infinite}.hero-visual-id-aadhaar{animation:heroIdFloatA 7s ease-in-out infinite}.hero-visual-id-pan{animation:heroIdFloatB 8s ease-in-out -1.6s infinite}.hero-visual-dob{animation:heroDobFloat 9s ease-in-out -2s infinite;transform-origin:center}@keyframes heroDifferenceDrift{0%{transform:translate3d(-7px,0,0)}100%{transform:translate3d(11px,0,0)}}@keyframes heroBoardFloat{0%,100%{transform:rotate(-5deg) translateY(0)}50%{transform:rotate(-3deg) translateY(-5px)}}@keyframes heroIdFloatA{0%,100%{transform:rotate(-10deg) translateY(0)}50%{transform:rotate(-6deg) translateY(-5px)}}@keyframes heroIdFloatB{0%,100%{transform:rotate(7deg) translateY(0)}50%{transform:rotate(10deg) translateY(-6px)}}@keyframes heroDobFloat{0%,100%{transform:rotate(-7deg) translateY(0)}50%{transform:rotate(-3deg) translateY(-6px)}}@keyframes heroWordArrive{from{opacity:0;transform:translate3d(24px,0,0);filter:blur(3px)}to{opacity:1;transform:translate3d(0,0,0);filter:blur(0)}}@keyframes heroTextArrive{from{opacity:0;transform:translate3d(18px,0,0);filter:blur(3px)}to{opacity:1;transform:translate3d(0,0,0);filter:blur(0)}}@keyframes heroHeadlineReveal{from{opacity:0;transform:translate3d(-14px,0,0);filter:blur(2px)}to{opacity:1;transform:translate3d(0,0,0);filter:blur(0)}}@media(prefers-reduced-motion:reduce){.hero-headline-reveal,.hero-word-enter,.hero-text-enter,.hero-difference-motion,.hero-doc-card,.hero-visual-board,.hero-visual-id,.hero-visual-dob{animation:none!important;transform:none;filter:none;opacity:1}}"}</style>
          <p data-visual-editor-key="homepage.heading.hero-intro" className="hero-text-enter hero-text-enter-3 mt-3 max-w-[620px] text-base font-semibold leading-snug tracking-tight text-white/90 drop-shadow-[0_3px_14px_rgba(0,0,0,.6)] sm:text-xl lg:text-2xl">
            {isHindi ? (media['homepage.section-headings']?.heroIntro?.hindiTitle || <>आपके <span className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">डिजिटल बिज़नेस</span> और ऑनलाइन सेवाओं के लिए एक ही जगह</>) : (media['homepage.section-headings']?.heroIntro?.title || <>One place for your <span className="bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400 bg-clip-text text-transparent">digital business</span> and online services</>)}
          </p>          <div className="mt-4 grid w-full max-w-[560px] grid-cols-2 gap-1.5 sm:mt-5 sm:grid-cols-3 lg:grid-cols-3">
            <button type="button" onClick={() => selectServicePoint('CSC Tools')} className="flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-200/25 bg-slate-950/55 px-2 py-2 text-left text-[9px] font-bold leading-tight text-amber-50 shadow-sm backdrop-blur-sm transition hover:border-amber-200/70 hover:bg-slate-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-[10px]"><span className="shrink-0 text-amber-300">✦</span><span>{isHindi ? '7 सक्रिय CSC और साइबर कैफ़े टूल्स' : '7 Active CSC & Cyber Cafe Tools'}</span></button>
            <button type="button" onClick={() => selectServicePoint('Digital Seva Service Assistant')} className="flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-200/25 bg-slate-950/55 px-2 py-2 text-left text-[9px] font-bold leading-tight text-amber-50 shadow-sm backdrop-blur-sm transition hover:border-amber-200/70 hover:bg-slate-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-[10px]"><span className="shrink-0 text-amber-300">✦</span><span>{isHindi ? 'डिजिटल सेवा सहायक' : 'Digital Seva Service Assistant'}</span></button>
            <button type="button" onClick={() => selectServicePoint('Hindi English')} className="flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-200/25 bg-slate-950/55 px-2 py-2 text-left text-[9px] font-bold leading-tight text-amber-50 shadow-sm backdrop-blur-sm transition hover:border-amber-200/70 hover:bg-slate-900/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:text-[10px]"><span className="shrink-0 text-amber-300">✦</span><span>{isHindi ? 'हिंदी और अंग्रेज़ी' : 'Hindi & English'}</span></button>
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

          {SHOW_HERO_CONTACT_PANEL && <div className="relative z-0 mt-7 w-full max-w-2xl rounded-2xl border border-white/15 bg-slate-950/45 px-4 py-5 shadow-[0_18px_55px_rgba(0,0,0,.25)] backdrop-blur-md sm:mt-8 sm:px-7 sm:py-6">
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
          </div>}
        </div>
      </div>
    </section>
  );
};

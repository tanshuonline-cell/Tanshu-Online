import React, { useEffect } from 'react';
import { Lock, Clock, ArrowRight, ArrowUpRight, GraduationCap, Play } from 'lucide-react';
import { VideoGuide } from '../../types';
import { FreeIntroVideoCard } from './FreeIntroVideoCard';
import { LATEST_VIDEOS } from '../../data/videosData';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteMedia } from '../../context/SiteMediaContext';

interface Props {
  onOpenCatalog: () => void;
  onSelectVideo: (video: VideoGuide) => void;
  videos?: VideoGuide[];
  introVideo?: any;
}

const GuideTeaserCard: React.FC<{ side:'left'|'right'; image?:string; title:string; description:string; actionLabel?:string; highlights?:string[]; showGuideLabel?:boolean; onClick?: () => void }> = ({ side, image, title, description, actionLabel, highlights, showGuideLabel, onClick }) => (
  <button type="button" onClick={onClick} disabled={!onClick} aria-label={onClick ? `${title} — ${actionLabel || 'Open now'}` : title} title={onClick ? (actionLabel || 'Open now') : title} data-vlc-video-reveal className={`vlc-video-reveal vlc-guide-card vlc-guide-card-${side} text-left group relative mx-auto flex h-fit w-full max-w-none flex-row self-center overflow-hidden rounded-[1.4rem] border p-2.5 sm:max-w-[280px] sm:flex-col sm:p-3 shadow-[0_18px_38px_rgba(0,0,0,.28)] transition-all duration-500 [transform:perspective(1000px)_rotateX(1deg)] hover:-translate-y-2 hover:scale-[1.025] hover:[transform:perspective(1000px)_rotateX(0deg)_rotateY(-2deg)] ${side==='left'?'border-amber-300/70 bg-gradient-to-br from-[#fff8e7] via-[#fffdf7] to-[#f8e7d1] hover:border-amber-200 hover:shadow-[0_16px_38px_rgba(217,119,6,.25)] sm:rotate-[-2deg]':'border-cyan-300/45 bg-gradient-to-br from-[#101b3b] via-[#11152e] to-[#29142f] hover:border-fuchsia-300/80 hover:shadow-[0_16px_38px_rgba(34,211,238,.2)] sm:rotate-[2deg]'}`}>
    <div aria-hidden="true" className={`pointer-events-none absolute -inset-2 -z-10 rounded-[1.35rem] border opacity-70 transition duration-500 ${side==='left'?'border-amber-300/40 group-hover:border-amber-200/80 group-hover:shadow-[0_0_22px_rgba(217,119,6,.2)]':'border-cyan-300/20 group-hover:border-fuchsia-300/50 group-hover:shadow-[0_0_22px_rgba(34,211,238,.22)]'}`} />
    <div className={`relative aspect-video w-[38%] shrink-0 overflow-hidden rounded-[1.05rem] border shadow-[0_10px_18px_rgba(15,23,42,.22)] ${side==='left'?'border-amber-100 bg-gradient-to-br from-amber-100 via-white to-rose-100 ring-1 ring-amber-200':'border-white/15 bg-gradient-to-br from-blue-950 via-slate-900 to-fuchsia-950'} sm:w-full`}>
      {image ? <img src={image} alt={title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"/> : <div className={`grid h-full place-items-center ${side==='left'?'text-amber-800':'text-cyan-100/70'}`}><span className="text-4xl">{side==='left'?'▤':'✦'}</span></div>}
      <div className={`absolute inset-0 ${side==='left'?'bg-gradient-to-t from-slate-950/65 via-transparent to-amber-950/5':'bg-gradient-to-t from-slate-950/80 via-transparent to-blue-950/10'}`}/>
    </div>
    <div className="flex min-w-0 flex-1 flex-col px-2 pb-1 pt-1 sm:px-1 sm:pt-3">
      {side==='left' && <span className="mb-2 inline-flex w-fit items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[8px] font-black tracking-[.12em] text-amber-900 shadow-sm sm:text-[9px]">3 REAL METHODS</span>}
      <h3 className={`line-clamp-2 ${side==='left'?'text-base sm:text-lg':'text-[11px] sm:text-xs'} font-extrabold leading-snug ${side==='left'?'text-slate-950':'text-white'}`}>{title}</h3>
      <p className={`mt-1 ${highlights?.length ? 'line-clamp-2 text-[10px] sm:text-xs' : 'line-clamp-2 text-[9px] sm:text-[10px]'} leading-relaxed ${side==='left'?'text-slate-700':'text-slate-300'}`}>{description}</p>
      {highlights?.length ? (
        <div className={`mt-1.5 w-full min-w-0 overflow-hidden rounded-md border px-1.5 py-1.5 ${side==='left'?'border-amber-200 bg-gradient-to-r from-amber-50 via-white to-rose-50 shadow-[inset_3px_0_0_rgba(217,119,6,.45)]':'border-amber-200/30 bg-slate-950/45'}`}>
          <div className="grid w-full min-w-0 grid-cols-3 gap-1">
            {highlights.map((item, index) => (
              <span key={item} title={item} className={`block min-w-0 overflow-hidden text-ellipsis whitespace-nowrap rounded-full border px-1.5 py-1.5 text-center ${side==='left'?'text-[8px] sm:text-[9px]':'text-[6.5px]'} font-extrabold leading-none tracking-tight ${side==='left'?(index===0?'border-rose-200 bg-rose-50 text-rose-800':index===1?'border-amber-200 bg-amber-50 text-amber-900':'border-indigo-200 bg-indigo-50 text-indigo-800'):(index===0?'border-cyan-200/35 bg-cyan-300/10 text-cyan-100':index===1?'border-amber-200/35 bg-amber-300/10 text-amber-100':'border-fuchsia-200/35 bg-fuchsia-300/10 text-fuchsia-100')}`}>{item}</span>
            ))}
          </div>
          <p className={`mt-1 w-full overflow-hidden text-center ${side==='left'?'text-[8px] sm:text-[9px]':'text-[6px]'} leading-tight line-clamp-1 ${side==='left'?'text-slate-600':'text-slate-300'}`}>{side==='left'?'Address · Father Name · C/O Update':'Real document samples · Complete supporting-document checklist'}</p>
        </div>
      ) : null}
      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        {onClick ? (
          <span className={`relative inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[10px] sm:text-xs font-black tracking-wide shadow-[0_4px_16px_rgba(45,212,191,.2)] transition-all duration-300 group-hover:translate-x-0.5 ${side==='left'?'border-amber-200 bg-gradient-to-r from-amber-300 via-yellow-200 to-orange-200 text-amber-950 group-hover:shadow-[0_6px_24px_rgba(217,119,6,.3)]':'border-emerald-100 bg-gradient-to-r from-emerald-300 via-lime-200 to-cyan-200 text-slate-950 group-hover:shadow-[0_6px_24px_rgba(45,212,191,.5)]'}`}>
            <span aria-hidden="true" className={`absolute -right-1.5 -top-3 rounded-full border bg-white px-1.5 py-0.5 text-[7px] font-black shadow-md animate-bounce ${side==='left'?'border-amber-200 text-amber-800':'border-emerald-100 text-emerald-800'}`}>TAP</span>
            {actionLabel || 'OPEN NOW'} <ArrowUpRight className="h-3.5 w-3.5 animate-pulse" />
          </span>
        ) : (
          <><span className="text-[8px] font-bold uppercase tracking-wider text-cyan-200/90">COMING SOON</span><span className="grid h-6 w-6 place-items-center rounded-full border border-cyan-200/50 bg-cyan-300/10 text-sm text-cyan-100">↗</span></>
        )}
        {showGuideLabel && <span className={`inline-flex items-center rounded-full border px-2.5 py-1.5 text-[8px] font-black tracking-wider ${side==='left'?'border-amber-300 bg-white/90 text-amber-900':'border-cyan-200/50 bg-slate-950/65 text-cyan-100'}`}>GUIDE</span>}
      </div>
      {!onClick && <span className="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 translate-y-1 rounded-lg border border-cyan-200/30 bg-slate-950 px-2.5 py-1.5 text-[9px] font-bold text-white opacity-0 shadow-xl transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">गाइड जल्द उपलब्ध होगी</span>}
    </div>
  </button>
);

export const VideoLearningCenter: React.FC<Props> = ({
  onOpenCatalog,
  onSelectVideo,
  videos = LATEST_VIDEOS,
  introVideo = null,
}) => {
  const { t, isHindi } = useLanguage();
  const { media } = useSiteMedia();

  // Keep the free intro frame and every paid video card on the same slow, independent scroll-reveal.
  // Derive a stable key so the observer reattaches when the live paid catalog changes.
  // Show all active premium masterclasses from the live catalog.
  // The approved ₹39 Aadhaar video and the three existing paid thumbnail cards remain intact.
  // Free guides remain stored but are not shown in this premium section.
  const mediaVideos = videos.map(video => ({ ...video, title: media['video:'+video.id]?.title || video.title, hindiTitle: media['video:'+video.id]?.hindiTitle || video.hindiTitle, thumbnailUrl: media['video:'+video.id]?.imageUrl || video.thumbnailUrl }));
  const displayedVideos = mediaVideos.filter(
    (video) => video.isActive !== false && (video.isPremium || video.accessType === 'premium')
  );
  const paidVideoRevealKey = displayedVideos.map(video => video.id).join('|');
  useEffect(() => {
    const section = document.getElementById('video-learning-center');
    if (!section) return;
    const targets = Array.from(section.querySelectorAll<HTMLElement>('[data-vlc-video-reveal], [data-vlc-paid-video-reveal]'));
    if (!targets.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      targets.forEach(target => target.classList.add('is-vlc-video-visible'));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-vlc-video-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    targets.forEach((target, index) => { if (target.classList.contains('vlc-guide-card')) target.style.transitionDelay = `${index * 140}ms`; observer.observe(target); });
    return () => observer.disconnect();
  }, [introVideo?.isActive, introVideo?.youtubeUrl, paidVideoRevealKey]);

  return (
    <section id="video-learning-center" className="relative isolate overflow-hidden border-y border-amber-300/25 bg-gradient-to-br from-[#080f25] via-[#121c3b] to-[#24143d] py-10 sm:py-14">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60"><div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl"/><div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-fuchsia-500/10 blur-3xl"/></div>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-amber-300" />
              <span>{t('vlc.kicker', 'Practical Training & CSC Masterclasses')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {t('vlc.title', 'Video Learning Center')}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-xs sm:text-sm text-slate-300 hidden md:block max-w-sm">
              {t(
                'vlc.desc',
                'Step-by-step video masterclasses and quick guides for daily cyber cafe operations and government portals.'
              )}
            </p>
            <button
              onClick={onOpenCatalog}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-100 hover:text-white bg-white/10 border border-amber-300/40 hover:border-amber-200 hover:bg-white/15 px-3.5 py-2 rounded-xl shadow-lg hover:shadow-amber-900/30 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer shrink-0"
            >
              <span>{t('vlc.viewAll', 'View All Videos')}</span>
              <ArrowRight className="w-3.5 h-3.5 tanshu-cta-arrow" />
            </button>
          </div>
        </div>

        {/* Public catalog shows paid videos only. */}
        {/* Visual-only highlight for the ₹39 Aadhaar offer card. Payment and playback components remain untouched. */}
        <style>{`
.vlc-video-reveal { opacity: 0; transform: translate3d(0,30px,0) scale(.985); transition: opacity 1.15s cubic-bezier(.2,.75,.25,1), transform 1.15s cubic-bezier(.2,.75,.25,1); will-change: opacity, transform; }
.vlc-video-reveal.is-vlc-video-visible { opacity: 1; transform: translate3d(0,0,0) scale(1); }
@media (hover: hover) and (pointer: fine) { .vlc-thumbnail:hover .vlc-thumbnail-play { opacity: 1; } .vlc-thumbnail:hover .vlc-thumbnail-play span { border-color: rgb(253 230 138); background: rgb(251 191 36); color: rgb(15 23 42); box-shadow: 0 0 0 3px rgb(251 191 36 / 18%), 0 10px 28px rgb(0 0 0 / 35%); transform: scale(1.08); } }
@media (hover: none), (pointer: coarse) { .vlc-thumbnail-play { display: none; } }
@media (prefers-reduced-motion: reduce) { .vlc-video-reveal, .vlc-video-reveal.is-vlc-video-visible { opacity: 1; transform: none; transition: none; will-change: auto; } }
@keyframes premium-border-flow { 0% { background-position: -110% 0, 110% 100%, 0 110%, 100% -110%; } 100% { background-position: 110% 0, -110% 100%, 0 -110%, 100% 110%; } }
@keyframes premium-halo-pulse { from { opacity: .32; filter: blur(10px); } to { opacity: .68; filter: blur(16px); } }
.future-tool-glow, .video39-active-glow { position: relative; isolation: isolate; border-color: rgba(103,232,249,.78) !important; box-shadow: 0 0 0 1px rgba(103,232,249,.16), 0 0 22px rgba(34,211,238,.18), 0 0 38px rgba(168,85,247,.12); }
.future-tool-glow::before, .video39-active-glow::before { content: ""; position: absolute; inset: -5px; z-index: -1; border-radius: inherit; background: linear-gradient(115deg, rgba(34,211,238,.62), rgba(167,139,250,.52), rgba(244,114,182,.42), rgba(56,189,248,.58)); animation: premium-halo-pulse 3.6s ease-in-out infinite alternate; pointer-events: none; }
.future-tool-glow::after, .video39-active-glow::after { content: ""; position: absolute; inset: 0; z-index: 3; border-radius: inherit; padding: 2px; background-image: linear-gradient(90deg, transparent 0%, rgba(34,211,238,.98) 24%, rgba(167,139,250,.98) 62%, transparent 100%), linear-gradient(270deg, transparent 0%, rgba(244,114,182,.98) 28%, rgba(56,189,248,.98) 70%, transparent 100%), linear-gradient(180deg, transparent 0%, rgba(167,139,250,.98) 28%, rgba(34,211,238,.98) 70%, transparent 100%), linear-gradient(0deg, transparent 0%, rgba(103,232,249,.98) 28%, rgba(192,132,252,.98) 70%, transparent 100%); background-size: 220% 2px, 220% 2px, 2px 220%, 2px 220%; background-position: -110% 0, 110% 100%, 0 110%, 100% -110%; background-repeat: no-repeat; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: premium-border-flow 5.2s linear infinite; pointer-events: none; }
.future-tool-glow:hover, .video39-active-glow:hover { box-shadow: 0 0 0 1px rgba(103,232,249,.28), 0 0 30px rgba(34,211,238,.28), 0 0 44px rgba(192,132,252,.18); }
.vlc-web-corner { position:absolute; top:0; bottom:0; width:24%; opacity:.28; background-image: repeating-linear-gradient(32deg, transparent 0 23px, rgba(103,232,249,.35) 24px 25px, transparent 26px 48px), repeating-linear-gradient(148deg, transparent 0 23px, rgba(192,132,252,.28) 24px 25px, transparent 26px 48px); mask-image: linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent); }
.vlc-web-left { left:0; } .vlc-web-right { right:0; transform:scaleX(-1); }
@keyframes vlc-web-glint { 0%,100% { opacity:.18; } 50% { opacity:.55; } }
.vlc-guide-card::before { content:""; position:absolute; inset:-3px; z-index:-1; border-radius:inherit; background:linear-gradient(135deg,rgba(34,211,238,.55),transparent 42%,rgba(217,70,239,.42)); filter:blur(9px); opacity:.35; transition:opacity .4s ease; }
@keyframes vlc-guide-sway { 0%,100% { translate:0 0; } 50% { translate:3px 0; } }
.vlc-guide-card { animation:vlc-guide-sway 6.2s ease-in-out infinite; }\n.vlc-guide-card.vlc-video-reveal { transition-delay: 0ms; }\n@media (min-width:640px) { .vlc-guide-card-left { max-width:260px; } .vlc-guide-card-right { max-width:260px; } }
.vlc-guide-card-right { animation-delay:-3.1s; }
.vlc-guide-card:hover { animation-play-state:paused; }
.vlc-guide-card:hover::before { opacity:.85; animation:vlc-web-glint 1.8s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .vlc-guide-card, .vlc-guide-card::before { transition:none; animation:none; translate:none; } }
@media (prefers-reduced-motion: reduce) { .future-tool-glow::before, .video39-active-glow::before, .future-tool-glow::after, .video39-active-glow::after { animation: none; } }
      `}</style>
        {introVideo?.isActive && introVideo?.youtubeUrl && (
          <div className="relative mb-6 rounded-2xl border border-cyan-300/20 bg-slate-950/25 px-3 py-5 sm:px-5 sm:py-6">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-70">
              <div className="vlc-web-corner vlc-web-left" />
              <div className="vlc-web-corner vlc-web-right" />
              <div className="absolute inset-x-1/4 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent" />
            </div>
            <div className="relative grid grid-cols-1 items-stretch gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] sm:items-center sm:gap-5">
              <GuideTeaserCard
                side="left"
                image={media['vlc-guide:documents']?.imageUrl}
                title={isHindi ? (media['vlc-guide:documents']?.hindiTitle || 'All Document List') : (media['vlc-guide:documents']?.title || 'All Document List')}
                description={isHindi ? 'एड्रेस, पिता का नाम और C/O अपडेट' : 'Address, Father Name & C/O Update'}
                highlights={isHindi ? ['एड्रेस अपडेट', 'पिता का नाम', 'C/O अपडेट'] : ['Address Update', 'Father Name', 'C/O Update']}
                actionLabel={isHindi ? 'अभी खोलें' : 'OPEN NOW'}
                showGuideLabel
                onClick={() => { window.history.pushState({}, '', '/document-library' + window.location.search); window.dispatchEvent(new PopStateEvent('popstate')); }}
              />
              <div data-vlc-video-reveal className="vlc-video-reveal order-first flex justify-center sm:order-none">
                <FreeIntroVideoCard video={introVideo} />
              </div>
              <GuideTeaserCard
                side="right"
                image={media['vlc-guide:steps']?.imageUrl}
                title={isHindi ? (media['vlc-guide:steps']?.hindiTitle || 'Step-by-Step Guide') : (media['vlc-guide:steps']?.title || 'Step-by-Step Guide')}
                description={isHindi ? (media['vlc-guide:steps']?.hindiDescription || 'आवेदन की पूरी प्रक्रिया आसान भाषा में') : (media['vlc-guide:steps']?.description || 'Understand the complete application process')}
              />
            </div>
          </div>
        )}

        {/* Responsive Grid: 4 cards on desktop (lg:grid-cols-4), 3 on tablet (md:grid-cols-3), 2 on mobile (grid-cols-2) */}
        <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {displayedVideos.map((video) => {
            const price = video.price || 99;
            const originalPrice = (video as any).originalPrice || (video.id === 'video_1793562264012' ? 49 : video.id === 'video_1793570249064' ? 299 : video.id === 'video_1793569224346' ? 399 : null);
            const discountPercent = originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;
            const displayTitle = isHindi && video.hindiTitle ? video.hindiTitle : video.title;
            const isActive39Video = video.id === 'video_1793562264012' && price === 39;

            return (
              <div
                key={video.id}
                data-vlc-paid-video-reveal
                className={`vlc-video-reveal group relative flex flex-col overflow-hidden rounded-2xl border border-amber-200/70 bg-gradient-to-b from-white to-slate-50 shadow-lg shadow-black/15 transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-amber-400 hover:shadow-2xl hover:shadow-amber-950/25 ${isActive39Video ? "video39-active-glow" : ""}`}
              >
                {/* Compact Thumbnail Container (No preview playback before payment) */}
                <div
                  onClick={() => onSelectVideo(video)}
                  className="vlc-thumbnail relative aspect-video bg-slate-900 overflow-hidden cursor-pointer"
                >
                  <img
                    src={
                      video.thumbnailUrl ||
                      `https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=640&q=80`
                    }
                    alt={displayTitle}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/5 to-black/25" />
                  <div className="vlc-thumbnail-play pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-200"><span className="grid h-10 w-10 place-items-center rounded-full border border-white/80 bg-slate-950/70 text-white shadow-xl backdrop-blur-sm"><Play className="ml-0.5 h-4 w-4 fill-current"/></span></div>

                  {/* Duration Badge (Bottom Right) */}
                  <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-black/80 rounded text-[10px] font-mono font-medium text-white flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5 text-slate-300" />
                    <span>{video.duration}</span>
                  </div>

                </div>

                {/* Card Content & Details */}
                <div className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                    {!isActive39Video && (
                      <div className="text-[10px] font-semibold text-slate-500 mb-1 flex items-center justify-between">
                        <span className="truncate">{video.instructor}</span>
                        {video.isSample && (
                          <span className="text-[8px] bg-amber-50 text-amber-800 border border-amber-200 px-1 py-0.2 rounded font-mono font-semibold">
                            COMING SOON
                          </span>
                        )}
                      </div>
                    )}

                    <h3
                      onClick={() => onSelectVideo(video)}
                      className="text-xs font-bold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-2 leading-snug cursor-pointer"
                      title={displayTitle}
                    >
                      {displayTitle}
                    </h3>
                    {(video.aboutEn || video.description) && (
                      <p className="mt-2 text-[10px] leading-relaxed text-slate-600 line-clamp-3">
                        <span className="mr-1 font-bold text-sky-600">▣ ABOUT THIS VIDEO</span>
                        {video.aboutEn || video.description}
                      </p>
                    )}
                  </div>

                  {/* Paid video action */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-col items-center gap-1.5">
                    <div className="w-full flex flex-col items-center gap-1.5">
                      <div className="flex items-center justify-between w-full text-xs px-0.5 gap-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] font-black text-amber-800 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded">₹{price} INR</span>
                          {originalPrice && <span className="text-[10px] text-slate-400 line-through">₹{originalPrice}</span>}
                          {discountPercent > 0 && <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">{discountPercent}% OFF</span>}
                        </div>
                        {!isActive39Video && <span className="text-[10px] font-semibold text-slate-500">{isHindi ? (video.level === 'Beginner' ? 'शुरुआती' : video.level === 'Advanced' ? 'उन्नत' : 'मध्यम') : (video.level || 'Intermediate')}</span>}
                      </div>
                      {discountPercent > 0 && <div className="text-[9px] text-rose-600 font-bold text-center">{isHindi ? 'सीमित समय का ऑफर' : 'LIMITED TIME OFFER'}</div>}
                      <button type="button" onClick={() => onSelectVideo(video)} className="w-full max-w-[180px] py-2.5 px-3 bg-gradient-to-r from-[#8f1d37] via-[#a92b43] to-[#bd842b] hover:from-[#a52240] hover:via-[#bd334d] hover:to-[#d49a3e] text-white text-xs font-extrabold rounded-xl shadow-md hover:shadow-lg hover:shadow-rose-950/20 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer">
                        <Lock className="w-3 h-3 text-amber-300" />
                        <span>{isHindi ? 'विवरण / खरीदें' : 'Buy Now / Details'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Mobile View All CTA */}
        <div className="mt-4 text-center sm:hidden">
          <button
            onClick={onOpenCatalog}
            className="w-full py-2.5 bg-white/10 border border-amber-300/40 text-xs font-bold text-amber-100 rounded-xl shadow-lg flex items-center justify-center gap-1 hover:bg-white/15 hover:border-amber-200 transition-all"
          >
            <span>{isHindi ? 'सभी वीडियो देखें' : 'View All Videos'}</span>
            <ArrowRight className="w-3.5 h-3.5 tanshu-cta-arrow" />
          </button>
        </div>
      </div>

    </section>
  );
};

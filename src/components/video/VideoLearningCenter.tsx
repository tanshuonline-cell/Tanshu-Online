import React, { useRef, useState } from 'react';
import { Lock, Clock, ArrowRight, GraduationCap } from 'lucide-react';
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

export const VideoLearningCenter: React.FC<Props> = ({
  onOpenCatalog,
  onSelectVideo,
  videos = LATEST_VIDEOS,
  introVideo = null,
}) => {
  const { t, isHindi } = useLanguage();
  const { media } = useSiteMedia();
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartX = useRef<number | null>(null);
  const orbitStageRef = useRef<HTMLDivElement | null>(null);
  const dragBaseOffset = useRef(0);
  const dragged = useRef(false);
  const wheelDelta = useRef(0);
  const isCompactOrbit = typeof window !== 'undefined' && window.innerWidth < 640;
  const orbitRadiusX = isCompactOrbit ? 150 : 390;
  const orbitRadiusY = isCompactOrbit ? 135 : 178;
  const dragPixelsPerTurn = isCompactOrbit ? 470 : 920;
  const moveCarousel = (direction: number) => {
    if (displayedVideos.length) setActiveVideoIndex((current) => (current + direction + displayedVideos.length) % displayedVideos.length);
  };
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragStartX.current = event.clientX;
    dragBaseOffset.current = dragOffset;
    orbitStageRef.current = event.currentTarget;
    event.currentTarget.classList.add('is-dragging');
    dragged.current = false;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const delta = event.clientX - dragStartX.current;
    if (Math.abs(delta) > 6) dragged.current = true;
    setDragOffset(dragBaseOffset.current + delta);
  };
  const handlePointerEnd = () => {
    if (dragStartX.current !== null && Math.abs(dragOffset - dragBaseOffset.current) > 45 && displayedVideos.length) {
      const radians = (dragOffset - dragBaseOffset.current) / dragPixelsPerTurn * Math.PI * 2;
      const steps = Math.round(radians / (Math.PI * 2 / displayedVideos.length));
      if (steps) moveCarousel(-steps);
    }
    dragStartX.current = null;
    dragBaseOffset.current = 0;
    orbitStageRef.current?.classList.remove('is-dragging');
    setDragOffset(0);
  };
  const getRelativeIndex = (index: number) => {
    const count = displayedVideos.length;
    if (!count) return 0;
    let relative = (index - activeVideoIndex + count) % count;
    if (relative > count / 2) relative -= count;
    return relative;
  };
  // Show all active premium masterclasses from the live catalog.
  // The approved ₹39 Aadhaar video and the three existing paid thumbnail cards remain intact.
  // Free guides remain stored but are not shown in this premium section.
  const mediaVideos = videos.map(video => ({ ...video, title: media['video:'+video.id]?.title || video.title, hindiTitle: media['video:'+video.id]?.hindiTitle || video.hindiTitle, thumbnailUrl: media['video:'+video.id]?.imageUrl || video.thumbnailUrl }));
  const displayedVideos = mediaVideos.filter(
    (video) => video.isActive !== false && (video.isPremium || video.accessType === 'premium')
  );

  return (
    <section id="video-learning-center" className="py-10 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700 mb-1 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
              <span>{t('vlc.kicker', 'Practical Training & CSC Masterclasses')}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {t('vlc.title', 'Video Learning Center')}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-xs text-slate-500 hidden md:block max-w-sm">
              {t(
                'vlc.desc',
                'Step-by-step video masterclasses and quick guides for daily cyber cafe operations and government portals.'
              )}
            </p>
            <button
              onClick={onOpenCatalog}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-900 bg-white border border-slate-200 hover:border-blue-300 px-3 py-1.5 rounded-lg shadow-2xs hover:shadow-xs hover:-translate-y-0.5 transition-all cursor-pointer shrink-0"
            >
              <span>{t('vlc.viewAll', 'View All Videos')}</span>
              <ArrowRight className="w-3.5 h-3.5 tanshu-cta-arrow" />
            </button>
          </div>
        </div>

        {/* Public catalog shows paid videos only. */}
        {/* Visual-only highlight for the ₹39 Aadhaar offer card. Payment and playback components remain untouched. */}
        <style>{`
@keyframes premium-border-flow { 0% { background-position: -110% 0, 110% 100%, 0 110%, 100% -110%; } 100% { background-position: 110% 0, -110% 100%, 0 -110%, 100% 110%; } }
@keyframes premium-halo-pulse { from { opacity: .32; filter: blur(10px); } to { opacity: .68; filter: blur(16px); } }
.future-tool-glow, .video39-active-glow { position: relative; isolation: isolate; border-color: rgba(103,232,249,.78) !important; box-shadow: 0 0 0 1px rgba(103,232,249,.16), 0 0 22px rgba(34,211,238,.18), 0 0 38px rgba(168,85,247,.12); }
.future-tool-glow::before, .video39-active-glow::before { content: ""; position: absolute; inset: -5px; z-index: -1; border-radius: inherit; background: linear-gradient(115deg, rgba(34,211,238,.62), rgba(167,139,250,.52), rgba(244,114,182,.42), rgba(56,189,248,.58)); animation: premium-halo-pulse 3.6s ease-in-out infinite alternate; pointer-events: none; }
.future-tool-glow::after, .video39-active-glow::after { content: ""; position: absolute; inset: 0; z-index: 3; border-radius: inherit; padding: 2px; background-image: linear-gradient(90deg, transparent 0%, rgba(34,211,238,.98) 24%, rgba(167,139,250,.98) 62%, transparent 100%), linear-gradient(270deg, transparent 0%, rgba(244,114,182,.98) 28%, rgba(56,189,248,.98) 70%, transparent 100%), linear-gradient(180deg, transparent 0%, rgba(167,139,250,.98) 28%, rgba(34,211,238,.98) 70%, transparent 100%), linear-gradient(0deg, transparent 0%, rgba(103,232,249,.98) 28%, rgba(192,132,252,.98) 70%, transparent 100%); background-size: 220% 2px, 220% 2px, 2px 220%, 2px 220%; background-position: -110% 0, 110% 100%, 0 110%, 100% -110%; background-repeat: no-repeat; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: premium-border-flow 5.2s linear infinite; pointer-events: none; }
.future-tool-glow:hover, .video39-active-glow:hover { box-shadow: 0 0 0 1px rgba(103,232,249,.28), 0 0 30px rgba(34,211,238,.28), 0 0 44px rgba(192,132,252,.18); }
@media (prefers-reduced-motion: reduce) { .future-tool-glow::before, .video39-active-glow::before, .future-tool-glow::after, .video39-active-glow::after { animation: none; } }

.orbit-intro-wrap { position:relative; z-index:5; padding:8px 0 18px; }
.orbit-intro-wrap > * { filter:drop-shadow(0 14px 28px rgba(15,23,42,.16)); }
.orbit-carousel-shell { position:relative; isolation:isolate; min-height:510px; padding:10px 0 30px; overflow:hidden; touch-action:pan-y; }
.orbit-carousel-stage { position:relative; height:470px; perspective:1500px; transform-style:preserve-3d; cursor:grab; user-select:none; -webkit-user-select:none; touch-action:pan-y; }
.orbit-carousel-stage:active { cursor:grabbing; }
.orbit-carousel-stage.is-dragging .orbit-video-card { transition:none !important; }
.orbit-video-card { position:absolute; top:8px; width:min(250px,72vw); min-height:286px; transform-origin:center 50%; box-shadow:0 22px 42px rgba(15,23,42,.22); will-change:transform; backface-visibility:hidden; }
.orbit-video-card img { pointer-events:none; }
.orbit-arrow { position:absolute; top:42%; z-index:40; width:42px; height:42px; border-radius:999px; color:white; background:rgba(15,23,42,.78); border:1px solid rgba(255,255,255,.5); font-size:30px; line-height:1; box-shadow:0 8px 22px rgba(15,23,42,.2); cursor:pointer; transition:transform .2s,background .2s; }
.orbit-arrow:hover { transform:scale(1.08); background:#1d4ed8; }
.orbit-arrow-left { left:8px; } .orbit-arrow-right { right:8px; }
.orbit-carousel-hint { position:relative; z-index:3; text-align:center; margin-top:8px; color:#64748b; font-size:11px; font-weight:700; }
.orbit-video-card { transition:transform .52s cubic-bezier(.2,.75,.25,1),opacity .35s ease,box-shadow .25s ease; }
.orbit-video-card:hover { box-shadow:0 26px 48px rgba(15,23,42,.28); }
@media (max-width:639px) { .orbit-carousel-stage { perspective:1050px; } }
@media (min-width:768px) { .orbit-carousel-shell { min-height:510px; } .orbit-carousel-stage { height:470px; } .orbit-video-card { width:260px; min-height:300px; } }
@media (max-width:639px) { .orbit-carousel-shell { min-height:430px; margin-inline:-8px; } .orbit-carousel-stage { height:390px; } .orbit-video-card { width:min(150px,42vw); min-height:220px; } .orbit-arrow { width:34px; height:34px; font-size:25px; top:40%; } }
@media (prefers-reduced-motion:reduce) { .orbit-video-card,.orbit-arrow { transition:none !important; } }

      `}</style>
        {introVideo?.isActive && introVideo?.youtubeUrl && <div className="orbit-intro-wrap mb-2 flex justify-center"><FreeIntroVideoCard video={introVideo} /></div>}

        {/* Dynamic 3D orbit carousel: all active premium videos are included automatically. */}
        <div className="orbit-carousel-shell">
          <div ref={orbitStageRef} className="orbit-carousel-stage" onWheel={(event) => { event.preventDefault(); const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX; wheelDelta.current += delta; while (Math.abs(wheelDelta.current) >= 55) { const direction = wheelDelta.current > 0 ? 1 : -1; moveCarousel(direction); wheelDelta.current -= direction * 55; } }} onClickCapture={(event) => { if (dragged.current) { event.preventDefault(); event.stopPropagation(); dragged.current = false; } }} onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerEnd} onPointerCancel={handlePointerEnd}>
            {displayedVideos.map((video, index) => {
              const price = video.price || 99;
              const originalPrice = (video as any).originalPrice || (video.id === 'video_1793562264012' ? 49 : video.id === 'video_1793570249064' ? 299 : video.id === 'video_1793569224346' ? 399 : null);
              const discountPercent = originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;
              const displayTitle = isHindi && video.hindiTitle ? video.hindiTitle : video.title;
              const isActive39Video = video.id === 'video_1793562264012' && price === 39;
              const count = displayedVideos.length || 1;
              // Every card occupies an equal point on one continuous 360-degree circular orbit.
              const angle = ((index - activeVideoIndex) * Math.PI * 2 / count) + (dragOffset / dragPixelsPerTurn * Math.PI * 2);
              const depth = Math.cos(angle);
              const x = Math.sin(angle) * orbitRadiusX;
              const y = (1 - depth) * orbitRadiusY;
              const scale = 0.72 + ((depth + 1) / 2) * 0.28;
              const opacity = 0.68 + ((depth + 1) / 2) * 0.32;
              const rotateY = -Math.sin(angle) * 24;
              const cardStyle: React.CSSProperties = { left:'50%', transform:`translate3d(calc(-50% + ${x}px), ${y}px, ${depth * 90}px) perspective(1200px) rotateY(${rotateY}deg) scale(${scale})`, zIndex:Math.round((depth + 1) * 20), opacity, pointerEvents:'auto' };
              return (
                <div key={video.id} style={cardStyle} className={`orbit-video-card group bg-white rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-2xl transition-all duration-300 flex flex-col overflow-hidden ${isActive39Video ? 'video39-active-glow' : ''}`}>
                  <div onClick={() => onSelectVideo(video)} className="relative aspect-video bg-slate-900 overflow-hidden cursor-pointer">
                    <img src={video.thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=640&q=80'} alt={displayTitle} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-black/20" />
                    <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-black/80 rounded text-[10px] font-mono font-medium text-white flex items-center gap-1"><Clock className="w-2.5 h-2.5 text-slate-300" /><span>{video.duration}</span></div>
                    <div className="absolute top-1.5 left-1.5 z-10"><div className="px-2 py-0.5 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 rounded text-[9px] font-black uppercase tracking-wider flex items-center gap-1 shadow-2xs"><Lock className="w-2.5 h-2.5" /><span>{isHindi ? 'प्रीमियम' : 'PREMIUM'} • ₹{price}</span></div></div>
                  </div>
                  <div className="p-3 flex-1 flex flex-col justify-between">
                    <div>
                      {!isActive39Video && <div className="text-[10px] font-semibold text-slate-500 mb-1 flex items-center justify-between"><span className="truncate">{video.instructor}</span>{video.isSample && <span className="text-[8px] bg-amber-50 text-amber-800 border border-amber-200 px-1 py-0.2 rounded font-mono font-semibold">COMING SOON</span>}</div>}
                      <h3 onClick={() => onSelectVideo(video)} className="text-xs font-bold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-2 leading-snug cursor-pointer" title={displayTitle}>{displayTitle}</h3>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-col items-center gap-1.5">
                      <div className="w-full flex items-center justify-between text-xs px-0.5 gap-1">
                        <div className="flex items-center gap-1.5 flex-wrap"><span className="text-[11px] font-black text-amber-800 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded">₹{price} INR</span>{originalPrice && <span className="text-[10px] text-slate-400 line-through">₹{originalPrice}</span>}{discountPercent>0 && <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">{discountPercent}% OFF</span>}</div>
                      </div>
                      {discountPercent>0 && <div className="text-[9px] text-rose-600 font-bold text-center">{isHindi ? 'सीमित समय का ऑफर' : 'LIMITED TIME OFFER'}</div>}
                      <button type="button" onClick={() => onSelectVideo(video)} className="w-full max-w-[170px] py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-2xs hover:shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"><Lock className="w-3 h-3 text-amber-300" /><span>{isHindi ? 'विवरण / खरीदें' : 'Buy Now / Details'}</span></button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <button type="button" className="orbit-arrow orbit-arrow-left" aria-label="Previous video" onClick={() => moveCarousel(-1)}>‹</button>
          <button type="button" className="orbit-arrow orbit-arrow-right" aria-label="Next video" onClick={() => moveCarousel(1)}>›</button>
          <div className="orbit-carousel-hint">{isHindi ? 'माउस व्हील घुमाएँ या उँगली से बाएँ-दाएँ Swipe करें' : 'Use mouse wheel or swipe left/right to rotate the video circle'}</div>
        </div>

        {/* Mobile View All CTA */}
        <div className="mt-4 text-center sm:hidden">
          <button
            onClick={onOpenCatalog}
            className="w-full py-2 bg-white border border-slate-300 text-xs font-bold text-blue-700 rounded-lg shadow-2xs flex items-center justify-center gap-1 hover:bg-slate-50 transition-colors"
          >
            <span>{isHindi ? 'सभी वीडियो देखें' : 'View All Videos'}</span>
            <ArrowRight className="w-3.5 h-3.5 tanshu-cta-arrow" />
          </button>
        </div>
      </div>

    </section>
  );
};

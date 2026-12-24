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
  const dragged = useRef(false);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const carouselStep = typeof window !== 'undefined' && window.innerWidth < 640 ? 250 : 290;
  const moveCarousel = (direction: number) => {
    if (!displayedVideos.length) return;
    setActiveVideoIndex((current) => (current + direction + displayedVideos.length) % displayedVideos.length);
  };
  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragStartX.current = event.clientX;
    dragged.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const delta = event.clientX - dragStartX.current;
    if (Math.abs(delta) > 6) dragged.current = true;
    setDragOffset(delta);
  };
  const handlePointerEnd = () => {
    if (dragStartX.current !== null && Math.abs(dragOffset) > 45) {
      const steps = Math.max(1, Math.round(Math.abs(dragOffset) / carouselStep));
      moveCarousel(dragOffset < 0 ? steps : -steps);
    }
    dragStartX.current = null;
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

.orbit-intro-wrap { position:relative; z-index:5; padding: 8px 0 18px; }
.orbit-intro-wrap > * { filter: drop-shadow(0 14px 28px rgba(15,23,42,.16)); }
.orbit-carousel-shell { position:relative; isolation:isolate; min-height:390px; padding:14px 0 34px; overflow:hidden; touch-action:pan-y; }
.orbit-carousel-halo { position:absolute; width:min(92%,980px); height:190px; left:50%; bottom:65px; transform:translateX(-50%); border:2px solid rgba(245,158,11,.48); border-radius:50%; box-shadow:0 0 18px rgba(245,158,11,.18), inset 0 0 24px rgba(245,158,11,.08); pointer-events:none; }
.orbit-carousel-stage { position:relative; height:330px; perspective:1400px; cursor:grab; user-select:none; -webkit-user-select:none; }
.orbit-carousel-stage:active { cursor:grabbing; }
.orbit-video-card { position:absolute; top:8px; width:min(250px,72vw); min-height:286px; transform-origin:center 85%; box-shadow:0 18px 34px rgba(15,23,42,.18); will-change:transform; }
.orbit-video-card img { pointer-events:none; }
.orbit-arrow { position:absolute; top:42%; z-index:40; width:42px; height:42px; border-radius:999px; color:white; background:rgba(15,23,42,.78); border:1px solid rgba(255,255,255,.5); font-size:30px; line-height:1; box-shadow:0 8px 22px rgba(15,23,42,.2); cursor:pointer; transition:transform .2s,background .2s; }
.orbit-arrow:hover { transform:scale(1.08); background:#1d4ed8; }
.orbit-arrow-left { left:8px; } .orbit-arrow-right { right:8px; }
.orbit-carousel-hint { position:relative; z-index:3; text-align:center; margin-top:8px; color:#64748b; font-size:11px; font-weight:700; letter-spacing:.02em; }
@media (min-width:768px) { .orbit-carousel-shell { min-height:410px; } .orbit-carousel-stage { height:350px; } .orbit-video-card { width:260px; min-height:300px; } }
@media (max-width:639px) { .orbit-carousel-shell { min-height:350px; margin-inline:-8px; } .orbit-carousel-stage { height:300px; } .orbit-video-card { width:min(224px,76vw); min-height:270px; } .orbit-carousel-halo { height:150px; bottom:60px; } .orbit-arrow { width:34px; height:34px; font-size:25px; top:40%; } }
@media (prefers-reduced-motion:reduce) { .orbit-video-card,.orbit-arrow { transition:none !important; } }
      
      `}</style>
        {introVideo?.isActive && introVideo?.youtubeUrl && <div className="orbit-intro-wrap mb-2 flex justify-center"><FreeIntroVideoCard video={introVideo} /></div>}

        {/* Dynamic 3D orbit carousel: every active paid video participates automatically. */}
        <div className="orbit-carousel-shell">
          <div className="orbit-carousel-halo" aria-hidden="true" />
          <div ref={carouselRef} className="orbit-carousel-stage" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={handlePointerEnd} onPointerCancel={handlePointerEnd}>
            {displayedVideos.map((video, index) => {
              const relative = getRelativeIndex(index);
              const distance = Math.abs(relative);
              const offset = relative * carouselStep + dragOffset;
              const scale = Math.max(0.72, 1 - distance * 0.105);
              const opacity = distance > 2 ? 0 : Math.max(0.48, 1 - distance * 0.18);
              const cardStyle: React.CSSProperties = { left: '50%', transform: `translateX(calc(-50% + ${offset}px)) translateY(${distance * 17}px) perspective(1000px) rotateY(${relative * -13}deg) scale(${scale})`, zIndex: 20 - distance, opacity, pointerEvents: distance > 2 ? 'none' : 'auto' };

          {displayedVideos.map((video) => {
            const price = video.price || 99;
            const originalPrice = (video as any).originalPrice || (video.id === 'video_1793562264012' ? 49 : video.id === 'video_1793570249064' ? 299 : video.id === 'video_1793569224346' ? 399 : null);
            const discountPercent = originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;
            const displayTitle = isHindi && video.hindiTitle ? video.hindiTitle : video.title;
            const isActive39Video = video.id === 'video_1793562264012' && price === 39;

            return (
              <div
                key={video.id}
                style={cardStyle}
                onClickCapture={(event) => { if (dragged.current) { event.preventDefault(); event.stopPropagation(); dragged.current = false; } }}
                className={`orbit-video-card group bg-white rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-2xl transition-all duration-300 flex flex-col overflow-hidden ${isActive39Video ? "video39-active-glow" : ""}`}
              >
                {/* Compact Thumbnail Container (No preview playback before payment) */}
                <div
                  onClick={() => onSelectVideo(video)}
                  className="relative aspect-video bg-slate-900 overflow-hidden cursor-pointer"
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
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-black/20" />

                  {/* Duration Badge (Bottom Right) */}
                  <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 bg-black/80 rounded text-[10px] font-mono font-medium text-white flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5 text-slate-300" />
                    <span>{video.duration}</span>
                    </div>
          <button type="button" className="orbit-arrow orbit-arrow-left" aria-label="Previous video" onClick={() => moveCarousel(-1)}>‹</button>
          <button type="button" className="orbit-arrow orbit-arrow-right" aria-label="Next video" onClick={() => moveCarousel(1)}>›</button>
          <div className="orbit-carousel-hint">{isHindi ? 'माउस से पकड़कर बाएँ-दाएँ स्लाइड करें' : 'Drag left or right to explore videos'}</div>
        </div>

                  {/* Premium Badge (Top Left) */}
                  <div className="absolute top-1.5 left-1.5 z-10">
                    <div className="px-2 py-0.5 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 rounded text-[9px] font-black uppercase tracking-wider flex items-center gap-1 shadow-2xs">
                      <Lock className="w-2.5 h-2.5" />
                      <span>{isHindi ? 'प्रीमियम' : 'PREMIUM'} • ₹{price}</span>
                    </div>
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
                      <button type="button" onClick={() => onSelectVideo(video)} className="w-full max-w-[170px] py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-2xs hover:shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer">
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

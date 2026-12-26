import React from 'react';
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
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)] items-center gap-4 sm:gap-6 mb-6">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-[0.08em] leading-snug text-blue-700 mb-2 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>{t('vlc.kicker', 'Practical Training & CSC Masterclasses')}</span>
            </div>
            <h2 className="text-xl sm:text-2xl md:text-[28px] font-extrabold text-slate-900 tracking-tight leading-tight">
              {t('vlc.title', 'Video Learning Center')}
            </h2>
          </div>
          <div className="min-w-0 flex flex-col items-start md:items-end gap-3">
            <p className="text-xs sm:text-sm leading-relaxed text-slate-600 max-w-xl md:text-right">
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
      `}</style>
        {introVideo?.isActive && introVideo?.youtubeUrl && <div className="mb-5 flex justify-center"><FreeIntroVideoCard video={introVideo} /></div>}

        {/* Responsive Grid: 4 cards on desktop (lg:grid-cols-4), 3 on tablet (md:grid-cols-3), 2 on mobile (grid-cols-2) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {displayedVideos.map((video) => {
            const price = video.price || 99;
            const originalPrice = (video as any).originalPrice || (video.id === 'video_1793562264012' ? 49 : video.id === 'video_1793570249064' ? 299 : video.id === 'video_1793569224346' ? 399 : null);
            const discountPercent = originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;
            const displayTitle = isHindi && video.hindiTitle ? video.hindiTitle : video.title;
            const isActive39Video = video.id === 'video_1793562264012' && price === 39;

            return (
              <div
                key={video.id}
                className={`group bg-white rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden ${isActive39Video ? "video39-active-glow" : ""}`}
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

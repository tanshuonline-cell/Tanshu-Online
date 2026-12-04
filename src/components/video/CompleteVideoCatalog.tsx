import React, { useState } from 'react';
import { Search, ArrowLeft, Lock, Clock, Sparkles, X, GraduationCap } from 'lucide-react';
import { VideoGuide } from '../../types';
import { LATEST_VIDEOS } from '../../data/videosData';
import { useLanguage } from '../../context/LanguageContext';

interface Props {
  videos?: VideoGuide[];
  onSelectVideo: (video: VideoGuide) => void;
  onBackToHome: () => void;
}

export const CompleteVideoCatalog: React.FC<Props> = ({
  videos = LATEST_VIDEOS,
  onSelectVideo,
  onBackToHome,
}) => {
  const { t, isHindi } = useLanguage();
  const [searchQuery, setSearchQuery] = useState<string>('');
  // Show every active premium video returned by the live catalog.
  // This keeps the catalog in sync with the homepage Video Learning Center and
  // automatically includes future active premium videos without hard-coded IDs.
  const activeVideos = videos.filter(
    (video) => video.isActive !== false && (video.isPremium || video.accessType === 'premium')
  );

  const filteredVideos = activeVideos.filter((video) => {

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = video.title.toLowerCase().includes(q);
      const matchDesc = video.description.toLowerCase().includes(q);
      const matchInstructor = video.instructor.toLowerCase().includes(q);
      const matchCategory = video.category.toLowerCase().includes(q);
      return matchTitle || matchDesc || matchInstructor || matchCategory;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToHome}
              className="p-2 hover:bg-slate-100 rounded-xl text-slate-600 hover:text-slate-900 transition-colors cursor-pointer border border-slate-200"
              title="Back to Home"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700">
                Tanshu Online Learning
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Complete Video Learning Catalog
              </h1>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tutorial by title..."
              className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 focus:border-blue-600 focus:bg-white rounded-xl text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-hidden transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Paid-only catalog summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 sm:p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Premium Masterclasses ({activeVideos.length})</span>
          </div>
          <div className="text-xs text-slate-500 font-medium">Showing {filteredVideos.length} of {activeVideos.length} paid video tutorials</div>
        </div>

        {/* Video Catalog Grid */}
        {filteredVideos.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredVideos.map((video) => {
              const price = video.price || 99;
              const originalPrice = video.id === 'video_1793562264012' ? 49 : video.id === 'video_1793570249064' ? 299 : video.id === 'video_1793569224346' ? 399 : null;
              const discountPercent = originalPrice ? Math.round((1 - price / originalPrice) * 100) : 0;

              return (
                <div
                  key={video.id}
                  onClick={() => onSelectVideo(video)}
                  className="group bg-white rounded-xl border border-slate-200 hover:border-blue-500 hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden cursor-pointer"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-slate-900 overflow-hidden">
                    <img
                      src={video.thumbnailUrl || `https://img.youtube.com/vi/${video.youtubeUrl?.match(/(?:youtu\\.be\\/|youtube\\.com\\/(?:embed\\/|watch\\?v=))([^?&/]+)/)?.[1] || ''}/hqdefault.jpg`}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                      onError={(event) => {
                        const image = event.currentTarget;
                        if (image.dataset.fallbackAttempted !== 'true') {
                          image.dataset.fallbackAttempted = 'true';
                          const youtubeId = video.youtubeUrl?.match(/(?:youtu\\.be\\/|youtube\\.com\\/(?:embed\\/|watch\\?v=))([^?&/]+)/)?.[1];
                          if (youtubeId) {
                            image.src = `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;
                            return;
                          }
                        }
                        image.style.display = 'none';
                        image.parentElement?.querySelector<HTMLElement>('[data-thumbnail-placeholder]')?.classList.remove('hidden');
                      }}
                    />
                    <div data-thumbnail-placeholder className="absolute inset-0 hidden flex-col items-center justify-center gap-2 bg-[#252a34] text-white">
                      <GraduationCap className="h-8 w-8 text-amber-300" />
                      <span className="px-3 text-center text-[10px] font-bold tracking-wide text-slate-200">{video.category}</span>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20 pointer-events-none" />

                    {/* Duration */}
                    <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 rounded text-[10px] font-mono text-white flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5 text-slate-300" />
                      <span>{video.duration}</span>
                    </div>

                    {/* Price / Type Badge */}
                    <div className="absolute top-2 left-2 z-10 flex items-center gap-1">
                      <div className="px-2 py-0.5 bg-amber-500 text-slate-950 rounded text-[9px] font-black uppercase tracking-wider flex items-center gap-1 shadow-2xs">
                        <Lock className="w-2.5 h-2.5" />
                        <span>PREMIUM • ₹{price}</span>
                      </div>
                      {video.isSample && (
                        <div className="px-1.5 py-0.5 bg-slate-900/90 text-slate-200 rounded text-[8px] font-mono font-bold">
                          SAMPLE
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      {video.id !== 'video_1793562264012' && (
                        <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 mb-1">
                          <span className="truncate">{video.instructor}</span>
                          <span className="text-slate-400 font-mono text-[9px]">{video.category}</span>
                        </div>
                      )}
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-2 leading-snug mb-2">
                        {video.title}
                      </h3>
                      {video.id !== 'video_1793562264012' && (
                        <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                          {video.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-col items-center gap-1.5">
                      <div className="w-full flex flex-col items-center gap-1.5">
                        <div className="flex items-center justify-between w-full text-xs px-0.5 gap-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[11px] font-black text-amber-800 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded">₹{price} INR</span>
                            {originalPrice && <span className="text-[10px] text-slate-400 line-through">₹{originalPrice}</span>}
                            {discountPercent > 0 && <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">{discountPercent}% OFF</span>}
                          </div>
                          <span className="text-[10px] font-semibold text-slate-500">{video.level || 'Intermediate'}</span>
                        </div>
                        {discountPercent > 0 && <div className="text-[9px] text-rose-600 font-bold text-center">{isHindi ? 'सीमित समय का ऑफर' : 'LIMITED TIME OFFER'}</div>}
                        <button type="button" onClick={(event) => { event.stopPropagation(); onSelectVideo(video); }} className="w-full max-w-[170px] py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-2xs hover:shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer">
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
        ) : (
          <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
            <div className="text-slate-400 font-bold text-sm mb-1">No videos found</div>
            <p className="text-xs text-slate-500">
              No active tutorials matched your search criteria "{searchQuery}".
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

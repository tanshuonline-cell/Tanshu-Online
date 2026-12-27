import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, X, ArrowRight, Wrench, Building2, Award, Play, Globe, ChevronRight, Sparkles } from 'lucide-react';
import { searchUniversal, SearchResultItem } from '../utils/searchIndex';
import { ToolItem, GovernmentService, GovernmentScheme, VideoGuide } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { TOOL_HINDI_TRANSLATIONS } from '../data/toolTranslations';

interface Props {
  onSelectTool: (tool: ToolItem) => void;
  onSelectService: (service: GovernmentService) => void;
  onSelectScheme: (scheme: GovernmentScheme) => void;
  onSelectVideo: (video: VideoGuide) => void;
  onDefaultSearch: (query: string) => void;
  placeholder?: string;
}

export const UniversalSmartSearch: React.FC<Props> = ({
  onSelectTool,
  onSelectService,
  onSelectScheme,
  onSelectVideo,
  onDefaultSearch,
  placeholder,
}) => {
  const { language, t, isHindi } = useLanguage();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [strictShortcutSearch, setStrictShortcutSearch] = useState(false);
  const [scrollDirection, setScrollDirection] = useState<'down' | 'up'>('down');
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [panelMaxHeight, setPanelMaxHeight] = useState(320);

  // Suggested quick searches when search bar is focused but empty
  const quickSuggestions = [
    { label: 'Voter ID Card', hi: 'वोटर कार्ड', q: 'Voter ID' },
    { label: 'Aadhaar Update', hi: 'आधार अपडेट', q: 'Aadhaar' },
    { label: 'Caste Certificate (RTPS)', hi: 'जाति प्रमाण पत्र', q: 'जाति प्रमाण पत्र' },
    { label: 'PM Kisan DBT', hi: 'पीएम किसान', q: 'PM Kisan' },
    { label: 'Passport Photo Maker', hi: 'पासपोर्ट फोटो', q: 'Passport Photo' },
    { label: 'Udyami Yojana', hi: 'उद्यमी योजना', q: 'Udyami' },
  ];

  // Perform live search using universal bidirectional search index
  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchUniversal(query, strictShortcutSearch ? 50 : 10, strictShortcutSearch);
  }, [query, strictShortcutSearch]);

  // Click outside to dismiss popover
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSelectedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // On mobile the suggestions stay in normal document flow, so opening them
  // expands the hero instead of covering the intro panel or any page text.
  // On desktop they sit beside the search dock and are capped to the remaining hero height.
  useEffect(() => {
    if (!isOpen) return;
    const updatePanelSpace = () => {
      const anchor = containerRef.current;
      const hero = anchor?.closest<HTMLElement>('#home');
      if (!anchor || !hero) return;
      const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
      if (!isDesktop) {
        setPanelMaxHeight(Math.min(320, Math.max(180, Math.floor(window.innerHeight * 0.45))));
        return;
      }
      const anchorRect = anchor.getBoundingClientRect();
      const heroRect = hero.getBoundingClientRect();
      const available = Math.floor(heroRect.bottom - anchorRect.top - 12);
      setPanelMaxHeight(Math.max(0, Math.min(420, available)));
    };
    updatePanelSpace();
    window.addEventListener('resize', updatePanelSpace);
    window.addEventListener('scroll', updatePanelSpace, true);
    return () => {
      window.removeEventListener('resize', updatePanelSpace);
      window.removeEventListener('scroll', updatePanelSpace, true);
    };
  }, [isOpen]);

  // Reset selected index when results change
  useEffect(() => {
    setSelectedIndex(-1);
  }, [results]);

  // Animated homepage service shortcuts populate this existing search field.
  useEffect(() => {
    const handleQuickSearch = (event: Event) => {
      const detail = (event as CustomEvent<{ query?: string; strict?: boolean }>).detail;
      if (!detail?.query) return;
      setQuery(detail.query);
      setStrictShortcutSearch(Boolean(detail.strict));
      setIsOpen(true);
      setSelectedIndex(-1);
    };
    document.addEventListener('tanshu:quick-search', handleQuickSearch);
    return () => document.removeEventListener('tanshu:quick-search', handleQuickSearch);
  }, []);

  // Scroll active item into view when navigating with arrow keys
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const activeElement = listRef.current.children[selectedIndex] as HTMLElement;
      if (activeElement) {
        activeElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  const handleSelectItem = (item: SearchResultItem) => {
    setIsOpen(false);
    setSelectedIndex(-1);

    const targetData = item.originalData || item.rawItem;

    if (item.type === 'business' && targetData) {
      const serviceId = (targetData as { id: string }).id;
      if (serviceId.startsWith('video-editing:')) {
        const videoId = serviceId.split(':')[1];
        window.dispatchEvent(new CustomEvent('tanshu:open-video-editing-option', { detail: { id: videoId } }));
        document.getElementById('video-editing-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (serviceId.startsWith('mobile:')) {
        const appId = serviceId.split(':')[1];
        window.dispatchEvent(new CustomEvent('tanshu:open-business-service', { detail: { id: 'mobile' } }));
        window.setTimeout(() => window.dispatchEvent(new CustomEvent('tanshu:open-mobile-app-option', { detail: { id: appId } })), 180);
        document.getElementById('business-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (serviceId.includes(':')) {
        const parentId = serviceId.split(':')[0];
        window.dispatchEvent(new CustomEvent('tanshu:open-business-service', { detail: { id: parentId } }));
        document.getElementById('business-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (serviceId === 'video-editing') {
        document.getElementById('video-editing-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.dispatchEvent(new CustomEvent('tanshu:open-business-service', { detail: { id: serviceId } }));
        document.getElementById('business-services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else if (item.type === 'tool' && targetData) {
      onSelectTool(targetData as ToolItem);
    } else if (item.type === 'service' && targetData) {
      onSelectService(targetData as GovernmentService);
    } else if (item.type === 'scheme' && targetData) {
      onSelectScheme(targetData as GovernmentScheme);
    } else if (item.type === 'video' && targetData) {
      onSelectVideo(targetData as VideoGuide);
    } else {
      onDefaultSearch(item.title);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIndex >= 0 && selectedIndex < results.length) {
      handleSelectItem(results[selectedIndex]);
      return;
    }
    if (query.trim()) {
      setIsOpen(false);
      onDefaultSearch(query.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      setSelectedIndex(-1);
    } else if (e.key === 'Enter') {
      if (selectedIndex >= 0 && selectedIndex < results.length) {
        e.preventDefault();
        handleSelectItem(results[selectedIndex]);
      }
    }
  };

  const handleClear = () => {
    setQuery('');
    setStrictShortcutSearch(false);
    setSelectedIndex(-1);
  };

  const getDisplayTitle = (item: SearchResultItem): string => {
    if (!isHindi) return item.title;
    if (item.type === 'tool') return TOOL_HINDI_TRANSLATIONS[item.id]?.name || item.title;
    if (item.type === 'service') return (item.rawItem as GovernmentService).hindiTitle || item.title;
    if (item.type === 'scheme') return (item.rawItem as GovernmentScheme).hindiName || item.title;
    if (item.type === 'video') return (item.rawItem as VideoGuide).hindiTitle || item.title;
    return item.title;
  };

  const getDisplaySubtitle = (item: SearchResultItem): string => {
    if (!isHindi) return item.subtitle;
    if (item.type === 'tool') return TOOL_HINDI_TRANSLATIONS[item.id]?.description || item.subtitle;
    if (item.type === 'service') return (item.rawItem as GovernmentService).hindiSummary || item.subtitle;
    if (item.type === 'scheme') return (item.rawItem as GovernmentScheme).hindiSummary || item.subtitle;
    if (item.type === 'video') return (item.rawItem as VideoGuide).hindiDescription || item.subtitle;
    return item.subtitle;
  };

  const getItemBadge = (item: SearchResultItem) => {
    switch (item.type) {
      case 'business':
        if (item.id.startsWith('video-editing:')) {
          const isTutorial = item.id === 'video-editing:tutorial';
          return (
            <span className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
              <Play className="h-3 w-3 fill-current" />
              <span>{isHindi ? (isTutorial ? 'वीडियो ट्यूटोरियल' : 'वीडियो एडिटिंग') : (isTutorial ? 'Video Tutorial' : 'Video Editing')}</span>
            </span>
          );
        }
        if (item.id === 'online-service' || item.id.startsWith('online-service:')) {
          return (
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              <Globe className="h-2.5 w-2.5" />
              <span>{isHindi ? 'ऑनलाइन सेवा' : 'Online Service'}</span>
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
            <Sparkles className="h-2.5 w-2.5" />
            <span>{isHindi ? 'डिजिटल सेवा' : 'Digital Service'}</span>
          </span>
        );
      case 'tool':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <Wrench className="w-2.5 h-2.5" />
            <span>{isHindi ? 'ऑनलाइन टूल' : 'Tool'}</span>
          </span>
        );
      case 'service':
        if (strictShortcutSearch && query.toLowerCase().includes('online service')) {
          return (
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              <Globe className="h-2.5 w-2.5" />
              <span>{isHindi ? 'ऑनलाइन सेवा' : 'Online Service'}</span>
            </span>
          );
        }
        if (item.jurisdiction === 'bihar') {
          return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
              <Building2 className="w-2.5 h-2.5 text-amber-600" />
              <span>{isHindi ? 'बिहार सेवा' : 'Bihar Service'}</span>
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Building2 className="w-2.5 h-2.5 text-indigo-600" />
            <span>{isHindi ? 'केंद्रीय सेवा' : 'Central Service'}</span>
          </span>
        );
      case 'scheme':
        if (strictShortcutSearch && query.toLowerCase().includes('online service')) {
          return (
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
              <Globe className="h-2.5 w-2.5" />
              <span>{isHindi ? 'ऑनलाइन सेवा' : 'Online Service'}</span>
            </span>
          );
        }
        if (item.jurisdiction === 'bihar') {
          return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-orange-50 text-orange-800 border border-orange-200">
              <Award className="w-2.5 h-2.5 text-orange-600" />
              <span>{isHindi ? 'बिहार योजना' : 'Bihar Scheme'}</span>
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <Award className="w-2.5 h-2.5 text-emerald-600" />
            <span>{isHindi ? 'केंद्रीय योजना' : 'Central Scheme'}</span>
          </span>
        );
      case 'video':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-50 text-red-700 border border-red-200">
            <Play className="w-2.5 h-2.5 fill-current" />
            <span>{isHindi ? 'वीडियो गाइड' : 'Video Tutorial'}</span>
          </span>
        );
      default:
        return null;
    }
  };

  const defaultPlaceholder = isHindi
    ? 'सक्रिय सेवाएँ और टूल्स खोजें (जैसे वोटर कार्ड, आधार, जाति, PM किसान)...'
    : 'Search active services, tools and schemes (e.g. Voter, Aadhaar, Caste, PM Kisan)...';

  return (
    <div
      ref={containerRef}
      className={`search-glass-anchor w-full max-w-xl relative transition-all duration-300 ${isOpen ? 'z-50' : 'z-10'}`}
    >
      {/* Premium floating search dock — visual-only refresh; search behavior stays unchanged */}
      <form
        onSubmit={handleFormSubmit}
        className="relative z-30 flex w-full items-center gap-1.5 rounded-full border border-[#8f2638]/80 bg-[#10233f]/95 p-1.5 shadow-[0_10px_28px_rgba(2,8,23,.28),inset_0_1px_0_rgba(255,255,255,.12)] backdrop-blur-xl transition-all duration-200 focus-within:border-rose-300 focus-within:shadow-[0_0_0_3px_rgba(153,27,52,.18),0_12px_30px_rgba(2,8,23,.32)] sm:gap-2 sm:p-1.5"
      >
        <div className="ml-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-rose-200/80 bg-gradient-to-br from-[#a83a4d] via-[#84243a] to-[#5f172b] text-white shadow-[0_2px_7px_rgba(0,0,0,.2)] sm:ml-1 sm:h-9 sm:w-9">
          <Search className="h-[18px] w-[18px] sm:h-5 sm:w-5" strokeWidth={2.5} />
        </div>

        <div className="flex min-w-0 flex-1 items-center rounded-full border border-slate-200 bg-white px-2 shadow-[inset_0_1px_2px_rgba(15,23,42,.08)]">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setStrictShortcutSearch(false);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder || defaultPlaceholder}
          aria-label={isHindi ? "सभी सेवाओं में खोजें" : "Universal Search"}
          autoComplete="off"
          spellCheck="false"
          className="min-w-0 flex-1 w-full bg-transparent px-1 py-1.5 text-xs font-semibold text-slate-900 placeholder:text-slate-600 focus:outline-none sm:text-sm"
        />

        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="flex h-7 w-7 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-800 cursor-pointer"
            aria-label={isHindi ? "खोज साफ़ करें" : "Clear Search"}
            title={isHindi ? 'खोज साफ़ करें' : 'Clear search'}
          >
            <X className="w-4 h-4" />
          </button>
        )}

        </div>

        {isOpen && (
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="hidden sm:inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            title={isHindi ? "परिणाम बंद करें" : "Close results"}
          >
            {isHindi ? 'बंद करें' : 'Close'}
          </button>
        )}

        <button
          type="submit"
          className="flex shrink-0 items-center gap-1 rounded-full border border-rose-200/80 bg-gradient-to-b from-[#a83a4d] to-[#711b32] px-3.5 py-2 text-[11px] font-extrabold tracking-wide text-white shadow-[0_2px_7px_rgba(0,0,0,.2)] transition-all hover:-translate-y-0.5 hover:from-[#bd4a5e] hover:to-[#84243a] hover:shadow-[0_5px_12px_rgba(0,0,0,.24)] cursor-pointer sm:px-4 sm:py-2.5"
        >
          <span>{t('hero.searchBtn', 'Search')}</span>
          <ArrowRight className="w-3.5 h-3.5 tanshu-cta-arrow" />
        </button>
      </form>

      {/* Floating Popover Dropdown */}
      {isOpen && (
        <div style={{ maxHeight: `${panelMaxHeight}px` }} className={`search-glass-panel search-glass-enter search-glass-${scrollDirection} relative z-40 mt-2 flex w-full min-h-0 flex-col overflow-hidden rounded-[1.1rem] text-left lg:absolute lg:left-[calc(100%+14px)] lg:top-0 lg:mt-0 lg:w-[420px]`}>
          <span className="search-glass-shard search-glass-shard-one" aria-hidden="true" />
          <span className="search-glass-shard search-glass-shard-two" aria-hidden="true" />
          <span className="search-glass-shard search-glass-shard-three" aria-hidden="true" />
          <span className="search-glass-shard search-glass-shard-four" aria-hidden="true" />
          {/* Header strip with clear close button */}
          <div className="relative z-10 flex items-center justify-between border-b border-white/15 bg-white/[.07] px-4 py-2 text-[11px] font-bold text-white/85 backdrop-blur-xl">
            <span className="uppercase tracking-wider">
              {query.trim().length > 0
                ? `${isHindi ? 'शीर्ष परिणाम' : 'Top Results'} (${results.length})`
                : (isHindi ? 'त्वरित खोज सुझाव' : 'Quick Suggestions')}
            </span>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-200/60 cursor-pointer"
              title={isHindi ? "खोज बंद करें" : "Close search"}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          {/* Active Search Results */}
          {query.trim().length > 0 ? (
            results.length > 0 ? (
              <div className="relative z-10 flex min-h-0 flex-1 flex-col">
                <div ref={listRef} onScroll={(event) => {
                  const previousTop = Number(event.currentTarget.dataset.lastScrollTop || 0);
                  const currentTop = event.currentTarget.scrollTop;
                  if (currentTop !== previousTop) setScrollDirection(currentTop > previousTop ? 'down' : 'up');
                  event.currentTarget.dataset.lastScrollTop = String(currentTop);
                }} style={{ maxHeight: `${Math.max(0, panelMaxHeight - 58)}px` }} className="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain divide-y divide-white/15">
                  {results.map((item, idx) => {
                    const isSelected = idx === selectedIndex;
                    return (
                      <div
                        key={`${item.type}-${item.id}`}
                        onClick={() => handleSelectItem(item)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`mx-2 my-1.5 cursor-pointer rounded-xl border px-3 py-3 transition-all duration-200 flex items-center justify-between gap-3 group ${
                          isSelected ? 'border-amber-200/55 bg-amber-200/15 shadow-[0_4px_14px_rgba(0,0,0,.16)]' : 'border-white/10 bg-white/[.045] hover:border-white/20 hover:bg-white/[.09]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            {getItemBadge(item)}
                          </div>
                          <div className="text-sm font-bold text-white group-hover:text-cyan-100 transition-colors line-clamp-1">
                            {getDisplayTitle(item)}
                          </div>
                          <div className="text-xs text-white/70 line-clamp-1 mt-0.5">
                            {getDisplaySubtitle(item)}
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center text-white/55 group-hover:text-cyan-200 transition-colors">
                          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform tanshu-cta-arrow" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Free Text Search Footer */}
                {!strictShortcutSearch && <div
                  onClick={() => {
                    setIsOpen(false);
                    onDefaultSearch(query.trim());
                  }}
                  className="relative z-10 shrink-0 border-t border-white/15 bg-white/[.07] p-3 text-xs font-semibold text-cyan-100 cursor-pointer flex items-center justify-between transition-colors hover:bg-white/[.13]"
                >
                  <span className="truncate">
                    {isHindi ? `"${query}" के लिए सभी सक्रिय सेवाओं और टूल्स में खोजें` : `Search all active services and tools for "${query}"`}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 ml-2 tanshu-cta-arrow" />
                </div>}
              </div>
            ) : (
              /* No Results State */
              <div className="relative z-10 overflow-y-auto p-5 text-center text-white">
                <p className="mb-1 text-sm font-bold text-white">
                  {isHindi ? `"${query}" के लिए कोई सीधा परिणाम नहीं मिला` : `No direct results for "${query}"`}
                </p>
                <p className="mb-4 text-xs text-white/70">
                  {isHindi
                    ? 'कृपया अन्य शब्दों जैसे "voter", "aadhaar", "caste", "kisan" आदि से खोजें।'
                    : 'Try searching with keywords like "voter", "aadhaar", "caste", or "kisan".'}
                </p>
                {!strictShortcutSearch && <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    onDefaultSearch(query.trim());
                  }}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors inline-flex items-center gap-1.5 shadow-xs"
                >
                  <span>{isHindi ? 'सभी टूल्स में खोजें' : 'Search All Tools'}</span>
                  <ArrowRight className="w-3.5 h-3.5 tanshu-cta-arrow" />
                </button>}
              </div>
            )
          ) : (
            /* Empty Query Quick Suggestions State */
            <div className="relative z-10 p-4">
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-white/85">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{isHindi ? 'लोकप्रिय खोज सुझाव' : 'Popular Search Suggestions'}</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {quickSuggestions.map((sug, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setQuery(sug.q);
                      setIsOpen(true);
                    }}
                    className="group flex min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/15 bg-gradient-to-r from-white/[.11] to-white/[.05] px-3 py-2.5 text-left text-xs font-semibold text-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,.07)] transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-200/60 hover:from-amber-200/15 hover:to-white/[.09] hover:shadow-[0_5px_14px_rgba(0,0,0,.18)]"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-amber-200/25 bg-amber-200/10 text-amber-200">
                        <Sparkles className="h-3.5 w-3.5" />
                      </span>
                      <span className="truncate">{isHindi ? sug.hi : sug.label}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-amber-200/70 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-100" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

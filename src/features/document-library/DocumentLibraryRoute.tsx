import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, ArrowUpRight, ChevronDown, ChevronUp, BookOpen, CheckCircle2, Clock, ExternalLink, FileText, LockKeyhole, MessageCircle, Pause, Play, RotateCcw, ShieldCheck, Sparkles, Square, Volume2 } from 'lucide-react';
import { VideoGuide } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { DEFAULT_DOCUMENT_TOPICS } from './documentLibraryDefaults';
import { DocumentGuideCheckoutModal } from './DocumentGuideCheckoutModal';
import { DocumentDocumentOrderModal } from './DocumentDocumentOrderModal';
import { useSiteMedia } from '../../context/SiteMediaContext';

type GuideId = 'address-update' | 'father-name-update' | 'co-update';
type PublicTopic = { id: GuideId; title: string; hindiTitle: string; description: string; hindiDescription: string; imageUrl?: string; intro?: string; hindiIntro?: string; customerQuestions?: Array<{ en: string; hi: string }>; officialUrl?: string; enabled: boolean };
type PrivateDocument = { id: string; title: string; hindiTitle: string; description: string; hindiDescription: string; imageUrl?: string; officialUrl?: string };
type PrivateGuide = PublicTopic & { documents: PrivateDocument[] };
type PublicDocument = { id: string; title: string; hindiTitle: string };
type PublicDocumentGuide = { id: GuideId; title: string; hindiTitle: string; documents: PublicDocument[] };
type DocumentOrderSelection = { documentId: string; orderType: 'DEMO' | 'CUSTOM_ASSISTANCE'; orderId?: string };
type Props = { videos: VideoGuide[]; onSelectVideo: (video: VideoGuide, topicId: string) => void };
const GUIDE_PRICES: Record<GuideId, number> = { 'address-update': 29, 'father-name-update': 49, 'co-update': 99 };
const PRACTICAL_VIDEO_IDS: Record<GuideId, string[]> = { 'address-update': ['video_1793562264012', 'video_1796641398903'], 'father-name-update': ['video_1793562264012', 'video_1796641398903'], 'co-update': ['video_1796640844593', 'video_1796639402468'] };

const smoothScrollTo = (targetTop: number, duration = 1150) => {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { window.scrollTo(0, targetTop); return; }
  const startTop = window.scrollY;
  const distance = targetTop - startTop;
  if (Math.abs(distance) < 2) return;
  const startedAt = performance.now();
  const animate = (now: number) => {
    const progress = Math.min(1, (now - startedAt) / duration);
    const eased = progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;
    window.scrollTo(0, startTop + distance * eased);
    if (progress < 1) window.requestAnimationFrame(animate);
  };
  window.requestAnimationFrame(animate);
};

const smoothScrollToElement = (id: string, duration = 1150, block: 'start' | 'end' = 'start') => {
  const element = document.getElementById(id);
  if (!element) return;
  const rect = element.getBoundingClientRect();
  const targetTop = block === 'start' ? window.scrollY + rect.top - 88 : window.scrollY + rect.bottom - window.innerHeight + 24;
  smoothScrollTo(Math.max(0, targetTop), duration);
};

const resolveDocumentImageUrl = (raw?: string) => {
  if (!raw) return '';
  try { const url = new URL(raw); if (url.hostname === 'drive.google.com' || url.hostname === 'docs.google.com') { const id = url.pathname.split('/').filter(Boolean)[2] || url.searchParams.get('id'); if (id) return 'https://drive.google.com/uc?export=view&id=' + encodeURIComponent(id); } } catch {}
  return raw;
};

export const DocumentLibraryRoute: React.FC<Props> = ({ videos, onSelectVideo }) => {
  const { isHindi, setLanguage } = useLanguage();
  const { media } = useSiteMedia();
  const [topicSelectionVersion, setTopicSelectionVersion] = useState(0);
  const [selectedId, setSelectedId] = useState<GuideId>(() => {
    const requested = new URLSearchParams(window.location.search).get('topic');
    return requested === 'father-name-update' || requested === 'co-update' ? requested : 'address-update';
  });
  // Highlight only the topic selected from the Video Learning Center.
  const [arrivalHighlightId, setArrivalHighlightId] = useState<GuideId | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get('topic');
    const isVlcSelection = params.get('vlc_action') === 'select';
    return isVlcSelection && (requested === 'address-update' || requested === 'father-name-update' || requested === 'co-update') ? requested : null;
  });
  const [arrivalHighlightActive, setArrivalHighlightActive] = useState(false);
  useEffect(() => {
    if (!arrivalHighlightId) return;
    const card = document.querySelector<HTMLElement>(`[data-document-topic="${arrivalHighlightId}"]`);
    if (!card) return;
    // Bring the chosen card into view first; start the blink only after the smooth scroll.
    card.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    const startTimer = window.setTimeout(() => setArrivalHighlightActive(true), 700);
    const stopTimer = window.setTimeout(() => {
      setArrivalHighlightActive(false);
      setArrivalHighlightId(null);
    }, 5700);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(stopTimer);
    };
  }, [arrivalHighlightId]);
  const [unlockedGuide, setUnlockedGuide] = useState<PrivateGuide | null>(null);
  const [loadingGuide, setLoadingGuide] = useState(false);
  const initialSearch = new URLSearchParams(window.location.search);
  const returnedFromPayment = initialSearch.has('document_guide_order_id');
  const [documentCatalog, setDocumentCatalog] = useState<PublicDocumentGuide[]>([]);
  const [documentOrderSelection, setDocumentOrderSelection] = useState<DocumentOrderSelection | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const documentId = params.get('document_id') || '';
    const orderType = params.get('order_type');
    const orderId = params.get('document_order_id') || '';
    return documentId && (orderType === 'DEMO' || orderType === 'CUSTOM_ASSISTANCE') ? { documentId, orderType, orderId } : null;
  });
  const [checkoutOpen, setCheckoutOpen] = useState(returnedFromPayment);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [speakingQuestions, setSpeakingQuestions] = useState(false);
  const [questionsPaused, setQuestionsPaused] = useState(false);
  const questionsUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const pendingGuideScrollRef = useRef(false);
  const pendingTopicScrollRef = useRef(false);
  const pendingCustomerQuestionScrollRef = useRef(false);
  const pendingLockedGuideScrollRef = useRef(false);
  const accessRestoreRequestedRef = useRef(false);
  const [showAllCustomerQuestions, setShowAllCustomerQuestions] = useState(false);
  const hi = isHindi;
  const cardMediaTopics = media['vlc.document-library-cards']?.topics || [];
  const topics = DEFAULT_DOCUMENT_TOPICS.filter(topic => topic.enabled).map(topic => ({
    ...topic,
    ...(cardMediaTopics.find(card => card.id === topic.id) || {})
  })) as PublicTopic[];
  const selected = topics.find(topic => topic.id === selectedId) || topics[0] || (DEFAULT_DOCUMENT_TOPICS[0] as PublicTopic);
  const titleOf = (topic: PublicTopic) => hi ? topic.hindiTitle : topic.title;
  const introOf = (topic: PublicTopic) => hi ? (topic.hindiIntro || topic.hindiDescription) : (topic.intro || topic.description);
  const isUnlocked = unlockedGuide?.id === selectedId;
  const publicDocuments = documentCatalog.find(guide => guide.id === selectedId)?.documents || [];
  const selectedOrderDocument = publicDocuments.find(document => document.id === documentOrderSelection?.documentId);
  const relatedVideos = useMemo(() => (PRACTICAL_VIDEO_IDS[selectedId] || []).map(id => videos.find(video => video.id === id)).filter((video): video is VideoGuide => Boolean(video && (video as any).isActive !== false && (video.isPremium || video.accessType === 'premium'))), [selectedId, videos]);

  const loadProtectedGuide = useCallback(async (id: GuideId) => {
    setLoadingGuide(true);
    try {
      const response = await fetch('/api/document-guide/content?guideId=' + encodeURIComponent(id), { credentials: 'include', cache: 'no-store' });
      const data = await response.json();
      if (response.ok && data.success && data.authorized && data.guide?.id === id) setUnlockedGuide(data.guide as PrivateGuide);
      else setUnlockedGuide(current => current?.id === id ? null : current);
    } catch { setUnlockedGuide(current => current?.id === id ? null : current); }
    finally { setLoadingGuide(false); }
  }, []);

  useEffect(() => { void loadProtectedGuide(selectedId); }, [selectedId, loadProtectedGuide]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('vlc_action');
    if (!action) return;
    params.delete('vlc_action');
    const cleanedQuery = params.toString();
    window.history.replaceState({}, '', window.location.pathname + (cleanedQuery ? '?' + cleanedQuery : '') + window.location.hash);
    if (action === 'pay' || action === 'select') {
      const frame = window.requestAnimationFrame(() => smoothScrollToElement('document-library-topic-choices', 950));
      return () => window.cancelAnimationFrame(frame);
    }
    if (action === 'guide' || action === 'questions') {
      pendingTopicScrollRef.current = true;
      pendingLockedGuideScrollRef.current = action === 'guide';
      pendingCustomerQuestionScrollRef.current = action === 'questions';
      setSelectedId('address-update');
      setTopicSelectionVersion(version => version + 1);
    }
  }, []);
  useEffect(() => {
    if (!pendingTopicScrollRef.current && !pendingCustomerQuestionScrollRef.current) return;
    const targetId = pendingCustomerQuestionScrollRef.current ? 'document-library-customer-questions' : pendingLockedGuideScrollRef.current ? 'document-library-guide-preview' : 'document-library-selected-guide';
    pendingTopicScrollRef.current = false;
    pendingCustomerQuestionScrollRef.current = false;
    pendingLockedGuideScrollRef.current = false;
    const frame = window.requestAnimationFrame(() => smoothScrollToElement(targetId, 1050));
    return () => window.cancelAnimationFrame(frame);
  }, [selectedId, topicSelectionVersion]);
  useEffect(() => {
    if (!pendingGuideScrollRef.current || unlockedGuide?.id !== selectedId) return;
    pendingGuideScrollRef.current = false;
    accessRestoreRequestedRef.current = false;
    smoothScrollToElement('document-library-selected-guide', 1250);
  }, [unlockedGuide, selectedId]);
  useEffect(() => {
    let active = true;
    fetch('/api/document-guide/catalog', { credentials: 'same-origin', cache: 'no-store' })
      .then(response => response.json())
      .then(data => { if (active && data.success && Array.isArray(data.guides)) setDocumentCatalog(data.guides as PublicDocumentGuide[]); })
      .catch(() => { if (active) setDocumentCatalog([]); });
    return () => { active = false; };
  }, []);
  useEffect(() => { window.speechSynthesis?.cancel(); questionsUtteranceRef.current = null; setSpeakingQuestions(false); setQuestionsPaused(false); setShowAllCustomerQuestions(false); return () => window.speechSynthesis?.cancel(); }, [selectedId, hi]);
  useEffect(() => {
    const update = () => setShowScrollTop(window.scrollY > 240);
    update(); window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  useEffect(() => {
    const root = document.querySelector('main');
    if (!root) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealTargets = new Set<HTMLElement>();
    if (reducedMotion || !('IntersectionObserver' in window)) {
      root.querySelectorAll<HTMLElement>('.doc-library-reveal, .doc-library-topic-reveal').forEach(section => section.classList.add('is-page-visible'));
      return;
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = entry.target as HTMLElement;
        target.classList.add('is-page-visible');
        observer.unobserve(target);
        revealTargets.delete(target);
      }
    }), { threshold: 0.08, rootMargin: '0px 0px -10% 0px' });
    const observeNewSections = (scope: ParentNode) => {
      scope.querySelectorAll<HTMLElement>('.doc-library-reveal:not(.is-page-visible), .doc-library-topic-reveal:not(.is-page-visible)').forEach(section => {
        if (!revealTargets.has(section)) { revealTargets.add(section); observer.observe(section); }
      });
      if (scope instanceof HTMLElement && (scope.matches('.doc-library-reveal:not(.is-page-visible)') || scope.matches('.doc-library-topic-reveal:not(.is-page-visible)')) && !revealTargets.has(scope)) {
        revealTargets.add(scope); observer.observe(scope);
      }
    };
    observeNewSections(root);
    const mutations = new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
      if (node instanceof HTMLElement) observeNewSections(node);
    })));
    mutations.observe(root, { childList: true, subtree: true });
    return () => {
      mutations.disconnect();
      observer.disconnect();
      revealTargets.forEach(section => section.classList.remove('is-page-visible'));
      revealTargets.clear();
    };
  }, []);
  const scrollToBottom = () => smoothScrollToElement('document-library-bottom', 1250, 'end');
  const closeGuideCheckout = () => {
    setCheckoutOpen(false);
    if (!accessRestoreRequestedRef.current) return;
    if (unlockedGuide?.id === selectedId) {
      accessRestoreRequestedRef.current = false;
      smoothScrollToElement('document-library-selected-guide', 1250);
    } else {
      pendingGuideScrollRef.current = true;
    }
  };
  const copyDirectDocumentLink = async (documentId: string, orderType: 'DEMO' | 'CUSTOM_ASSISTANCE') => {
    const params = new URLSearchParams({ topic: selectedId, document_id: documentId, order_type: orderType });
    const directUrl = window.location.origin + window.location.pathname + '?' + params.toString();
    try {
      await navigator.clipboard.writeText(directUrl);
      window.alert(hi ? 'इस दस्तावेज़ का सीधा लिंक कॉपी हो गया है।' : 'Direct document order link copied.');
    } catch {
      window.prompt(hi ? 'इस लिंक को कॉपी करके ग्राहक को भेजें:' : 'Copy this direct order link and share it:', directUrl);
    }
  };
  const startQuestionsAudio = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !selected.customerQuestions?.length) return;
    const synthesis = window.speechSynthesis;
    synthesis.cancel();
    questionsUtteranceRef.current = null;
    const text = (hi ? selected.customerQuestions.map(item => item.hi) : selected.customerQuestions.map(item => item.en)).join('. ');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = hi ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.92;
    utterance.onend = () => {
      if (questionsUtteranceRef.current !== utterance) return;
      questionsUtteranceRef.current = null;
      setSpeakingQuestions(false);
      setQuestionsPaused(false);
    };
    utterance.onerror = () => {
      if (questionsUtteranceRef.current !== utterance) return;
      questionsUtteranceRef.current = null;
      setSpeakingQuestions(false);
      setQuestionsPaused(false);
    };
    questionsUtteranceRef.current = utterance;
    setSpeakingQuestions(true);
    setQuestionsPaused(false);
    synthesis.speak(utterance);
  };
  const toggleQuestionsPlayback = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synthesis = window.speechSynthesis;
    if (!speakingQuestions || !questionsUtteranceRef.current) {
      startQuestionsAudio();
      return;
    }
    if (synthesis.paused || questionsPaused) {
      synthesis.resume();
      setQuestionsPaused(false);
    } else {
      synthesis.pause();
      setQuestionsPaused(true);
    }
  };
  const stopQuestionsAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    questionsUtteranceRef.current = null;
    setSpeakingQuestions(false);
    setQuestionsPaused(false);
  };

  return <div className="min-h-screen overflow-x-clip bg-[#f4f6fa] text-slate-900">
    <style>{`
      html{scroll-behavior:auto}
      .doc-library-reveal{opacity:0;transform:translate3d(0,34px,0);transition:opacity 1.5s cubic-bezier(.16,1,.3,1),transform 1.5s cubic-bezier(.16,1,.3,1);will-change:opacity,transform}.doc-library-reveal.is-page-visible{opacity:1;transform:translate3d(0,0,0)}.doc-library-topic-enter{opacity:1;transform:none;animation:doc-library-topic-enter .95s cubic-bezier(.16,1,.3,1) both}.doc-library-topic-enter:nth-child(2){animation-delay:.12s}.doc-library-topic-enter:nth-child(3){animation-delay:.24s}@keyframes doc-library-topic-enter{from{opacity:0;transform:translate3d(0,22px,0) scale(.99)}to{opacity:1;transform:translate3d(0,0,0) scale(1)}}.doc-library-reveal.is-page-visible>article,.doc-library-reveal.is-page-visible>div,.doc-library-reveal.is-page-visible>section{animation:doc-library-content-rise .9s cubic-bezier(.2,.75,.25,1) both}.doc-library-reveal.is-page-visible>article:nth-child(2),.doc-library-reveal.is-page-visible>div:nth-child(2),.doc-library-reveal.is-page-visible>section:nth-child(2){animation-delay:.12s}.doc-library-reveal.is-page-visible>article:nth-child(3),.doc-library-reveal.is-page-visible>div:nth-child(3),.doc-library-reveal.is-page-visible>section:nth-child(3){animation-delay:.24s}.doc-library-reveal.is-page-visible>article:nth-child(4),.doc-library-reveal.is-page-visible>div:nth-child(4),.doc-library-reveal.is-page-visible>section:nth-child(4){animation-delay:.36s}@keyframes doc-library-content-rise{from{opacity:.35;transform:translate3d(0,18px,0)}to{opacity:1;transform:translate3d(0,0,0)}}.doc-library-reveal.is-page-visible svg{animation:doc-library-icon-arrive .68s cubic-bezier(.2,.8,.2,1) both}@keyframes doc-library-icon-arrive{0%{opacity:0;transform:translateY(7px) scale(.72) rotate(-10deg)}70%{opacity:1;transform:translateY(-1px) scale(1.08) rotate(2deg)}100%{opacity:1;transform:translateY(0) scale(1) rotate(0)}}
      .doc-library-grid{isolation:isolate;background-color:#fffaf3;background-image:linear-gradient(rgba(190,160,125,.105) 1px,transparent 1px),linear-gradient(90deg,rgba(190,160,125,.105) 1px,transparent 1px);background-size:10px 10px}
      .doc-library-grid::before,.doc-library-grid::after{content:"";position:absolute;width:220px;height:220px;border:1px solid; border-radius:9999px;pointer-events:none;z-index:0}
      .doc-library-grid::before{left:-80px;bottom:-120px;border-color:rgba(56,189,248,.32)}
      .doc-library-grid::after{right:-80px;top:-120px;border-color:rgba(244,114,182,.30)}
      .doc-audio-wave{height:5px;animation:doc-audio-pulse .72s ease-in-out infinite alternate}
      @keyframes doc-audio-pulse{from{height:5px;opacity:.55}to{height:19px;opacity:1}}
      @keyframes doc-guide-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
      @media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.doc-library-reveal,.doc-library-reveal.is-page-visible,.doc-library-topic-enter{opacity:1;transform:none;transition:none;animation:none}.doc-library-reveal.is-page-visible svg,.doc-audio-wave{animation:none}.doc-audio-wave{height:8px}}
    `}</style>
    <header id="document-library-top" className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button type="button" onClick={()=>smoothScrollTo(0,1100)} className="flex min-w-0 items-center gap-3 text-left"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-300/50 bg-gradient-to-br from-amber-300 to-yellow-600 text-lg font-black text-slate-950">T</span><span><span className="block text-xs font-black tracking-[.16em]">TANSHU ONLINE</span><span className="block text-[9px] font-bold tracking-[.14em] text-amber-700">DOCUMENT GUIDANCE LIBRARY</span></span></button>
        <div className="flex items-center gap-2"><button type="button" onClick={()=>{if(window.history.length>1){window.history.back();return;}const params=new URLSearchParams(window.location.search);params.set('vlcDocumentReturn','1');window.location.href='/?'+params.toString();}} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-bold text-slate-700 sm:text-xs"><ArrowLeft size={14}/>{hi?'वीडियो लर्निंग सेंटर':'Back to Video Learning Center'}</button><div className="inline-flex h-9 items-center rounded-full border border-slate-200 bg-slate-100 p-1"><button type="button" onClick={()=>setLanguage('hi')} className={`rounded-full px-2.5 py-1 text-[10px] font-black ${hi?'bg-rose-600 text-white':'text-slate-600'}`}>हिन्दी</button><button type="button" onClick={()=>setLanguage('en')} className={`rounded-full px-2.5 py-1 text-[10px] font-black ${!hi?'bg-rose-600 text-white':'text-slate-600'}`}>EN</button></div></div>
      </div>
    </header>

    <main className="relative mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <section className="doc-library-reveal doc-library-grid relative overflow-hidden rounded-[2rem] border border-rose-200 bg-[#fffaf3] p-6 text-center shadow-[0_20px_65px_rgba(36,43,58,.14)] sm:p-10">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500"/>
        <div className="relative z-10 mx-auto max-w-4xl"><div className="inline-flex items-center gap-2 rounded-full border border-rose-300 bg-white/95 px-3 py-1.5 text-[9px] font-extrabold tracking-[.18em] text-rose-700 shadow-sm"><Sparkles size={13}/> TANSHU ONLINE · VERIFIED DOCUMENT LEARNING</div>
          <h1 className="mt-5 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl">{hi?'आधार अपडेट के लिए सही दस्तावेज़ समझें':'Choose the right documents for Aadhaar update.'}</h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-slate-700 sm:text-base">{hi?'अपना विषय चुनें। हर गाइड की शुरुआती जानकारी मुफ्त देखें और पूरी दस्तावेज़-वार व्याख्या एक बार भुगतान करके 365 दिनों तक पढ़ें।':'Choose a topic. Preview the introduction for free, then unlock the complete document-wise guidance with one-time payment for 365 days.'}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-[10px] font-bold text-slate-800"><span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1.5">✓ {hi?'शुरुआती जानकारी मुफ्त':'Free preview'}</span><span className="rounded-full border border-cyan-300 bg-cyan-50 px-3 py-1.5">✓ {hi?'एक बार भुगतान':'One-time payment'}</span><span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5">✓ {hi?'365 दिनों का एक्सेस':'365 days access'}</span></div>
        </div>
      </section>

      <section id="document-library-topic-choices" className="relative mt-8">
        <div className="mb-5 rounded-2xl border border-slate-200 bg-gradient-to-r from-white via-amber-50 to-rose-50 p-4 shadow-[0_10px_30px_rgba(15,23,42,.08)] sm:p-5">
          <div className="flex flex-wrap items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl border border-amber-300 bg-white text-amber-700 shadow-sm"><FileText size={19}/></span><div className="min-w-0 flex-1"><p className="text-[9px] font-black tracking-[.2em] text-rose-700">{hi?'अपनी जरूरत के अनुसार गाइड चुनें':'CHOOSE THE RIGHT GUIDANCE'}</p><h2 className="mt-1 text-xl font-black tracking-tight text-slate-950 sm:text-2xl">{hi?'आप किस प्रकार का अपडेट करना चाहते हैं?':'What do you need help updating?'}</h2></div><span className="rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-[9px] font-extrabold text-emerald-700">{hi?'3 स्टेप-बाय-स्टेप गाइड':'3 STEP-BY-STEP GUIDES'}</span></div>
          <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-200"><div className="h-full w-1/3 rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500"/></div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {topics.map((topic,index)=> <article key={topic.id} data-document-topic={topic.id} className={`doc-library-topic-enter group relative rounded-2xl border p-3 text-left transition duration-300 hover:-translate-y-1.5 ${arrivalHighlightActive&&arrivalHighlightId===topic.id?'doc-library-topic-selected border-amber-400 bg-gradient-to-br from-amber-50 to-rose-50 shadow-[0_18px_34px_rgba(180,83,9,.18)]':'border-slate-200 bg-white shadow-[0_10px_24px_rgba(15,23,42,.09)] hover:border-rose-300 hover:shadow-[0_18px_34px_rgba(15,23,42,.16)]'}`}>
            <div className="relative mx-1 mt-1"><div className="absolute inset-1 translate-x-1.5 translate-y-2 rotate-2 rounded-xl bg-gradient-to-br from-amber-300 via-rose-300 to-indigo-300 opacity-70 blur-[1px] transition duration-300 group-hover:translate-x-2 group-hover:translate-y-3"/><div className="relative aspect-video overflow-hidden rounded-xl border border-white/80 bg-gradient-to-br from-slate-100 to-amber-50 shadow-[0_10px_18px_rgba(15,23,42,.22)] ring-1 ring-slate-200 transition duration-300 group-hover:-translate-y-1 group-hover:rotate-[.5deg]">{topic.imageUrl?<img src={topic.imageUrl} alt={titleOf(topic)} loading="lazy" className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#fff_0%,#fef3c7_42%,#e2e8f0_100%)]"><div className="rounded-xl border border-white/80 bg-white/75 px-4 py-3 text-center shadow-lg"><FileText size={25} className="mx-auto text-amber-700"/><span className="mt-1 block text-[9px] font-black tracking-widest text-slate-600">16:9 GUIDE THUMBNAIL</span></div></div>}</div></div>
            <div className="mt-3 flex items-center justify-between gap-2 px-1"><span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[8px] font-black tracking-wider text-rose-800">{hi?`रियल मेथड 0${index+1}`:`REAL METHOD 0${index+1}`}</span><span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[8px] font-black text-amber-800">{hi?'स्टेप-बाय-स्टेप गाइड':'STEP BY STEP GUIDE'}</span></div>
            <div className="px-1 pb-1 pt-3"><h3 className="text-sm font-extrabold leading-6 text-slate-950">{titleOf(topic)}</h3><p className="mt-2 line-clamp-3 min-h-[3.75rem] rounded-xl border border-amber-100 bg-gradient-to-r from-amber-50 via-white to-rose-50 px-3 py-2.5 text-[11px] font-medium leading-5 text-slate-700 shadow-[inset_3px_0_0_rgba(217,119,6,.55)]">{hi?topic.hindiDescription:topic.description}</p>
              <div className="mt-4 grid grid-cols-3 gap-1.5 border-t border-slate-200/80 pt-3">
                <button type="button" onClick={()=>{pendingTopicScrollRef.current=true;pendingLockedGuideScrollRef.current=true;pendingCustomerQuestionScrollRef.current=false;setTopicSelectionVersion(version=>version+1);setSelectedId(topic.id);setUnlockedGuide(null);setShowAllCustomerQuestions(false);}} className="inline-flex min-h-[46px] flex-col items-center justify-center rounded-xl border border-rose-200 bg-gradient-to-b from-rose-50 to-white px-1.5 py-2 text-center text-[9px] font-black leading-tight text-rose-800 shadow-sm transition hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-rose-300"><BookOpen size={15}/><span className="mt-1">{hi?'गाइड खोलें':'Open guide'}</span></button>
                <button type="button" onClick={()=>{setSelectedId(topic.id);setUnlockedGuide(null);setShowAllCustomerQuestions(false);setCheckoutOpen(true);}} className="inline-flex min-h-[46px] flex-col items-center justify-center rounded-xl border border-amber-300 bg-gradient-to-b from-[#fff1b8] via-[#f5cf67] to-[#d99a22] px-1 py-2 text-center text-[9px] font-black leading-tight text-[#513300] shadow-[0_5px_13px_rgba(180,120,20,.22),inset_0_1px_0_rgba(255,255,255,.9)] transition hover:-translate-y-0.5 hover:brightness-105 hover:shadow-[0_8px_18px_rgba(180,120,20,.3)] focus:outline-none focus:ring-2 focus:ring-amber-400"><LockKeyhole size={14}/><span className="mt-1">₹{GUIDE_PRICES[topic.id]} · {hi?'पेमेंट':'Pay'}</span></button>
                <button type="button" onClick={()=>{pendingCustomerQuestionScrollRef.current=true;setTopicSelectionVersion(version=>version+1);setSelectedId(topic.id);setUnlockedGuide(null);setShowAllCustomerQuestions(false);}} className="inline-flex min-h-[46px] flex-col items-center justify-center rounded-xl border border-sky-200 bg-gradient-to-b from-sky-50 to-white px-1 py-2 text-center text-[9px] font-black leading-tight text-sky-800 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sky-300"><MessageCircle size={15}/><span className="mt-1">{hi?'आपका सवाल':'Your questions'}</span></button>
              </div>
            </div>
          </article>)}
        </div>
      </section>

      <section id="document-library-selected-guide" className="relative mt-10 scroll-mt-28 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-gradient-to-r from-white via-amber-50 to-rose-50 p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[9px] font-black tracking-[.2em] text-rose-700">{hi?'आपकी चुनी हुई गाइड':'YOUR SELECTED GUIDE'}</p><h2 className="mt-2 inline-flex max-w-full items-center gap-2 rounded-xl border border-amber-300/80 bg-gradient-to-r from-[#172554] via-[#243b63] to-[#7c2d52] px-4 py-2.5 text-xl font-black leading-tight text-white shadow-[0_8px_24px_rgba(30,41,59,.2)] ring-1 ring-white/70 sm:gap-3 sm:px-5 sm:py-3 sm:text-2xl"><FileText className="h-5 w-5 shrink-0 text-amber-300 sm:h-6 sm:w-6"/><span>{titleOf(selected)}</span></h2></div><span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-[9px] font-extrabold text-emerald-800"><ShieldCheck size={12} className="mr-1 inline"/> UIDAI REFERENCES</span></div>
        <p className="mt-4 max-w-4xl whitespace-pre-line text-sm leading-7 text-slate-700">{introOf(selected)}</p>
        {selected.customerQuestions?.length ? <section id="document-library-customer-questions" className="mt-6 scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-[9px] font-black tracking-[.18em] text-rose-700">{hi?'क्या आपकी समस्या इनमें से है?':'DOES THIS SOUND LIKE YOUR SITUATION?'}</p><h3 className="mt-1 text-lg font-black text-slate-950">{hi?'ग्राहकों के आम सवाल':'Common customer questions'}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{hi?'अपनी स्थिति पहचानें। पूरी दस्तावेज़-वार जानकारी गाइड में मिलेगी।':'See whether your situation is covered. Detailed document-wise guidance is inside the guide.'}</p></div>
            {typeof window !== 'undefined' && 'speechSynthesis' in window && <div className="flex flex-wrap items-center gap-2">
              {speakingQuestions && <div className="flex h-9 items-center gap-1 rounded-full border border-rose-100 bg-rose-50 px-3" role="status" aria-live="polite">
                <span className="mr-1 text-[10px] font-bold text-rose-700">{questionsPaused?(hi?'रुका हुआ':'Paused'):(hi?'सुन रहे हैं':'Speaking')}</span>
                {[0,1,2,3,4].map((bar)=><span key={bar} className={`w-1 rounded-full bg-rose-500 ${questionsPaused?'h-1':'doc-audio-wave'}`} style={{animationDelay:`${bar*110}ms`}}/>)}
              </div>}
              <button type="button" onClick={toggleQuestionsPlayback} className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800 transition hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-300"><span className="grid h-5 w-5 place-items-center rounded-full bg-rose-600 text-white">{speakingQuestions&&!questionsPaused?<Pause size={11} fill="currentColor"/>:<Play size={11} fill="currentColor"/>}</span>{speakingQuestions&&!questionsPaused?(hi?'रोकें':'Pause'):(hi?'प्ले करें':'Play')}</button>
              <button type="button" onClick={stopQuestionsAudio} aria-label={hi?'रीसेट करें':'Reset'} title={hi?'रीसेट करें':'Reset'} className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-rose-200 hover:text-rose-700"><RotateCcw size={15}/></button>
            </div>}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {selected.customerQuestions.slice(0,4).map((question,index)=><div key={index} className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-3 text-xs leading-5 text-slate-700"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-rose-100 text-[10px] font-black text-rose-700">{index+1}</span><span>{hi?question.hi:question.en}</span></div>)}
          </div>
          {selected.customerQuestions.length>4 && <>
            <div className={`grid transition-[grid-template-rows,opacity] duration-500 ease-in-out ${showAllCustomerQuestions?'grid-rows-[1fr] opacity-100':'grid-rows-[0fr] opacity-0'}`}>
              <div className="min-h-0 overflow-hidden">
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {selected.customerQuestions.slice(4).map((question,index)=><div key={index+4} className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-3 text-xs leading-5 text-slate-700"><span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-rose-100 text-[10px] font-black text-rose-700">{index+5}</span><span>{hi?question.hi:question.en}</span></div>)}
                </div>
              </div>
            </div>
            <div className="mt-3 flex justify-center">
              <button type="button" aria-expanded={showAllCustomerQuestions} onClick={()=>setShowAllCustomerQuestions(value=>!value)} className="group inline-flex min-w-[190px] items-center justify-center gap-2 rounded-full border border-rose-200 bg-gradient-to-r from-rose-50 to-amber-50 px-5 py-2.5 text-xs font-extrabold text-rose-800 shadow-sm transition hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-rose-300">
                {showAllCustomerQuestions?<><ChevronUp size={16}/>{hi?'कम सवाल दिखाएँ':'Show fewer questions'}</>:<><ChevronDown size={16}/>{hi?`और ${selected.customerQuestions.length-4} सवाल देखें`:`View ${selected.customerQuestions.length-4} more questions`}</>}
              </button>
            </div>
          </>}
        </section> : null}
        <a href={selected.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-cyan-800 underline underline-offset-4">{hi?'UIDAI का आधिकारिक स्रोत खोलें':'Open official UIDAI reference'} <ExternalLink size={12}/></a>

        {isUnlocked ? <div id="document-library-guide-preview" className="doc-library-reveal mt-6 rounded-2xl border border-emerald-200 bg-white p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2 text-sm font-black text-emerald-800"><CheckCircle2 size={18}/> {hi?'आपकी पूरी गाइड खुल गई है':'Your full guide is unlocked'}</div><span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-800">{hi?'365 दिनों का एक्सेस':'365 days access'}</span></div>
          {(hi ? unlockedGuide.hindiIntro : unlockedGuide.intro) && <div className="mb-5 rounded-xl border border-cyan-200 bg-cyan-50/60 p-4"><h3 className="text-sm font-black text-slate-900">{hi?'पूरी गाइड और जरूरी नियम':'Complete guide and important rules'}</h3><p className="mt-2 whitespace-pre-line text-xs leading-7 text-slate-700">{hi ? unlockedGuide.hindiIntro : unlockedGuide.intro}</p></div>}
          {unlockedGuide.documents?.map((doc,index)=><article key={doc.id} className="grid gap-5 border-t border-slate-200 py-6 lg:grid-cols-2">
            <div className={`mx-auto w-full max-w-[390px] ${index%2?'lg:order-2':''}`}><div className="relative aspect-[210/297] overflow-hidden rounded-xl border-8 border-white bg-slate-100 shadow-xl">{doc.imageUrl?<img src={resolveDocumentImageUrl(doc.imageUrl)} alt={hi?doc.hindiTitle:doc.title} loading="lazy" className="h-full w-full object-contain"/>:<div className="grid h-full place-items-center p-6 text-center text-xs font-bold text-slate-400"><BookOpen size={40}/><span>A4 DOCUMENT SAMPLE</span></div>}</div></div>
            <div className={`min-w-0 py-2 ${index%2?'lg:order-1':''}`}><span className="text-[9px] font-black tracking-widest text-amber-700">{hi?'दस्तावेज़':'DOCUMENT'} 0{index+1}</span><h3 className="mt-3 text-xl font-black leading-tight text-slate-950">{hi?doc.hindiTitle:doc.title}</h3><p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-700">{hi?doc.hindiDescription:doc.description}</p><div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={()=>setDocumentOrderSelection({documentId:doc.id,orderType:'DEMO'})} className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-[10px] font-black text-emerald-800">{hi?'सिर्फ नमूना देखना है – ₹10':'Demo Sample – ₹10'}</button><button type="button" onClick={()=>setDocumentOrderSelection({documentId:doc.id,orderType:'CUSTOM_ASSISTANCE'})} className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-[10px] font-black text-amber-900">{hi?'अपने नाम से तैयार करवाने में मदद – ₹149':'Help preparing it in your name – ₹149'}</button></div>{doc.officialUrl&&<a href={doc.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-cyan-800 underline"><ExternalLink size={13}/>{hi?'आधिकारिक स्रोत खोलें':'Open official source'}</a>}</div>
          </article>)}
        </div> : <div id="document-library-guide-preview" className="mt-6 overflow-hidden rounded-[1.6rem] border border-amber-300/70 bg-[#0b1222] text-white shadow-[0_24px_70px_rgba(15,23,42,.25)]">
          <div className="relative overflow-hidden bg-gradient-to-r from-[#111a31] via-[#271a36] to-[#172b35] p-5 sm:p-7">
            <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-amber-300/10 blur-3xl"/>
            <div className="relative flex flex-wrap items-center justify-between gap-3">
              <div><span className="inline-flex items-center gap-2 rounded-full border border-amber-200/30 bg-white/5 px-3 py-1.5 text-[9px] font-black tracking-[.18em] text-amber-200"><LockKeyhole size={12}/> PREMIUM GUIDE · LOCKED PREVIEW</span>
                <h3 className="mt-4 text-xl font-black leading-tight text-white sm:text-2xl">{hi?'पूरी गाइड का प्रीमियम प्रीव्यू':'Premium preview of your complete guide'}</h3>
                <p className="mt-2 max-w-2xl text-xs leading-6 text-slate-300">{hi?'नीचे स्क्रॉल करके गाइड की संरचना और शामिल विषयों को देखें। वास्तविक दस्तावेज़-वार निर्देश भुगतान के बाद ही खुलेंगे।':'Scroll through the guide layout and topic map below. The actual document-specific instructions are securely delivered only after verified payment.'}</p>
              </div>
              <div className="rounded-2xl border border-amber-200/30 bg-black/20 px-4 py-3 text-center"><div className="text-[9px] font-bold tracking-widest text-slate-300">{hi?'एक बार भुगतान':'ONE-TIME'}</div><div className="mt-1 text-3xl font-black text-amber-300">₹{GUIDE_PRICES[selectedId]}</div><div className="text-[9px] font-bold text-emerald-300">{hi?'365 दिनों का एक्सेस':'365 DAYS ACCESS'}</div></div>
            </div>
            <div className="relative mt-5 grid grid-cols-3 gap-2 text-center">
              {[hi?'दस्तावेज़ सूची':'Document list',hi?'जरूरी जाँच':'Key checks',hi?'आम गलतियाँ':'Common errors'].map((label,index)=><div key={index} className="rounded-xl border border-white/10 bg-white/5 px-2 py-3"><div className="text-lg font-black text-amber-200">0{index+1}</div><div className="mt-1 text-[9px] font-bold text-slate-200">{label}</div></div>)}
            </div>
          </div>
          <div className="space-y-5 bg-gradient-to-b from-[#101a2d] to-[#0b1222] p-4 sm:p-6">
            {[
              {en:'A4 DOCUMENT PAGE · 01',hi:'A4 दस्तावेज़ पेज · 01',side:'left'},
              {en:'A4 DOCUMENT PAGE · 02',hi:'A4 दस्तावेज़ पेज · 02',side:'right'},
              {en:'A4 DOCUMENT PAGE · 03',hi:'A4 दस्तावेज़ पेज · 03',side:'left'},
              {en:'A4 DOCUMENT PAGE · 04',hi:'A4 दस्तावेज़ पेज · 04',side:'right'},
              {en:'A4 DOCUMENT PAGE · 05',hi:'A4 दस्तावेज़ पेज · 05',side:'left'}
            ].map((page,index)=><article key={index} className="doc-library-reveal relative mx-auto w-full max-w-[760px] overflow-hidden rounded-2xl border border-amber-200/20 bg-[#18243a] p-3 shadow-[0_18px_45px_rgba(0,0,0,.28)] sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2"><span className="text-[9px] font-black tracking-[.16em] text-amber-200">{hi?page.hi:page.en}</span><span className="rounded-full border border-amber-200/20 bg-black/20 px-2 py-1 text-[8px] font-bold text-slate-300">A4 · 210 × 297 mm</span></div>
              <div className="relative mx-auto aspect-[210/297] w-full max-w-[510px] overflow-hidden rounded-sm bg-[#fffdf8] p-[5%] shadow-2xl">
                <div aria-hidden="true" className="h-full w-full blur-[3.5px]">
                  <div className="flex items-center justify-between border-b-2 border-slate-300 pb-[3%]"><div className="h-[2.2%] w-[38%] rounded bg-slate-700/80"/><div className="h-[2.2%] w-[20%] rounded bg-amber-500/70"/></div>
                  <div className="mt-[5%] h-[3.5%] w-[72%] rounded bg-slate-800/80"/>
                  <div className={`mt-[5%] grid h-[54%] grid-cols-2 gap-[4%] ${page.side==='right'?'direction-rtl':''}`}>
                    <div className={`flex flex-col gap-[4%] ${page.side==='right'?'order-2':''}`}>
                      <div className="h-[66%] rounded border border-slate-300 bg-gradient-to-br from-slate-200 via-slate-100 to-amber-100 p-[4%]"><div className="h-full rounded border border-dashed border-slate-400/70 bg-slate-300/40"/></div>
                      <div className="h-[7%] w-[82%] rounded bg-slate-400/70"/>
                      <div className="h-[7%] w-[64%] rounded bg-slate-300"/>
                    </div>
                    <div className={`flex flex-col gap-[4%] ${page.side==='right'?'order-1':''}`}>
                      <div className="h-[8%] w-[88%] rounded bg-slate-600/80"/>
                      <div className="h-[5%] w-full rounded bg-slate-300"/>
                      <div className="h-[5%] w-[94%] rounded bg-slate-300"/>
                      <div className="h-[5%] w-[78%] rounded bg-slate-300"/>
                      <div className="mt-[5%] h-[8%] w-[72%] rounded bg-amber-400/70"/>
                      <div className="h-[5%] w-full rounded bg-slate-300"/>
                      <div className="h-[5%] w-[88%] rounded bg-slate-300"/>
                      <div className="h-[5%] w-[68%] rounded bg-slate-300"/>
                    </div>
                  </div>
                  <div className="mt-[5%] space-y-[2.5%]"><div className="h-[1.2%] w-full rounded bg-slate-300"/><div className="h-[1.2%] w-[92%] rounded bg-slate-300"/><div className="h-[1.2%] w-[84%] rounded bg-slate-300"/></div>
                  <div className="mt-[5%] flex justify-between border-t border-slate-300 pt-[3%]"><div className="h-[2%] w-[28%] rounded bg-slate-400"/><div className="h-[2%] w-[18%] rounded bg-slate-400"/></div>
                </div>
                <div className="absolute inset-0 grid place-items-center bg-slate-950/10 backdrop-blur-[2px]"><button type="button" onClick={()=>setCheckoutOpen(true)} aria-label={hi?'भुगतान करके गाइड अनलॉक करें':'Pay now to unlock this guide'} className="cursor-pointer rounded-full border border-amber-500/60 bg-slate-950/90 px-3 py-2 text-[9px] font-black tracking-wider text-amber-200 shadow-xl transition hover:border-amber-300 hover:bg-slate-900 hover:text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-300"><LockKeyhole size={12} className="mr-1 inline"/>{hi?'भुगतान के बाद साफ़ दिखेगा · Pay Now':'LOCKED · UNLOCK AFTER PAYMENT · PAY NOW'}</button></div>
              </div>
              <p className="mt-3 text-center text-[9px] font-semibold text-slate-400">{hi?'बाईं-दाईं तरफ फोटो और जानकारी वाला A4 लेआउट · केवल सुरक्षित नमूना':'Alternating photo-and-guidance A4 layout · safe illustrative preview only'}</p>
            </article>)}

            <div className="mb-3 text-center"><p className="text-[9px] font-black tracking-[.2em] text-amber-200">{hi?'रास्ता 1 · सीखने के लिए':'OPTION 1 · LEARN WITH THE FULL GUIDE'}</p><h4 className="mt-1 text-base font-black text-white">{hi?'पूरी गाइड खरीदें और सीखें':'Buy the complete guide and learn'}</h4><p className="mt-1 text-[10px] text-slate-300">{hi?'पूरी दस्तावेज़-वार जानकारी और नियम एक साथ अनलॉक करें।':'Unlock the complete document-wise explanations and guidance together.'}</p></div>
              <div className="doc-library-reveal rounded-2xl border border-amber-200/25 bg-gradient-to-r from-amber-200/10 to-rose-200/10 p-4 text-center sm:p-6">
              <div className="mx-auto grid h-11 w-11 place-items-center rounded-full border border-amber-200/30 bg-amber-200/10 text-amber-200"><ShieldCheck size={21}/></div>
              <h4 className="mt-3 text-lg font-black text-white">{hi?'अपनी पूरी गाइड अभी अनलॉक करें':'Unlock your complete guide'}</h4>
              <p className="mx-auto mt-2 max-w-xl text-[11px] leading-6 text-slate-300">{hi?'भुगतान से पहले केवल सुरक्षित A4 नमूना लेआउट दिखता है। असली दस्तावेज़ फोटो और पूरी जानकारी भुगतान सत्यापित होने के बाद ही खुलेंगे।':'Before payment, you see only safe A4 layout mockups. The real document photos and complete guidance are delivered only after payment is verified.'}</p>
              <div className="mt-3 text-3xl font-black text-amber-300">₹{GUIDE_PRICES[selectedId]} <span className="text-[10px] font-bold text-slate-300">{hi?'एक बार · 365 दिन':'one-time · 365 days'}</span></div>
              <button type="button" onClick={()=>setCheckoutOpen(true)} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 px-5 py-4 text-sm font-black text-slate-950 shadow-[0_10px_30px_rgba(251,191,36,.18)] transition hover:brightness-105 sm:w-auto"><LockKeyhole size={17}/>{hi?'अभी Pay Now करें':'Pay Now · Unlock Full Guide'} · ₹{GUIDE_PRICES[selectedId]}</button>
              <p className="mt-3 text-[9px] leading-5 text-slate-400">{hi?'सफल और सत्यापित भुगतान के बाद Tanshu Online की PDF रसीद मिलेगी। पहले खरीदी गाइड के लिए Restore Payment चुनें।':'A Tanshu Online PDF receipt is provided after verified payment. Choose Restore Payment if you have already purchased this guide.'}</p>
              <p className="mx-auto mt-3 max-w-2xl rounded-xl border border-rose-200/20 bg-white/5 px-3 py-2 text-[9px] leading-5 text-slate-300">{hi?'यह राशि चुनी हुई जानकारीपूर्ण गाइड के 365 दिनों के एक्सेस की एकमुश्त फीस है। यह सरकारी आवेदन या विभागीय फीस नहीं है। किसी वैकल्पिक दस्तावेज़-सहायता या बाहरी शुल्क की जानकारी और लागू राशि आगे बढ़ने से पहले स्पष्ट की जाएगी।':'This one-time fee covers 365 days of access to the selected informational guide only; it is not a government application or department fee. Any optional preparation assistance or external charge, including the applicable amount, will be disclosed before you choose to proceed.'}</p>
            </div>
            {publicDocuments.length > 0 && <section className="doc-library-reveal mt-5 rounded-2xl border border-cyan-200/30 bg-white p-4 text-slate-900 shadow-lg sm:p-5">
              <div className="mb-4"><p className="text-[9px] font-black tracking-[.18em] text-cyan-800">{hi?'रास्ता 2 · सिर्फ दस्तावेज़ चाहिए?':'OPTION 2 · NEED ONLY ONE DOCUMENT?'}</p><h4 className="mt-1 text-lg font-black text-slate-950">{hi?'सीधे अपना दस्तावेज़ बनवाने में सहायता लें':'Get help with an individual document directly'}</h4><p className="mt-1 text-[10px] leading-5 text-slate-600">{hi?'इसके लिए पूरी गाइड खरीदना जरूरी नहीं है। नीचे से किसी खास दस्तावेज़ का विकल्प चुनें या उसका सीधा लिंक ग्राहक को भेजें।':'No full-guide purchase is required. Choose a specific document below, or copy its direct link and send it to a customer.'}</p></div>
              <div className="space-y-3">{publicDocuments.map((document,index)=><article key={document.id} className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[76px_1fr] sm:items-center">
                <div className="mx-auto flex aspect-[210/297] w-[66px] flex-col justify-between rounded-sm border-[5px] border-white bg-[#fffdf8] p-2 shadow"><span className="h-1 w-4/5 rounded bg-slate-500/70"/><span className="space-y-1"><span className="block h-1 rounded bg-slate-300"/><span className="block h-1 w-4/5 rounded bg-slate-300"/><span className="block h-1 w-3/5 rounded bg-slate-300"/></span><span className="text-center text-[6px] font-black text-rose-700">DEMO / SAMPLE ONLY</span></div>
                <div className="min-w-0"><p className="text-[8px] font-black tracking-widest text-cyan-800">{hi?'दस्तावेज़':'DOCUMENT'} {String(index+1).padStart(2,'0')}</p><h5 className="mt-1 text-xs font-black leading-5 text-slate-950">{hi?document.hindiTitle:document.title}</h5>
                  <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={()=>setDocumentOrderSelection({documentId:document.id,orderType:'DEMO'})} className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-[10px] font-black text-emerald-800">{hi?'सिर्फ नमूना देखना है – ₹10':'Demo Sample – ₹10'}</button><button type="button" onClick={()=>setDocumentOrderSelection({documentId:document.id,orderType:'CUSTOM_ASSISTANCE'})} className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[10px] font-black text-amber-900">{hi?'अपने नाम से तैयार करवाने में मदद – ₹149':'Help preparing it in your name – ₹149'}</button></div>
                  <div className="mt-2 flex flex-wrap gap-3 text-[10px] font-bold"><button type="button" onClick={()=>void copyDirectDocumentLink(document.id,'DEMO')} className="text-cyan-800 underline underline-offset-2">{hi?'₹10 नमूने का सीधा लिंक कॉपी करें':'Copy ₹10 demo link'}</button><button type="button" onClick={()=>void copyDirectDocumentLink(document.id,'CUSTOM_ASSISTANCE')} className="text-cyan-800 underline underline-offset-2">{hi?'₹149 सहायता का सीधा लिंक कॉपी करें':'Copy ₹149 assistance link'}</button></div>
                </div>
              </article>)}</div>
              <div className="mt-3 rounded-xl border border-rose-100 bg-rose-50/70 p-3 text-[10px] leading-5 text-slate-700"><p>{hi?'₹10 केवल DEMO / SAMPLE के लिए है। ₹149 केवल Tanshu Online की सेवा फीस है; यह सरकारी या बाहरी शुल्क शामिल नहीं करती।':'₹10 is for a DEMO / SAMPLE only. ₹149 is Tanshu Online’s service fee only and does not include government or external charges.'}</p><p className="mt-1">{hi?'यदि किसी दस्तावेज़ की प्रक्रिया में अतिरिक्त शुल्क लागू होगा, तो उपलब्ध जानकारी और राशि आवेदन से पहले बताई जाएगी। लागू अतिरिक्त शुल्क संबंधित विभाग/सेवा प्रदाता को अलग से देना होगा।':'If additional charges apply to a document process, the available details and amount will be disclosed before the application proceeds. Applicable external charges are payable separately to the relevant department or service provider.'}</p></div>
            </section>}
          </div>
        </div>}
        {loadingGuide && <p className="mt-4 text-xs font-semibold text-slate-500">{hi?'खरीद की जाँच हो रही है…':'Checking your existing access…'}</p>}
      </section>

      {relatedVideos.length>0 && <section className="doc-library-reveal mt-8 overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-[#0c1428] via-[#17213b] to-[#21152f] p-4 shadow-xl sm:p-6">
        <div className="mb-4 border-b border-white/10 pb-3"><p className="mb-1 text-[9px] font-black tracking-[.2em] text-amber-300">TANSHU ONLINE · PRACTICAL VIDEO LEARNING</p><h2 className="text-lg font-black text-amber-100 sm:text-xl">{hi?'पूरी प्रक्रिया प्रैक्टिकल वीडियो में देखें':'Learn the Complete Process with Practical Videos'}</h2></div>
        <div className={`grid gap-4 ${relatedVideos.length>1?'sm:grid-cols-2':''}`}>{relatedVideos.map((video,index)=>{const displayTitle=hi&&video.hindiTitle?video.hindiTitle:video.title;const price=Number(video.price||0);const original=Number((video as any).originalPrice||0);return <article key={video.id} className="rounded-2xl border border-amber-100/20 bg-slate-900/60 p-3.5"><div className="relative aspect-video overflow-hidden rounded-xl bg-slate-950"><img src={video.thumbnailUrl||'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=960&q=80'} alt={displayTitle} className="h-full w-full object-cover"/><span className="absolute inset-0 grid place-items-center"><span className="grid h-11 w-11 place-items-center rounded-full border border-white/70 bg-slate-950/65"><Play className="h-5 w-5 fill-current text-white"/></span></span><span className="absolute bottom-2 right-2 rounded-md bg-black/85 px-2 py-1 text-[10px] font-mono text-white"><Clock className="mr-1 inline h-3 w-3"/>{video.duration||'Video'}</span></div><h3 className="mt-3 text-base font-black text-amber-200">{displayTitle}</h3><div className="mt-3 flex items-center gap-2"><span className="text-xl font-black text-amber-200">₹{price}</span>{original>price&&<span className="text-xs text-slate-400 line-through">₹{original}</span>}</div><button type="button" onClick={()=>onSelectVideo(video,selectedId)} className="mt-3 w-full rounded-lg border border-amber-200/40 bg-amber-200/10 px-3 py-3 text-xs font-black text-amber-100">{hi?'वीडियो विवरण देखें और खरीदें':'View Video Details & Buy'} <ArrowUpRight className="ml-1 inline h-4 w-4"/></button></article>})}</div>
      </section>}

      <section className="doc-library-reveal mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-white p-5 sm:flex-row sm:items-center"><div><p className="text-[9px] font-black tracking-[.2em] text-emerald-700">NEED HELP?</p><h2 className="mt-1 text-lg font-black text-slate-950">{hi?'दस्तावेज़ को लेकर कोई सवाल है?':'Need help understanding a document?'}</h2><p className="mt-1 text-xs text-slate-600">{hi?'Tanshu Online से WhatsApp पर संपर्क करें।':'Contact Tanshu Online on WhatsApp for guidance.'}</p></div><a href="https://wa.me/919360714846?text=Namaste%20Tanshu%20Online%2C%20mujhe%20Aadhaar%20document%20guidance%20chahiye." target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#20c96b] px-5 py-3 text-xs font-black text-white"><MessageCircle size={18}/>{hi?'WhatsApp पर संपर्क करें':'Contact on WhatsApp'}<ArrowUpRight size={14}/></a></section>
    </main>
    <button type="button" onClick={()=>showScrollTop?smoothScrollTo(0,1100):scrollToBottom()} aria-label={showScrollTop?'Go to top':'Go to bottom'} className="fixed bottom-5 right-4 z-50 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-slate-950 px-4 py-3 text-xs font-extrabold text-white shadow-lg sm:bottom-7 sm:right-7">{showScrollTop?<ArrowUp size={16}/>:<ArrowDown size={16}/>}<span>{showScrollTop?(hi?'ऊपर जाएँ':'Back to top'):(hi?'नीचे जाएँ':'Go to bottom')}</span></button>
    <footer id="document-library-bottom" className="border-t border-slate-200 bg-white px-4 py-6 text-center text-[9px] text-slate-500">© TANSHU ONLINE · DOCUMENT GUIDANCE LIBRARY · Always verify the latest rules on UIDAI.</footer>
    {checkoutOpen&&<DocumentGuideCheckoutModal guideId={selectedId} guideTitle={titleOf(selected)} amount={GUIDE_PRICES[selectedId]} initialTab={returnedFromPayment?'restore':'purchase'} onClose={closeGuideCheckout} onAccessGranted={()=>{accessRestoreRequestedRef.current=true;void loadProtectedGuide(selectedId);}}/>}
    {documentOrderSelection && selectedOrderDocument && <DocumentDocumentOrderModal guideId={selectedId} guideTitle={titleOf(selected)} documentId={selectedOrderDocument.id} documentTitle={selectedOrderDocument.title} hindiDocumentTitle={selectedOrderDocument.hindiTitle} isHindi={hi} orderType={documentOrderSelection.orderType} initialOrderId={documentOrderSelection.orderId} onClose={()=>setDocumentOrderSelection(null)}/>} 
  </div>;
};

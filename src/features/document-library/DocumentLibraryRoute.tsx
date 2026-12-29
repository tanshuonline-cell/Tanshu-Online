import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowDown, ArrowLeft, ArrowUp, ArrowUpRight, BadgeCheck, BookOpen, Clock, Download, ExternalLink, FileImage, FileText, Lock, MessageCircle, Play, ShieldCheck, Sparkles } from 'lucide-react';
import { VideoGuide } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteMedia } from '../../context/SiteMediaContext';
import { DEFAULT_DOCUMENT_TOPICS } from './documentLibraryDefaults';

type DocumentSample = {
  id: string;
  title?: string;
  hindiTitle?: string;
  description?: string;
  hindiDescription?: string;
  imageUrl?: string;
  officialUrl?: string;
};
type DocumentTopic = {
  id: string;
  title: string;
  hindiTitle?: string;
  description?: string;
  hindiDescription?: string;
  intro?: string;
  hindiIntro?: string;
  officialUrl?: string;
  documents?: DocumentSample[];
  enabled?: boolean;
};

const DEFAULT_TOPICS: DocumentTopic[] = DEFAULT_DOCUMENT_TOPICS;

const UIDAI_DOCUMENTS_URL = 'https://uidai.gov.in/en/enrolment-and-updates';
const UIDAI_DOCUMENT_PDF_URL = 'https://backend.uidai.gov.in/get/files/media/document/2026-06/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf';
const UIDAI_CARE_OF_RULE_URL = 'https://dhenkanalpostaldivision.org/updates/uploads/1747119749_OM_to_remove_care_of_field_9.5.25_1.pdf';
const MY_AADHAAR_URL = 'https://myaadhaar.uidai.gov.in/';

const resolveDocumentImageUrl = (raw?: string) => {
  if (!raw) return '';
  try {
    const url = new URL(raw);
    if (url.hostname === 'drive.google.com' || url.hostname === 'docs.google.com') {
      const pathId = url.pathname.match(/\/file\/d\/([^/]+)/)?.[1];
      const id = pathId || url.searchParams.get('id');
      if (id) return 'https://drive.google.com/uc?export=view&id=' + encodeURIComponent(id);
    }
  } catch {}
  return raw;
};

type DocumentLibraryRouteProps = { videos: VideoGuide[]; onSelectVideo: (video: VideoGuide) => void; };

export const DocumentLibraryRoute: React.FC<DocumentLibraryRouteProps> = ({ videos, onSelectVideo }) => {
  const { isHindi, setLanguage } = useLanguage();
  const { media } = useSiteMedia();
  const [selectedId, setSelectedId] = useState('address-update');
  const configured = media['vlc.document-library']?.documentTopics;
  const topics = useMemo(() => {
    const saved = Array.isArray(configured) ? configured : [];
    const merged = DEFAULT_TOPICS.map(base => { const stored=saved.find((item: DocumentTopic) => item.id === base.id); const storedDocs=Array.isArray(stored?.documents)?stored.documents:[]; const defaultDocs=Array.isArray(base.documents)?base.documents:[]; return { ...base, ...(stored || {}), documents: defaultDocs.map(doc => ({ ...doc, ...(storedDocs.find(item => item.id === doc.id) || {}) })).concat(storedDocs.filter(item => item?.id && !defaultDocs.some(doc => doc.id === item.id))) }; });
    saved.filter((item: DocumentTopic) => item?.id && !merged.some(base => base.id === item.id)).forEach((item: DocumentTopic) => merged.push({ ...item, documents: Array.isArray(item.documents) ? item.documents : [] }));
    return merged.filter((topic: DocumentTopic) => topic && topic.enabled !== false && topic.id);
  }, [configured]);
  const selected = topics.find((topic: DocumentTopic) => topic.id === selectedId) || topics[0] || DEFAULT_TOPICS[0];
  const PRACTICAL_VIDEO_IDS: Record<string, string[]> = {
    'address-update': ['video_1793562264012', 'video_1796641398903'],
    'father-name-update': ['video_1793562264012', 'video_1796641398903'],
    'co-update': ['video_1796640844593', 'video_1796639402468'],
  };
  const relatedVideos = (PRACTICAL_VIDEO_IDS[selected.id] || [])
    .map(id => videos.find(video => video.id === id))
    .filter((video): video is VideoGuide => Boolean(video && (video as any).isActive !== false && (video.isPremium || video.accessType === 'premium')));
  const hi = isHindi;
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const updateScrollDirection = () => setShowScrollTop(window.scrollY > 240);
    updateScrollDirection();
    window.addEventListener('scroll', updateScrollDirection, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollDirection);
  }, []);

  const scrollToLibraryTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const scrollToLibraryBottom = () => document.getElementById('document-library-bottom')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'end' });

  // Enter the library at its hero heading, even when navigating from a scrolled VLC section.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!topics.some((topic: DocumentTopic) => topic.id === selectedId) && topics[0]) setSelectedId(topics[0].id);
  }, [topics, selectedId]);

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-document-reveal]'));
    if (!targets.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      targets.forEach(target => target.classList.add('is-document-visible'));
      return;
    }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-document-visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.1, rootMargin: '0px 0px -5% 0px' });
    targets.forEach(target => observer.observe(target));
    return () => observer.disconnect();
  }, [selected?.id, selected?.documents?.length]);

  const titleOf = (topic: DocumentTopic) => hi ? (topic.hindiTitle || topic.title) : topic.title;
  const introOf = (topic: DocumentTopic) => hi ? (topic.hindiIntro || topic.hindiDescription || topic.description) : (topic.intro || topic.description);
  const textOf = (doc: DocumentSample) => hi ? (doc.hindiDescription || doc.description) : doc.description;
  const docTitleOf = (doc: DocumentSample) => hi ? (doc.hindiTitle || doc.title) : doc.title;
  const savedDocuments = Array.isArray(selected.documents) ? selected.documents : [];
  // Keep a visible A4/text layout in the first preview even before the owner adds real samples.
  const builtInTopic = DEFAULT_TOPICS.find(topic => topic.id === selected.id);
  const documents: DocumentSample[] = savedDocuments.length ? savedDocuments : (builtInTopic?.documents?.length ? builtInTopic.documents : [{ id: 'sample-slot-' + selected.id, title: '', hindiTitle: '', description: '', hindiDescription: '', imageUrl: '', officialUrl: '' }]);
  const officialNote = selected.id === 'co-update'
    ? (hi ? 'UIDAI के अप्रैल 2025 Office Memorandum के अनुसार सामान्य enrolment/update में manual C/o field हटा दिया गया है। केवल eligible HoF-based enrolment/update में HoF का नाम C/o के रूप में अपने-आप जुड़ता है। सामान्य Address Update में C/o नाम खुद से नहीं जोड़ें; मूल पते के लिए लागू PoA नियम पूरे होने चाहिए।' : 'UIDAI’s April 2025 Office Memorandum removed the manually entered C/o field from ordinary enrolment/update. Only an eligible HoF-based enrolment/update automatically appends the HoF name as C/o. Do not manually add a C/o name in a normal address update; the underlying address must meet the applicable PoA rules.')
    : selected.id === 'father-name-update'
      ? (hi ? 'वयस्क Aadhaar में parent/spouse विवरण और C/o address एक ही चीज़ नहीं हैं। यदि पिता/पति का नाम C/o में चाहिए, तो अप्रैल 2025 UIDAI memorandum के अनुसार केवल eligible HoF-based address update का रास्ता देखें; सामान्य update में नाम manually न जुड़वाएँ।' : 'Adult parent/spouse details and the C/o address line are not the same thing. If the applicant wants a father/husband name as C/o, check the eligible HoF-based address-update route under UIDAI’s April 2025 memorandum; do not request manual entry in a normal update.')
      : '';

  return <div className="min-h-screen overflow-x-clip bg-[#f4f6fa] text-slate-900">
    <style>{`
      .doc-library-reveal{opacity:0;transform:translate3d(0,34px,0) scale(.985);transition:opacity 1.05s cubic-bezier(.2,.75,.25,1),transform 1.05s cubic-bezier(.2,.75,.25,1);will-change:opacity,transform}
      .doc-library-reveal.is-document-visible{opacity:1;transform:translate3d(0,0,0) scale(1)}
      .doc-library-glow{background-size:220% 220%;animation:doc-library-flow 8s ease-in-out infinite}
      @keyframes doc-library-flow{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
      .doc-library-float{animation:doc-library-float 5.5s ease-in-out infinite}
      .doc-library-grid{background-color:#fffaf3;background-image:linear-gradient(rgba(190,65,55,.075) 1px,transparent 1px),linear-gradient(90deg,rgba(190,65,55,.075) 1px,transparent 1px),linear-gradient(rgba(34,91,120,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(34,91,120,.045) 1px,transparent 1px);background-size:32px 32px,32px 32px,8px 8px,8px 8px}
      @keyframes doc-library-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
      @media(prefers-reduced-motion:reduce){.doc-library-reveal,.doc-library-reveal.is-document-visible,.doc-library-glow,.doc-library-float{opacity:1;transform:none;animation:none;transition:none;will-change:auto}}
    `}</style>
    <header id="document-library-top" className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button type="button" onClick={scrollToLibraryTop} aria-label={hi ? "पेज के ऊपर जाएँ" : "Go to top of page"} className="flex min-w-0 items-center gap-3 rounded-xl text-left outline-offset-4 transition hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-500">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-300/50 bg-gradient-to-br from-amber-300 to-yellow-600 text-lg font-black text-slate-950 shadow-lg">T</span>
          <span className="min-w-0"><span className="block truncate text-xs font-black tracking-[.16em] text-slate-950">TANSHU ONLINE</span><span className="block text-[9px] font-bold tracking-[.14em] text-amber-700">DOCUMENT GUIDANCE LIBRARY</span></span>
        </button>
        <div dir="ltr" className="flex shrink-0 items-center gap-2"><button type="button" onClick={() => { window.location.href = '/' + window.location.search + '#video-learning-center'; }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-bold text-slate-700 transition hover:border-amber-300/60 hover:bg-white/10 sm:text-xs"><ArrowLeft size={14}/>{hi ? 'वीडियो लर्निंग सेंटर पर लौटें' : 'Back to Video Learning Center'}</button><div role="group" aria-label="Choose language" className="inline-flex h-9 w-[104px] min-w-[104px] flex-none items-center rounded-full border border-slate-200 bg-slate-100 p-1 shadow-inner select-none"><button type="button" aria-pressed={hi} onClick={() => setLanguage('hi')} className={`h-full flex-1 rounded-full px-2 text-[10px] font-black transition-colors duration-200 ${hi ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-950'}`}>हिन्दी</button><button type="button" aria-pressed={!hi} onClick={() => setLanguage('en')} className={`h-full flex-1 rounded-full px-2 text-[10px] font-black transition-colors duration-200 ${!hi ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-950'}`}>EN</button></div></div>
      </div>
    </header>

    <main className="relative mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-cyan-500/10 blur-[110px]"/>
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-72 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-[110px]"/>
      <section className="doc-library-reveal doc-library-grid relative overflow-hidden rounded-[2rem] border border-rose-200 p-6 text-center shadow-[0_20px_65px_rgba(36,43,58,.14)] sm:p-10" data-document-reveal>
        <div aria-hidden="true" className="doc-library-glow absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500"/>
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full border border-rose-300/50"/><div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-12 h-56 w-56 rounded-full border border-sky-300/50"/>
        <div className="relative mx-auto max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-300 bg-white/85 px-3 py-1.5 text-[9px] font-extrabold tracking-[.18em] text-rose-700 shadow-sm"><Sparkles size={13}/> TANSHU ONLINE · VERIFIED DOCUMENT LEARNING</div>
          <h1 className="mt-5 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl">{hi ? 'आधार अपडेट के लिए सही दस्तावेज़ समझें' : 'Choose the Right Documents for Aadhaar Updates'}</h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-slate-700 sm:text-base">{hi ? 'अपना अपडेट चुनें, दस्तावेज़ का नमूना देखें और समझें कि उसमें कौन-सी जानकारी जरूरी है। आधिकारिक UIDAI सूची और डाउनलोड लिंक भी यहीं मिलेंगे।' : 'Choose your update type, inspect document samples and understand which details need to match. Official UIDAI references and downloads are available here too.'}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-[10px] font-bold text-slate-800"><span className="rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1.5">✓ {hi ? 'दस्तावेज़ नमूने' : 'Document samples'}</span><span className="rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1.5">✓ {hi ? 'आसान व्याख्या' : 'Simple explanations'}</span><span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-3 py-1.5">✓ UIDAI official links</span></div>
        </div>
      </section>

      <section className="doc-library-reveal relative mt-8" data-document-reveal>
        <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-[9px] font-black tracking-[.2em] text-rose-700">{hi ? 'अपना विषय चुनें' : 'SELECT YOUR TOPIC'}</p><h2 className="mt-1 text-xl font-black text-slate-950 sm:text-2xl">{hi ? 'आप किस प्रकार का अपडेट करना चाहते हैं?' : 'What do you need help updating?'}</h2></div><span className="hidden rounded-full border border-white/10 px-3 py-1 text-[9px] text-slate-400 sm:inline-flex">3 GUIDANCE PATHS</span></div>
        <div className="grid gap-3 md:grid-cols-3">
          {topics.map((topic: DocumentTopic, index: number) => <button key={topic.id} type="button" onClick={() => { setSelectedId(topic.id); window.requestAnimationFrame(() => document.getElementById('document-library-selected-guide')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })); }} className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-500 hover:-translate-y-1.5 ${selected.id===topic.id?'border-amber-400 bg-gradient-to-br from-amber-50 to-rose-50 shadow-[0_8px_28px_rgba(180,83,9,.10)]':'border-slate-200 bg-white shadow-sm hover:border-rose-300 hover:bg-rose-50/50'}`}>
            <div className="flex items-center justify-between"><span className="grid h-9 w-9 place-items-center rounded-xl border border-cyan-200/25 bg-cyan-300/10 text-cyan-200"><FileText size={17}/></span><span className="text-[9px] font-black tracking-widest text-slate-500">0{index+1}</span></div>
            <h3 className="mt-4 text-sm font-extrabold leading-6 text-slate-900">{titleOf(topic)}</h3>
            <p className="mt-2 line-clamp-3 text-[11px] leading-5 text-slate-600">{hi ? (topic.hindiDescription || topic.description) : topic.description}</p>
            <div className="mt-4 flex items-center gap-2 text-[10px] font-extrabold text-rose-700">{hi ? 'गाइड खोलें' : 'Open guidance'} <ArrowUpRight size={13} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"/></div>
          </button>)}
        </div>
      </section>

      <section id="document-library-selected-guide" className="doc-library-reveal relative mt-10 scroll-mt-24 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-gradient-to-r from-white via-amber-50 to-rose-50 shadow-sm p-5 sm:p-7" data-document-reveal>
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[9px] font-black tracking-[.2em] text-rose-700">{hi ? 'आपकी चुनी हुई गाइड' : 'YOUR SELECTED GUIDE'}</p><h2 className="mt-1 text-2xl font-black text-slate-950 sm:text-3xl">{titleOf(selected)}</h2></div><span className="rounded-full border border-emerald-300/30 bg-emerald-300/10 px-3 py-1.5 text-[9px] font-extrabold text-emerald-200"><ShieldCheck size={12} className="mr-1 inline"/> UIDAI-REFERENCED</span></div>
        {introOf(selected) && <p className="mt-4 max-w-4xl whitespace-pre-line text-sm leading-7 text-slate-700">{introOf(selected)}</p>}
        {officialNote && <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-6 text-amber-950"><strong className="font-black">{hi?'UIDAI का जरूरी नियम:':'Important UIDAI rule:'}</strong> {officialNote} <a href={UIDAI_CARE_OF_RULE_URL} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-center gap-1 font-extrabold underline underline-offset-2">{hi?'UIDAI memorandum की प्रति देखें (बाहरी होस्ट)':'View UIDAI memorandum copy (externally hosted)'} <ExternalLink size={11}/></a></div>}
        {selected.officialUrl && <a href={selected.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-cyan-800 underline underline-offset-4">{hi?'इस विषय का आधिकारिक स्रोत खोलें':'Open official reference for this topic'} <ExternalLink size={12}/></a>}
      </section>

      <section className="mt-8 space-y-7">
        {documents.length ? documents.map((doc: DocumentSample, index: number) => <article key={doc.id} data-document-reveal className={doc.id === 'poa-reject-list' ? 'doc-library-reveal grid items-center gap-5 rounded-[1.65rem] border border-rose-300 bg-gradient-to-br from-rose-50 via-white to-red-50 p-4 shadow-lg shadow-rose-900/10 sm:gap-8 sm:p-6 lg:grid-cols-2' : 'doc-library-reveal grid items-center gap-5 rounded-[1.65rem] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-900/5 sm:gap-8 sm:p-6 lg:grid-cols-2'}>
          <div className={`mx-auto w-full max-w-[390px] ${index%2===1?'lg:order-2':''}`}>
            <div className={doc.id === 'poa-reject-list' ? 'doc-library-float relative mx-auto aspect-[210/297] w-full overflow-hidden rounded-[1.1rem] border-[7px] border-rose-200 bg-white shadow-[0_22px_55px_rgba(0,0,0,.4)] ring-2 ring-rose-100 sm:border-[10px]' : 'doc-library-float relative mx-auto aspect-[210/297] w-full overflow-hidden rounded-[1.1rem] border-[7px] border-white bg-white shadow-[0_22px_55px_rgba(0,0,0,.4)] sm:border-[10px]'}>
              {doc.imageUrl ? <img src={resolveDocumentImageUrl(doc.imageUrl)} alt={docTitleOf(doc) || 'A4 document sample'} loading="lazy" className="h-full w-full object-contain"/> : <div className="flex h-full flex-col items-center justify-center gap-4 bg-gradient-to-b from-slate-50 to-slate-200 p-6 text-center text-slate-500"><FileImage size={48} strokeWidth={1.2}/><span className="text-xs font-black tracking-widest">A4 DOCUMENT SAMPLE</span><span className="text-[10px]">{hi ? 'इस जगह आपकी चुनी हुई डॉक्यूमेंट फोटो दिखाई जाएगी' : 'Your selected document sample photo will appear here'}</span></div>}
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/85 px-3 py-1 text-[8px] font-black tracking-widest text-slate-950">TANSHU ONLINE · SAMPLE</span>
            </div>
          </div>
          <div className={`min-w-0 py-2 ${index%2===1?'lg:order-1':''}`}>
            <span className={doc.id === 'poa-reject-list' ? 'inline-flex rounded-full border border-rose-300 bg-rose-100 px-3 py-1 text-[9px] font-black tracking-widest text-rose-800' : 'inline-flex rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-[9px] font-black tracking-widest text-amber-800'}>{doc.id === 'poa-reject-list' ? (hi ? 'लाल चेतावनी · 14' : 'RED ALERT · 14') : (hi ? 'दस्तावेज़' : 'DOCUMENT') + ' 0' + (index+1)}</span>
            <h3 className={doc.id === 'poa-reject-list' ? 'mt-4 text-xl font-black leading-tight text-rose-950 sm:text-2xl' : 'mt-4 text-xl font-black leading-tight text-slate-950 sm:text-2xl'}>{docTitleOf(doc) || (hi?'दस्तावेज़ का नाम यहाँ आएगा':'Document title will appear here')}</h3>
            {doc.id === 'poa-reject-list' && <div className="mt-4 flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-100 px-4 py-3 text-rose-950"><AlertTriangle size={22} className="mt-0.5 shrink-0 text-rose-700"/><div><p className="text-sm font-black">{hi?'सावधान! इन दस्तावेज़ों को Address Proof के रूप में न लगाएँ':'STOP! Do not submit these as Address Proof'}</p><p className="mt-1 text-[11px] font-semibold leading-5">{hi?'गलत PoA देने पर आपका Aadhaar Address Update अनुरोध रिजेक्ट हो सकता है।':'An invalid PoA can lead to rejection of your Aadhaar address update request.'}</p></div></div>}<p className={doc.id === 'poa-reject-list' ? 'mt-4 whitespace-pre-line text-sm leading-7 text-rose-950' : 'mt-4 whitespace-pre-line text-sm leading-7 text-slate-700'}>{textOf(doc) || (hi?'इस जगह आपके बताए अनुसार दस्तावेज़ की पूरी जानकारी दिखाई जाएगी।':'Your detailed explanation will appear here exactly as provided by you.')}</p>
            {doc.officialUrl && <a href={doc.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-xl border border-cyan-300 bg-cyan-50 px-4 py-2.5 text-[10px] font-extrabold text-cyan-900 transition hover:bg-cyan-300/20"><ExternalLink size={14}/>{hi?'आधिकारिक स्रोत खोलें':'Open official source'}</a>}
          </div>
        </article>) : <div data-document-reveal className="doc-library-reveal rounded-2xl border border-dashed border-amber-300/30 bg-amber-300/[.04] p-8 text-center"><BookOpen size={32} className="mx-auto text-amber-200"/><h3 className="mt-3 text-lg font-black text-slate-950">{hi?'दस्तावेज़ की जानकारी तैयार की जा रही है':'Document guidance is being prepared'}</h3><p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-slate-600">{hi?'इस विषय के दस्तावेज़ों के नमूने और आपकी विस्तृत व्याख्या जल्द यहाँ दिखाई जाएगी।':'Document samples and your detailed explanations for this topic will appear here once added in Admin Media Studio.'}</p></div>}
      </section>


      <section data-document-reveal className="doc-library-reveal mt-10 rounded-[1.6rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <p className="text-[9px] font-black tracking-[.2em] text-rose-700">{hi?'आवेदन करने का तरीका':'HOW TO APPLY'}</p>
        <h2 className="mt-2 text-xl font-black text-slate-950 sm:text-2xl">{hi?'एड्रेस अपडेट करने की पूरी प्रक्रिया':'Step-by-step Aadhaar Address Update Process'}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-cyan-200 bg-cyan-50/70 p-4">
            <span className="text-[10px] font-black tracking-widest text-cyan-800">01 · ONLINE</span>
            <h3 className="mt-2 text-base font-black text-slate-950">{hi?'MyAadhaar पोर्टल से':'Using the MyAadhaar Portal'}</h3>
            <p className="mt-2 whitespace-pre-line text-xs leading-6 text-slate-700">{hi?'1. सुनिश्चित करें कि आपका मोबाइल नंबर Aadhaar में रजिस्टर्ड है।\n2. आधिकारिक MyAadhaar पोर्टल खोलें और Aadhaar नंबर व OTP से लॉगिन करें।\n3. Address Update सेवा चुनें और नया पता दस्तावेज़ के अनुसार भरें।\n4. मांगे जाने पर मूल दस्तावेज़ की साफ़ रंगीन PDF/JPEG कॉपी अपलोड करें। कुछ दस्तावेज़ों के एक से अधिक पेज जरूरी हो सकते हैं।\n5. English और स्थानीय भाषा में दिख रहे पते का preview ध्यान से जाँचें।\n6. स्क्रीन पर दिखाए गए निर्देशों के अनुसार अनुरोध सबमिट करें और SRN/acknowledgement सुरक्षित रखें।':'1. Make sure your mobile number is registered with Aadhaar.\n2. Open the official MyAadhaar portal and sign in using your Aadhaar number and OTP.\n3. Choose Address Update and enter the new address exactly from your supporting document.\n4. Upload a clear colour PDF/JPEG image of the original document when prompted. Some document types may require more than one page.\n5. Carefully review the address preview in English and the selected regional language.\n6. Submit as instructed on the portal and save the SRN/acknowledgement.'}</p>
            <a href="https://myaadhaar.uidai.gov.in/" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-cyan-900 underline underline-offset-4">{hi?'आधिकारिक MyAadhaar खोलें':'Open official MyAadhaar'} <ExternalLink size={12}/></a>
          </article>
          <article className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
            <span className="text-[10px] font-black tracking-widest text-amber-800">02 · ENROLMENT CENTRE</span>
            <h3 className="mt-2 text-base font-black text-slate-950">{hi?'Aadhaar Centre पर जाकर':'At an Aadhaar Enrolment Centre'}</h3>
            <p className="mt-2 whitespace-pre-line text-xs leading-6 text-slate-700">{hi?'1. UIDAI के आधिकारिक Centre Locator से नजदीकी ऐसा केंद्र खोजें जहाँ update सेवा उपलब्ध हो।\n2. अपना Aadhaar और PoA दस्तावेज़ का original साथ ले जाएँ।\n3. ऑपरेटर से Address Update का अनुरोध करें और दस्तावेज़ सत्यापन के लिए दें।\n4. स्क्रीन पर दर्ज नया पता ध्यान से पढ़ें; गलत spelling, मकान नंबर या PIN Code हो तो सबमिट से पहले सुधार करवाएँ।\n5. लागू शुल्क केंद्र पर प्रदर्शित दर के अनुसार दें और acknowledgement slip/URN सुरक्षित रखें। मूल दस्तावेज़ वापस लें।':'1. Use UIDAI’s official Centre Locator to find a centre that offers update services.\n2. Carry your Aadhaar and the original PoA document.\n3. Request an Address Update and present the document for verification.\n4. Read the address entered by the operator carefully. Correct spelling, house number or PIN Code errors before submission.\n5. Pay the applicable fee displayed at the centre and keep the acknowledgement slip/URN. Collect your original document back.'}</p>
            <a href="https://bhuvan-app3.nrsc.gov.in/aadhaar/" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-amber-900 underline underline-offset-4">{hi?'नजदीकी Aadhaar Centre खोजें':'Find an Aadhaar Centre'} <ExternalLink size={12}/></a>
          </article>
        </div>
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4">
          <h3 className="text-sm font-black text-rose-900">{hi?'रिक्वेस्ट रिजेक्ट होने के आम कारण':'Common reasons an address update request may be rejected'}</h3>
          <p className="mt-2 whitespace-pre-line text-xs leading-6 text-rose-950">{hi?'• दस्तावेज़ UIDAI की वर्तमान PoA सूची में न होना।\n• दस्तावेज़ आवेदक के बजाय किसी दूसरे व्यक्ति के नाम पर होना।\n• फॉर्म में भरा पता दस्तावेज़ के पते से मेल न खाना।\n• फोटो/स्कैन धुंधला, कटा हुआ, काला-सफेद या जरूरी पेज के बिना होना।\n• दस्तावेज़ की वैधता या समय-सीमा पूरी न होना।':'• The document is not listed as an accepted PoA in the current UIDAI list.\n• The document is issued in someone else’s name instead of the applicant.\n• The address entered in the form does not match the document.\n• The scan/photo is unclear, cropped, black-and-white or missing a required page.\n• The document is expired or outside the specified time limit.'}</p>
          <p className="mt-3 text-[10px] font-bold leading-5 text-rose-800">{hi?'अनुरोध सबमिट होने का मतलब अपडेट मंजूर होना नहीं है। UIDAI दस्तावेज़ और जानकारी का सत्यापन करने के बाद ही निर्णय लेता है।':'Submitting a request does not guarantee approval. UIDAI verifies the document and information before deciding the request.'}</p>
        </div>
      </section>

      <section data-document-reveal className="doc-library-reveal mt-10 rounded-[1.6rem] border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-5 shadow-sm sm:p-7">
        <div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-300/30 bg-amber-300/10 text-amber-200"><BadgeCheck size={20}/></div><div><h2 className="text-lg font-black text-slate-950">{hi?'UIDAI की आधिकारिक दस्तावेज़ सूची':'Official UIDAI Supporting Document List'}</h2><p className="mt-2 text-xs leading-6 text-slate-600">{hi?'आधिकारिक सूची में PoA, PoI और PoR अलग-अलग श्रेणियाँ हैं। किसी दस्तावेज़ को चुनने से पहले संबंधित कॉलम और शर्तें जरूर जाँचें।':'UIDAI separates Proof of Address (PoA), Proof of Identity (PoI) and Proof of Relationship (PoR). Check the applicable column and conditions before selecting a document.'}</p></div></div>
        <div className="mt-5 flex flex-wrap gap-3"><a href={UIDAI_DOCUMENT_PDF_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-amber-300 px-4 py-3 text-[10px] font-black text-slate-950 transition hover:bg-amber-200"><Download size={15}/>{hi?'UIDAI PDF डाउनलोड करें':'Download UIDAI PDF'}</a><a href={UIDAI_DOCUMENTS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[10px] font-bold text-slate-800 transition hover:border-cyan-300/50"><ExternalLink size={14}/>{hi?'UIDAI आधिकारिक दस्तावेज़ पेज':'UIDAI Official Documents Page'}</a><a href={MY_AADHAAR_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[10px] font-bold text-slate-800 transition hover:border-cyan-300/50"><ArrowUpRight size={14}/>{hi?'My Aadhaar पोर्टल':'My Aadhaar Portal'}</a></div>
        <p className="mt-4 text-[10px] leading-5 text-amber-100/80">{hi?'ध्यान दें: UIDAI की स्वीकृति संबंधित नियमों, सही दस्तावेज़, स्पष्ट स्कैन और सत्यापन पर निर्भर करती है। यह गाइड स्वीकृति की गारंटी नहीं देती।':'Important: UIDAI acceptance depends on the applicable rules, correct document, clear scan and verification. This guide does not guarantee approval.'}</p>
      </section>

      {relatedVideos.length > 0 && (
        <section data-document-reveal className="doc-library-reveal mt-10 overflow-hidden rounded-[1.7rem] border border-amber-300/30 bg-gradient-to-br from-[#080f25] via-[#121c3b] to-[#24143d] p-5 shadow-[0_18px_55px_rgba(15,23,42,.22)] sm:p-7">
          <div aria-hidden="true" className="pointer-events-none absolute" />
          <div className="relative">
            <div className="text-[9px] font-black uppercase tracking-[.2em] text-amber-300">{hi ? 'TANSHU ONLINE · लाइव प्रैक्टिकल ट्रेनिंग' : 'TANSHU ONLINE · LIVE PRACTICAL TRAINING'}</div>
            <h2 className="mt-2 text-xl font-black leading-tight text-white sm:text-2xl">{hi ? 'अब पूरी प्रक्रिया वीडियो में देखकर सीखें' : 'See the Complete Process in a Practical Video'}</h2>
            <p className="mt-2 max-w-3xl text-xs leading-6 text-slate-300 sm:text-sm">
              {hi
                ? 'डॉक्यूमेंट की जानकारी पढ़ने के बाद, UIDAI पोर्टल पर लाइव आवेदन, जरूरी दस्तावेज़ों की सूची और वास्तविक प्रैक्टिकल उदाहरण देखकर प्रक्रिया को और अच्छी तरह समझें। नीचे अपना वीडियो चुनें।'
                : 'After reading the document guidance, see the live application flow, supporting-document list and practical examples on screen. Choose the video that helps you understand the process step by step.'}
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[9px] font-bold text-cyan-100">
              <span className="rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1.5">{hi ? 'लाइव आवेदन डेमो' : 'Live application demo'}</span>
              <span className="rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1.5">{hi ? 'डॉक्यूमेंट लिस्ट व प्रूफ' : 'Document list & proof'}</span>
              <span className="rounded-full border border-fuchsia-300/25 bg-fuchsia-300/10 px-3 py-1.5">{hi ? 'स्टेप-बाय-स्टेप गाइड' : 'Step-by-step guidance'}</span>
            </div>
            <div className={`mt-6 grid items-stretch gap-4 ${relatedVideos.length > 1 ? 'sm:grid-cols-2' : 'sm:grid-cols-1'}`}>
              {relatedVideos.map(video => {
                const displayTitle = hi && video.hindiTitle ? video.hindiTitle : video.title;
                const price = Number(video.price || 0);
                const originalPrice = Number((video as any).originalPrice || 0);
                const discountPercent = originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0;
                const description = hi
                  ? ((video as any).hindiDescription || (video as any).aboutHi || video.description)
                  : ((video as any).aboutEn || video.description);
                return (
                  <button key={video.id} type="button" onClick={() => onSelectVideo(video)} aria-label={`${displayTitle} — ₹${price}, ${hi ? 'विवरण देखें और खरीदें' : 'View details and buy'}`} className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-amber-200/70 bg-gradient-to-b from-white to-slate-50 text-left shadow-lg shadow-black/20 transition-all duration-500 hover:-translate-y-1.5 hover:border-amber-400 hover:shadow-2xl hover:shadow-amber-950/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300">
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                      <img src={video.thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=640&q=80'} alt={displayTitle} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"/>
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/5 to-black/20"/>
                      <span className="absolute left-2 top-2 rounded-md border border-amber-200/40 bg-slate-950/85 px-2 py-1 text-[8px] font-black tracking-wider text-amber-200">PREMIUM</span>
                      {video.duration && <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded bg-black/80 px-2 py-1 text-[10px] font-mono font-semibold text-white"><Clock className="h-3 w-3 text-slate-300"/>{video.duration}</span>}
                      <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity group-hover:opacity-100"><span className="grid h-11 w-11 place-items-center rounded-full border border-white/80 bg-slate-950/70 text-white shadow-xl backdrop-blur-sm"><Play className="ml-0.5 h-4 w-4 fill-current"/></span></span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="mb-2 flex items-center justify-between gap-2 text-[9px] font-semibold text-slate-500"><span className="truncate">{video.instructor || 'Tanshu Online'}</span><span>{hi ? 'प्रैक्टिकल वीडियो' : 'PRACTICAL VIDEO'}</span></div>
                      <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-slate-950 transition-colors group-hover:text-blue-700">{displayTitle}</h3>
                      {description && <p className="mt-2 line-clamp-3 text-[10px] leading-relaxed text-slate-600">{description}</p>}
                      <div className="mt-auto pt-4">
                        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
                          <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-black text-amber-900">₹{price} INR</span>
                          {originalPrice > price && <span className="text-[10px] text-slate-400 line-through">₹{originalPrice}</span>}
                          {discountPercent > 0 && <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[9px] font-extrabold text-emerald-700">{discountPercent}% OFF</span>}
                        </div>
                        <span className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8f1d37] via-[#a92b43] to-[#bd842b] px-4 py-3 text-xs font-extrabold text-white shadow-md transition-all duration-300 group-hover:shadow-lg">
                          <Lock className="h-3.5 w-3.5 text-amber-300"/>
                          {hi ? 'वीडियो देखें / खरीदें' : 'View Details / Buy Now'}
                          <ArrowUpRight className="h-3.5 w-3.5"/>
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section data-document-reveal className="doc-library-reveal mt-8 flex flex-col items-start justify-between gap-4 rounded-[1.5rem] border border-emerald-300/25 bg-gradient-to-r from-emerald-950/50 to-slate-900 p-5 sm:flex-row sm:items-center sm:p-6">
        <div><p className="text-[9px] font-black tracking-[.2em] text-emerald-300">NEED HELP?</p><h2 className="mt-1 text-lg font-black text-slate-950">{hi?'दस्तावेज़ को लेकर कोई सवाल है?':'Need help understanding a document?'}</h2><p className="mt-1 text-xs text-slate-300">{hi?'Tanshu Online से WhatsApp पर संपर्क करें।':'Contact Tanshu Online on WhatsApp for guidance.'}</p></div>
        <a href="https://wa.me/919360714846?text=Namaste%20Tanshu%20Online%2C%20mujhe%20Aadhaar%20document%20guidance%20chahiye." target="_blank" rel="noopener noreferrer" className="group inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#20c96b] px-5 py-3 text-xs font-black text-slate-950 shadow-lg shadow-emerald-950/30 transition hover:-translate-y-1 hover:bg-[#39df80]"><MessageCircle size={18}/>{hi?'WhatsApp पर संपर्क करें':'Contact on WhatsApp'}<ArrowUpRight size={14} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"/></a>
      </section>
    </main>
    <button type="button" onClick={showScrollTop ? scrollToLibraryTop : scrollToLibraryBottom} aria-label={showScrollTop ? (hi ? "ऊपर जाएँ" : "Go to top") : (hi ? "नीचे जाएँ" : "Go to bottom")} className="fixed bottom-5 right-4 z-50 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-slate-950 px-4 py-3 text-xs font-extrabold text-white shadow-[0_10px_30px_rgba(15,23,42,.28)] transition hover:-translate-y-0.5 hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 sm:bottom-7 sm:right-7">
      {showScrollTop ? <ArrowUp size={16}/> : <ArrowDown size={16}/>}
      <span>{showScrollTop ? (hi ? "ऊपर जाएँ" : "Back to top") : (hi ? "नीचे जाएँ" : "Go to bottom")}</span>
    </button>
    <footer id="document-library-bottom" className="scroll-mt-24 border-t border-slate-200 bg-white px-4 py-6 text-center text-[9px] text-slate-500">© TANSHU ONLINE · DOCUMENT GUIDANCE LIBRARY · Always verify the latest rules on UIDAI.</footer>
  </div>;
};

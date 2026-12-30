import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, ArrowUpRight, BookOpen, CheckCircle2, Clock, ExternalLink, FileText, LockKeyhole, MessageCircle, Play, ShieldCheck, Sparkles } from 'lucide-react';
import { VideoGuide } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { DEFAULT_DOCUMENT_TOPICS } from './documentLibraryDefaults';
import { DocumentGuideCheckoutModal } from './DocumentGuideCheckoutModal';

type GuideId = 'address-update' | 'father-name-update' | 'co-update';
type PublicTopic = { id: GuideId; title: string; hindiTitle: string; description: string; hindiDescription: string; intro?: string; hindiIntro?: string; officialUrl?: string; enabled: boolean };
type PrivateDocument = { id: string; title: string; hindiTitle: string; description: string; hindiDescription: string; imageUrl?: string; officialUrl?: string };
type PrivateGuide = PublicTopic & { documents: PrivateDocument[] };
type Props = { videos: VideoGuide[]; onSelectVideo: (video: VideoGuide, topicId: string) => void };
const GUIDE_PRICES: Record<GuideId, number> = { 'address-update': 29, 'father-name-update': 49, 'co-update': 99 };
const PRACTICAL_VIDEO_IDS: Record<GuideId, string[]> = { 'address-update': ['video_1793562264012', 'video_1796641398903'], 'father-name-update': ['video_1793562264012', 'video_1796641398903'], 'co-update': ['video_1796640844593', 'video_1796639402468'] };

const resolveDocumentImageUrl = (raw?: string) => {
  if (!raw) return '';
  try { const url = new URL(raw); if (url.hostname === 'drive.google.com' || url.hostname === 'docs.google.com') { const id = url.pathname.split('/').filter(Boolean)[2] || url.searchParams.get('id'); if (id) return 'https://drive.google.com/uc?export=view&id=' + encodeURIComponent(id); } } catch {}
  return raw;
};

export const DocumentLibraryRoute: React.FC<Props> = ({ videos, onSelectVideo }) => {
  const { isHindi, setLanguage } = useLanguage();
  const [selectedId, setSelectedId] = useState<GuideId>(() => {
    const requested = new URLSearchParams(window.location.search).get('topic');
    return requested === 'father-name-update' || requested === 'co-update' ? requested : 'address-update';
  });
  const [unlockedGuide, setUnlockedGuide] = useState<PrivateGuide | null>(null);
  const [loadingGuide, setLoadingGuide] = useState(false);
  const returnedFromPayment = new URLSearchParams(window.location.search).has('document_guide_order_id');
  const [checkoutOpen, setCheckoutOpen] = useState(returnedFromPayment);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const hi = isHindi;
  const topics = DEFAULT_DOCUMENT_TOPICS.filter(topic => topic.enabled) as PublicTopic[];
  const selected = topics.find(topic => topic.id === selectedId) || topics[0] || (DEFAULT_DOCUMENT_TOPICS[0] as PublicTopic);
  const titleOf = (topic: PublicTopic) => hi ? topic.hindiTitle : topic.title;
  const introOf = (topic: PublicTopic) => hi ? (topic.hindiIntro || topic.hindiDescription) : (topic.intro || topic.description);
  const isUnlocked = unlockedGuide?.id === selectedId;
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
    const update = () => setShowScrollTop(window.scrollY > 240);
    update(); window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, []);
  const scrollToBottom = () => document.getElementById('document-library-bottom')?.scrollIntoView({ behavior: 'smooth', block: 'end' });

  return <div className="min-h-screen overflow-x-clip bg-[#f4f6fa] text-slate-900">
    <style>{`
      .doc-library-reveal{animation:doc-guide-rise .65s ease both}
      @keyframes doc-guide-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
      @media(prefers-reduced-motion:reduce){.doc-library-reveal{animation:none}}
    `}</style>
    <header id="document-library-top" className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button type="button" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} className="flex min-w-0 items-center gap-3 text-left"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-300/50 bg-gradient-to-br from-amber-300 to-yellow-600 text-lg font-black text-slate-950">T</span><span><span className="block text-xs font-black tracking-[.16em]">TANSHU ONLINE</span><span className="block text-[9px] font-bold tracking-[.14em] text-amber-700">DOCUMENT GUIDANCE LIBRARY</span></span></button>
        <div className="flex items-center gap-2"><button type="button" onClick={()=>{window.location.href='/' + window.location.search + '#video-learning-center';}} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-bold text-slate-700 sm:text-xs"><ArrowLeft size={14}/>{hi?'वीडियो लर्निंग सेंटर':'Back to Video Learning Center'}</button><div className="inline-flex h-9 items-center rounded-full border border-slate-200 bg-slate-100 p-1"><button type="button" onClick={()=>setLanguage('hi')} className={`rounded-full px-2.5 py-1 text-[10px] font-black ${hi?'bg-rose-600 text-white':'text-slate-600'}`}>हिन्दी</button><button type="button" onClick={()=>setLanguage('en')} className={`rounded-full px-2.5 py-1 text-[10px] font-black ${!hi?'bg-rose-600 text-white':'text-slate-600'}`}>EN</button></div></div>
      </div>
    </header>

    <main className="relative mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
      <section className="doc-library-reveal doc-library-grid relative overflow-hidden rounded-[2rem] border border-rose-200 bg-[#fffaf3] p-6 text-center shadow-[0_20px_65px_rgba(36,43,58,.14)] sm:p-10">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500"/>
        <div className="relative mx-auto max-w-4xl"><div className="inline-flex items-center gap-2 rounded-full border border-rose-300 bg-white px-3 py-1.5 text-[9px] font-extrabold tracking-[.18em] text-rose-700"><Sparkles size={13}/> TANSHU ONLINE · DOCUMENT LEARNING</div>
          <h1 className="mt-5 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl">{hi?'आधार अपडेट के लिए सही दस्तावेज़ समझें':'Choose the right documents for Aadhaar update.'}</h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-slate-700 sm:text-base">{hi?'अपना विषय चुनें। हर गाइड की शुरुआती जानकारी मुफ्त देखें और पूरी दस्तावेज़-वार व्याख्या एक बार भुगतान करके हमेशा के लिए खोलें।':'Choose a topic. Preview the introduction for free, then unlock the complete document-wise guidance with a one-time lifetime purchase.'}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-[10px] font-bold text-slate-800"><span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1.5">✓ {hi?'शुरुआती जानकारी मुफ्त':'Free preview'}</span><span className="rounded-full border border-cyan-300 bg-cyan-50 px-3 py-1.5">✓ {hi?'एक बार भुगतान':'One-time payment'}</span><span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5">✓ {hi?'लाइफटाइम एक्सेस':'Lifetime access'}</span></div>
        </div>
      </section>

      <section className="doc-library-reveal relative mt-8">
        <div className="mb-4"><p className="text-[9px] font-black tracking-[.2em] text-rose-700">{hi?'अपना विषय चुनें':'SELECT YOUR TOPIC'}</p><h2 className="mt-1 text-xl font-black text-slate-950 sm:text-2xl">{hi?'आप किस प्रकार का अपडेट करना चाहते हैं?':'What do you need help updating?'}</h2></div>
        <div className="grid gap-3 md:grid-cols-3">
          {topics.map((topic,index)=> <button key={topic.id} type="button" onClick={()=>{setSelectedId(topic.id);setUnlockedGuide(null);window.requestAnimationFrame(()=>document.getElementById('document-library-selected-guide')?.scrollIntoView({behavior:'smooth',block:'start'}));}} className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition hover:-translate-y-1.5 ${selectedId===topic.id?'border-amber-400 bg-gradient-to-br from-amber-50 to-rose-50 shadow-lg':'border-slate-200 bg-white shadow-sm hover:border-rose-300'}`}>
            <div className="flex items-center justify-between"><span className="grid h-9 w-9 place-items-center rounded-xl border border-cyan-200 bg-cyan-50 text-cyan-800"><FileText size={17}/></span><span className="text-[9px] font-black tracking-widest text-slate-500">0{index+1}</span></div>
            <h3 className="mt-4 text-sm font-extrabold leading-6 text-slate-900">{titleOf(topic)}</h3><p className="mt-2 line-clamp-3 text-[11px] leading-5 text-slate-600">{hi?topic.hindiDescription:topic.description}</p>
            <div className="mt-4 flex items-center justify-between text-[10px] font-extrabold text-rose-700"><span>{hi?'गाइड देखें':'View guide'}</span><span>₹{GUIDE_PRICES[topic.id]} <ArrowUpRight size={13} className="inline"/></span></div>
          </button>)}
        </div>
      </section>

      <section id="document-library-selected-guide" className="doc-library-reveal relative mt-10 scroll-mt-24 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-gradient-to-r from-white via-amber-50 to-rose-50 p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[9px] font-black tracking-[.2em] text-rose-700">{hi?'आपकी चुनी हुई गाइड':'YOUR SELECTED GUIDE'}</p><h2 className="mt-1 text-2xl font-black text-slate-950 sm:text-3xl">{titleOf(selected)}</h2></div><span className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-[9px] font-extrabold text-emerald-800"><ShieldCheck size={12} className="mr-1 inline"/> UIDAI REFERENCES</span></div>
        <p className="mt-4 max-w-4xl whitespace-pre-line text-sm leading-7 text-slate-700">{introOf(selected)}</p>
        <a href={selected.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-cyan-800 underline underline-offset-4">{hi?'UIDAI का आधिकारिक स्रोत खोलें':'Open official UIDAI reference'} <ExternalLink size={12}/></a>

        {isUnlocked ? <div className="mt-6 rounded-2xl border border-emerald-200 bg-white p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2 text-sm font-black text-emerald-800"><CheckCircle2 size={18}/> {hi?'आपकी पूरी गाइड खुल गई है':'Your full guide is unlocked'}</div><span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-800">{hi?'लाइफटाइम एक्सेस':'Lifetime access'}</span></div>
          {(hi ? unlockedGuide.hindiIntro : unlockedGuide.intro) && <div className="mb-5 rounded-xl border border-cyan-200 bg-cyan-50/60 p-4"><h3 className="text-sm font-black text-slate-900">{hi?'पूरी गाइड और जरूरी नियम':'Complete guide and important rules'}</h3><p className="mt-2 whitespace-pre-line text-xs leading-7 text-slate-700">{hi ? unlockedGuide.hindiIntro : unlockedGuide.intro}</p></div>}
          {unlockedGuide.documents?.map((doc,index)=><article key={doc.id} className="grid gap-5 border-t border-slate-200 py-6 lg:grid-cols-2">
            <div className={`mx-auto w-full max-w-[390px] ${index%2?'lg:order-2':''}`}><div className="relative aspect-[210/297] overflow-hidden rounded-xl border-8 border-white bg-slate-100 shadow-xl">{doc.imageUrl?<img src={resolveDocumentImageUrl(doc.imageUrl)} alt={hi?doc.hindiTitle:doc.title} loading="lazy" className="h-full w-full object-contain"/>:<div className="grid h-full place-items-center p-6 text-center text-xs font-bold text-slate-400"><BookOpen size={40}/><span>A4 DOCUMENT SAMPLE</span></div>}</div></div>
            <div className={`min-w-0 py-2 ${index%2?'lg:order-1':''}`}><span className="text-[9px] font-black tracking-widest text-amber-700">{hi?'दस्तावेज़':'DOCUMENT'} 0{index+1}</span><h3 className="mt-3 text-xl font-black leading-tight text-slate-950">{hi?doc.hindiTitle:doc.title}</h3><p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-700">{hi?doc.hindiDescription:doc.description}</p>{doc.officialUrl&&<a href={doc.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-cyan-800 underline"><ExternalLink size={13}/>{hi?'आधिकारिक स्रोत खोलें':'Open official source'}</a>}</div>
          </article>)}
        </div> : <div className="mt-6 rounded-2xl border border-amber-300 bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950 p-5 text-white shadow-lg sm:p-6">
          <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-300 text-slate-950"><LockKeyhole size={19}/></span><div><h3 className="text-lg font-black">{hi?'पूरी गाइड भुगतान के बाद उपलब्ध होगी':'Unlock the complete document-wise guide'}</h3><p className="mt-2 text-xs leading-6 text-slate-200">{hi?'ऊपर गाइड का परिचय और UIDAI लिंक मुफ्त हैं। पूरी दस्तावेज़ सूची, हर दस्तावेज़ की विस्तृत व्याख्या और जरूरी सावधानियाँ देखने के लिए एक बार भुगतान करें।':'The introduction and official UIDAI link above are free. A one-time payment unlocks the full document list, detailed explanations and important checks for this guide.'}</p><div className="mt-3 text-2xl font-black text-amber-300">₹{GUIDE_PRICES[selectedId]} <span className="text-xs font-semibold text-slate-300">{hi?'एक बार · हमेशा के लिए':'one-time · lifetime access'}</span></div></div></div>
          <button type="button" onClick={()=>setCheckoutOpen(true)} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-yellow-400 px-5 py-3 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-105 sm:w-auto"><LockKeyhole size={16}/>{hi?'पूरी गाइड अनलॉक करें':'Unlock Full Guide'} · ₹{GUIDE_PRICES[selectedId]}</button>
          <p className="mt-3 text-[10px] leading-5 text-slate-300">{hi?'सफल payment के बाद branded PDF receipt मिलेगी। पहले खरीदी गई गाइड के लिए Restore Payment इस्तेमाल करें।':'A branded PDF receipt is issued after verified payment. Use Restore Payment if you already purchased this guide.'}</p>
        </div>}
        {loadingGuide && <p className="mt-4 text-xs font-semibold text-slate-500">{hi?'खरीद की जाँच हो रही है…':'Checking your existing access…'}</p>}
      </section>

      {relatedVideos.length>0 && <section className="doc-library-reveal mt-8 overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-[#0c1428] via-[#17213b] to-[#21152f] p-4 shadow-xl sm:p-6">
        <div className="mb-4 border-b border-white/10 pb-3"><p className="mb-1 text-[9px] font-black tracking-[.2em] text-amber-300">TANSHU ONLINE · PRACTICAL VIDEO LEARNING</p><h2 className="text-lg font-black text-amber-100 sm:text-xl">{hi?'पूरी प्रक्रिया प्रैक्टिकल वीडियो में देखें':'Learn the Complete Process with Practical Videos'}</h2></div>
        <div className={`grid gap-4 ${relatedVideos.length>1?'sm:grid-cols-2':''}`}>{relatedVideos.map((video,index)=>{const displayTitle=hi&&video.hindiTitle?video.hindiTitle:video.title;const price=Number(video.price||0);const original=Number((video as any).originalPrice||0);return <article key={video.id} className="rounded-2xl border border-amber-100/20 bg-slate-900/60 p-3.5"><div className="relative aspect-video overflow-hidden rounded-xl bg-slate-950"><img src={video.thumbnailUrl||'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=960&q=80'} alt={displayTitle} className="h-full w-full object-cover"/><span className="absolute inset-0 grid place-items-center"><span className="grid h-11 w-11 place-items-center rounded-full border border-white/70 bg-slate-950/65"><Play className="h-5 w-5 fill-current text-white"/></span></span><span className="absolute bottom-2 right-2 rounded-md bg-black/85 px-2 py-1 text-[10px] font-mono text-white"><Clock className="mr-1 inline h-3 w-3"/>{video.duration||'Video'}</span></div><h3 className="mt-3 text-base font-black text-amber-200">{displayTitle}</h3><div className="mt-3 flex items-center gap-2"><span className="text-xl font-black text-amber-200">₹{price}</span>{original>price&&<span className="text-xs text-slate-400 line-through">₹{original}</span>}</div><button type="button" onClick={()=>onSelectVideo(video,selectedId)} className="mt-3 w-full rounded-lg border border-amber-200/40 bg-amber-200/10 px-3 py-3 text-xs font-black text-amber-100">{hi?'वीडियो विवरण देखें और खरीदें':'View Video Details & Buy'} <ArrowUpRight className="ml-1 inline h-4 w-4"/></button></article>})}</div>
      </section>}

      <section className="doc-library-reveal mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-white p-5 sm:flex-row sm:items-center"><div><p className="text-[9px] font-black tracking-[.2em] text-emerald-700">NEED HELP?</p><h2 className="mt-1 text-lg font-black text-slate-950">{hi?'दस्तावेज़ को लेकर कोई सवाल है?':'Need help understanding a document?'}</h2><p className="mt-1 text-xs text-slate-600">{hi?'Tanshu Online से WhatsApp पर संपर्क करें।':'Contact Tanshu Online on WhatsApp for guidance.'}</p></div><a href="https://wa.me/919360714846?text=Namaste%20Tanshu%20Online%2C%20mujhe%20Aadhaar%20document%20guidance%20chahiye." target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#20c96b] px-5 py-3 text-xs font-black text-white"><MessageCircle size={18}/>{hi?'WhatsApp पर संपर्क करें':'Contact on WhatsApp'}<ArrowUpRight size={14}/></a></section>
    </main>
    <button type="button" onClick={()=>showScrollTop?window.scrollTo({top:0,behavior:'smooth'}):scrollToBottom()} aria-label={showScrollTop?'Go to top':'Go to bottom'} className="fixed bottom-5 right-4 z-50 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-slate-950 px-4 py-3 text-xs font-extrabold text-white shadow-lg sm:bottom-7 sm:right-7">{showScrollTop?<ArrowUp size={16}/>:<ArrowDown size={16}/>}<span>{showScrollTop?(hi?'ऊपर जाएँ':'Back to top'):(hi?'नीचे जाएँ':'Go to bottom')}</span></button>
    <footer id="document-library-bottom" className="border-t border-slate-200 bg-white px-4 py-6 text-center text-[9px] text-slate-500">© TANSHU ONLINE · DOCUMENT GUIDANCE LIBRARY · Always verify the latest rules on UIDAI.</footer>
    {checkoutOpen&&<DocumentGuideCheckoutModal guideId={selectedId} guideTitle={titleOf(selected)} amount={GUIDE_PRICES[selectedId]} initialTab={returnedFromPayment?'restore':'purchase'} onClose={()=>setCheckoutOpen(false)} onAccessGranted={()=>{void loadProtectedGuide(selectedId);}}/>}
  </div>;
};

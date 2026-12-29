import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, BadgeCheck, BookOpen, Download, ExternalLink, FileImage, FileText, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteMedia } from '../../context/SiteMediaContext';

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

const DEFAULT_TOPICS: DocumentTopic[] = [
  { id: 'address-update', title: 'Document-wise Address Update', hindiTitle: 'दस्तावेज़ के आधार पर एड्रेस अपडेट', description: 'Understand which Proof of Address document may be relevant and what details should match.', hindiDescription: 'पता अपडेट के लिए मान्य Proof of Address और दस्तावेज़ में जरूरी जानकारी समझें।', enabled: true, documents: [] },
  { id: 'father-name-update', title: 'Document-wise Father Name Update', hindiTitle: 'दस्तावेज़ के आधार पर पिता के नाम में सुधार', description: 'Understand the official Aadhaar data fields and the supporting-document route for your situation.', hindiDescription: 'अपने मामले के अनुसार Aadhaar के आधिकारिक डेटा और सहायक दस्तावेज़ की प्रक्रिया समझें।', enabled: true, documents: [] },
  { id: 'co-update', title: 'Document-wise C/O Update', hindiTitle: 'दस्तावेज़ के आधार पर C/O अपडेट', description: 'Learn how the Care Of line is represented within the Aadhaar address and how to prepare the supporting proof.', hindiDescription: 'Aadhaar address में Care Of लाइन और संबंधित प्रमाण को समझें।', enabled: true, documents: [] }
];

const UIDAI_DOCUMENTS_URL = 'https://uidai.gov.in/en/enrolment-and-updates';
const UIDAI_DOCUMENT_PDF_URL = 'https://backend.uidai.gov.in/get/files/media/document/2026-06/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf';
const UIDAI_CARE_OF_RULE_URL = 'https://www.uidai.gov.in/images/The_Aadhaar_Enrolment_and_Update_Amendment_Regulations_2024_published_on_16_1_2024.pdf';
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

export const DocumentLibraryRoute: React.FC = () => {
  const { isHindi, setLanguage } = useLanguage();
  const { media } = useSiteMedia();
  const [selectedId, setSelectedId] = useState('address-update');
  const configured = media['vlc.document-library']?.documentTopics;
  const topics = useMemo(() => {
    const saved = Array.isArray(configured) ? configured : [];
    const merged = DEFAULT_TOPICS.map(base => ({ ...base, ...(saved.find((item: DocumentTopic) => item.id === base.id) || {}) }));
    saved.filter((item: DocumentTopic) => item?.id && !merged.some(base => base.id === item.id)).forEach((item: DocumentTopic) => merged.push(item));
    return merged.filter((topic: DocumentTopic) => topic && topic.enabled !== false && topic.id);
  }, [configured]);
  const selected = topics.find((topic: DocumentTopic) => topic.id === selectedId) || topics[0] || DEFAULT_TOPICS[0];
  const hi = isHindi;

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
  const documents: DocumentSample[] = savedDocuments.length ? savedDocuments : [{ id: 'sample-slot-' + selected.id, title: '', hindiTitle: '', description: '', hindiDescription: '', imageUrl: '', officialUrl: '' }];
  const officialNote = selected.id === 'co-update'
    ? (hi ? 'UIDAI के 2024 नियमों के अनुसार C/o विवरण address का वैकल्पिक हिस्सा है और केवल C/o नाम के लिए अलग supporting document आवश्यक नहीं है। लेकिन मूल address update के लिए लागू PoA नियम जाँचें।' : 'Under UIDAI’s 2024 regulations, C/o is an optional part of the address and no separate supporting document is required for the C/o name itself. The underlying address update must still meet the applicable PoA requirements.')
    : selected.id === 'father-name-update'
      ? (hi ? 'UIDAI के अनुसार वयस्क के parent/spouse संबंधी विवरण आंतरिक उपयोग के लिए दर्ज हो सकते हैं; C/o address का हिस्सा है। इसे हर मामले में अलग standalone “Father Name” field update न मानें। अपने exact case की पुष्टि UIDAI से करें।' : 'UIDAI describes parent/spouse relationship details for adults as internal information; C/o belongs to the address. Do not assume every “Father Name” request is a separate standalone field update. Confirm the exact case with UIDAI.')
      : '';

  return <div className="min-h-screen overflow-hidden bg-[#f4f6fa] text-slate-900">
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
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-300/50 bg-gradient-to-br from-amber-300 to-yellow-600 text-lg font-black text-slate-950 shadow-lg">T</div>
          <div className="min-w-0"><p className="truncate text-xs font-black tracking-[.16em] text-slate-950">TANSHU ONLINE</p><p className="text-[9px] font-bold tracking-[.14em] text-amber-700">DOCUMENT GUIDANCE LIBRARY</p></div>
        </div>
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
        {officialNote && <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-6 text-amber-950"><strong className="font-black">{hi?'UIDAI का जरूरी नियम:':'Important UIDAI rule:'}</strong> {officialNote} <a href={UIDAI_CARE_OF_RULE_URL} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-center gap-1 font-extrabold underline underline-offset-2">{hi?'आधिकारिक नियम देखें':'View official regulation'} <ExternalLink size={11}/></a></div>}
        {selected.officialUrl && <a href={selected.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-cyan-800 underline underline-offset-4">{hi?'इस विषय का आधिकारिक स्रोत खोलें':'Open official reference for this topic'} <ExternalLink size={12}/></a>}
      </section>

      <section className="mt-8 space-y-7">
        {documents.length ? documents.map((doc: DocumentSample, index: number) => <article key={doc.id} data-document-reveal className="doc-library-reveal grid items-center gap-5 rounded-[1.65rem] border border-slate-200 bg-white p-4 shadow-lg shadow-slate-900/5 sm:gap-8 sm:p-6 lg:grid-cols-2">
          <div className={`mx-auto w-full max-w-[390px] ${index%2===1?'lg:order-2':''}`}>
            <div className="doc-library-float relative mx-auto aspect-[210/297] w-full overflow-hidden rounded-[1.1rem] border-[7px] border-white bg-white shadow-[0_22px_55px_rgba(0,0,0,.4)] sm:border-[10px]">
              {doc.imageUrl ? <img src={resolveDocumentImageUrl(doc.imageUrl)} alt={docTitleOf(doc) || 'A4 document sample'} loading="lazy" className="h-full w-full object-contain"/> : <div className="flex h-full flex-col items-center justify-center gap-4 bg-gradient-to-b from-slate-50 to-slate-200 p-6 text-center text-slate-500"><FileImage size={48} strokeWidth={1.2}/><span className="text-xs font-black tracking-widest">A4 DOCUMENT SAMPLE</span><span className="text-[10px]">{hi ? 'इस जगह आपकी चुनी हुई डॉक्यूमेंट फोटो दिखाई जाएगी' : 'Your selected document sample photo will appear here'}</span></div>}
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/85 px-3 py-1 text-[8px] font-black tracking-widest text-slate-950">TANSHU ONLINE · SAMPLE</span>
            </div>
          </div>
          <div className={`min-w-0 py-2 ${index%2===1?'lg:order-1':''}`}>
            <span className="inline-flex rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-[9px] font-black tracking-widest text-amber-800">{hi ? 'दस्तावेज़' : 'DOCUMENT'} 0{index+1}</span>
            <h3 className="mt-4 text-xl font-black leading-tight text-slate-950 sm:text-2xl">{docTitleOf(doc) || (hi?'दस्तावेज़ का नाम यहाँ आएगा':'Document title will appear here')}</h3>
            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-700">{textOf(doc) || (hi?'इस जगह आपके बताए अनुसार दस्तावेज़ की पूरी जानकारी दिखाई जाएगी।':'Your detailed explanation will appear here exactly as provided by you.')}</p>
            {doc.officialUrl && <a href={doc.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-xl border border-cyan-300 bg-cyan-50 px-4 py-2.5 text-[10px] font-extrabold text-cyan-900 transition hover:bg-cyan-300/20"><ExternalLink size={14}/>{hi?'आधिकारिक स्रोत खोलें':'Open official source'}</a>}
          </div>
        </article>) : <div data-document-reveal className="doc-library-reveal rounded-2xl border border-dashed border-amber-300/30 bg-amber-300/[.04] p-8 text-center"><BookOpen size={32} className="mx-auto text-amber-200"/><h3 className="mt-3 text-lg font-black text-slate-950">{hi?'दस्तावेज़ की जानकारी तैयार की जा रही है':'Document guidance is being prepared'}</h3><p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-slate-600">{hi?'इस विषय के दस्तावेज़ों के नमूने और आपकी विस्तृत व्याख्या जल्द यहाँ दिखाई जाएगी।':'Document samples and your detailed explanations for this topic will appear here once added in Admin Media Studio.'}</p></div>}
      </section>

      <section data-document-reveal className="doc-library-reveal mt-10 rounded-[1.6rem] border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-5 shadow-sm sm:p-7">
        <div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-300/30 bg-amber-300/10 text-amber-200"><BadgeCheck size={20}/></div><div><h2 className="text-lg font-black text-slate-950">{hi?'UIDAI की आधिकारिक दस्तावेज़ सूची':'Official UIDAI Supporting Document List'}</h2><p className="mt-2 text-xs leading-6 text-slate-600">{hi?'आधिकारिक सूची में PoA, PoI और PoR अलग-अलग श्रेणियाँ हैं। किसी दस्तावेज़ को चुनने से पहले संबंधित कॉलम और शर्तें जरूर जाँचें।':'UIDAI separates Proof of Address (PoA), Proof of Identity (PoI) and Proof of Relationship (PoR). Check the applicable column and conditions before selecting a document.'}</p></div></div>
        <div className="mt-5 flex flex-wrap gap-3"><a href={UIDAI_DOCUMENT_PDF_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-amber-300 px-4 py-3 text-[10px] font-black text-slate-950 transition hover:bg-amber-200"><Download size={15}/>{hi?'UIDAI PDF डाउनलोड करें':'Download UIDAI PDF'}</a><a href={UIDAI_DOCUMENTS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[10px] font-bold text-slate-800 transition hover:border-cyan-300/50"><ExternalLink size={14}/>{hi?'UIDAI आधिकारिक दस्तावेज़ पेज':'UIDAI Official Documents Page'}</a><a href={MY_AADHAAR_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[10px] font-bold text-slate-800 transition hover:border-cyan-300/50"><ArrowUpRight size={14}/>{hi?'My Aadhaar पोर्टल':'My Aadhaar Portal'}</a></div>
        <p className="mt-4 text-[10px] leading-5 text-amber-100/80">{hi?'ध्यान दें: UIDAI की स्वीकृति संबंधित नियमों, सही दस्तावेज़, स्पष्ट स्कैन और सत्यापन पर निर्भर करती है। यह गाइड स्वीकृति की गारंटी नहीं देती।':'Important: UIDAI acceptance depends on the applicable rules, correct document, clear scan and verification. This guide does not guarantee approval.'}</p>
      </section>

      <section data-document-reveal className="doc-library-reveal mt-8 flex flex-col items-start justify-between gap-4 rounded-[1.5rem] border border-emerald-300/25 bg-gradient-to-r from-emerald-950/50 to-slate-900 p-5 sm:flex-row sm:items-center sm:p-6">
        <div><p className="text-[9px] font-black tracking-[.2em] text-emerald-300">NEED HELP?</p><h2 className="mt-1 text-lg font-black text-slate-950">{hi?'दस्तावेज़ को लेकर कोई सवाल है?':'Need help understanding a document?'}</h2><p className="mt-1 text-xs text-slate-300">{hi?'Tanshu Online से WhatsApp पर संपर्क करें।':'Contact Tanshu Online on WhatsApp for guidance.'}</p></div>
        <a href="https://wa.me/919360714846?text=Namaste%20Tanshu%20Online%2C%20mujhe%20Aadhaar%20document%20guidance%20chahiye." target="_blank" rel="noopener noreferrer" className="group inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#20c96b] px-5 py-3 text-xs font-black text-slate-950 shadow-lg shadow-emerald-950/30 transition hover:-translate-y-1 hover:bg-[#39df80]"><MessageCircle size={18}/>{hi?'WhatsApp पर संपर्क करें':'Contact on WhatsApp'}<ArrowUpRight size={14} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"/></a>
      </section>
    </main>
    <footer className="border-t border-slate-200 bg-white px-4 py-6 text-center text-[9px] text-slate-500">© TANSHU ONLINE · DOCUMENT GUIDANCE LIBRARY · Always verify the latest rules on UIDAI.</footer>
  </div>;
};

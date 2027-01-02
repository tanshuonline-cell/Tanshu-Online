import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Lock, Clock, ArrowRight, GraduationCap, Play, FileText, ClipboardCheck, BookOpen, MessageCircle, CheckCircle2, MousePointerClick, ChevronDown, Search, Info, X } from 'lucide-react';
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

const GuideTeaserCard: React.FC<{ side:'left'|'right'; image?:string; background?:string; imageAspect?:'9:16'|'16:9'; title:string; description?:string; isHindi:boolean; onAction?: (action:'guide'|'pay'|'questions') => void }> = ({ side, image, background, imageAspect='16:9', title, description, isHindi, onAction }) => {
  const [documentSelectorOpen, setDocumentSelectorOpen] = useState(false);
  const [documentSearch, setDocumentSearch] = useState('');
  const [documentDropdownOpen, setDocumentDropdownOpen] = useState(false);
  const [selectedDocumentTopic, setSelectedDocumentTopic] = useState<{id:string;en:string;hi:string}|null>(null);
  const documentTopics = [
    { id:'address-update', en:'Document Wise Address Update', hi:'दस्तावेज़ के अनुसार पता अपडेट' },
    { id:'father-name-update', en:'Document Wise Father Name Update', hi:'दस्तावेज़ के अनुसार पिता का नाम अपडेट' },
    { id:'co-update', en:'Document Wise C/O Update', hi:'दस्तावेज़ के अनुसार C/O अपडेट' },
  ];
  const filteredDocumentTopics = documentTopics.filter(item => (isHindi ? item.hi : item.en).toLowerCase().includes(documentSearch.toLowerCase()));
  useEffect(() => {
    const restoreDocumentSelector = () => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('vlcDocumentReturn') !== '1') return;
      setDocumentSearch('');
      setSelectedDocumentTopic(null);
      setDocumentDropdownOpen(false);
      setDocumentSelectorOpen(true);
      params.delete('vlcDocumentReturn');
      const query = params.toString();
      window.history.replaceState(window.history.state, '', window.location.pathname + (query ? '?' + query : '') + window.location.hash);
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
        document.querySelector<HTMLElement>('[data-vlc-document-card]')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }));
    };
    restoreDocumentSelector();
    window.addEventListener('pageshow', restoreDocumentSelector);
    return () => window.removeEventListener('pageshow', restoreDocumentSelector);
  }, []);
  return (
  <article data-vlc-video-reveal data-vlc-document-card={side==='left'?true:undefined} data-visual-editor-key="vlc.guide.documents.background" style={background?{backgroundImage:`linear-gradient(rgba(5,12,25,.62),rgba(12,12,28,.78)),url("${background}")`,backgroundSize:'cover',backgroundPosition:'center'}:undefined} className={`vlc-video-reveal vlc-guide-card vlc-guide-card-${side} group relative mx-auto flex w-full max-w-[280px] aspect-[3/4] flex-col overflow-hidden rounded-[1.4rem] border p-3 sm:p-3.5 text-left shadow-[0_18px_38px_rgba(0,0,0,.28)] transition-all duration-500 ${side==='left'?'border-sky-300/45 bg-gradient-to-br from-[#101b31] via-[#17172b] to-[#241326] hover:border-cyan-200/80 hover:shadow-[0_16px_38px_rgba(56,189,248,.22)] ':'border-rose-300/45 bg-gradient-to-br from-[#17101b] via-[#171321] to-[#241326] hover:border-pink-300/80 hover:shadow-[0_16px_38px_rgba(244,63,94,.22)] '}`}>
    <div aria-hidden="true" className={`pointer-events-none absolute inset-2 rounded-[1.05rem] border ${side==='left'?'border-sky-200/25':'border-rose-100/20'}`} />
    <div data-visual-editor-key="vlc.guide.documents.thumbnail" className={`relative z-[1] mx-1 mt-1 rounded-xl border p-[3px] shadow-[0_13px_24px_rgba(0,0,0,.32),0_3px_0_rgba(255,255,255,.75)] transition-shadow duration-300 ${side==='left'?'border-amber-200/90 bg-gradient-to-br from-white via-amber-100 to-orange-200':'border-rose-200/55 bg-gradient-to-br from-white/25 via-rose-200/20 to-amber-200/20'}`}>
      <div className="relative mx-auto w-full max-h-[148px] overflow-hidden rounded-[.7rem]" style={{aspectRatio:imageAspect==='9:16'?'9 / 16':'16 / 9',width:imageAspect==='9:16'?'84px':'100%'}}>
        {image ? <img src={image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"/> : <div className={`grid h-full w-full place-items-center ${side==='left'?'bg-gradient-to-br from-amber-100 via-orange-50 to-yellow-200 text-amber-700':'bg-gradient-to-br from-slate-950 via-rose-950 to-amber-950 text-amber-100'}`}>{side==='left'?<FileText className="h-10 w-10 opacity-80"/>:<ClipboardCheck className="h-10 w-10 opacity-80"/>}</div>}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/25 via-transparent to-white/5"/>
      </div>
    </div>
    {side==='left' ? (
      <div className="relative z-[1] flex min-h-0 flex-1 flex-col px-1 pb-0.5 pt-2 text-center">
        <span className="mb-1 text-[8px] font-black tracking-[.1em] text-cyan-300">{isHindi ? 'दस्तावेज़ आधारित गाइड' : 'DOCUMENT-BASED GUIDE'}</span>
        <h3 className="mt-1 whitespace-nowrap text-[11px] font-extrabold leading-tight tracking-[-.025em] text-white">{title}</h3>
        <p className="mt-2 flex min-h-[54px] items-center justify-center rounded-lg border border-sky-200/20 bg-white/[.06] px-2.5 py-2 text-center text-[8px] font-semibold leading-[1.4] text-slate-100">{isHindi ? '✓ पिता का नाम बदलें · ✓ पति का नाम बदलें · ✓ C/O अपडेट · ✓ पता अपडेट · ✓ दस्तावेज़ सूची' : '✓ Father Name · ✓ Husband Name · ✓ C/O Update · ✓ Address Update'}</p>
        <div className="relative z-[1] mt-auto grid grid-cols-3 gap-1 border-t border-sky-200/15 pt-2">
          <button type="button" onClick={()=>onAction?.('questions')} data-vlc-hint={isHindi ? "सवाल पूछें" : "Tap to ask"} className="vlc-guidance-hint vlc-hint-one inline-flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-cyan-200/70 bg-gradient-to-b from-[#123b43] to-[#08252d] px-1 py-1.5 text-center text-[7px] font-extrabold leading-tight text-cyan-50 shadow-[0_4px_12px_rgba(8,145,178,.18)] transition-all duration-500 hover:-translate-y-1 hover:scale-[1.035] hover:border-cyan-100 hover:shadow-[0_8px_18px_rgba(34,211,238,.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 motion-reduce:transition-none"><Info className="h-3.5 w-3.5"/><span>{isHindi?'अपने सवाल पूछें':'Your Questions'}</span></button>
          <button type="button" onClick={()=>{setDocumentSearch('');setSelectedDocumentTopic(null);setDocumentDropdownOpen(false);setDocumentSelectorOpen(true);}} data-vlc-hint={isHindi ? "स्टेप चुनें" : "Choose a step"} className="vlc-guidance-hint vlc-hint-two inline-flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-pink-200/70 bg-gradient-to-b from-[#b92d58] to-[#7f173b] px-1 py-1.5 text-center text-[7px] font-extrabold leading-tight text-white shadow-[0_4px_12px_rgba(190,24,93,.2)] transition-all duration-500 hover:-translate-y-1 hover:scale-[1.035] hover:border-pink-100 hover:shadow-[0_8px_18px_rgba(244,63,94,.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-200 motion-reduce:transition-none"><BookOpen className="h-3.5 w-3.5"/><span>{isHindi?'स्टेप देखें':'View Steps'}</span></button>
          <button type="button" onClick={()=>onAction?.('guide')} data-vlc-hint={isHindi ? "गाइड खोलें" : "Open guide"} className="vlc-guidance-hint vlc-hint-three inline-flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-amber-200/80 bg-gradient-to-b from-[#f6df9a] to-[#bd842b] px-1 py-1.5 text-center text-[7px] font-extrabold leading-tight text-[#35240a] shadow-[0_4px_12px_rgba(180,120,20,.2)] transition-all duration-500 hover:-translate-y-1 hover:scale-[1.035] hover:border-amber-100 hover:shadow-[0_8px_18px_rgba(245,158,11,.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 motion-reduce:transition-none"><BookOpen className="h-3.5 w-3.5"/><span>{isHindi?'गाइड खोलें':'Open Guide'}</span></button>
        </div>
      </div>
    ) : (
      <div className="relative z-[1] flex min-h-0 flex-1 flex-col px-1 pb-0.5 pt-2 text-center">
        <span className="mb-1 text-[8px] font-black tracking-[.1em] text-amber-200">{isHindi ? 'TANSHU ONLINE · DOB स्टेप-बाय-स्टेप गाइड' : 'TANSHU ONLINE · DOB STEP-BY-STEP GUIDE'}</span>
        <h3 className="mt-1 text-[13px] font-extrabold leading-tight text-white">{isHindi ? (title || 'आधार DOB चेंज') : (title || 'Aadhaar DOB Change')}</h3>
        <p className="mt-2 flex min-h-[54px] items-center justify-center rounded-lg border border-rose-200/20 bg-white/[.06] px-2.5 py-2 text-center text-[8px] font-semibold leading-[1.4] text-slate-100">✓ DOB Change · ✓ DOB Without Document · ✓ DOB Limit Cross</p>
        <div className="relative z-[1] mt-auto grid grid-cols-3 gap-1 border-t border-rose-200/15 pt-2">
          <button type="button" onClick={()=>onAction?.('questions')} data-vlc-hint={isHindi ? "जानकारी देखें" : "Tap to explore"} className="vlc-guidance-hint vlc-hint-one inline-flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-cyan-200/70 bg-gradient-to-b from-[#123b43] to-[#08252d] px-1 py-1.5 text-[7px] font-extrabold text-cyan-50 shadow-[0_4px_12px_rgba(8,145,178,.18)] transition-all duration-500 hover:-translate-y-1 hover:scale-[1.035] hover:border-cyan-100 hover:shadow-[0_8px_18px_rgba(34,211,238,.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 motion-reduce:transition-none"><Info className="h-3.5 w-3.5"/><span>{isHindi?'जानकारी':'About'}</span></button>
          <button type="button" onClick={()=>onAction?.('guide')} data-vlc-hint="Choose a step" className="vlc-guidance-hint vlc-hint-two inline-flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-pink-200/70 bg-gradient-to-b from-[#b92d58] to-[#7f173b] px-1 py-1.5 text-[7px] font-extrabold text-white shadow-[0_4px_12px_rgba(190,24,93,.2)] transition-all duration-500 hover:-translate-y-1 hover:scale-[1.035] hover:border-pink-100 hover:shadow-[0_8px_18px_rgba(244,63,94,.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-200 motion-reduce:transition-none"><BookOpen className="h-3.5 w-3.5"/><span>{isHindi?'स्टेप देखें':'View Steps'}</span></button>
          <button type="button" onClick={()=>{const params=new URLSearchParams({vlcReturn:'1',vlcType:'dob'});window.location.href='/premium-guides?'+params.toString();}} data-vlc-hint="Open guide" className="vlc-guidance-hint vlc-hint-three inline-flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-amber-200/80 bg-gradient-to-b from-[#f6df9a] to-[#bd842b] px-1 py-1.5 text-[7px] font-extrabold text-[#35240a] shadow-[0_4px_12px_rgba(180,120,20,.2)] transition-all duration-500 hover:-translate-y-1 hover:scale-[1.035] hover:border-amber-100 hover:shadow-[0_8px_18px_rgba(245,158,11,.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 motion-reduce:transition-none"><Lock className="h-3.5 w-3.5"/><span>{isHindi?'गाइड खोलें':'Open Guide'}</span></button>
        </div>
      </div>
    )}
    {side==='left'&&documentSelectorOpen&&createPortal(<div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="vlc-document-guide-title" onMouseDown={e=>{if(e.target===e.currentTarget)setDocumentSelectorOpen(false);}}>
      <div className="w-full max-w-md overflow-visible rounded-2xl border border-cyan-200/50 bg-[#101522] p-4 text-left text-white shadow-2xl">
        <div className="flex items-center justify-between gap-3"><div><p className="text-[9px] font-black tracking-widest text-cyan-300">TANSHU ONLINE · DOCUMENT GUIDANCE</p><h3 id="vlc-document-guide-title" className="mt-1 text-base font-extrabold">{isHindi?'अपनी डॉक्यूमेंट गाइड चुनें':'Select Document Guide'}</h3></div><button type="button" onClick={()=>{setDocumentSelectorOpen(false);setDocumentDropdownOpen(false);}} aria-label="Close" className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm">×</button></div>
        <p className="mt-2 text-[11px] leading-5 text-slate-300">{isHindi?'अपनी जरूरत के अनुसार गाइड चुनें। चुनी हुई गाइड Document Guidance Library में हाइलाइट होकर खुलेगी।':'Choose the guidance you need. Your selected topic will be highlighted in the Document Guidance Library.'}</p>
        <div className="relative mt-4" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setDocumentDropdownOpen(false);}}>
          <div className="flex overflow-hidden rounded-xl border border-cyan-200/60 bg-white text-slate-900 shadow-lg focus-within:ring-2 focus-within:ring-cyan-200"><Search className="ml-3 mt-3 h-4 w-4 shrink-0 text-slate-500"/><input value={selectedDocumentTopic?(isHindi?selectedDocumentTopic.hi:selectedDocumentTopic.en):documentSearch} onFocus={()=>setDocumentDropdownOpen(true)} onChange={e=>{setSelectedDocumentTopic(null);setDocumentSearch(e.target.value);setDocumentDropdownOpen(true);}} placeholder={isHindi?'गाइड खोजें...':'Search or Select Guide...'} aria-expanded={documentDropdownOpen} aria-controls="father-name-guide-options" className="min-w-0 flex-1 bg-transparent px-2 py-3 text-xs outline-none"/>{(documentSearch||selectedDocumentTopic)&&<button type="button" onClick={()=>{setSelectedDocumentTopic(null);setDocumentSearch('');setDocumentDropdownOpen(false);}} aria-label="Clear search or selected guide" className="px-2 text-rose-600 hover:text-rose-800"><X className="h-4 w-4"/></button>}<button type="button" onClick={()=>setDocumentDropdownOpen(open=>!open)} aria-label={isHindi?'गाइड विकल्प दिखाएँ':'Show guide options'} className="px-3 text-slate-500"><ChevronDown className={`h-4 w-4 transition-transform duration-300 ${documentDropdownOpen?'rotate-180':''}`}/></button></div>
        {documentDropdownOpen&&<div id="father-name-guide-options" className="mt-2 max-h-[240px] doc-father-guide-dropdown overflow-y-auto rounded-xl border border-slate-700/80 bg-white shadow-xl">
          {filteredDocumentTopics.map(item=><button key={item.id} type="button" onMouseDown={e=>e.preventDefault()} onClick={()=>{setSelectedDocumentTopic(item);setDocumentSearch('');setDocumentDropdownOpen(false);}} className="flex w-full items-center justify-between gap-3 border-b border-slate-100 px-3 py-3 text-left text-xs font-bold text-slate-800 transition-colors duration-200 last:border-b-0 hover:bg-cyan-50 focus-visible:bg-cyan-50"><span>{isHindi?item.hi:item.en}</span><span className="text-cyan-700">✓</span></button>)}
          {!filteredDocumentTopics.length&&<p className="px-3 py-4 text-xs text-slate-500">{isHindi?'कोई गाइड नहीं मिली।':'No matching guide found.'}</p>}
        </div>}
        <button type="button" disabled={!selectedDocumentTopic} onClick={()=>{if(!selectedDocumentTopic)return;const current=new URL(window.location.href);current.searchParams.set('vlcDocumentReturn','1');window.history.replaceState(window.history.state,'',current.pathname+current.search+current.hash);const params=new URLSearchParams({topic:selectedDocumentTopic.id,vlc_action:'select'});window.location.href='/document-library?'+params.toString();}} className="mt-4 w-full rounded-xl border border-cyan-200/70 bg-gradient-to-r from-cyan-700 to-sky-700 px-4 py-3 text-xs font-extrabold text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">{isHindi?'View Steps · स्टेप देखें':'View Steps'}</button>
      </div>
      </div>
    </div>, document.body)}
  </article>
  );
};

const AadhaarGuideSelectorCard: React.FC<{isHindi:boolean;guideType:'name'|'dob';image?:string;background?:string;imageAspect?:'9:16'|'16:9'}> = ({isHindi,guideType,image,background,imageAspect='16:9'}) => {
  const [open,setOpen]=useState(false);
  const [listOpen,setListOpen]=useState(false);
  const [query,setQuery]=useState('');
  const [selected,setSelected]=useState<{label:string;guideId:string}|null>(null);
  const [showAbout,setShowAbout]=useState(false);
  useEffect(()=>{
    const params=new URLSearchParams(window.location.search);
    if(params.get('vlcReturn')!=='1'||params.get('vlcType')!==guideType)return;
    // Reopen the same card's selector in a clean state. The customer must
    // choose a guide again; never restore the previous search or selection.
    setOpen(true);
    setShowAbout(false);
    setSelected(null);
    setQuery('');
    setListOpen(false);
    // The homepage may finish mounting after the URL hash has already been
    // processed. Restore the exact originating card explicitly once layout is ready.
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(`[data-vlc-guide-card="${guideType}"]`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
    params.delete('vlcReturn');params.delete('vlcType');params.delete('vlcIssue');
    const clean=params.toString();
    window.history.replaceState(null,'',window.location.pathname+(clean?'?'+clean:'')+window.location.hash);
  },[]);
  const options=guideType==='name'?[
    {label:'First Name / Full Name Change',hindi:'पहला नाम / पूरा नाम बदलना',guideId:'aadhaar-name'},
    {label:'Middle Name / Full Name Change',hindi:'मिडिल नेम / पूरा नाम बदलना',guideId:'aadhaar-name'},
    {label:'Surname / Last Name Change',hindi:'सरनेम / लास्ट नेम बदलना',guideId:'aadhaar-name'},
    {label:'Name Spelling Correction',hindi:'नाम की स्पेलिंग सुधार',guideId:'aadhaar-name'},
    {label:'Name Update Limit Cross',hindi:'नाम अपडेट लिमिट क्रॉस',guideId:'aadhaar-name'}
  ]:[
    {label:'Date of Birth (DOB) Change',hindi:'जन्मतिथि (DOB) बदलना',guideId:'aadhaar-dob'},
    {label:'DOB Change Without Document',hindi:'बिना दस्तावेज़ DOB बदलना',guideId:'aadhaar-dob'},
    {label:'DOB Update Limit Cross',hindi:'DOB अपडेट लिमिट क्रॉस',guideId:'aadhaar-dob'}
  ];
  const filtered=options.filter(item=>(isHindi?item.hindi:item.label).toLowerCase().includes(query.toLowerCase()));
  const go=()=>{if(!selected)return;const params=new URLSearchParams({vlcReturn:'1',vlcType:guideType,vlcIssue:selected.label});window.location.href='/premium-guides?'+params.toString()+'#guide/'+selected.guideId;};
  return <article data-vlc-video-reveal data-vlc-guide-card={guideType} className="vlc-video-reveal group relative mx-auto flex aspect-[3/4] w-full max-w-[280px] flex-col overflow-hidden rounded-[1.4rem] border border-amber-200/45 bg-gradient-to-br from-[#17150d] via-[#211a16] to-[#241326] p-3.5 text-center shadow-[0_18px_38px_rgba(0,0,0,.28)] transition-all duration-500 hover:border-amber-200/90 hover:shadow-[0_16px_38px_rgba(245,158,11,.22)]">
    <div data-visual-editor-key={guideType==='dob'?'vlc.guide.dob.background':'vlc.guide.name.background'} aria-label={guideType==='dob'?'DOB Guide Card Background':'Name Guide Card Background'} className="absolute inset-0 z-0" style={background?{backgroundImage:`linear-gradient(rgba(8,10,20,.62),rgba(18,10,22,.78)),url("${background}")`,backgroundSize:'cover',backgroundPosition:'center'}:undefined}/>
    <div aria-hidden="true" className="pointer-events-none absolute inset-2 z-[1] rounded-[1.05rem] border border-amber-100/20"/>
    <div data-visual-editor-key={guideType==='dob'?'vlc.guide.dob.thumbnail':'vlc.guide.name.thumbnail'} className="relative z-[1] mx-auto mt-1 w-full max-h-[148px] overflow-hidden rounded-xl border border-amber-200/70 bg-slate-950 shadow-lg" style={{aspectRatio:imageAspect==='9:16'?'9 / 16':'16 / 9'}}>
      {image?<img src={image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"/>:<div className="grid h-full place-items-center bg-gradient-to-br from-amber-950 to-slate-950 text-amber-200"><BookOpen className="h-9 w-9"/></div>}
    </div>
    <span className={`relative z-[1] mt-3 text-[8px] font-black tracking-[.12em] ${guideType==='name'?'text-violet-300':'text-amber-200'}`}>{guideType==='name'?'TANSHU ONLINE · PREMIUM GUIDES':'TANSHU ONLINE · DOB STEP-BY-STEP GUIDE'}</span>
    <h3 className="relative z-[1] mt-1 text-[13px] font-extrabold text-white">{guideType==='name'?(isHindi?'आधार नेम चेंज':'Aadhaar Name Change'):(isHindi?'आधार DOB चेंज':'Aadhaar DOB Change')}</h3>
    <p className="relative z-[1] mt-2 flex min-h-[54px] items-center justify-center rounded-lg border border-violet-200/20 bg-white/[.05] px-2.5 py-2 text-center text-[8px] font-semibold leading-[1.4] text-slate-100">{guideType==='name'?'✓ First Name · ✓ Middle Name · ✓ Surname / Last Name · ✓ Name Limit Cross':'✓ DOB Change · ✓ DOB Without Document · ✓ DOB Limit Cross'}</p>
        <div className="relative z-[1] mt-auto grid grid-cols-3 gap-1 border-t border-rose-200/15 pt-2">
          <button type="button" onClick={()=>{setShowAbout(true);setOpen(true);}} data-vlc-hint="Tap to explore" className="vlc-guidance-hint vlc-hint-one inline-flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-cyan-200/70 bg-gradient-to-b from-[#123b43] to-[#08252d] px-1 py-1.5 text-[7px] font-extrabold text-cyan-50 shadow-[0_4px_12px_rgba(8,145,178,.18)] transition-all duration-500 hover:-translate-y-1 hover:scale-[1.035] hover:border-cyan-100 hover:shadow-[0_8px_18px_rgba(34,211,238,.24)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 motion-reduce:transition-none"><Info className="h-3.5 w-3.5"/><span>{isHindi?'जानकारी':'About'}</span></button>
          <button type="button" onClick={()=>{setShowAbout(false);setOpen(true);}} data-vlc-hint="Choose a step" className="vlc-guidance-hint vlc-hint-two inline-flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-pink-200/70 bg-gradient-to-b from-[#b92d58] to-[#7f173b] px-1 py-1.5 text-[7px] font-extrabold text-white shadow-[0_4px_12px_rgba(190,24,93,.2)] transition-all duration-500 hover:-translate-y-1 hover:scale-[1.035] hover:border-pink-100 hover:shadow-[0_8px_18px_rgba(244,63,94,.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-200 motion-reduce:transition-none"><BookOpen className="h-3.5 w-3.5"/><span>{isHindi?'स्टेप देखें':'View Steps'}</span></button>
          <button type="button" onClick={()=>{const params=new URLSearchParams({vlcReturn:'1',vlcType:guideType});window.location.href='/premium-guides?'+params.toString();}} data-vlc-hint="Open guide" className="vlc-guidance-hint vlc-hint-three inline-flex min-h-[36px] flex-col items-center justify-center gap-0.5 rounded-lg border border-amber-200/80 bg-gradient-to-b from-[#f6df9a] to-[#bd842b] px-1 py-1.5 text-[7px] font-extrabold text-[#35240a] shadow-[0_4px_12px_rgba(180,120,20,.2)] transition-all duration-500 hover:-translate-y-1 hover:scale-[1.035] hover:border-amber-100 hover:shadow-[0_8px_18px_rgba(245,158,11,.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 motion-reduce:transition-none"><Lock className="h-3.5 w-3.5"/><span>{isHindi?'गाइड खोलें':'Open Guide'}</span></button>
        </div>
    {open&&<div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="vlc-premium-guide-title" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false);}}>
      <div className="w-full max-w-md overflow-visible rounded-2xl border border-amber-300/50 bg-[#101522] p-4 text-left text-white shadow-2xl">
        <div className="flex items-center justify-between gap-3"><div><p className="text-[9px] font-black tracking-widest text-amber-300">TANSHU ONLINE · PREMIUM GUIDES</p><h3 id="vlc-premium-guide-title" className="mt-1 text-base font-extrabold">{showAbout?(isHindi?'इस सुविधा के बारे में':'About This Guide'):(isHindi?'अपनी गाइड चुनें':'Select Your Guide')}</h3></div><button type="button" onClick={()=>setOpen(false)} aria-label="Close" className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm">×</button></div>
        <p className="mt-2 text-[11px] leading-5 text-slate-300">{showAbout?(guideType==='name'?(isHindi?'यहाँ आधार के First Name, Middle Name, Surname / Last Name और Name Limit Cross से जुड़ी मौजूदा गाइड चुनें।':'Choose an existing guide for Aadhaar First Name, Middle Name, Surname / Last Name or Name Limit Cross.'):(isHindi?'यहाँ DOB Change, बिना दस्तावेज़ DOB और DOB Update Limit Cross से जुड़ी गाइड चुनें।':'Choose an existing guide for DOB Change, DOB Without Document or DOB Update Limit Cross.')):(isHindi?'अपनी समस्या चुनें। चुनी हुई गाइड खुलने पर उपलब्ध पैकेज और मौजूदा भुगतान विकल्प दिखाई देंगे।':'Choose your issue. The selected existing guide will open with its current package and payment options.')}</p>
        {!showAbout&&<div className="relative mt-4" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setListOpen(false);}}>
          <div className="flex overflow-hidden rounded-xl border border-amber-300/60 bg-white text-slate-900 shadow-lg focus-within:ring-2 focus-within:ring-amber-300">
            <Search className="ml-3 mt-3 h-4 w-4 shrink-0 text-slate-500"/>
            <input value={selected?(isHindi?options.find(x=>x.label===selected.label)?.hindi||selected.label:selected.label):query} onChange={e=>{setSelected(null);setQuery(e.target.value);setListOpen(true);}} onFocus={()=>setListOpen(true)} placeholder={isHindi?'गाइड खोजें या चुनें...':'Search or Select Guide...'} className="min-w-0 flex-1 bg-transparent px-2 py-3 text-xs outline-none" aria-expanded={listOpen} aria-controls="vlc-premium-guide-options"/>
            {(query||selected)&&<button type="button" onClick={()=>{setSelected(null);setQuery('');setListOpen(false);}} aria-label="Clear selected guide" className="px-2 text-rose-600 hover:text-rose-800"><X className="h-4 w-4"/></button>}
            <button type="button" onClick={()=>setListOpen(v=>!v)} aria-label="Toggle guide list" className="px-3 text-slate-600"><ChevronDown className={`h-4 w-4 transition-transform duration-500 ${listOpen?'rotate-180':''}`}/></button>
          </div>
          <div id="vlc-premium-guide-options" className={`absolute left-0 right-0 top-full z-20 mt-1 max-h-0 overflow-hidden rounded-xl border border-amber-200/0 bg-white text-slate-800 opacity-0 shadow-xl transition-all duration-500 ease-out motion-reduce:transition-none ${listOpen?'max-h-64 overflow-y-auto border-amber-200/70 opacity-100':''}`} role="listbox">
            {filtered.map(item=><button key={item.label} type="button" role="option" aria-selected={selected?.label===item.label} onMouseDown={e=>e.preventDefault()} onClick={()=>{setSelected(item);setQuery(isHindi?item.hindi:item.label);setListOpen(false);}} className="block w-full border-b border-slate-100 px-3 py-3 text-left text-xs font-semibold transition-colors hover:bg-amber-50 focus-visible:bg-amber-50">{isHindi?item.hindi:item.label}</button>)}
            {!filtered.length&&<p className="px-3 py-4 text-xs text-slate-500">{isHindi?'कोई गाइड नहीं मिली।':'No matching guide found.'}</p>}
          </div>
        </div>}
        {showAbout?<button type="button" onClick={()=>{const params=new URLSearchParams({vlcReturn:'1',vlcType:guideType});window.location.href='/premium-guides?'+params.toString();}} className="mt-4 w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-xs font-black text-emerald-800">{isHindi?'सभी गाइड खोलें':'Open All Guides'}</button>:<button type="button" disabled={!selected} onClick={go} className="mt-4 w-full rounded-xl border border-amber-200 bg-gradient-to-r from-amber-300 to-yellow-500 px-4 py-3 text-xs font-black text-slate-950 shadow-lg transition-all duration-300 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40">{isHindi?'चुनी हुई गाइड देखें':'View Steps'}</button>}
      </div>
    </div>}
  </article>;
};

export const VideoLearningCenter: React.FC<Props> = ({
  onOpenCatalog,
  onSelectVideo,
  videos = LATEST_VIDEOS,
  introVideo = null,
}) => {
  const { t, isHindi } = useLanguage();
  const { media } = useSiteMedia();
  const [aadhaarIntroVideo, setAadhaarIntroVideo] = useState<any>(null);
  useEffect(() => { let active = true; fetch('/api/aadhaar-guides-intro', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => { if (active && d?.success && (d.video?.videoUrl || d.video?.youtubeUrl || d.video?.thumbnailUrl || d.video?.backgroundImageUrl)) setAadhaarIntroVideo(d.video); }).catch(() => {}); return () => { active = false; }; }, []);

  const openDocumentLibrary = (action:'guide'|'pay'|'questions') => {
    const url = new URL('/document-library', window.location.origin);
    url.searchParams.set('topic', 'address-update');
    url.searchParams.set('vlc_action', action);
    window.history.pushState({}, '', url.pathname + url.search);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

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
  }, [introVideo?.isActive, introVideo?.youtubeUrl, aadhaarIntroVideo?.isActive, aadhaarIntroVideo?.youtubeUrl, aadhaarIntroVideo?.videoUrl, paidVideoRevealKey]);

  return (
    <section id="video-learning-center" className="relative isolate overflow-hidden border-y border-rose-300/25 bg-gradient-to-br from-[#09090d] via-[#17121b] to-[#21131b] py-10 sm:py-14">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60"><div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-rose-700/15 blur-3xl"/><div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl"/></div>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Dedicated Aadhaar guide shelf with its own independent intro video record. */}
        <div className="relative mb-10 rounded-2xl border border-amber-200/20 bg-slate-950/25 px-3 py-5 sm:px-5 sm:py-6">
          {/* Digital Skills heading — separate cool-tone grid panel above its intro poster */}
          <div className="relative isolate mb-6 overflow-hidden rounded-xl border-y border-cyan-300/35 bg-[linear-gradient(110deg,#081b27_0%,#102b35_48%,#101827_100%)] px-3 py-5 text-center shadow-[0_16px_42px_-28px_rgba(34,211,238,.48)] sm:py-6">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-55" style={{backgroundImage:'linear-gradient(rgba(34,211,238,.17) 1px,transparent 1px),linear-gradient(90deg,rgba(34,211,238,.17) 1px,transparent 1px)',backgroundSize:'42px 42px'}} />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(8,145,178,.22),transparent_68%),linear-gradient(180deg,rgba(2,6,23,.08),rgba(2,6,23,.32))]" />
            <div className="relative z-[1] mx-auto max-w-3xl">
              <span data-visual-editor-key="vlc.heading.digital-skills-eyebrow" className="mb-2 inline-flex rounded-full border border-cyan-200/30 bg-cyan-300/10 px-3 py-1 text-[9px] font-black tracking-[.2em] text-cyan-100">{(isHindi ? media['vlc.section-headings']?.vlcDigitalSkillsEyebrow?.hindiTitle : media['vlc.section-headings']?.vlcDigitalSkillsEyebrow?.title) || 'TANSHU ONLINE · DIGITAL SKILLS'}</span>
              <h2 data-visual-editor-key="vlc.heading.digital-skills" className="text-xl font-extrabold tracking-tight text-white drop-shadow-[0_3px_14px_rgba(0,0,0,.75)] sm:text-2xl">
                {(isHindi ? media['vlc.section-headings']?.vlcDigitalSkills?.hindiTitle : media['vlc.section-headings']?.vlcDigitalSkills?.title) || t('vlc.kicker', 'DIGITAL SKILLS · CSC & GOVERNMENT SERVICE GUIDES')}
              </h2>
              <div className="mx-auto mt-3 h-1 w-28 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-300 shadow-[0_0_18px_rgba(34,211,238,.35)]"/>
            </div>
          </div>
          <div className="mb-6 flex justify-center">
            {(aadhaarIntroVideo?.videoUrl || aadhaarIntroVideo?.youtubeUrl) ? (
              <div data-vlc-video-reveal className="vlc-video-reveal vlc-digital-skills-intro flex w-full justify-center">
                <FreeIntroVideoCard video={{...aadhaarIntroVideo,title:(!aadhaarIntroVideo.title||aadhaarIntroVideo.title.trim().toLowerCase().startsWith('welcome to tanshu online'))?(isHindi?'Digital Skills · CSC एवं सरकारी सेवा गाइड':'Digital Skills · CSC & Government Service Guides'):aadhaarIntroVideo.title,hindiTitle:(!aadhaarIntroVideo.hindiTitle||aadhaarIntroVideo.hindiTitle.trim().toLowerCase().startsWith('welcome to tanshu online')||aadhaarIntroVideo.hindiTitle.trim()==='आधार कार्ड अपडेट और करेक्शन की पूरी जानकारी')?'डिजिटल स्किल्स · CSC एवं सरकारी सेवा गाइड':aadhaarIntroVideo.hindiTitle,description:aadhaarIntroVideo.description?.includes('✓')?aadhaarIntroVideo.description:(isHindi?'✓ आधार पिता का नाम बदलें · ✓ आधार जन्मतिथि (DOB) बदलें · ✓ आधार नाम बदलें':'✓ Aadhaar Father Name Change · ✓ Aadhaar Date of Birth (DOB) Change · ✓ Aadhaar Name Change'),aboutHi:aadhaarIntroVideo.aboutHi || '✓ आधार पिता का नाम बदलें · ✓ आधार जन्मतिथि (DOB) बदलें · ✓ आधार नाम बदलें',aboutEn:aadhaarIntroVideo.aboutEn || '✓ Aadhaar Father Name Change · ✓ Aadhaar Date of Birth (DOB) Change · ✓ Aadhaar Name Change'}} variant="poster-overlay" />
              </div>
            ) : (
              aadhaarIntroVideo ? (
                <div data-vlc-video-reveal className="vlc-video-reveal relative mx-auto flex w-full max-w-[390px] flex-col overflow-hidden rounded-2xl border border-amber-200/70 bg-white shadow-[0_22px_55px_-18px_rgba(2,44,34,.55)]">
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-900" style={aadhaarIntroVideo.backgroundImageUrl?{backgroundImage:`linear-gradient(rgba(5,12,25,.28),rgba(12,12,28,.5)),url("${aadhaarIntroVideo.backgroundImageUrl}")`,backgroundSize:'cover',backgroundPosition:'center'}:undefined}>
                    {aadhaarIntroVideo.thumbnailUrl ? <img src={aadhaarIntroVideo.thumbnailUrl} alt={aadhaarIntroVideo.title || 'Digital Skills thumbnail'} className="h-full w-full object-cover"/> : <div className="grid h-full place-items-center text-white"><GraduationCap className="h-12 w-12"/></div>}
                    <span className="absolute bottom-2 right-2 rounded bg-black/75 px-2 py-1 text-[9px] font-bold tracking-wider text-white">DIGITAL SKILLS</span>
                  </div>
                  <div className="relative flex flex-col items-center px-5 py-5 text-center text-slate-900 sm:px-8" style={{backgroundImage:aadhaarIntroVideo.backgroundImageUrl?`linear-gradient(rgba(255,255,255,.48),rgba(239,250,245,.62)),url("${aadhaarIntroVideo.backgroundImageUrl}")`:'linear-gradient(rgba(255,255,255,.92),rgba(239,250,245,.96))',backgroundSize:'cover',backgroundPosition:'center'}}>
                    <span className="mb-3 inline-flex rounded-full border border-amber-300 bg-gradient-to-r from-amber-100 via-yellow-200 to-amber-100 px-3 py-1 text-[9px] font-black tracking-wider text-amber-950 shadow-sm">{isHindi?'डिजिटल स्किल्स गाइड':'DIGITAL SKILLS GUIDE'}</span>
                    <h3 className="text-lg font-black leading-tight text-slate-950 sm:text-xl">{isHindi?(aadhaarIntroVideo.hindiTitle || aadhaarIntroVideo.title):aadhaarIntroVideo.title}</h3>
                    <p className="mt-2 max-w-[320px] text-[11px] leading-relaxed text-slate-700 sm:text-xs">{isHindi?(aadhaarIntroVideo.aboutHi || aadhaarIntroVideo.description):(aadhaarIntroVideo.aboutEn || aadhaarIntroVideo.description)}</p>
                    <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200/70 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-5 py-2 text-xs font-extrabold text-white shadow-lg">{isHindi?'वीडियो जल्द उपलब्ध होगा':'Video coming soon'}</span>
                  </div>
                </div>
              ) : (
              <div data-vlc-video-reveal className="vlc-video-reveal relative mx-auto flex w-full max-w-[390px] flex-col overflow-hidden rounded-2xl border border-amber-200/70 bg-white shadow-[0_22px_55px_-18px_rgba(2,44,34,.55)]">
                <div className="relative aspect-video w-full overflow-hidden bg-[linear-gradient(135deg,#101827_0%,#18283a_48%,#241b31_100%)]">
                  <div aria-hidden="true" className="absolute inset-0 opacity-25" style={{backgroundImage:'linear-gradient(rgba(251,191,36,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(251,191,36,.22) 1px,transparent 1px)',backgroundSize:'28px 28px'}} />
                  <div className="absolute inset-0 grid place-items-center">
                    <div className="rounded-full border-2 border-white/90 bg-emerald-500 p-4 text-white shadow-xl"><Play className="h-7 w-7 fill-current"/></div>
                  </div>
                  <span className="absolute bottom-2 right-2 rounded bg-black/75 px-2 py-1 text-[9px] font-bold tracking-wider text-white">16:9 VIDEO THUMBNAIL</span>
                </div>
                <div className="relative flex flex-col items-center px-5 py-5 text-center text-slate-900 sm:px-8" style={{backgroundImage:'linear-gradient(rgba(255,255,255,.82),rgba(239,250,245,.9)),radial-gradient(circle at 20% 20%,#fff7d6,#e7f7ee)'}}>
                  <span className="mb-3 inline-flex rounded-full border border-amber-300 bg-gradient-to-r from-amber-100 via-yellow-200 to-amber-100 px-3 py-1 text-[9px] font-black tracking-wider text-amber-950 shadow-sm">FREE INTRO VIDEO</span>
                  <h3 className="text-lg font-black leading-tight text-slate-950 sm:text-xl">{isHindi?'Digital Skills · CSC एवं सरकारी सेवा गाइड':'Digital Skills · CSC & Government Service Guides'}</h3>
                  <p className="mt-2 max-w-[320px] text-[11px] leading-relaxed text-slate-700 sm:text-xs">{isHindi ? '✓ पिता का नाम बदलें · ✓ जन्मतिथि (DOB) बदलें · ✓ आधार नाम बदलें' : '✓ Father Name Change · ✓ DOB Change · ✓ Aadhaar Name Change'}</p>
                  <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-200/70 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-5 py-2 text-xs font-extrabold text-white shadow-lg"><Play className="h-3.5 w-3.5 fill-current"/> Watch Free</span>
                </div>
              </div>
              )
            )}
          </div>

          <div className="mb-4 text-center">
            <p data-visual-editor-key="vlc.heading.aadhaar-guides" className="text-[10px] font-black tracking-[.18em] text-amber-200">{(isHindi ? media['vlc.section-headings']?.vlcAadhaarGuides?.hindiTitle : media['vlc.section-headings']?.vlcAadhaarGuides?.title) || 'TANSHU ONLINE · AADHAAR GUIDES'}</p>
            <p className="mt-1 text-xs text-slate-300">Choose the guide you need · अपनी जरूरत की गाइड चुनें</p>
          </div>
          <div className="grid grid-cols-1 items-stretch justify-items-center gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <GuideTeaserCard
              side="left"
              isHindi={isHindi}
              image={media['vlc-guide:documents']?.imageUrl}
              background={media['vlc-guide:documents-background']?.imageUrl}
              imageAspect={media['vlc-guide:documents']?.aspect || '16:9'}
              title={isHindi ? 'आधार फादर नेम चेंज' : 'Aadhaar Father Name Change'}
              onAction={openDocumentLibrary}
            />
            <AadhaarGuideSelectorCard guideType="dob" isHindi={isHindi} image={media['vlc-guide:steps']?.imageUrl} background={media['vlc-guide:dob-background']?.imageUrl} imageAspect={media['vlc-guide:steps']?.aspect || '16:9'}/>
            <AadhaarGuideSelectorCard guideType="name" isHindi={isHindi} image={media['vlc-guide:without-document']?.imageUrl} background={media['vlc-guide:name-background']?.imageUrl} imageAspect={media['vlc-guide:without-document']?.aspect || '16:9'}/>
          </div>
        </div>

        {/* Video Learning Center — premium grid section marker */}
        <div className="relative isolate mb-7 overflow-hidden border-y border-amber-300/35 bg-[linear-gradient(110deg,#160f18_0%,#25151b_48%,#111827_100%)] px-4 py-7 text-center shadow-[0_16px_42px_-28px_rgba(245,158,11,.55)] sm:py-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-55" style={{backgroundImage:'linear-gradient(rgba(251,191,36,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(251,191,36,.16) 1px,transparent 1px)',backgroundSize:'46px 46px'}} />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(180,83,9,.22),transparent_66%),linear-gradient(180deg,rgba(2,6,23,.12),rgba(2,6,23,.38))]" />
          <div className="relative z-[1] mx-auto flex max-w-3xl flex-col items-center gap-3">
            <span data-visual-editor-key="vlc.heading.learn-grow-eyebrow" className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-300/10 px-3 py-1 text-[9px] font-black tracking-[.22em] text-amber-200 shadow-[0_0_22px_rgba(245,158,11,.12)]">{(isHindi ? media['vlc.section-headings']?.vlcLearnGrowEyebrow?.hindiTitle : media['vlc.section-headings']?.vlcLearnGrowEyebrow?.title) || 'TANSHU ONLINE · LEARN & GROW'}</span>
            <h2 data-visual-editor-key="vlc.heading.video-learning-center" className="text-center text-2xl font-extrabold tracking-tight text-white drop-shadow-[0_3px_14px_rgba(0,0,0,.75)] sm:text-3xl">
              {(isHindi ? media['vlc.section-headings']?.vlcVideoLearningCenter?.hindiTitle : media['vlc.section-headings']?.vlcVideoLearningCenter?.title) || t('vlc.title', 'Video Learning Center')}
            </h2>
            <p data-visual-editor-key="vlc.heading.video-learning-center-description" className="max-w-xl text-xs leading-relaxed text-slate-200 drop-shadow sm:text-sm">
              {(isHindi ? media['vlc.section-headings']?.vlcVideoLearningCenterDescription?.hindiTitle : media['vlc.section-headings']?.vlcVideoLearningCenterDescription?.title) || t(
                'vlc.desc',
                'Step-by-step video masterclasses and quick guides for daily cyber cafe operations and government portals.'
              )}
            </p>
            <button
              onClick={onOpenCatalog}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-300/55 bg-slate-950/55 px-3.5 py-2 text-xs font-bold text-amber-100 shadow-lg backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-amber-200 hover:bg-amber-300/15 hover:text-white hover:shadow-amber-900/30"
            >
              <span>{t('vlc.viewAll', 'View All Videos')}</span>
              <ArrowRight className="w-3.5 h-3.5 tanshu-cta-arrow" />
            </button>
          </div>
        </div>

        {/* Public catalog shows paid videos only. */}
        {/* Visual-only highlight for the ₹39 Aadhaar offer card. Payment and playback components remain untouched. */}
        <style>{`
.vlc-video-reveal { opacity: 0; transition: opacity .65s ease; }
.vlc-video-reveal.is-vlc-video-visible { opacity: 1; }
@media (hover: hover) and (pointer: fine) { .vlc-thumbnail:hover .vlc-thumbnail-play { opacity: 1; } .vlc-thumbnail:hover .vlc-thumbnail-play span { border-color: rgb(253 230 138); background: rgb(251 191 36); color: rgb(15 23 42); box-shadow: 0 0 0 3px rgb(251 191 36 / 18%), 0 10px 28px rgb(0 0 0 / 35%); transform: scale(1.08); } }
.vlc-digital-skills-intro .vlc-intro-play-button span { opacity:0; transform:translateY(9px) scale(.86); transition:opacity .32s ease, transform .42s cubic-bezier(.2,.8,.2,1), box-shadow .32s ease; }
@media (hover: hover) and (pointer: fine) { .vlc-digital-skills-intro:hover .vlc-intro-play-button span, .vlc-digital-skills-intro:focus-within .vlc-intro-play-button span { opacity:1; transform:translateY(0) scale(1); box-shadow:0 12px 30px rgba(0,0,0,.42),0 0 0 4px rgba(16,185,129,.16); } }
@media (hover: none), (pointer: coarse) { .vlc-digital-skills-intro .vlc-intro-play-button span { opacity:1; transform:none; } }
@media (hover: hover) and (pointer: fine) { .vlc-center-video:hover .vlc-intro-play-button span, .vlc-center-video:focus-within .vlc-intro-play-button span { opacity:1; transform:translateY(0) scale(1); box-shadow:0 12px 30px rgba(0,0,0,.42),0 0 0 4px rgba(16,185,129,.16); } }
@media (hover: none), (pointer: coarse) { .vlc-center-video .vlc-intro-play-button span { opacity:1; transform:none; } }
@media (prefers-reduced-motion: reduce) { .vlc-center-video .vlc-intro-play-button span { transition:none; } }
@media (hover: none), (pointer: coarse) { .vlc-thumbnail-play { display: none; } }
@media (prefers-reduced-motion: reduce) { .vlc-video-reveal, .vlc-video-reveal.is-vlc-video-visible { opacity: 1; transition: none; } }
@keyframes premium-border-flow { 0% { background-position: -110% 0, 110% 100%, 0 110%, 100% -110%; } 100% { background-position: 110% 0, -110% 100%, 0 -110%, 100% 110%; } }
@keyframes premium-halo-pulse { from { opacity: .32; filter: blur(10px); } to { opacity: .68; filter: blur(16px); } }
.future-tool-glow, .video39-active-glow { position: relative; isolation: isolate; border-color: rgba(103,232,249,.78) !important; box-shadow: 0 0 0 1px rgba(103,232,249,.16), 0 0 22px rgba(190,24,93,.18), 0 0 38px rgba(168,85,247,.12); }
.future-tool-glow::before, .video39-active-glow::before { content: ""; position: absolute; inset: -5px; z-index: -1; border-radius: inherit; background: linear-gradient(115deg, rgba(190,24,93,.62), rgba(167,139,250,.52), rgba(244,114,182,.42), rgba(56,189,248,.58)); animation: premium-halo-pulse 3.6s ease-in-out infinite alternate; pointer-events: none; }
.future-tool-glow::after, .video39-active-glow::after { content: ""; position: absolute; inset: 0; z-index: 3; border-radius: inherit; padding: 2px; background-image: linear-gradient(90deg, transparent 0%, rgba(34,211,238,.98) 24%, rgba(167,139,250,.98) 62%, transparent 100%), linear-gradient(270deg, transparent 0%, rgba(244,114,182,.98) 28%, rgba(56,189,248,.98) 70%, transparent 100%), linear-gradient(180deg, transparent 0%, rgba(167,139,250,.98) 28%, rgba(34,211,238,.98) 70%, transparent 100%), linear-gradient(0deg, transparent 0%, rgba(103,232,249,.98) 28%, rgba(192,132,252,.98) 70%, transparent 100%); background-size: 220% 2px, 220% 2px, 2px 220%, 2px 220%; background-position: -110% 0, 110% 100%, 0 110%, 100% -110%; background-repeat: no-repeat; -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: premium-border-flow 5.2s linear infinite; pointer-events: none; }
.future-tool-glow:hover, .video39-active-glow:hover { box-shadow: 0 0 0 1px rgba(103,232,249,.28), 0 0 30px rgba(190,24,93,.28), 0 0 44px rgba(192,132,252,.18); }
.vlc-web-corner { position:absolute; top:0; bottom:0; width:24%; opacity:.28; background-image: repeating-linear-gradient(32deg, transparent 0 23px, rgba(244,63,94,.34) 24px 25px, transparent 26px 48px), repeating-linear-gradient(148deg, transparent 0 23px, rgba(251,191,36,.25) 24px 25px, transparent 26px 48px); mask-image: linear-gradient(to bottom, transparent, #000 18%, #000 82%, transparent); }
.vlc-web-left { left:0; } .vlc-web-right { right:0; transform:scaleX(-1); }
/* Keep both guide cards perfectly still so their text is crisp even without hover. */
.vlc-guide-card { animation:none; transform:translateZ(0); backface-visibility:hidden; }\n.vlc-guide-card.vlc-video-reveal { transition-delay: 0ms; }\n@media (min-width:640px) { .vlc-guide-card-left, .vlc-guide-card-right { max-width:220px; } }
.vlc-guide-card-right { animation:none; }\n/* Two subtle animated bridges connect the three equal portrait cards. */\n.vlc-connector { display:none; position:absolute; z-index:0; top:50%; height:2px; overflow:visible; border-radius:999px; background:linear-gradient(90deg,rgba(251,191,36,.08),rgba(251,191,36,.9),rgba(244,114,182,.78),rgba(251,191,36,.08)); background-size:200% 100%; box-shadow:0 0 9px rgba(244,63,94,.25),0 0 18px rgba(251,191,36,.14); animation:vlc-connector-flow 3.8s ease-in-out infinite; pointer-events:none; }\n.vlc-connector-left { left:calc(33.333% - 44px); width:88px; }\n.vlc-connector-right { left:calc(66.666% - 44px); width:88px; animation-delay:-1.9s; }\n.vlc-connector span { position:absolute; top:50%; left:0; width:7px; height:7px; margin-top:-3.5px; border-radius:50%; background:#fde68a; box-shadow:0 0 8px 2px rgba(251,191,36,.7),0 0 16px rgba(192,132,252,.4); animation:vlc-connector-pulse 3.8s ease-in-out infinite; }\n.vlc-connector-right span { animation-delay:-1.9s; }\n@keyframes vlc-connector-flow { 0%,100% { opacity:.28; background-position:0% 50%; } 50% { opacity:.95; background-position:100% 50%; } }\n@keyframes vlc-connector-pulse { 0% { left:0; opacity:0; transform:scale(.7); } 12% { opacity:1; } 88% { opacity:1; } 100% { left:calc(100% - 7px); opacity:0; transform:scale(1.15); } }\n@media (min-width:1024px) { .vlc-connector { display:block; } }

/* Compact floating guidance hints: visual-only, no layout or button-size changes. */
.vlc-guidance-hint { position:relative; isolation:isolate; }
.vlc-guidance-hint::after {
  content:attr(data-vlc-hint); position:absolute; z-index:40; left:50%; bottom:calc(100% + 7px);
  width:max-content; max-width:108px; white-space:normal; text-align:center;
  padding:5px 8px; border:1px solid rgba(245,211,133,.72); border-radius:999px;
  background:linear-gradient(135deg,rgba(28,24,18,.98),rgba(67,48,22,.97));
  color:#fff3d2; font-size:8px; font-weight:800; line-height:1.25; letter-spacing:.01em;
  box-shadow:0 5px 16px rgba(0,0,0,.42),0 0 12px rgba(245,190,82,.16);
  opacity:0; pointer-events:none; transform:translate(-50%,5px) scale(.96);
  animation:vlc-guidance-hint-cycle 18s ease-in-out infinite;
}
.vlc-guidance-hint::before {
  content:""; position:absolute; z-index:41; left:50%; bottom:calc(100% + 2px);
  width:7px; height:7px; border-right:1px solid rgba(245,211,133,.72);
  border-bottom:1px solid rgba(245,211,133,.72); background:#302516;
  transform:translateX(-50%) rotate(45deg); opacity:0; pointer-events:none;
  animation:vlc-guidance-hint-cycle 18s ease-in-out infinite;
}
.vlc-guidance-hint::before { animation-name:vlc-guidance-caret-cycle; }
.vlc-hint-two::after { animation-delay:-6s; } .vlc-hint-two::before { animation-delay:-6s; }
.vlc-hint-three::after { animation-delay:-12s; } .vlc-hint-three::before { animation-delay:-12s; }
@keyframes vlc-guidance-hint-cycle {
  0%,3% { opacity:0; transform:translate(-50%,5px) scale(.96); }
  6%,13% { opacity:1; transform:translate(-50%,0) scale(1); }
  17%,100% { opacity:0; transform:translate(-50%,-2px) scale(.98); }
}
@keyframes vlc-guidance-caret-cycle { 0%,3%,17%,100% { opacity:0; } 6%,13% { opacity:1; } }
@media (hover:hover) and (pointer:fine) {
  .vlc-guidance-hint:hover::after,.vlc-guidance-hint:focus-visible::after,
  .vlc-guidance-hint:hover::before,.vlc-guidance-hint:focus-visible::before {
    opacity:1; animation:none; transform:translate(-50%,0) scale(1);
  }
}
@media (prefers-reduced-motion:reduce) {
  .vlc-guidance-hint::after,.vlc-guidance-hint::before { animation:none; }
}

.vlc-guide-card:hover { animation:none; }
@media (prefers-reduced-motion: reduce) { .vlc-guide-card, .vlc-guide-card::before, .vlc-connector, .vlc-connector span { transition:none; animation:none; translate:none; } .vlc-connector { opacity:.45; } }
@media (prefers-reduced-motion: reduce) { .future-tool-glow::before, .video39-active-glow::before, .future-tool-glow::after, .video39-active-glow::after { animation: none; } }
      `}</style>
        {introVideo?.isActive && introVideo?.youtubeUrl && (
          <div className="relative mb-6 rounded-2xl border border-rose-300/20 bg-slate-950/30 px-3 py-5 sm:px-5 sm:py-6">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-70">
              <div className="vlc-web-corner vlc-web-left" />
              <div className="vlc-web-corner vlc-web-right" />
              <div className="absolute inset-x-1/4 top-0 h-px bg-gradient-to-r from-transparent via-rose-300/50 to-transparent" />
            </div>
            <div className="vlc-showcase-grid relative flex justify-center">
              <div data-vlc-video-reveal className="vlc-video-reveal vlc-center-video flex w-full justify-center">
                <FreeIntroVideoCard video={introVideo} variant="poster-overlay" />
              </div>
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

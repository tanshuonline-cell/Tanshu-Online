import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
type Intro = {title:string;description?:string;youtubeUrl:string;thumbnailUrl?:string;duration?:string;isActive:boolean};
type CardVariant = 'portrait' | 'compact';
const youtubeId=(url:string)=>{try{const u=new URL(url);const h=u.hostname.toLowerCase().replace(/^www\./,'');const id=h==='youtu.be'?u.pathname.split('/').filter(Boolean)[0]:u.searchParams.get('v')||u.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{11})/)?.[1];return ['youtube.com','youtube-nocookie.com','youtu.be'].includes(h)&&id&&/^[\w-]{11}$/.test(id)?id:null;}catch{return null;}};
export const FreeIntroVideoCard:React.FC<{video:Intro;variant?:CardVariant}>=({video,variant='portrait'})=>{
  const [playing,setPlaying]=useState(false);
  const {isHindi}=useLanguage();
  const id=youtubeId(video.youtubeUrl);
  if(!id||!video.isActive)return null;
  const thumb=video.thumbnailUrl||'https://img.youtube.com/vi/'+id+'/hqdefault.jpg';
  const compact=variant==='compact';
  useEffect(()=>{
    if(!playing)return;
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const handleKeyDown=(event:KeyboardEvent)=>{if(event.key==='Escape')setPlaying(false);};
    window.addEventListener('keydown',handleKeyDown);
    return ()=>{
      document.body.style.overflow=previousOverflow;
      window.removeEventListener('keydown',handleKeyDown);
    };
  },[playing]);
  return <>
    <div className={compact?"free-intro-compact group relative mx-auto flex w-full max-w-[300px] flex-col overflow-hidden rounded-2xl border border-emerald-200/50 bg-gradient-to-br from-[#fffdf4] via-white to-[#e8f8ef] p-2.5 shadow-[0_16px_38px_-18px_rgba(2,44,34,.38)] transition-all duration-500 ease-out hover:-translate-y-1.5 hover:scale-[1.01] hover:border-emerald-300 hover:shadow-[0_28px_60px_-18px_rgba(16,185,129,.48)] hover:ring-1 hover:ring-emerald-200/60 focus-within:-translate-y-1":"group relative flex aspect-[3/4] w-full flex-col overflow-hidden rounded-[1.4rem] border border-amber-300/80 bg-gradient-to-br from-[#fffdf4] via-white to-[#e8f8ef] p-2.5 shadow-[0_22px_55px_-18px_rgba(2,44,34,.42)] transition-shadow duration-300 hover:shadow-[0_30px_65px_-18px_rgba(5,150,105,.38)] sm:p-3"}>
      <div className={compact?"relative aspect-video overflow-hidden rounded-xl bg-slate-950":"relative min-h-0 flex-[1.8] overflow-hidden rounded-[.95rem] bg-slate-950"}>
        <img src={thumb} alt="" className={compact?"absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.045]":"absolute inset-0 h-full w-full object-cover object-top"} loading="lazy"/>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-950/75 to-transparent"/>
        <button type="button" onClick={()=>setPlaying(true)} aria-label="Play free intro video" className="vlc-intro-play-button absolute inset-0 z-[1] grid place-items-center rounded-[.95rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300">
          <span className={compact?"free-intro-play-cue flex h-12 w-12 translate-y-2 scale-90 items-center justify-center rounded-full border-2 border-white/90 bg-gradient-to-br from-emerald-400 to-emerald-700 text-white opacity-0 shadow-[0_10px_35px_rgba(0,0,0,.4)] transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:scale-100 group-focus-within:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none":"flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/90 bg-gradient-to-br from-emerald-400 to-emerald-700 text-white shadow-[0_10px_35px_rgba(0,0,0,.4)]"}>
            <Play className="ml-1 h-5 w-5 fill-current"/>
          </span>
        </button>
        {video.duration&&<span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 font-mono text-[10px] text-white">{video.duration}</span>}
      </div>
      <div className={compact?"flex flex-col items-center px-1 pb-1 pt-2 text-center":"flex flex-[1] flex-col items-center justify-center px-1 pb-1 pt-3 text-center"}>
        <span className="mb-2 inline-flex rounded-full border border-amber-300 bg-gradient-to-r from-amber-100 via-yellow-200 to-amber-100 px-3 py-1 text-[9px] font-black tracking-wider text-amber-950 shadow-sm">{compact?(isHindi?'मुफ्त प्रैक्टिकल वीडियो':'FREE PRACTICAL VIDEO'):'FREE INTRO VIDEO'}</span>
        <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-slate-950">{compact?video.title:(isHindi?'Tanshu Online में आपका स्वागत है':'Welcome to Tanshu Online')}</h3>
        {video.description&&<p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-600">{video.description}</p>}
        {!compact&&<p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-600">{isHindi?'इस मुफ्त परिचय वीडियो से अपनी डिजिटल स्किल सीखने की शुरुआत करें।':'Start your digital learning journey with this free introduction.'}</p>}
        <button type="button" onClick={()=>setPlaying(true)} className="mt-2 inline-flex items-center gap-2 rounded-full border border-emerald-200/50 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-4 py-2 text-[10px] font-extrabold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:scale-[1.04] hover:border-emerald-100 hover:brightness-110 hover:shadow-[0_10px_24px_rgba(16,185,129,.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 active:translate-y-0 motion-reduce:transition-none"><Play className="h-3 w-3 fill-current"/> {isHindi?'मुफ्त में देखें':'Watch Free'}</button>
      </div>
    </div>
    {playing&&createPortal(
      <div
        className="fixed inset-0 z-[1000] flex items-center justify-center overflow-y-auto bg-slate-950/90 p-3 backdrop-blur-md sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label={video.title}
        onMouseDown={(event)=>{if(event.target===event.currentTarget)setPlaying(false);}}
      >
        <div className="relative my-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-[0_28px_90px_rgba(0,0,0,.7)]">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-slate-900 px-3 py-3 text-white sm:px-5">
            <div className="min-w-0">
              <span className="mb-1 inline-flex rounded-full border border-emerald-300/30 bg-emerald-400/10 px-2 py-0.5 text-[9px] font-black tracking-wider text-emerald-200">{isHindi?'मुफ्त वीडियो':'FREE VIDEO'}</span>
              <h3 className="truncate text-sm font-bold sm:text-base">{video.title}</h3>
            </div>
            <button type="button" onClick={()=>setPlaying(false)} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300" aria-label={isHindi?'वीडियो बंद करें':'Close video'} title={isHindi?'वीडियो बंद करें':'Close video'}>
              <X className="h-4 w-4"/><span>{isHindi?'बंद करें':'Close'}</span>
            </button>
          </div>
          <div className="aspect-video w-full overflow-hidden bg-black">
            <iframe className="block h-full w-full border-0" src={'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&controls=1'} title={video.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/>
          </div>
        </div>
      </div>,
      document.body
    )}
  </>;
};

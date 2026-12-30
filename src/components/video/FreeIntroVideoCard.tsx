import React, { useState } from 'react';
import { Play, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
type Intro = {title:string;description?:string;youtubeUrl:string;thumbnailUrl?:string;duration?:string;isActive:boolean};
const youtubeId=(url:string)=>{try{const u=new URL(url);const h=u.hostname.toLowerCase().replace(/^www\./,'');const id=h==='youtu.be'?u.pathname.split('/').filter(Boolean)[0]:u.searchParams.get('v')||u.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{11})/)?.[1];return ['youtube.com','youtube-nocookie.com','youtu.be'].includes(h)&&id&&/^[\w-]{11}$/.test(id)?id:null;}catch{return null;}};
export const FreeIntroVideoCard:React.FC<{video:Intro}>=({video})=>{
  const [playing,setPlaying]=useState(false);
  const {isHindi}=useLanguage();
  const id=youtubeId(video.youtubeUrl);
  if(!id||!video.isActive)return null;
  const thumb=video.thumbnailUrl||'https://img.youtube.com/vi/'+id+'/hqdefault.jpg';
  return <>
    <div className="group relative flex aspect-[9/16] w-full flex-col overflow-hidden rounded-[1.4rem] border border-amber-300/80 bg-gradient-to-br from-[#fffdf4] via-white to-[#e8f8ef] p-2.5 shadow-[0_22px_55px_-18px_rgba(2,44,34,.42)] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_30px_65px_-18px_rgba(5,150,105,.38)] sm:p-3">
      <div className="relative min-h-0 flex-[1.8] overflow-hidden rounded-[.95rem] bg-slate-950">
        <img src={thumb} alt="" className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" loading="lazy"/>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-950/75 to-transparent"/>
        <button type="button" onClick={()=>setPlaying(true)} aria-label="Play free intro video" className="absolute inset-0 z-[1] grid place-items-center rounded-[.95rem]">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/90 bg-gradient-to-br from-emerald-400 to-emerald-700 text-white shadow-[0_10px_35px_rgba(0,0,0,.4)] transition-transform duration-300 group-hover:scale-110"><Play className="ml-1 h-6 w-6 fill-current"/></span>
        </button>
      </div>
      <div className="flex flex-[1] flex-col items-center justify-center px-1 pb-1 pt-3 text-center">
        <span className="mb-2 inline-flex rounded-full border border-amber-300 bg-gradient-to-r from-amber-100 via-yellow-200 to-amber-100 px-3 py-1 text-[9px] font-black tracking-wider text-amber-950 shadow-sm">FREE INTRO VIDEO</span>
        <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-slate-950">{isHindi ? 'Tanshu Online में आपका स्वागत है' : 'Welcome to Tanshu Online'}</h3>
        <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-600">{isHindi ? 'इस मुफ्त परिचय वीडियो से अपनी डिजिटल स्किल सीखने की शुरुआत करें।' : 'Start your digital learning journey with this free introduction.'}</p>
        <button type="button" onClick={()=>setPlaying(true)} className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-200/50 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-4 py-2 text-[10px] font-extrabold text-white shadow-lg transition-transform hover:scale-105"><Play className="h-3 w-3 fill-current"/> Watch Free Intro</button>
      </div>
    </div>
    {playing&&<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 sm:p-6" role="dialog" aria-modal="true"><div className="w-full max-w-5xl"><div className="mb-2 flex justify-end"><button type="button" onClick={()=>setPlaying(false)} className="rounded-lg bg-white/10 p-2 text-white" aria-label="Close video"><X className="h-5 w-5"/></button></div><div className="mx-auto aspect-[9/16] h-[min(75dvh,746px)] max-w-full overflow-hidden rounded-xl bg-black"><iframe className="h-full w-full border-0" src={'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0'} title={video.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/></div></div></div>}
  </>;
};

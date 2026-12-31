// CI-only marker: no runtime behavior change.
// Keep this source-path change behavior-neutral to exercise release checks.
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
type Intro = {title:string;description?:string;youtubeUrl?:string;videoUrl?:string;thumbnailUrl?:string;duration?:string;isActive:boolean};
type CardVariant = 'portrait' | 'compact' | 'homepage-intro' | 'homepage-feature';
const videoSource=(raw:string):{kind:'embed'|'file';url:string;thumbnail?:string}|null=>{try{const u=new URL(raw);if(u.protocol!=='https:')return null;const h=u.hostname.toLowerCase().replace(/^www[.]/,'');if(['youtube.com','youtube-nocookie.com','m.youtube.com','music.youtube.com','youtu.be'].includes(h)){const parts=u.pathname.split('/').filter(Boolean);const id=h==='youtu.be'?parts[0]:u.pathname==='/watch'?u.searchParams.get('v'):['embed','shorts','live'].includes(parts[0])?parts[1]:'';return id&&/^[\w-]{11}$/.test(id)?{kind:'embed' as const,url:'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0',thumbnail:'https://img.youtube.com/vi/'+id+'/hqdefault.jpg'}:null;}if(h==='drive.google.com'){const id=u.pathname.match(/^[/]file[/]d[/]([A-Za-z0-9_-]{10,200})(?:[/]|$)/)?.[1]||(['/open','/uc'].includes(u.pathname)?u.searchParams.get('id')||'':'');return /^[A-Za-z0-9_-]{10,200}$/.test(id)?{kind:'embed' as const,url:'https://drive.google.com/file/d/'+id+'/preview'}:null;}if(h==='iframe.videodelivery.net'){const id=u.pathname.split('/').filter(Boolean)[0]||'';return /^[a-f0-9]{32}$/i.test(id)&&u.pathname==='/'+id?{kind:'embed' as const,url:'https://iframe.videodelivery.net/'+id}:null;}if(/[.](mp4|webm)([?]|$)/i.test(u.pathname+u.search))return {kind:'file' as const,url:raw};}catch{}return null;};
export const FreeIntroVideoCard:React.FC<{video:Intro;variant?:CardVariant}>=({video,variant='portrait'})=>{
  const [playing,setPlaying]=useState(false);
  const [thumbnailIsPortrait,setThumbnailIsPortrait]=useState(false);
  const {isHindi}=useLanguage();
  const source=videoSource(video.videoUrl||video.youtubeUrl||'');
  useEffect(()=>{
    if(!playing)return;
    const previousOverflow=document.body.style.overflow;
    const onKeyDown=(event:KeyboardEvent)=>{if(event.key==='Escape')setPlaying(false);};
    document.body.style.overflow='hidden';
    document.addEventListener('keydown',onKeyDown);
    return()=>{document.body.style.overflow=previousOverflow;document.removeEventListener('keydown',onKeyDown);};
  },[playing]);
  if(!video.isActive)return null;
  const thumb=video.thumbnailUrl||source?.thumbnail||'';
  const compact=variant==='compact';
  const homepageIntro=variant==='homepage-intro';
  const homepageFeature=variant==='homepage-feature';
  const modalIsPortrait=!homepageIntro&&thumbnailIsPortrait;
  return <>
    <div className={homepageIntro?"free-home-intro-card group relative mx-auto flex min-h-[210px] w-full max-w-[290px] flex-col overflow-hidden rounded-xl border border-emerald-300/35 bg-gradient-to-br from-[#062a27] via-[#0c2436] to-[#10233d] p-2.5 text-center shadow-[0_14px_34px_-18px_rgba(16,185,129,.32)] transition-all duration-500 ease-out hover:-translate-y-1 hover:border-emerald-200/70 hover:shadow-[0_22px_46px_-12px_rgba(16,185,129,.48)] focus-within:shadow-[0_0_0_2px_rgba(110,231,183,.28),0_22px_46px_-12px_rgba(16,185,129,.4)]":homepageFeature?"group relative mx-auto flex min-h-[260px] w-full max-w-[290px] flex-col overflow-hidden rounded-[1.4rem] border border-amber-200/80 bg-gradient-to-br from-[#fffdf4] via-white to-[#e8f8ef] p-3 text-center shadow-[0_22px_55px_-18px_rgba(2,44,34,.42)] transition-shadow duration-300 hover:shadow-[0_30px_65px_-18px_rgba(5,150,105,.38)] sm:p-3":compact?"free-intro-compact group relative mx-auto flex w-full max-w-[300px] flex-col overflow-hidden rounded-2xl border border-emerald-200/50 bg-gradient-to-br from-[#fffdf4] via-white to-[#e8f8ef] p-2.5 shadow-[0_16px_38px_-18px_rgba(2,44,34,.38)] transition-all duration-500 ease-out hover:-translate-y-1.5 hover:scale-[1.01] hover:border-emerald-300 hover:shadow-[0_28px_60px_-18px_rgba(16,185,129,.48)] hover:ring-1 hover:ring-emerald-200/60 focus-within:-translate-y-1":"group relative flex w-full max-w-[260px] flex-col overflow-hidden rounded-t-[1.35rem] rounded-b-[0.35rem] border border-amber-300/80 bg-gradient-to-br from-[#fffdf4] via-white to-[#e8f8ef] p-2.5 shadow-[0_22px_55px_-18px_rgba(2,44,34,.42)] transition-shadow duration-300 hover:shadow-[0_30px_65px_-18px_rgba(5,150,105,.38)] sm:p-3"}>
      <div className={homepageIntro&&!thumb?"hidden":homepageIntro?"relative aspect-video w-full overflow-hidden rounded-[1px] border border-white/10 bg-[#071b2b] shadow-[0_5px_16px_rgba(0,0,0,.28)]":homepageFeature?"relative aspect-video w-full overflow-hidden rounded-[.95rem] bg-slate-950":compact?"relative aspect-video overflow-hidden rounded-xl bg-slate-950":"relative aspect-video w-full overflow-hidden rounded-[.95rem] bg-slate-950"}>
        {thumb?<img src={thumb} alt="" onLoad={event=>{const image=event.currentTarget;setThumbnailIsPortrait(image.naturalHeight>image.naturalWidth);}} className={compact?"absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.045]":homepageIntro?"absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]":"absolute inset-0 h-full w-full object-cover object-center"} loading="lazy"/>:<div className={homepageIntro?"absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_50%_20%,rgba(52,211,153,.14),transparent_60%),linear-gradient(135deg,#092b2b,#10243c)]":"absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_50%_20%,rgba(52,211,153,.16),transparent_60%),linear-gradient(135deg,#10223e,#1c3042)]"}><span className="grid h-12 w-12 place-items-center rounded-full border border-emerald-200/50 bg-white/10 text-emerald-200"><Play className="ml-0.5 h-5 w-5 fill-current"/></span></div>}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-950/75 to-transparent"/>
        <button type="button" onClick={()=>setPlaying(true)} aria-label="Play free intro video" className={`vlc-intro-play-button absolute inset-0 z-[1] grid place-items-center ${homepageIntro?"rounded-[1px]":"rounded-[.95rem]"} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300`}>
          <span className={compact||homepageIntro?"free-intro-play-cue flex h-12 w-12 translate-y-2 scale-90 items-center justify-center rounded-full border-2 border-white/90 bg-gradient-to-br from-emerald-400 to-emerald-700 text-white opacity-0 shadow-[0_10px_35px_rgba(0,0,0,.4)] transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:scale-100 group-focus-within:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none":"flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/90 bg-gradient-to-br from-emerald-400 to-emerald-700 text-white shadow-[0_10px_35px_rgba(0,0,0,.4)]"}>
            <Play className="ml-1 h-5 w-5 fill-current"/>
          </span>
        </button>
        {video.duration&&<span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 font-mono text-[10px] text-white">{video.duration}</span>}
      </div>
      <div className={homepageIntro?"flex min-h-[40px] flex-col items-center justify-center px-1 pb-0 pt-1 text-center text-white":homepageFeature?"flex flex-1 flex-col items-center justify-center px-1 pb-1 pt-3 text-center":compact?"flex flex-col items-center px-1 pb-1 pt-2 text-center":"flex flex-col items-center px-1 pb-1 pt-3 text-center"}>
        <span className={homepageIntro?"mb-2 inline-flex rounded-full border border-emerald-200/50 bg-emerald-300/10 px-3 py-1 text-[9px] font-black tracking-wider text-emerald-200":"mb-2 inline-flex rounded-full border border-amber-300 bg-gradient-to-r from-amber-100 via-yellow-200 to-amber-100 px-3 py-1 text-[9px] font-black tracking-wider text-amber-950 shadow-sm"}>{homepageIntro?(isHindi?'फ्री इंट्रो वीडियो':'FREE INTRO VIDEO'):compact?(isHindi?'मुफ्त प्रैक्टिकल वीडियो':'FREE PRACTICAL VIDEO'):'FREE PRACTICAL VIDEO'}</span>
        <h3 className={homepageIntro?"line-clamp-2 text-sm font-extrabold leading-snug text-white":"line-clamp-2 text-sm font-extrabold leading-snug text-slate-950"}>{homepageIntro?(isHindi?'फ्री इंट्रो वीडियो':'Free Intro Video'):homepageFeature||compact?video.title:'Welcome to Tanshu Online'}</h3>
        
        {homepageFeature&&video.description&&<p className="mt-2 line-clamp-3 max-w-[300px] text-[10px] leading-relaxed text-slate-600">{video.description}</p>}
        {!compact&&!homepageIntro&&!homepageFeature&&<p className="mt-1 line-clamp-2 max-w-[250px] text-[10px] leading-relaxed text-slate-600">{isHindi?'वीडियो लर्निंग सेंटर के चार पेड वीडियो समझें और अपने लिए सही गाइड चुनें।':'Get a quick introduction to the Video Learning Center and choose the right guide from four paid videos.'}</p>}
        <button type="button" onClick={()=>setPlaying(true)} className={`mt-2 inline-flex items-center gap-2 rounded-full border border-emerald-200/50 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-4 py-1.5 text-[10px] font-extrabold text-white shadow-lg transition-all duration-500 hover:-translate-y-1 hover:scale-[1.04] hover:border-emerald-100 hover:brightness-110 hover:shadow-[0_10px_24px_rgba(16,185,129,.48)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 active:translate-y-0 motion-reduce:transition-none ${homepageIntro?"opacity-0 translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto group-focus-within:opacity-100 group-focus-within:translate-y-0 group-focus-within:pointer-events-auto [@media(hover:none)]:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:pointer-events-auto":" "}`}><Play className="h-3 w-3 fill-current"/> {isHindi?'Watch Free Video':homepageFeature?'Watch Free':'Watch Free Video'}</button>
      </div>
    </div>
    {playing&&createPortal(
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/90 p-3 sm:p-6"
        role="dialog"
        aria-modal="true"
        aria-label={video.title}
        onMouseDown={event=>{if(event.target===event.currentTarget)setPlaying(false);}}
      >
        <div className="relative flex max-h-[92dvh] w-full flex-col items-center justify-center" onMouseDown={event=>event.stopPropagation()}>
          <div className="mb-2 flex w-full max-w-5xl justify-end">
            <button type="button" autoFocus onClick={()=>setPlaying(false)} className="rounded-lg border border-white/20 bg-slate-900/90 p-2.5 text-white shadow-lg transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300" aria-label="Close video">
              <X className="h-5 w-5"/>
            </button>
          </div>
          <div
            className="overflow-hidden rounded-xl bg-black shadow-2xl"
            style={{
              width: modalIsPortrait ? 'min(92vw, calc(82dvh * 9 / 16), 460px)' : 'min(92vw, calc(82dvh * 16 / 9), 1100px)',
              aspectRatio: modalIsPortrait ? '9 / 16' : '16 / 9',
              maxHeight: '82dvh'
            }}
          >
            {source?.kind==='embed'
              ? <iframe className="h-full w-full border-0" src={source.url} title={video.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/>
              : source?.kind==='file'
                ? <video className="h-full w-full object-contain" src={source.url} controls autoPlay playsInline onLoadedMetadata={event=>{const player=event.currentTarget;setThumbnailIsPortrait(player.videoHeight>player.videoWidth);}}/>
                : <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-950 px-6 text-center text-white">
                    <Play className="h-8 w-8 text-emerald-300"/>
                    <p className="text-sm font-bold">{isHindi?'यह वीडियो अभी सेट नहीं किया गया है।':'This video has not been configured yet.'}</p>
                    <p className="text-xs text-slate-400">{isHindi?'कृपया बाद में दोबारा देखें।':'Please check back later.'}</p>
                  </div>}
          </div>
        </div>
      </div>,
      document.body
    )}
  </>;
};

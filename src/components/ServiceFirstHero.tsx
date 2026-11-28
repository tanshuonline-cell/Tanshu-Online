import React from 'react';
import { ArrowUpRight, Code2, Clapperboard, MessageCircle, Mic2, Palette, Youtube } from 'lucide-react';

const contact = 'https://wa.me/919360714846?text=' + encodeURIComponent('नमस्ते TANSHU ONLINE, मुझे आपकी ऑनलाइन सर्विस के बारे में जानकारी चाहिए।');

export const ServiceFirstHero: React.FC = () => (
  <section id="home" className="relative isolate overflow-hidden bg-[#07111f] text-white">
    <style>{`
      @keyframes service-glow { 0%,100% { transform: translate3d(0,0,0); opacity:.55 } 50% { transform: translate3d(18px,-12px,0); opacity:.9 } }
      @keyframes service-type { 0%,12% { width:0 } 55%,100% { width:100% } }
      @keyframes service-pulse { 0%,100% { opacity:.35; transform:scaleY(.45) } 50% { opacity:1; transform:scaleY(1) } }
      @keyframes service-marquee { to { transform:translateX(-50%) } }
      .service-glow { animation:service-glow 8s ease-in-out infinite }
      .service-type { overflow:hidden; white-space:nowrap; animation:service-type 5s steps(28,end) infinite }
      .service-wave span { transform-origin:bottom; animation:service-pulse 1s ease-in-out infinite }
      .service-wave span:nth-child(3n) { animation-delay:.2s }.service-wave span:nth-child(3n+1) { animation-delay:.45s }.service-wave span:nth-child(3n+2) { animation-delay:.7s }
      .service-marquee { animation:service-marquee 24s linear infinite }
      @media (prefers-reduced-motion:reduce) { .service-glow,.service-type,.service-wave span,.service-marquee { animation:none!important } }
    `}</style>
    <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl service-glow"/>
    <div className="pointer-events-none absolute -bottom-32 left-0 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl service-glow"/>
    <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.02fr_.98fr] lg:px-8 lg:py-24">
      <div className="relative z-10">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-white/[.06] px-3 py-1.5 text-xs font-bold tracking-wide text-cyan-100"><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]"/> TANSHU ONLINE · DIGITAL WORK STUDIO</div>
        <h1 className="max-w-2xl text-4xl font-black leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">आपका ऑनलाइन काम,<br/><span className="bg-gradient-to-r from-cyan-300 via-blue-300 to-violet-300 bg-clip-text text-transparent">हमारी विशेषज्ञता।</span></h1>
        <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">YouTube चैनल सेटअप, थंबनेल डिज़ाइन, वीडियो और वॉइस-ओवर एडिटिंग, वेबसाइट, ऐप और क्रिएटिव काम—अपनी ज़रूरत बताइए, हम काम की सही दिशा और कोटेशन साझा करेंगे।</p>
        <div className="mt-8 flex flex-wrap gap-3"><a href={contact} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-cyan-900/30 transition hover:-translate-y-0.5 hover:bg-cyan-200"><MessageCircle size={17}/> काम करवाने के लिए संपर्क करें <ArrowUpRight size={17}/></a><a href="#business-services" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[.06] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/10">सर्विसेज़ देखें <ArrowUpRight size={17}/></a></div>
        <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-xs font-semibold text-slate-400"><span className="inline-flex items-center gap-2"><Youtube size={15} className="text-red-300"/> Creator Support</span><span className="inline-flex items-center gap-2"><Clapperboard size={15} className="text-violet-300"/> Video & Creative</span><span className="inline-flex items-center gap-2"><Code2 size={15} className="text-cyan-300"/> Web & App</span><span className="inline-flex items-center gap-2"><Mic2 size={15} className="text-amber-300"/> Voice Editing</span></div>
      </div>
      <div className="relative mx-auto w-full max-w-[610px]">
        <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-cyan-400/15 via-blue-500/10 to-violet-500/20 blur-2xl"/>
        <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#101c2d] p-3 shadow-2xl shadow-black/40">
          <div className="flex items-center justify-between border-b border-white/10 px-3 pb-3"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-red-400"/><span className="h-2.5 w-2.5 rounded-full bg-amber-300"/><span className="h-2.5 w-2.5 rounded-full bg-emerald-400"/></div><span className="text-[10px] font-bold tracking-[.18em] text-slate-400">CREATIVE WORKSPACE · PREVIEW</span><span className="text-[10px] text-emerald-300">● LIVE UI</span></div>
          <div className="grid gap-3 p-2 sm:grid-cols-[1.1fr_.9fr]">
            <div className="rounded-xl border border-white/10 bg-[#080f1b] p-3">
              <div className="mb-3 flex items-center justify-between text-[10px] font-bold text-slate-400"><span>VIDEO EDITOR</span><span>00:18 / 01:24</span></div>
              <div className="relative aspect-video overflow-hidden rounded-lg bg-gradient-to-br from-indigo-950 via-slate-800 to-cyan-950">
                <img src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900&q=80" alt="" className="h-full w-full object-cover opacity-60" onError={(e)=>{e.currentTarget.style.display='none'}}/>
                <div className="absolute inset-0 grid place-items-center"><div className="grid h-12 w-12 place-items-center rounded-full border border-white/50 bg-black/30 text-lg">▶</div></div>
                <div className="absolute bottom-2 left-2 rounded bg-black/50 px-2 py-1 text-[9px] font-bold text-cyan-100">COLOR · CUT · CAPTIONS</div>
              </div>
              <div className="mt-3 space-y-2"><div className="h-5 rounded bg-cyan-400/20 p-1"><div className="h-full w-[72%] rounded bg-cyan-400/70"/></div><div className="h-5 rounded bg-violet-400/15 p-1"><div className="h-full w-[54%] rounded bg-violet-400/70"/></div><div className="h-5 rounded bg-amber-300/15 p-1"><div className="h-full w-[86%] rounded bg-amber-300/60"/></div></div>
            </div>
            <div className="flex flex-col gap-3">
              <div className="min-h-[145px] rounded-xl border border-white/10 bg-[#080f1b] p-3"><div className="mb-2 flex items-center gap-2 text-[10px] font-bold text-slate-400"><Code2 size={13}/> WEB / APP BUILD</div><div className="space-y-2 font-mono text-[10px] leading-4 text-emerald-200"><div><span className="text-violet-300">const</span> project = {'{'}</div><div className="pl-3 text-cyan-200">design: <span className="text-amber-200">'your brand'</span>,</div><div className="pl-3 text-cyan-200">responsive: <span className="text-amber-200">true</span>,</div><div className="pl-3 text-cyan-200">readyFor: <span className="text-amber-200">'your work'</span></div><div>{'}'}</div><div className="h-1.5 w-3/4 rounded bg-emerald-300/30"><div className="h-full w-2/3 rounded bg-emerald-300"/></div></div></div>
              <div className="rounded-xl border border-white/10 bg-[#080f1b] p-3"><div className="mb-2 flex items-center justify-between text-[10px] font-bold text-slate-400"><span>VOICE CLEANUP</span><span className="text-emerald-300">PROCESSING PREVIEW</span></div><div className="service-wave flex h-12 items-center justify-between gap-[2px] overflow-hidden">{Array.from({length:42},(_,i)=><span key={i} className="w-1 rounded-full bg-gradient-to-t from-cyan-500 to-violet-300" style={{height:(18+(i*17)%29)+'%'}}/>)}</div></div>
            </div>
          </div>
          <div className="overflow-hidden border-t border-white/10 py-3"><div className="service-marquee flex w-max gap-6 whitespace-nowrap text-[10px] font-extrabold tracking-[.16em] text-slate-500"><span>THUMBNAIL DESIGN ✦ YOUTUBE SEO ✦ VIDEO EDITING ✦ VOICE CLEANUP ✦ WEBSITE & APP ✦ </span><span aria-hidden="true">THUMBNAIL DESIGN ✦ YOUTUBE SEO ✦ VIDEO EDITING ✦ VOICE CLEANUP ✦ WEBSITE & APP ✦ </span></div></div>
        </div>
        <p className="mt-3 text-center text-[10px] text-slate-500">एनिमेटेड इंटरफ़ेस कॉन्सेप्ट — वास्तविक काम की फुटेज/वीडियो बाद में चुनी जाएगी।</p>
      </div>
    </div>
  </section>
);

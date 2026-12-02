import React from 'react';
import { MonitorSmartphone, Smartphone, Code2, Video, Palette, GraduationCap, ArrowRight, Gem } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';

type Shortcut = { id:string; title:string; hindi:string; subtitle:string; hiSubtitle:string; image:string; tone:string; icon:React.ReactNode };
const items: Shortcut[] = [
 {id:'website',title:'Website Design',hindi:'वेबसाइट डिजाइन',subtitle:'Business websites & e-commerce',hiSubtitle:'बिज़नेस वेबसाइट और ई-कॉमर्स',image:'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=900&q=85',tone:'from-sky-100 to-blue-200',icon:<MonitorSmartphone size={22}/>},
 {id:'mobile',title:'Mobile App Development',hindi:'मोबाइल ऐप डेवलपमेंट',subtitle:'Android & iOS apps',hiSubtitle:'Android और iOS ऐप',image:'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=900&q=85',tone:'from-emerald-100 to-green-200',icon:<Smartphone size={22}/>},
 {id:'webapp',title:'Web Application',hindi:'वेब एप्लीकेशन',subtitle:'CRM, booking, ERP & more',hiSubtitle:'CRM, बुकिंग, ERP और अन्य',image:'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=900&q=85',tone:'from-violet-100 to-purple-200',icon:<Code2 size={22}/>},
 {id:'video-editing',title:'Video Editing',hindi:'वीडियो एडिटिंग',subtitle:'YouTube, Reels & business videos',hiSubtitle:'YouTube, Reels और बिज़नेस वीडियो',image:'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=900&q=85',tone:'from-pink-100 to-rose-200',icon:<Video size={22}/>},
 {id:'design',title:'Graphic & Creative Design',hindi:'ग्राफिक और क्रिएटिव डिजाइन',subtitle:'Posters, logos & social media',hiSubtitle:'पोस्टर, लोगो और सोशल मीडिया',image:'https://images.unsplash.com/photo-1545235617-9465d2a55698?w=900&q=85',tone:'from-amber-100 to-orange-200',icon:<Palette size={22}/>},
 {id:'video-learning',title:'Video Learning Center',hindi:'वीडियो लर्निंग सेंटर',subtitle:'Learn with practical tutorials',hiSubtitle:'प्रैक्टिकल वीडियो से सीखें',image:'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=85',tone:'from-teal-100 to-cyan-200',icon:<GraduationCap size={22}/>},
 {id:'academy',title:'Learn & Earn Academy',hindi:'सीखो और कमाओ',subtitle:'YouTube • Editing • AI & Digital Skills',hiSubtitle:'YouTube • एडिटिंग • AI और डिजिटल स्किल्स',image:'/images/academy-presenters.jpg',tone:'from-indigo-100 via-violet-100 to-cyan-100',icon:<GraduationCap size={22}/>},
];

export const HomepageServiceShortcuts: React.FC<{ onOpenVideoLearning:()=>void; onOpenAcademy:()=>void }> = ({onOpenVideoLearning,onOpenAcademy}) => {
 const {isHindi}=useLanguage();
 const {media}=useSiteMedia();
 const open=(id:string)=>{
  if(id==='video-learning'){onOpenVideoLearning();return;}
  if(id==='academy'){onOpenAcademy();return;}
  if(id==='video-editing'){document.getElementById('video-editing-services')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
  window.dispatchEvent(new CustomEvent('tanshu:open-business-service',{detail:{id}}));
  document.getElementById('business-services')?.scrollIntoView({behavior:'smooth',block:'start'});
 };
 return <section aria-labelledby="homepage-main-services" className="mx-auto w-full max-w-7xl px-4 pb-5 pt-1 sm:px-6 lg:px-8">
  <style>{`
  @keyframes core-services-title-enter {
    0% { opacity: 0; transform: translate3d(-42px, 0, 0); filter: blur(5px); }
    72% { opacity: 1; transform: translate3d(3px, 0, 0); filter: blur(0); }
    100% { opacity: 1; transform: translate3d(0, 0, 0); filter: blur(0); }
  }
  @keyframes core-services-shard-left {
    0% { opacity: 0; transform: translate3d(-34px, 0, 0) rotate(-35deg) scale(.45); }
    35% { opacity: .9; }
    100% { opacity: 0; transform: translate3d(34px, 0, 0) rotate(28deg) scale(1.15); }
  }
  @keyframes core-services-shard-right {
    0% { opacity: 0; transform: translate3d(34px, 0, 0) rotate(35deg) scale(.45); }
    35% { opacity: .9; }
    100% { opacity: 0; transform: translate3d(-34px, 0, 0) rotate(-28deg) scale(1.15); }
  }
  .core-services-title { position: relative; isolation: isolate; white-space: nowrap; animation: core-services-title-enter 950ms cubic-bezier(.2,.75,.25,1) both; }
  .core-services-title::before, .core-services-title::after { content: ""; position: absolute; z-index: -1; top: 50%; width: 42%; height: 150%; pointer-events: none; opacity: 0; background: linear-gradient(135deg, transparent 18%, rgba(245,190,75,.95) 19%, rgba(255,255,255,.85) 21%, transparent 24%, transparent 55%, rgba(70,160,255,.9) 57%, transparent 60%), radial-gradient(circle, rgba(255,220,140,.95) 0 1px, transparent 2px); background-size: 31px 23px, 17px 17px; }
  .core-services-title::before { left: -35%; animation: core-services-shard-left 1050ms ease-out 80ms both; }
  .core-services-title::after { right: -35%; animation: core-services-shard-right 1050ms ease-out 80ms both; }
  @media (prefers-reduced-motion: reduce) {
    .core-services-title, .core-services-title::before, .core-services-title::after { animation: none !important; }
  }
`}</style><div className="mb-5 flex items-center justify-center gap-2.5 sm:gap-5"><span aria-hidden="true" className="h-px w-7 bg-gradient-to-r from-transparent to-amber-400 sm:w-20"/><h2 id="homepage-main-services" className="core-services-title flex shrink-0 items-center gap-2 text-center text-[clamp(0.82rem,4.2vw,1.5rem)] font-extrabold tracking-tight text-slate-900 sm:gap-3"><Gem size={20} strokeWidth={1.8} className="inline-block shrink-0 text-amber-600 sm:h-[22px] sm:w-[22px]"/><span className="whitespace-nowrap">{isHindi?'हमारी प्रमुख सेवाएँ':'Our Core Services'}</span></h2><span aria-hidden="true" className="h-px w-7 bg-gradient-to-l from-transparent to-amber-400 sm:w-20"/></div>
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
   {items.map(item=><button key={item.id} type="button" onClick={()=>open(item.id)} className={`group relative flex min-h-[142px] overflow-hidden rounded-2xl border border-white/80 bg-gradient-to-br ${item.tone} p-3 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:min-h-[158px]`}>
    <div className="relative z-10 flex w-[58%] flex-col items-start">
     <span className="mb-2 grid h-10 w-10 place-items-center rounded-xl bg-white/90 text-blue-900 shadow-md">{item.icon}</span>
     <strong className="text-sm font-black leading-5 text-slate-950 sm:text-base">{isHindi?item.hindi:item.title}</strong>
     <span className="mt-1 text-[10px] font-semibold leading-4 text-slate-700 sm:text-xs">{isHindi?item.hiSubtitle:item.subtitle}</span>
     <span className="mt-auto inline-flex items-center gap-1 pt-2 text-[11px] font-extrabold text-blue-800">{isHindi?'देखें':'Explore'} <ArrowRight size={13}/></span>
    </div>
    {item.id==='academy' ? <div className="absolute bottom-0 right-0 h-[92%] w-[48%]"><img src={media['academy.presenter']?.imageUrl || item.image} alt="" loading="lazy" className="h-full w-full object-cover object-center opacity-90 transition duration-300 group-hover:scale-105 [mask-image:linear-gradient(to_left,black_72%,transparent)]"/></div> : <img src={(media['showcase.'+item.id]?.imageUrl) || item.image} alt="" loading="lazy" className="absolute bottom-0 right-0 h-[92%] w-[48%] object-cover object-center opacity-90 transition duration-300 group-hover:scale-105 [mask-image:linear-gradient(to_left,black_72%,transparent)]"/>}
   </button>)}
  </div>
 </section>;
};

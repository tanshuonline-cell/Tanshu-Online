import React from 'react';
import { MonitorSmartphone, Smartphone, Code2, Video, Palette, GraduationCap, ArrowRight, Gem, Wrench, Laptop } from 'lucide-react';
import cscCyberCafeImage from '../assets/images/cyber_services_center_1793209558824.jpg';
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
 {id:'csc-tools',title:'Explore CSC Tools',hindi:'CSC टूल्स देखें',subtitle:'Digital tools for CSC & cyber cafes',hiSubtitle:'CSC और साइबर कैफे के उपयोगी डिजिटल टूल्स',image:cscCyberCafeImage,tone:'from-orange-100 via-amber-100 to-yellow-200',icon:<Wrench size={22}/>},
 {id:'premium-guides',title:'Tanshu Online Premium Guides',hindi:'तंसू ऑनलाइन प्रीमियम गाइड्स',subtitle:'Aadhaar • Name & DOB • Mobile • Limit Exceeded • PAN • Birth Certificate + More',hiSubtitle:'आधार • नाम और DOB • मोबाइल • लिमिट एक्सीडेड • PAN • Birth Certificate + More',image:'',tone:'from-[#3b071b] via-[#64102c] to-[#260b1b]',icon:<Laptop size={22}/>},
];

export const HomepageServiceShortcuts: React.FC<{ onOpenVideoLearning:()=>void; onOpenAcademy:()=>void }> = ({onOpenVideoLearning,onOpenAcademy}) => {
 const {isHindi}=useLanguage();
 const {media}=useSiteMedia();
 const open=(id:string)=>{
  if(id==='csc-tools'){window.open('https://tanshu-digital-tools.pages.dev','_blank','noopener,noreferrer');return;}
  if(id==='premium-guides'){window.open('https://tanshu-premium-guides.pages.dev','_blank','noopener,noreferrer');return;}
  if(id==='video-learning'){onOpenVideoLearning();return;}
  if(id==='academy'){onOpenAcademy();return;}
  if(id==='video-editing'){document.getElementById('video-editing-services')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
  window.dispatchEvent(new CustomEvent('tanshu:open-business-service',{detail:{id}}));
  document.getElementById('business-services')?.scrollIntoView({behavior:'smooth',block:'start'});
 };
 return <section aria-labelledby="homepage-main-services" className="mx-auto w-full max-w-7xl px-4 pb-5 pt-1 sm:px-6 lg:px-8">
  <style>{`
  @keyframes core-services-title-enter {
    0% { opacity: 0; transform: translate3d(-48px, 0, 0); filter: blur(6px); }
    68% { opacity: 1; transform: translate3d(4px, 0, 0); filter: blur(0); }
    100% { opacity: 1; transform: translate3d(0, 0, 0); filter: blur(0); }
  }
  @keyframes core-shard-left {
    0% { opacity: 0; transform: translate3d(-48px, var(--rise), 0) rotate(-55deg) scale(.45); }
    28% { opacity: 1; }
    78% { opacity: .95; }
    100% { opacity: 0; transform: translate3d(28px, var(--rise), 0) rotate(42deg) scale(1.12); }
  }
  @keyframes core-shard-right {
    0% { opacity: 0; transform: translate3d(48px, var(--rise), 0) rotate(55deg) scale(.45); }
    28% { opacity: 1; }
    78% { opacity: .95; }
    100% { opacity: 0; transform: translate3d(-28px, var(--rise), 0) rotate(-42deg) scale(1.12); }
  }
  @property --core-border-angle {
    syntax: '<angle>';
    inherits: false;
    initial-value: 0deg;
  }
  @keyframes core-service-border-rotate {
    to { --core-border-angle: 360deg; }
  }
  .core-services-title { position: relative; z-index: 1; white-space: nowrap; animation: core-services-title-enter 1050ms cubic-bezier(.2,.75,.25,1) both; }
  .core-services-shards { position: absolute; z-index: 2; inset: -9px -8px; overflow: visible; pointer-events: none; }
  .core-shard { position: absolute; top: var(--top); display: block; width: var(--size); height: calc(var(--size) * 1.55); opacity: 0; border: 1px solid rgba(255,255,255,.95); background: linear-gradient(135deg, #fff 0%, #f8d477 38%, #8bc5ff 72%, rgba(255,255,255,.2) 100%); box-shadow: 0 0 7px rgba(245,190,75,.7), 0 0 12px rgba(96,165,250,.35); clip-path: polygon(50% 0, 100% 38%, 72% 100%, 0 68%); }
  .shard-left { left: var(--left); --rise: var(--y); animation: core-shard-left 1250ms cubic-bezier(.16,.72,.22,1) var(--delay) both; }
  .shard-right { right: var(--right); --rise: var(--y); animation: core-shard-right 1250ms cubic-bezier(.16,.72,.22,1) var(--delay) both; }
  .core-service-card { isolation: isolate; }
  .core-service-card::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 20;
    padding: 1.5px;
    border-radius: inherit;
    pointer-events: none;
    background: conic-gradient(from var(--core-border-angle), transparent 0deg, transparent 238deg, #7c3aed 252deg, #db2777 270deg, #dc2626 286deg, #f59e0b 302deg, #06b6d4 320deg, #2563eb 338deg, #ffffff 346deg, transparent 360deg);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    animation: core-service-border-rotate 7s linear infinite;
  }
  .core-service-card:hover::before { animation-duration: 4.5s; }
  @media (prefers-reduced-motion: reduce) {
    .core-services-title, .core-shard, .core-service-card::before { animation: none !important; }
    .core-shard { display: none; }
    .core-service-card::before { background: rgba(255,255,255,.65); }
  }
`}</style>
  <div className="relative mb-5 flex items-center justify-center gap-2.5 sm:gap-5">
   <span aria-hidden="true" className="h-px w-7 bg-gradient-to-r from-transparent to-amber-400 sm:w-20"/>
   <span aria-hidden="true" className="core-services-shards">
    <i className="core-shard shard-left" style={{'--top':'13%','--left':'8%','--size':'6px','--y':'-5px','--delay':'0ms'} as React.CSSProperties}/>
    <i className="core-shard shard-left" style={{'--top':'36%','--left':'22%','--size':'8px','--y':'2px','--delay':'90ms'} as React.CSSProperties}/>
    <i className="core-shard shard-left" style={{'--top':'67%','--left':'34%','--size':'5px','--y':'5px','--delay':'170ms'} as React.CSSProperties}/>
    <i className="core-shard shard-left" style={{'--top':'24%','--left':'42%','--size':'4px','--y':'-8px','--delay':'230ms'} as React.CSSProperties}/>
    <i className="core-shard shard-right" style={{'--top':'17%','--right':'8%','--size':'6px','--y':'-5px','--delay':'0ms'} as React.CSSProperties}/>
    <i className="core-shard shard-right" style={{'--top':'43%','--right':'21%','--size':'8px','--y':'2px','--delay':'90ms'} as React.CSSProperties}/>
    <i className="core-shard shard-right" style={{'--top':'69%','--right':'34%','--size':'5px','--y':'5px','--delay':'170ms'} as React.CSSProperties}/>
    <i className="core-shard shard-right" style={{'--top':'25%','--right':'43%','--size':'4px','--y':'-8px','--delay':'230ms'} as React.CSSProperties}/>
   </span>
   <h2 id="homepage-main-services" className="core-services-title flex shrink-0 items-center gap-2 text-center text-[clamp(0.82rem,4.2vw,1.5rem)] font-extrabold tracking-tight text-slate-900 sm:gap-3"><Gem size={20} strokeWidth={1.8} className="inline-block shrink-0 text-amber-600 sm:h-[22px] sm:w-[22px]"/><span className="whitespace-nowrap">{isHindi?'हमारी प्रमुख सेवाएँ':'Our Core Services'}</span></h2>
   <span aria-hidden="true" className="h-px w-7 bg-gradient-to-l from-transparent to-amber-400 sm:w-20"/>
  </div>
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
   {items.map(item=><button key={item.id} type="button" onClick={()=>open(item.id)} className={`core-service-card group relative flex ${item.id==='premium-guides'?'min-h-[190px] sm:min-h-[198px]':'min-h-[142px] sm:min-h-[158px]'} overflow-hidden rounded-2xl border border-white/55 bg-gradient-to-br ${item.tone} p-3 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600`}>
    <div className={`relative z-10 flex ${item.id==='premium-guides'?'w-[68%] pr-1':'w-[58%]'} flex-col items-start`}>
     <span className={`mb-2 grid h-10 w-10 place-items-center rounded-xl shadow-md ${item.id==='premium-guides'?'bg-rose-950/80 text-amber-200':'bg-white/90 text-blue-900'}`}>{item.icon}</span>
     <strong className={`text-sm font-black leading-5 sm:text-base ${item.id==='premium-guides'?'text-white':'text-slate-950'}`}>{isHindi?item.hindi:item.title}</strong>
     <span className={`mt-1 text-[10px] font-semibold leading-4 sm:text-xs ${item.id==='premium-guides'?'text-rose-100':'text-slate-700'} ${item.id==='premium-guides'?'text-[8px] leading-[1.25] sm:text-[9px]':''}`}>{isHindi?item.hiSubtitle:item.subtitle}</span>
     <span className={`mt-auto inline-flex items-center gap-1 pt-2 text-[11px] font-extrabold ${item.id==='premium-guides'?'text-amber-200':'text-blue-800'}`}>{isHindi?'देखें':'Explore'} <ArrowRight className="tanshu-cta-arrow" size={13}/></span>
    </div>
    {item.id==='premium-guides' && media['showcase.premium-guides']?.imageUrl ? <div aria-hidden="true" className="absolute inset-y-0 right-0 w-[34%] overflow-hidden"><img src={media['showcase.premium-guides'].imageUrl} alt="" loading="lazy" className="h-full w-full object-cover object-center opacity-90 [mask-image:linear-gradient(to_left,black_78%,transparent)]"/></div> : item.id==='premium-guides' ? <div aria-hidden="true" className="absolute inset-y-2 right-1 flex w-[29%] items-center justify-center">
      <div className="relative h-[142px] w-full max-w-[132px]">
       <Laptop aria-hidden="true" size={112} strokeWidth={1.1} className="absolute -right-1 top-4 text-rose-100/15 drop-shadow-sm"/>
       <div className="absolute right-0 top-2 h-[100px] w-[62px] rotate-[9deg] overflow-hidden rounded-lg border border-sky-200 bg-gradient-to-br from-sky-50 to-blue-100 p-1.5 shadow-lg">
        <div className="flex items-center justify-between"><span className="text-[6px] font-black text-blue-950">PAN STYLE</span><span className="rounded bg-blue-800 px-1 py-0.5 text-[5px] font-black text-white">DEMO</span></div>
        <div className="mt-3 flex h-8 items-center justify-center rounded bg-blue-100"><span className="h-5 w-5 rounded-full border-2 border-blue-400/70"/></div>
        <div className="mt-2 h-1 w-full rounded bg-blue-300"/><div className="mt-1 h-1 w-4/5 rounded bg-blue-200"/>
        <div className="absolute bottom-1 left-1 right-1 rounded bg-white/90 py-0.5 text-center text-[5px] font-black text-blue-900">SAMPLE • NOT VALID</div>
       </div>
       <div className="absolute bottom-1 right-1 h-[96px] w-[64px] -rotate-[8deg] overflow-hidden rounded-lg border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-100 p-1.5 shadow-lg">
        <div className="text-center text-[6px] font-black leading-tight text-amber-950">BIRTH<br/>CERTIFICATE</div>
        <div className="mx-auto mt-2 h-5 w-5 rounded-full border-2 border-amber-400 bg-amber-100"/>
        <div className="mt-2 h-1 w-full rounded bg-amber-300"/><div className="mt-1 h-1 w-4/5 rounded bg-amber-200"/>
        <div className="absolute bottom-1 left-1 right-1 rounded bg-white/90 py-0.5 text-center text-[5px] font-black text-rose-800">DEMO • NOT VALID</div>
       </div>
       <div className="absolute left-0 top-4 h-[104px] w-[68px] rotate-[1deg] overflow-hidden rounded-xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-emerald-50 shadow-2xl transition duration-300 group-hover:-translate-y-1">
        <div className="h-2 w-full bg-gradient-to-r from-orange-400 via-white to-emerald-500"/>
        <div className="flex items-center justify-between px-1 pt-1"><span className="text-[6px] font-black tracking-wide text-slate-800">AADHAAR</span><span className="rounded bg-rose-900 px-1 py-0.5 text-[5px] font-extrabold text-white">DEMO</span></div>
        <div className="mx-auto mt-2 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-orange-100 via-white to-emerald-100"><span className="text-[16px] font-black text-emerald-700">◎</span></div>
        <div className="mx-1 mt-2 h-1 rounded bg-orange-200"/><div className="mx-1 mt-1 h-1 w-4/5 rounded bg-emerald-200"/>
        <div className="absolute bottom-1 left-1 right-1 rounded bg-white/95 py-0.5 text-center text-[5px] font-black tracking-wide text-rose-900">DEMO • NOT VALID</div>
       </div>
       <span className="absolute bottom-0 right-0 rounded-lg bg-amber-300 px-1.5 py-1 text-[6px] font-black tracking-wider text-rose-950 shadow">DOCUMENT GUIDES</span>
      </div>
     </div> : item.id==='academy' ? <div className="absolute bottom-0 right-0 h-[92%] w-[48%]"><img src={media['academy.presenter']?.imageUrl || item.image} alt="" loading="lazy" className="h-full w-full object-cover object-center opacity-90 transition duration-300 group-hover:scale-105 [mask-image:linear-gradient(to_left,black_72%,transparent)]"/></div> : <img src={(media['showcase.'+item.id]?.imageUrl) || item.image} alt="" loading="lazy" className="absolute bottom-0 right-0 h-[92%] w-[48%] object-cover object-center opacity-90 transition duration-300 group-hover:scale-105 [mask-image:linear-gradient(to_left,black_72%,transparent)]"/>}
   </button>)}
  </div>
 </section>;
};

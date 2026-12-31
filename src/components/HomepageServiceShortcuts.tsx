import React from 'react';
import { MonitorSmartphone, Smartphone, Code2, Video, Palette, GraduationCap, ArrowRight, Gem, Wrench, Laptop, BookOpen, Landmark, Sparkles, BriefcaseBusiness, FileText, Compass, ShieldCheck, ClipboardCheck, Route, Check, CheckCheck, Clock } from 'lucide-react';
import cscCyberCafeImage from '../assets/images/cyber_services_center_1793209558824.jpg';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';
import { ACADEMY_COURSES } from './academy/AcademyExperience';
import { FreeIntroVideoCard } from './video/FreeIntroVideoCard';

const PREMIUM_GUIDES_URL = '/premium-guides';

type Shortcut = { id:string; title:string; hindi:string; subtitle:string; hiSubtitle:string; details?:string[]; hiDetails?:string[]; image:string; tone:string; icon:React.ReactNode };
const items: Shortcut[] = [
 {id:'website',title:'Website Design',hindi:'वेबसाइट डिजाइन',subtitle:'Business websites & e-commerce',hiSubtitle:'बिज़नेस वेबसाइट और ई-कॉमर्स',image:'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=900&q=85',tone:'from-sky-100 to-blue-200',icon:<MonitorSmartphone size={22}/>},
 {id:'mobile',title:'Mobile App Development',hindi:'मोबाइल ऐप डेवलपमेंट',subtitle:'Android & iOS apps',hiSubtitle:'Android और iOS ऐप',image:'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=900&q=85',tone:'from-emerald-100 to-green-200',icon:<Smartphone size={22}/>},
 {id:'webapp',title:'Web Application',hindi:'वेब एप्लीकेशन',subtitle:'CRM, booking, ERP & more',hiSubtitle:'CRM, बुकिंग, ERP और अन्य',image:'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=900&q=85',tone:'from-violet-100 to-purple-200',icon:<Code2 size={22}/>},
 {id:'video-editing',title:'Video Editing',hindi:'वीडियो एडिटिंग',subtitle:'YouTube, Reels & business videos',hiSubtitle:'YouTube, Reels और बिज़नेस वीडियो',image:'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=900&q=85',tone:'from-pink-100 to-rose-200',icon:<Video size={22}/>},
 {id:'design',title:'Graphic & Creative Design',hindi:'ग्राफिक और क्रिएटिव डिजाइन',subtitle:'Posters, logos & social media',hiSubtitle:'पोस्टर, लोगो और सोशल मीडिया',image:'https://images.unsplash.com/photo-1545235617-9465d2a55698?w=900&q=85',tone:'from-amber-100 to-orange-200',icon:<Palette size={22}/>},
 {id:'video-learning',title:'Video Learning Center',hindi:'वीडियो लर्निंग सेंटर',subtitle:'Learn with practical tutorials',hiSubtitle:'प्रैक्टिकल वीडियो से सीखें',image:'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=85',tone:'from-teal-100 to-cyan-200',icon:<GraduationCap size={22}/>},
 {id:'academy',title:'Learn & Earn Academy',hindi:'सीखो और कमाओ',subtitle:'YouTube • Editing • AI & Digital Skills',hiSubtitle:'YouTube • एडिटिंग • AI और डिजिटल स्किल्स',image:'/images/academy-presenters.jpg',tone:'from-indigo-100 via-violet-100 to-cyan-100',icon:<GraduationCap size={22}/>},
 {id:'csc-tools',title:'Explore CSC Tools',hindi:'CSC टूल्स देखें',subtitle:'Digital tools for CSC & cyber cafes',hiSubtitle:'CSC और साइबर कैफे के उपयोगी डिजिटल टूल्स',image:cscCyberCafeImage,tone:'from-orange-100 via-amber-100 to-yellow-200',icon:<Wrench size={22}/>},
 {id:'custom-apps',title:'Custom Apps & Software',hindi:'कस्टम ऐप और सॉफ्टवेयर',subtitle:'Gaming • Audio • Invoice • Resume • More',hiSubtitle:'गेमिंग • ऑडियो • इनवॉइस • रिज्यूमे • और भी',image:'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=900&q=85',tone:'from-cyan-100 via-blue-100 to-indigo-200',icon:<Code2 size={22}/>},
 {id:'premium-guides',title:'Tanshu Online Premium Guides',hindi:'तंसू ऑनलाइन प्रीमियम गाइड्स',subtitle:'',hiSubtitle:'',details:['Aadhaar name: First, Middle & Surname corrections','Date of Birth (DOB) updates','Mobile Number updates',"Father’s Name / C/O corrections",'Name & DOB limit-exceeded guidance','PAN, Birth Certificate & more document guides'],hiDetails:['आधार नाम: First, Middle और Surname में सुधार','जन्मतिथि (DOB) अपडेट','मोबाइल नंबर अपडेट',"Father’s Name / C/O में सुधार",'Name और DOB की लिमिट पूरी होने पर जानकारी','PAN, Birth Certificate और अन्य दस्तावेज़ गाइड'],image:'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&q=85',tone:'from-[#7b1838] via-[#9a3152] to-[#3b071b]',icon:<Laptop size={22}/>},
];

export const HomepageServiceShortcuts: React.FC<{ onOpenVideoLearning:()=>void; onOpenAcademy:()=>void }> = ({onOpenVideoLearning,onOpenAcademy}) => {
 const {isHindi}=useLanguage();
 const {media}=useSiteMedia();
 React.useEffect(() => {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('.core-service-card'));
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { cards.forEach(card => card.classList.add('is-visible')); return; }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { threshold: 0.12, rootMargin: '0px 0px -4% 0px' });
  cards.forEach(card => observer.observe(card));
  return () => observer.disconnect();
 }, []);
 const open=(id:string)=>{
  if(id==='csc-tools'){window.open('https://tanshu-digital-tools.pages.dev','_blank','noopener,noreferrer');return;}
  if(id==='premium-guides'){window.open(PREMIUM_GUIDES_URL,'_blank','noopener,noreferrer');return;}
  if(id==='video-learning'){onOpenVideoLearning();return;}
  if(id==='academy'){onOpenAcademy();return;}
  if(id==='video-editing'){document.getElementById('video-editing-services')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
  if(id==='custom-apps'){document.getElementById('custom-app-ideas-title')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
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
  .core-service-card { isolation: isolate; opacity:0; transform:translate3d(0,18px,0); transition:opacity .8s cubic-bezier(.2,.75,.25,1),transform .8s cubic-bezier(.2,.75,.25,1),box-shadow .35s ease,border-color .35s ease; }\n  .core-service-card.is-visible { opacity:1; transform:translate3d(0,0,0); }\n  .core-service-card:hover { border-color:rgba(245,190,75,.95); box-shadow:0 18px 34px -20px rgba(180,125,36,.55),0 0 0 1px rgba(245,190,75,.28); transform:translate3d(0,-6px,0); }\n  .core-service-card:hover::before { animation:none; background:linear-gradient(135deg,#fff1b8,#d6a53b,#fff0a8); }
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
   <h2 id="homepage-main-services" data-visual-editor-key="homepage.heading.core-services" className="core-services-title flex shrink-0 items-center gap-2 text-center text-[clamp(0.82rem,4.2vw,1.5rem)] font-extrabold tracking-tight text-slate-900 sm:gap-3"><Gem size={20} strokeWidth={1.8} className="inline-block shrink-0 text-amber-600 sm:h-[22px] sm:w-[22px]"/><span className="whitespace-nowrap">{isHindi?(media['homepage.section-headings']?.coreServices?.hindiTitle||'हमारी प्रमुख सेवाएँ'):(media['homepage.section-headings']?.coreServices?.title||'Our Core Services')}</span></h2>
   <span aria-hidden="true" className="h-px w-7 bg-gradient-to-l from-transparent to-amber-400 sm:w-20"/>
  </div>
  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
   {items.map(item=><button key={item.id} type="button" onClick={()=>open(item.id)} className={`core-service-card group relative flex min-h-[142px] sm:min-h-[158px] overflow-hidden rounded-2xl border border-white/55 bg-gradient-to-br ${item.tone} p-3 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600`}>
    <div className="relative z-10 flex w-[58%] flex-col items-start">
     {item.id!=='premium-guides' && <span className="mb-2 grid h-10 w-10 place-items-center rounded-xl bg-white/90 text-blue-900 shadow-md">{item.icon}</span>}
     <strong className={`text-sm font-black leading-5 sm:text-base ${item.id==='premium-guides'?'text-white':'text-slate-950'}`}>{isHindi?item.hindi:item.title}</strong>
     {item.id==='premium-guides' ? <ul className="mt-1.5 space-y-0.5 text-[8px] font-semibold leading-[1.2] text-rose-50 sm:text-[9px]">{(isHindi?item.hiDetails:item.details)?.map((line,index)=><li key={index} className="flex items-start gap-1.5"><span aria-hidden="true" className="mt-[3px] h-1 w-1 shrink-0 rounded-full bg-amber-300"/><span>{line}</span></li>)}</ul> : <span className="mt-1 text-[10px] font-semibold leading-4 text-slate-700 sm:text-xs">{isHindi?item.hiSubtitle:item.subtitle}</span>}
     <span className={`mt-auto inline-flex items-center gap-1 pt-2 text-[11px] font-extrabold ${item.id==='premium-guides'?'text-amber-200':'text-blue-800'}`}>{isHindi?'देखें':'Explore'} <ArrowRight className="tanshu-cta-arrow" size={13}/></span>
    </div>
    {item.id==='premium-guides' ? <img src={media['showcase.premium-guides']?.imageUrl || media['showcase.video-learning']?.imageUrl || item.image} alt="" loading="lazy" className="absolute bottom-0 right-0 h-[92%] w-[48%] object-cover object-center opacity-90 transition duration-300 group-hover:scale-105 [mask-image:linear-gradient(to_left,black_72%,transparent)]"/> : item.id==='academy' ? <div className="absolute bottom-0 right-0 h-[92%] w-[48%]"><img src={media['academy.presenter']?.imageUrl || item.image} alt="" loading="lazy" className="h-full w-full object-cover object-center opacity-90 transition duration-300 group-hover:scale-105 [mask-image:linear-gradient(to_left,black_72%,transparent)]"/></div> : <img src={(media['showcase.'+item.id]?.imageUrl) || item.image} alt="" loading="lazy" className="absolute bottom-0 right-0 h-[92%] w-[48%] object-cover object-center opacity-90 transition duration-300 group-hover:scale-105 [mask-image:linear-gradient(to_left,black_72%,transparent)]"/>}
   </button>)}
  </div>
 </section>;
};


export const HomepageFeatureHighlights: React.FC = () => {
 const { isHindi } = useLanguage();
 const { media } = useSiteMedia();
 React.useEffect(() => {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-home-feature-card]'));
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
   cards.forEach(card => card.classList.add('is-visible'));
   return;
  }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
   if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -3% 0px' });
  cards.forEach(card => observer.observe(card));
  return () => observer.disconnect();
 }, []);
 const highlights = [
  { id:'official', icon:<ShieldCheck size={19}/>, title:'Official Portals', hi:'आधिकारिक पोर्टल', detail:'Useful official links and references.', hiDetail:'ज़रूरी आधिकारिक लिंक और संदर्भ।', check:'Verified source direction', hiCheck:'सही स्रोत की जानकारी' },
  { id:'documents', icon:<ClipboardCheck size={19}/>, title:'Document Checklist', hi:'दस्तावेज़ चेकलिस्ट', detail:'Know common requirements first.', hiDetail:'ज़रूरी दस्तावेज़ पहले जानें।', check:'Prepare before you start', hiCheck:'शुरू करने से पहले तैयारी' },
  { id:'steps', icon:<Route size={19}/>, title:'Clear Next Steps', hi:'आगे के साफ़ कदम', detail:'Understand the process step by step.', hiDetail:'प्रक्रिया को आसान चरणों में समझें।', check:'Practical guidance', hiCheck:'काम की आसान जानकारी' },
  { id:'read-listen', icon:<BookOpen size={19}/>, title:'Written Guides & Learning', hi:'लिखित गाइड्स से सीखें', detail:'Written guides; audio may be added later.', hiDetail:'लिखित गाइड उपलब्ध हैं; ऑडियो भविष्य में जोड़ा जा सकता है।', check:'Written learning resources', hiCheck:'लिखित सीखने की सामग्री' },
  { id:'csc-tools', icon:<Wrench size={19}/>, title:'Smart CSC Tools', hi:'स्मार्ट CSC टूल्स', detail:'Digital tools for CSC & cyber cafes.', hiDetail:'CSC और साइबर कैफे के डिजिटल टूल।', check:'Useful work utilities', hiCheck:'काम के उपयोगी टूल' },
  { id:'photo-studio', icon:<Sparkles size={19}/>, title:'Photo & PVC Makers', hi:'फोटो और PVC मेकर', detail:'Passport photo and PVC card tools.', hiDetail:'पासपोर्ट फोटो और PVC कार्ड टूल।', check:'Instant photo workflows', hiCheck:'तुरंत फोटो बनाने के विकल्प' },
  { id:'premium-guides', icon:<Laptop size={19}/>, title:'Premium Guides', hi:'प्रीमियम गाइड्स', detail:'Understand Aadhaar and document topics.', hiDetail:'आधार और दस्तावेज़ की आसान गाइड।', check:'Practical written guidance', hiCheck:'आसान लिखित जानकारी' },
  { id:'video-learning', icon:<Video size={19}/>, title:'Video Learning', hi:'वीडियो लर्निंग सेंटर', detail:'Learn through practical video lessons.', hiDetail:'प्रैक्टिकल वीडियो से नई चीज़ें सीखें।', check:'Topic-based tutorials', hiCheck:'विषय के अनुसार ट्यूटोरियल' },
  { id:'academy', icon:<GraduationCap size={19}/>, title:'Learn & Earn', hi:'सीखो और कमाओ', detail:'Digital skills, creativity and AI.', hiDetail:'डिजिटल स्किल्स, क्रिएटिविटी और AI।', check:'Skills for growth', hiCheck:'आगे बढ़ने वाली स्किल्स' },
  { id:'quick-services', icon:<Landmark size={19}/>, title:'Quick Govt Services', hi:'क्विक गवर्नमेंट सर्विसेज़', detail:'Aadhaar, PAN and state services.', hiDetail:'आधार, PAN और राज्य की सेवाएँ।', check:'Find a relevant service', hiCheck:'सही सेवा खोजें' },
  { id:'digital-seva', icon:<FileText size={19}/>, title:'Digital Seva Center', hi:'डिजिटल सेवा सेंटर', detail:'Assistance for services and documents.', hiDetail:'सेवाओं और दस्तावेज़ों में सहायता।', check:'Guided service requests', hiCheck:'सहायता के साथ सेवा अनुरोध' },
  { id:'sarkari-talk', icon:<BookOpen size={19}/>, title:'Sarkari Talk', hi:'सरकारी टॉक', detail:'Schemes, updates and public information.', hiDetail:'योजनाएँ, अपडेट और जनसेवा जानकारी।', check:'Helpful public information', hiCheck:'उपयोगी सरकारी जानकारी' },
 ];
 return <section aria-label={isHindi?'Tanshu Online की खास सुविधाएँ':'Tanshu Online highlights'} className="home-highlights relative isolate overflow-hidden border-y border-amber-300/20 bg-[#10172b] px-3 py-4 text-white sm:px-5 sm:py-5 lg:px-8">
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_10%_0%,rgba(126,34,66,.24),transparent_42%),radial-gradient(ellipse_at_90%_100%,rgba(184,134,48,.13),transparent_38%)]"/>
  <div className="relative mx-auto max-w-7xl">
   <div className="mb-3 flex flex-col items-center justify-center gap-1 text-center">
    <span className="text-[9px] font-black uppercase tracking-[.25em] text-amber-300">TANSHU ONLINE — THE EXPERIENCE</span>
    <h2 style={{fontFamily:"'DM Serif Display', 'Mukta', serif",fontWeight:400,letterSpacing:"-.01em"}} className="rounded-lg border border-amber-300/35 bg-gradient-to-r from-[#4b1d39]/75 via-[#39243b]/90 to-[#57351f]/75 px-3 py-1.5 text-base tracking-wide text-amber-100 shadow-[0_8px_24px_-18px_rgba(245,190,75,.65)] sm:text-lg">{isHindi?'यहाँ आपको क्या-क्या मिलेगा?':'What You Will Find at Tanshu Online'}</h2>
    <span className="text-[9px] font-semibold text-sky-200">{isHindi?'जानकारी • टूल्स • सीखना • सहायता':'Guidance • Tools • Learning • Support'}</span>
   </div>
   <div className="home-highlights-track flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain pt-3 pb-3" role="list" aria-label={isHindi?'वेबसाइट की सुविधाएँ':'Website features'}>
    {highlights.map((item,index)=><article key={item.id} role="listitem" data-home-feature-card data-side={index%2===0?'left':'right'} className="home-highlight-card group relative flex min-h-[116px] w-[148px] shrink-0 snap-start flex-col rounded-xl border border-amber-200/20 bg-gradient-to-br from-[#1b2b49] via-[#25213f] to-[#421d36] p-2.5 shadow-[0_12px_30px_-22px_rgba(0,0,0,.9)] backdrop-blur-sm sm:w-[166px] sm:p-3">
     <div className="flex items-center justify-between gap-2">
      <span className="highlight-icon grid h-8 w-8 place-items-center rounded-lg border border-amber-200/35 bg-gradient-to-br from-amber-200/20 to-rose-300/10 text-amber-200 shadow-[0_5px_18px_rgba(245,190,75,.12)]">{item.icon}</span>
      <span className="text-[9px] font-black tracking-[.16em] text-amber-300/80">0{index+1}</span>
     </div>
     <h3 className="mt-2 text-[11px] font-black leading-[1.35] text-amber-200 sm:text-xs">{isHindi?item.hi:item.title}</h3>
     <p className="mt-1 text-[10px] font-medium leading-[1.5] text-sky-100 sm:text-[11px]">{renderKeyTerms(isHindi?item.hiDetail:item.detail)}</p>
     <span className="mt-auto flex items-center gap-1 pt-1.5 text-[9px] font-bold text-emerald-200"><span className="highlight-check inline-flex h-4 w-4 shrink-0 items-center justify-center text-amber-300" style={{'--highlight-check-delay':(index*90)+'ms'} as React.CSSProperties}><CheckCheck size={15} strokeWidth={1.65}/></span>{isHindi?item.hiCheck:item.check}</span>
    </article>)}
   </div>
  </div>
  <style>{`
   .home-highlights-track { scrollbar-width:thin; scrollbar-color:rgba(245,190,75,.45) rgba(255,255,255,.06); }
   .home-highlights-track::-webkit-scrollbar { height:5px; }
   .home-highlights-track::-webkit-scrollbar-track { background:rgba(255,255,255,.06); border-radius:99px; }
   .home-highlights-track::-webkit-scrollbar-thumb { background:rgba(245,190,75,.45); border-radius:99px; }
   .home-highlight-card { opacity:0; transform:translate3d(0,16px,0) scale(.985); transition:opacity .95s cubic-bezier(.2,.75,.25,1),transform .95s cubic-bezier(.2,.75,.25,1),border-color .35s ease,box-shadow .35s ease,background .35s ease; }
   .home-highlight-card[data-side="left"] { transform:translate3d(-18px,12px,0) scale(.985); }
   .home-highlight-card[data-side="right"] { transform:translate3d(18px,12px,0) scale(.985); }
   .home-highlight-card.is-visible { opacity:1; transform:translate3d(0,0,0) scale(1); }
   .home-highlight-card:hover { z-index:5; border-color:rgba(245,190,75,.9); background:rgba(255,255,255,.075); box-shadow:0 14px 28px -18px rgba(245,190,75,.28),inset 0 0 0 1px rgba(245,190,75,.16); transform:translate3d(0,-4px,0) scale(1.012); }
   .highlight-icon { transition:transform .5s cubic-bezier(.2,.8,.2,1),background .35s ease,box-shadow .35s ease; }
   .home-highlight-card:hover .highlight-icon { transform:translateY(-2px) rotate(-5deg); background:rgba(245,190,75,.16); box-shadow:0 0 22px rgba(245,190,75,.18); }
   .highlight-check { opacity:0; transform:translateY(3px); color:#fcd36d; }
   .home-highlight-card.is-visible .highlight-check { animation:highlight-check-arrive .32s ease-out both; animation-delay:var(--highlight-check-delay, 0ms); }
   .highlight-check svg path { stroke-dasharray:24; stroke-dashoffset:24; }
   .home-highlight-card.is-visible .highlight-check svg path { animation:highlight-check-draw .62s cubic-bezier(.4,0,.2,1) both; animation-delay:calc(var(--highlight-check-delay, 0ms) + .18s); }
   @keyframes highlight-check-arrive { to { opacity:1; transform:translateY(0); } }
    @keyframes highlight-check-draw { to { stroke-dashoffset:0; } }
    .home-highlight-card.is-visible .highlight-icon { animation:highlight-icon-arrive .72s cubic-bezier(.2,.8,.2,1) both; }
    @keyframes highlight-icon-arrive { 0%{opacity:0;transform:translateY(8px) scale(.68) rotate(-12deg)} 72%{opacity:1;transform:translateY(-1px) scale(1.1) rotate(3deg)} 100%{opacity:1;transform:translateY(0) scale(1) rotate(0)} }
   .home-highlight-card:hover .lucide-volume-2 { animation:highlight-sound-wave 1.1s ease-in-out infinite; transform-origin:center; }
   .home-highlight-card:hover .highlight-icon svg { animation:highlight-icon-hover .8s ease-in-out; }
   @keyframes highlight-icon-hover { 0%,100%{transform:translateY(0) rotate(0)} 35%{transform:translateY(-3px) rotate(-5deg)} 70%{transform:translateY(1px) rotate(3deg)} }
   .home-highlight-card:hover .lucide-book-open,.home-highlight-card:hover .lucide-file-text { animation:highlight-page-flip .75s ease-in-out; transform-origin:center; }
   @keyframes highlight-page-flip { 0%,100%{transform:perspective(40px) rotateY(0)} 50%{transform:perspective(40px) rotateY(-18deg)} }
   @keyframes highlight-sound-wave { 0%,100%{transform:scale(1)} 50%{transform:scale(1.14)} }
   @media(prefers-reduced-motion:reduce){.home-highlight-card,.highlight-icon,.highlight-check{opacity:1;transform:none;transition:none;animation:none!important}.highlight-check svg path{stroke-dasharray:none;stroke-dashoffset:0}.home-highlight-card:hover{transform:none}}
  `}</style>
 </section>;
};



// Subtly call out important service terms without changing the underlying copy.
const renderKeyTerms = (value: string): React.ReactNode => {
 const parts = value.split(/(\bDOB\b|\bC\x2FO\b|\bAadhaar\b|\bPAN\b|\bAI\b|\bYouTube\b|\bAndroid\b|\biOS\b|\bCRM\b|\bPVC\b|आधार|जन्मतिथि|दस्तावेज़|मोबाइल|वेबसाइट|वीडियो)/gi);
 return parts.map((part,index) => /^(DOB|C\x2FO|Aadhaar|PAN|AI|YouTube|Android|iOS|CRM|PVC|आधार|जन्मतिथि|दस्तावेज़|मोबाइल|वेबसाइट|वीडियो)$/i.test(part)
  ? <span key={index} className="overview-key-term">{part}</span>
  : <React.Fragment key={index}>{part}</React.Fragment>);
};

type HomepageOverviewCard = {
 id: string;
 title: string;
 hindi: string;
 description: string;
 hiDescription: string;
 points: string[];
 hiPoints: string[];
 action: string;
 hiAction: string;
 icon: React.ReactNode;
 onClick: () => void;
};


const OVERVIEW_EXPLORE_VIDEO_DEFAULTS=[{id:'explore-video-1',title:'CSC Smart Tools',hindiTitle:'CSC स्मार्ट टूल्स',enabled:true},{id:'explore-video-2',title:'Sarkari Talk',hindiTitle:'सरकारी टालक',enabled:true},{id:'explore-video-3',title:'Digital Seva Center',hindiTitle:'डिजिटल सेवा सेंटर',enabled:true}];
const OVERVIEW_ACADEMY_VIDEO_DEFAULTS=[{id:'academy-video-1',title:'Learn and Earn Academy',hindiTitle:'लर्न एंड अर्न एकेडमी',enabled:true},{id:'academy-video-2',title:'Digital Skills & Learning',hindiTitle:'डिजिटल स्किल्स और सीखना',enabled:true},{id:'academy-video-3',title:'Learn, Create & Grow',hindiTitle:'सीखें, बनाएँ और आगे बढ़ें',enabled:true}];
function getOverviewVideoEmbed(value:string):string|null{try{const url=new URL(value);if(url.protocol!=='https:')return null;if(['youtube.com','www.youtube.com','m.youtube.com'].includes(url.hostname)){const p=url.pathname.split('/').filter(Boolean);const id=url.searchParams.get('v')||((p[0]==='embed'||p[0]==='shorts')?p[1]:'');return id?'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id):null;}if(url.hostname==='youtu.be'){const id=url.pathname.split('/').filter(Boolean)[0];return id?'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id):null;}if(url.hostname==='drive.google.com'){const p=url.pathname.split('/').filter(Boolean);const id=p[0]==='file'&&p[1]==='d'?p[2]:'';return id?'https://drive.google.com/file/d/'+encodeURIComponent(id)+'/preview':null;}}catch{return null;}return null;}
const HomepageVerticalVideoSlots:React.FC<{mediaKey:string;defaults:any[];isHindi:boolean}>=({mediaKey,defaults,isHindi})=>{const {media}=useSiteMedia();const configured=media[mediaKey]?.topics;const slots=defaults.map((fallback,index)=>({...fallback,...(Array.isArray(configured)?(configured.find((item:any)=>item.id===fallback.id)||configured[index]||{}):{})}));return <div className="overview-video-rail relative mt-8 grid grid-cols-1 gap-5 px-1 sm:grid-cols-3 sm:gap-4 lg:gap-7" aria-label={isHindi?'तीन वर्टिकल वीडियो':'Three vertical videos'}>{slots.map((item:any,index:number)=>{const url=typeof item.videoUrl==='string'?item.videoUrl.trim():'';const direct=/\.(mp4|webm)(\?|$)/i.test(url);const embed=getOverviewVideoEmbed(url);return <article key={item.id||index} data-overview-card data-overview-video-slot className="overview-card relative z-[1] mx-auto w-full max-w-[245px] overflow-hidden rounded-2xl border border-amber-200/45 bg-gradient-to-br from-[#172a49] via-[#25213e] to-[#421f39] p-2 shadow-[0_16px_35px_-24px_rgba(0,0,0,.9)] sm:p-3"><div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl border border-amber-200/20 bg-[#081326]">{item.enabled!==false&&direct?<video src={url} controls playsInline preload="metadata" poster={item.imageUrl||undefined} className="h-full w-full object-cover"/>:item.enabled!==false&&embed?<iframe src={embed} title={item.title||defaults[index].title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy" className="h-full w-full border-0"/>:item.enabled!==false&&item.imageUrl?<img src={item.imageUrl} alt={item.title||defaults[index].title} loading="lazy" className="h-full w-full object-cover"/>:<div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(ellipse_at_50%_25%,rgba(216,189,114,.16),transparent_55%),linear-gradient(155deg,#10284a,#211a32_68%,#3c1b31)] p-4 text-center text-white"><span className="grid h-12 w-12 place-items-center rounded-full border border-amber-200/60 bg-white/10 text-amber-200"><Video size={23}/></span><span className="text-[9px] font-black tracking-[.16em] text-amber-200">{item.enabled===false?'HIDDEN':'VIDEO '+(index+1)+' · COMING SOON'}</span><strong className="text-sm font-extrabold leading-5">{isHindi?(item.hindiTitle||defaults[index].hindiTitle):(item.title||defaults[index].title)}</strong></div>}{item.enabled!==false&&<div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07172f]/95 via-[#07172f]/45 to-transparent px-3 pb-3 pt-8"><p className="text-[11px] font-extrabold leading-4 text-white">{isHindi?(item.hindiTitle||item.title||defaults[index].hindiTitle):(item.title||defaults[index].title)}</p></div>}</div></article>;})}</div>;};

export const HomepageIntroOverview: React.FC<{
 onOpenVideoLearning: () => void;
 onOpenAcademy: () => void;
 onOpenAcademyCourse: (courseId:string,action?:'about'|'checkout'|'intro')=>void;
 introVideo?: any;
 onOpenQuickGovernmentServices: () => void;
 onRestoreDigitalSeva: () => void;
}> = ({ onOpenVideoLearning, onOpenAcademy, onOpenAcademyCourse, introVideo, onOpenQuickGovernmentServices, onRestoreDigitalSeva }) => {
 const { isHindi } = useLanguage();
  const { media } = useSiteMedia();
 React.useEffect(() => {
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-overview-card]'));
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { cards.forEach(card => card.classList.add('is-visible')); return; }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { threshold: 0.14, rootMargin: '0px 0px -5% 0px' });
  cards.forEach(card => observer.observe(card));
  return () => observer.disconnect();
 }, []);
 const openExternal = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');
 const groups = [
  {
   id: 'digital-tools',
   number: '01',
   title: 'Digital Services & Tools',
   hindi: 'डिजिटल सर्विसेज़ और टूल्स',
   intro: 'Useful online tools and public-information resources for everyday digital work.',
   hiIntro: 'रोज़मर्रा के डिजिटल काम के लिए उपयोगी ऑनलाइन टूल्स और सरकारी जानकारी।',
   icon: <Landmark size={18} />,
   cards: [
    { id:'csc-tools', title:'CSC Smart Tools', hindi:'CSC Smart Tools', description:'Practical tools for CSC centres, cyber cafes and document-service operators.', hiDescription:'CSC सेंटर, साइबर कैफे और डॉक्यूमेंट सर्विस ऑपरेटर के लिए काम के डिजिटल टूल्स।', points:['Passport photo, PVC card and photo utilities','Document resize, crop and background tools','Useful workflows for faster customer service'], hiPoints:['पासपोर्ट फोटो, PVC कार्ड और फोटो से जुड़े टूल','डॉक्यूमेंट रिसाइज़, क्रॉप और बैकग्राउंड टूल','ग्राहकों का काम तेज़ी से करने वाले उपयोगी विकल्प'], action:'Open CSC Smart Tools', hiAction:'CSC Smart Tools खोलें', icon:<Compass size={19}/>, onClick:()=>openExternal('https://tanshu-digital-tools.pages.dev') },
    { id:'sarkari-talk', title:'Sarkari Talk', hindi:'Sarkari Talk', description:'Explore information about government schemes, public services and useful updates.', hiDescription:'सरकारी योजनाओं, जनसेवाओं और उपयोगी अपडेट की जानकारी एक जगह देखें।', points:['Government schemes and public-benefit information','Service-related explainers and updates','A starting point to understand available options'], hiPoints:['सरकारी योजनाओं और जनकल्याण की जानकारी','सेवाओं से जुड़े आसान समझाने वाले लेख और अपडेट','उपलब्ध विकल्प समझने के लिए शुरुआती जानकारी'], action:'Explore Sarkari Talk', hiAction:'Sarkari Talk देखें', icon:<Landmark size={19}/>, onClick:()=>openExternal('https://portal.sarkaritalk.workers.dev/') },
     { id:'digital-seva', title:'Digital Seva Center', hindi:'Digital Seva Center', description:'Open the existing Digital Seva service process for government and document assistance.', hiDescription:'सरकारी सेवाओं और दस्तावेज़ संबंधी सहायता के लिए मौजूदा Digital Seva प्रक्रिया खोलें।', points:['Choose the relevant service and review requirements','Submit the request through the existing secure process','Use Restore / Resume Form to continue an earlier application'], hiPoints:['संबंधित सेवा चुनें और ज़रूरी शर्तें देखें','मौजूदा सुरक्षित प्रक्रिया से अनुरोध जमा करें','पुराना आवेदन आगे बढ़ाने के लिए Restore / Resume Form इस्तेमाल करें'], action:'Explore Digital Seva Center', hiAction:'Digital Seva Center खोलें', secondaryAction:'Restore / Resume Form', hiSecondaryAction:'फॉर्म वापस पाएँ', icon:<Landmark size={19}/>, onClick:()=>{window.location.assign('/digital-seva');}, onSecondaryClick:onRestoreDigitalSeva }
   ]
  },
  {
   id: 'learn-grow',
   number: '02',
   title: 'Learn & Grow',
   hindi: 'सीखें, समझें और आगे बढ़ें',
   intro: 'Understand a process, learn a skill or get guided help for an important online task.',
   hiIntro: 'किसी प्रक्रिया को समझें, नई स्किल सीखें या ज़रूरी ऑनलाइन काम में सहायता पाएँ।',
   icon: <BookOpen size={18}/>,
   cards: [
     { id:'academy', title:'Learn and Earn Academy', hindi:'Learn and Earn Academy', description:'Build digital skills that support learning, creativity and earning opportunities.', hiDescription:'सीखने, क्रिएटिव काम और कमाई के अवसरों में मदद करने वाली डिजिटल स्किल्स सीखें।', points:['YouTube and content creation','Video editing and creative skills','AI, websites, apps and digital skills'], hiPoints:['YouTube और कंटेंट क्रिएशन','वीडियो एडिटिंग और क्रिएटिव स्किल्स','AI, वेबसाइट, ऐप और डिजिटल स्किल्स'], action:'Explore Learn and Earn Academy', hiAction:'Academy देखें', icon:<BookOpen size={19}/>, onClick:onOpenAcademy }

   ]
  },
  {
   id: 'build-business',
   number: '03',
   title: 'Build Your Business',
   hindi: 'अपना बिज़नेस बनाएँ',
   intro: 'Bring your business online with creative services, websites, apps and custom solutions.',
   hiIntro: 'क्रिएटिव सर्विसेज़, वेबसाइट, ऐप और कस्टम सॉल्यूशन के साथ अपने बिज़नेस को ऑनलाइन लाएँ।',
   icon: <BriefcaseBusiness size={18}/>,
   cards: [
    { id:'website', title:'Website Design', hindi:'Website Design', description:'Create a professional online presence for your business, service or store.', hiDescription:'अपने बिज़नेस, सर्विस या स्टोर के लिए प्रोफेशनल वेबसाइट बनवाएँ।', points:['Business and service websites','Product and e-commerce pages','Responsive layouts for mobile and desktop'], hiPoints:['बिज़नेस और सर्विस वेबसाइट','प्रोडक्ट और ई-कॉमर्स पेज','मोबाइल और डेस्कटॉप के लिए responsive डिजाइन'], action:'Explore Website Design', hiAction:'Website Design देखें', icon:<MonitorSmartphone size={19}/>, onClick:()=>document.dispatchEvent(new CustomEvent('tanshu:open-business-service',{detail:{id:'website'}})) },
    { id:'mobile', title:'Mobile App Development', hindi:'Mobile App Development', description:'Plan an Android or iOS app around your business or customer workflow.', hiDescription:'अपने बिज़नेस या ग्राहक की ज़रूरत के अनुसार Android या iOS ऐप बनवाएँ।', points:['Android and iOS app solutions','Customer and service workflows','App concepts tailored to your requirements'], hiPoints:['Android और iOS ऐप सॉल्यूशन','ग्राहक और सर्विस से जुड़े वर्कफ़्लो','आपकी ज़रूरत के अनुसार ऐप का कॉन्सेप्ट'], action:'Explore App Development', hiAction:'App Development देखें', icon:<Smartphone size={19}/>, onClick:()=>document.dispatchEvent(new CustomEvent('tanshu:open-business-service',{detail:{id:'mobile'}})) },
    { id:'webapp', title:'Web Application', hindi:'Web Application', description:'Build browser-based tools that help manage day-to-day business operations.', hiDescription:'रोज़मर्रा के बिज़नेस ऑपरेशन को मैनेज करने के लिए वेब-आधारित एप्लिकेशन बनवाएँ।', points:['CRM, booking and management systems','Custom dashboards and workflows','Solutions designed around your process'], hiPoints:['CRM, बुकिंग और मैनेजमेंट सिस्टम','कस्टम डैशबोर्ड और वर्कफ़्लो','आपकी प्रक्रिया के अनुसार सॉल्यूशन'], action:'Explore Web Applications', hiAction:'Web Application देखें', icon:<Code2 size={19}/>, onClick:()=>document.dispatchEvent(new CustomEvent('tanshu:open-business-service',{detail:{id:'webapp'}})) },
    { id:'video-editing', title:'Video Editing', hindi:'Video Editing', description:'Turn raw footage into clear, engaging videos for online platforms and businesses.', hiDescription:'Raw वीडियो को ऑनलाइन प्लेटफॉर्म और बिज़नेस के लिए आकर्षक वीडियो में बदलें।', points:['YouTube videos and short-form Reels','Business and promotional videos','Editing support for your content style'], hiPoints:['YouTube वीडियो और छोटे Reels','बिज़नेस और प्रमोशनल वीडियो','आपके कंटेंट स्टाइल के अनुसार एडिटिंग'], action:'Explore Video Editing', hiAction:'Video Editing देखें', icon:<Video size={19}/>, onClick:()=>document.getElementById('video-editing-services')?.scrollIntoView({behavior:'smooth',block:'start'}) },
    { id:'design', title:'Graphic & Creative Design', hindi:'Graphic & Creative Design', description:'Create visual material that gives your brand a consistent and professional look.', hiDescription:'अपने ब्रांड को एक जैसी और प्रोफेशनल पहचान देने के लिए विज़ुअल डिजाइन बनवाएँ।', points:['Logos, posters and social media creatives','Promotional banners and brand material','Designs for online and print use'], hiPoints:['लोगो, पोस्टर और सोशल मीडिया क्रिएटिव','प्रमोशनल बैनर और ब्रांड मटेरियल','ऑनलाइन और प्रिंट के लिए डिजाइन'], action:'Explore Creative Design', hiAction:'Creative Design देखें', icon:<Palette size={19}/>, onClick:()=>document.dispatchEvent(new CustomEvent('tanshu:open-business-service',{detail:{id:'design'}})) }
   ]
  }
 ];
 return <section aria-labelledby="homepage-overview-title" className="relative isolate w-full overflow-hidden border-y border-amber-200/15 bg-[#0c1428] px-4 py-12 text-white sm:px-6 sm:py-16 lg:px-8">
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_8%,rgba(107,30,65,.28),transparent_38%),radial-gradient(ellipse_at_88%_85%,rgba(156,94,42,.13),transparent_34%),linear-gradient(130deg,#0d1830,#11152a_62%,#211329)]"/>
  <div className="relative mx-auto max-w-7xl">
   <div className="mx-auto max-w-4xl text-center">
    <div className="mb-3 inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.24em] text-amber-300"><Sparkles size={14}/> TANSHU ONLINE / EXPLORE WHAT'S POSSIBLE</div>
    <h2 id="homepage-overview-title" data-visual-editor-key="homepage.heading.overview" style={{fontFamily:"'Plus Jakarta Sans', 'Mukta', sans-serif",fontWeight:750,letterSpacing:"-.025em"}} className="mx-auto inline-flex max-w-full items-center justify-center rounded-xl border border-amber-300/45 bg-gradient-to-r from-[#411a35]/90 via-[#34243b]/95 to-[#55351d]/85 px-4 py-3 text-3xl leading-[1.12] tracking-wide text-amber-100 shadow-[0_14px_38px_-18px_rgba(245,190,75,.5)] sm:px-6 sm:py-3.5 sm:text-4xl lg:text-5xl">{isHindi?(media['homepage.section-headings']?.homepageOverview?.hindiTitle||'आपकी अगली शुरुआत, सही जगह से।'):(media['homepage.section-headings']?.homepageOverview?.title||'Your Next Step Starts With The Right Place.')}</h2>
    <p data-visual-editor-key="homepage.heading.overview-description" className="mx-auto mt-4 max-w-3xl text-sm font-semibold leading-7 text-sky-100 sm:text-base">{renderKeyTerms(isHindi?(media['homepage.section-headings']?.overviewDescription?.hindiTitle||'Tanshu Online पर सरकारी सेवाओं की जानकारी, डिजिटल टूल्स, सीखने के संसाधन और बिज़नेस सॉल्यूशन—सबका परिचय यहीं पाएँ। अपनी ज़रूरत समझें और फिर सही विकल्प चुनें।'):(media['homepage.section-headings']?.overviewDescription?.title||'Discover what Tanshu Online offers: government-service guidance, digital tools, learning resources and business solutions. Understand each option first, then explore the one that fits your need.'))}</p>
   </div>
   <div className="mt-10 space-y-10">
    {groups.filter(group=>group.id!=='build-business').map(group=><section key={group.id} aria-labelledby={'overview-'+group.id}>
     <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
      <div><div className="mb-1 flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-amber-300"><span>{group.number}</span><span className="h-px w-8 bg-amber-300/60"/>{group.icon}<span>TANSHU ONLINE</span></div><h3 id={'overview-'+group.id} style={{fontFamily:"'Plus Jakarta Sans', 'Mukta', sans-serif",fontWeight:750,letterSpacing:"-.025em"}} className="inline-flex items-center rounded-lg border border-amber-300/45 bg-gradient-to-r from-[#4b1d39]/80 via-[#39243b]/90 to-[#57351f]/75 px-3.5 py-2 text-xl text-amber-100 shadow-[0_9px_26px_-16px_rgba(245,190,75,.55)] sm:text-2xl">{isHindi?group.hindi:group.title}</h3></div>
      <p className="max-w-xl text-xs font-semibold leading-6 text-sky-100 sm:text-sm">{renderKeyTerms(isHindi?group.hiIntro:group.intro)}</p>
     </div>
     {group.id==='digital-tools'&&<HomepageVerticalVideoSlots mediaKey="homepage.explore-possible-videos" defaults={OVERVIEW_EXPLORE_VIDEO_DEFAULTS} isHindi={isHindi}/>}
     {group.id==='learn-grow'&&<HomepageVerticalVideoSlots mediaKey="homepage.learn-grow-videos" defaults={OVERVIEW_ACADEMY_VIDEO_DEFAULTS} isHindi={isHindi}/>}
     <div className="mt-10 grid gap-3 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
      {group.cards.map((card,index)=>{const cardBackground=media['homepage.overview-card-background.'+card.id]?.imageUrl;return <article key={card.id} className={'overview-card relative isolate flex min-h-[250px] flex-col rounded-2xl border border-amber-100/20 bg-gradient-to-br from-[#1b2d4b] via-[#25213f] to-[#421f39] p-4 shadow-[0_16px_35px_-24px_rgba(0,0,0,.9)] sm:p-5 ' + (group.id === 'learn-grow' ? 'w-full max-w-[440px] lg:col-start-2' : 'w-full')} data-overview-card data-overview-group={group.id} data-overview-card-id={card.id} data-side={index%2===0?"left":"right"} style={{transitionDelay:(index*90)+'ms'}}>{cardBackground&&<div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"><img src={cardBackground} alt="" loading="lazy" className="h-full w-full object-cover"/><div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(3,9,24,.70)_0%,rgba(3,9,24,.54)_56%,rgba(3,9,24,.40)_100%),repeating-linear-gradient(0deg,rgba(255,248,220,.07)_0_1px,transparent_1px_3px),repeating-linear-gradient(90deg,rgba(5,10,25,.10)_0_1px,transparent_1px_4px),repeating-linear-gradient(45deg,rgba(255,255,255,.025)_0_1px,transparent_1px_6px)]"/></div>}
       <div className="relative z-10 flex items-center justify-between gap-3"><span className="overview-icon grid h-10 w-10 place-items-center rounded-xl border border-amber-200/40 bg-gradient-to-br from-amber-200/20 to-rose-300/10 text-amber-200 shadow-[0_7px_20px_rgba(245,190,75,.13)]">{card.icon}</span><span className="text-[10px] font-black tracking-[.2em] text-amber-300">{String(index+1).padStart(2,'0')}</span></div>
       <h4 style={{fontFamily:"'Plus Jakarta Sans', 'Mukta', sans-serif",fontWeight:750,letterSpacing:"-.02em"}} className="overview-card-title relative z-10 mt-4 text-base leading-6 text-amber-200 sm:text-lg">{isHindi?card.hindi:card.title}</h4>
       <p className="overview-card-description relative z-10 mt-2 text-[13px] font-semibold leading-6 text-sky-100">{renderKeyTerms(isHindi?card.hiDescription:card.description)}</p>
       <ul className="overview-card-points relative z-10 mt-3 space-y-2 text-xs font-medium leading-6 text-slate-100">{(isHindi?card.hiPoints:card.points).map((point,pointIndex)=><li key={point} className="flex items-start gap-2.5" style={{'--check-delay':((index*3+pointIndex)*95)+'ms'} as React.CSSProperties}><span className="overview-point-check mt-[2px] inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center text-amber-300"><CheckCheck size={16} strokeWidth={1.65}/></span><span className="overview-point-copy">{renderKeyTerms(point)}</span></li>)}</ul>
       <div className="relative z-10 mt-auto flex flex-wrap gap-2"><button type="button" onClick={card.onClick} data-overview-action="primary" className="overview-card-action inline-flex items-center gap-2 self-start rounded-lg border border-amber-200/25 bg-amber-200/[.08] px-3 py-2.5 text-xs font-black text-amber-200 transition-all duration-300 hover:gap-3 hover:border-amber-200/60 hover:bg-amber-200/[.15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">{isHindi?card.hiAction:card.action}<ArrowRight size={15}/></button>{(card as any).secondaryAction&&<button type="button" onClick={(card as any).onSecondaryClick} data-overview-action="secondary" className="overview-card-action ml-2 inline-flex items-center gap-2 rounded-lg border border-amber-200/25 bg-white/[.06] px-3 py-2.5 text-xs font-bold text-sky-100">{isHindi?(card as any).hiSecondaryAction:(card as any).secondaryAction}<ArrowRight size={14}/></button>}</div>
      </article>;})}
     </div>
    </section>)}
   </div>
  </div>
  <style>{`
   .overview-video-rail { position:relative; isolation:isolate; }
   .overview-video-rail::before { content:""; position:absolute; z-index:0; left:8%; right:8%; top:50%; transform:translateY(-50%); height:2px; background:linear-gradient(90deg,transparent,#d9b66d 12%,#f4d995 50%,#d9b66d 88%,transparent); background-size:220% 100%; animation:overview-video-link-flow 4.8s linear infinite; box-shadow:0 0 12px rgba(238,195,104,.38); }
   @keyframes overview-video-link-flow { from { background-position:100% 0; } to { background-position:-120% 0; } }
   @media (max-width:639px) { .overview-video-rail::before { left:50%; right:auto; top:1%; bottom:1%; width:2px; height:auto; background:linear-gradient(180deg,transparent,#d9b66d 12%,#f4d995 50%,#d9b66d 88%,transparent); background-size:100% 220%; animation:overview-video-link-flow-vertical 4.8s linear infinite; } }
   @keyframes overview-video-link-flow-vertical { from { background-position:0 100%; } to { background-position:0 -120%; } }
   @media (prefers-reduced-motion:reduce) { .overview-video-rail::before { animation:none; } }
   /* Distinct, high-contrast CTA colors: visual-only; keep the existing button actions intact. */
   .overview-card[data-overview-card-id="csc-tools"] [data-overview-action="primary"] {
     background:linear-gradient(135deg,#4b101b 0%,#781c2a 52%,#310b15 100%);
     border:1px solid rgba(255,232,218,.78); color:#fff;
     text-shadow:0 2px 3px rgba(0,0,0,.95),0 0 10px rgba(0,0,0,.55);
     box-shadow:0 7px 18px rgba(0,0,0,.34),inset 0 1px 0 rgba(255,255,255,.2);
   }
   .overview-card[data-overview-card-id="csc-tools"] [data-overview-action="primary"]:hover {
     background:linear-gradient(135deg,#641523 0%,#98263a 52%,#470e1b 100%);
     border-color:#fff1df; box-shadow:0 10px 24px rgba(95,15,32,.42),0 0 0 2px rgba(255,236,220,.2),inset 0 1px 0 rgba(255,255,255,.28);
   }
   .overview-card[data-overview-card-id="sarkari-talk"] [data-overview-action="primary"] {
     background:linear-gradient(135deg,#172554 0%,#243b72 55%,#111b3c 100%);
     border:1px solid rgba(219,234,254,.82); color:#fff;
     text-shadow:0 2px 3px rgba(0,0,0,.95),0 0 10px rgba(0,0,0,.55);
     box-shadow:0 7px 18px rgba(0,0,0,.34),inset 0 1px 0 rgba(255,255,255,.22);
   }
   .overview-card[data-overview-card-id="sarkari-talk"] [data-overview-action="primary"]:hover {
     background:linear-gradient(135deg,#1e3a8a 0%,#3156a0 55%,#172554 100%);
     border-color:#eff6ff; box-shadow:0 10px 24px rgba(30,58,138,.4),0 0 0 2px rgba(219,234,254,.18),inset 0 1px 0 rgba(255,255,255,.28);
   }
   .overview-card[data-overview-card-id="digital-seva"] [data-overview-action="primary"] {
     background:linear-gradient(135deg,#064e3b 0%,#08785a 55%,#043b31 100%);
     border:1px solid rgba(209,250,229,.82); color:#fff;
     text-shadow:0 2px 3px rgba(0,0,0,.95),0 0 10px rgba(0,0,0,.55);
     box-shadow:0 7px 18px rgba(0,0,0,.34),inset 0 1px 0 rgba(255,255,255,.22);
   }
   .overview-card[data-overview-card-id="digital-seva"] [data-overview-action="primary"]:hover {
     background:linear-gradient(135deg,#065f46 0%,#0b956c 55%,#064e3b 100%);
     border-color:#ecfdf5; box-shadow:0 10px 24px rgba(5,150,105,.38),0 0 0 2px rgba(209,250,229,.18),inset 0 1px 0 rgba(255,255,255,.28);
   }
   .overview-card[data-overview-card-id="digital-seva"] [data-overview-action="secondary"] {
     background:linear-gradient(135deg,#7c2d12 0%,#a34118 55%,#541d10 100%);
     border:1px solid rgba(255,237,213,.84); color:#fff;
     text-shadow:0 2px 3px rgba(0,0,0,.95),0 0 9px rgba(0,0,0,.5);
     box-shadow:0 7px 18px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.2);
   }
   .overview-card[data-overview-card-id="digital-seva"] [data-overview-action="secondary"]:hover {
     background:linear-gradient(135deg,#9a3412 0%,#c0521d 55%,#6b2410 100%);
     border-color:#fff7ed; box-shadow:0 10px 24px rgba(154,52,18,.4),0 0 0 2px rgba(255,237,213,.18),inset 0 1px 0 rgba(255,255,255,.28);
   }
   .overview-card[data-overview-card-id="academy"] [data-overview-action="primary"] {
     background:linear-gradient(135deg,#4c1d95 0%,#6b21a8 55%,#35105f 100%);
     border:1px solid rgba(243,232,255,.84); color:#fff;
     text-shadow:0 2px 3px rgba(0,0,0,.95),0 0 10px rgba(0,0,0,.55);
     box-shadow:0 7px 18px rgba(0,0,0,.34),inset 0 1px 0 rgba(255,255,255,.22);
   }
   .overview-card[data-overview-card-id="academy"] [data-overview-action="primary"]:hover {
     background:linear-gradient(135deg,#5b21b6 0%,#861fbd 55%,#4c1d95 100%);
     border-color:#faf5ff; box-shadow:0 10px 24px rgba(126,34,206,.4),0 0 0 2px rgba(243,232,255,.18),inset 0 1px 0 rgba(255,255,255,.28);
   }
   .overview-card [data-overview-action="primary"],.overview-card [data-overview-action="secondary"] {
     transition:background .28s ease,border-color .28s ease,box-shadow .28s ease,color .28s ease,transform .28s ease;
   }

   .overview-card { opacity:0; transform:translate3d(-28px,0,0); transition:opacity .85s cubic-bezier(.2,.75,.25,1), transform .85s cubic-bezier(.2,.75,.25,1), border-color .35s ease, box-shadow .35s ease, background .35s ease; }
   .overview-card[data-side="right"] { transform:translate3d(28px,0,0); }
   .overview-card.is-visible { opacity:1; transform:translate3d(0,0,0); }
   .overview-icon { opacity:.65; transform:translateY(7px) scale(.82); }
   .overview-card.is-visible .overview-icon { animation:overview-icon-arrive .7s cubic-bezier(.2,.8,.2,1) .04s both; }
   .overview-card-title,.overview-card-description,.overview-card-points,.overview-card-action { opacity:0; transform:translateY(9px); }
   .overview-card.is-visible .overview-card-title { animation:overview-text-arrive .6s ease .18s both; }
   .overview-card.is-visible .overview-card-description { animation:overview-text-arrive .6s ease .3s both; }
   .overview-card.is-visible .overview-card-points { animation:overview-text-arrive .6s ease .42s both; }
   .overview-card.is-visible .overview-card-action { animation:overview-text-arrive .6s ease .54s both; }
   @keyframes overview-icon-arrive { 0%{opacity:0;transform:translateY(9px) scale(.72) rotate(-12deg)} 75%{opacity:1;transform:translateY(-1px) scale(1.08) rotate(3deg)} 100%{opacity:1;transform:translateY(0) scale(1) rotate(0)} }
   @keyframes overview-text-arrive { to { opacity:1; transform:translateY(0); } }
   .overview-key-term { color:inherit; font-weight:800; transition:color .22s ease,text-shadow .22s ease; }
   .overview-key-term:hover { color:#fcd36b; text-shadow:0 0 12px rgba(252,211,107,.32); }
   .overview-point-check { color:#fcd36d; opacity:0; transform:translateY(3px); }
   .overview-card.is-visible .overview-point-check { animation:overview-check-arrive .32s ease-out both; animation-delay:var(--check-delay, 0ms); }
   .overview-point-check svg path { stroke-dasharray:24; stroke-dashoffset:24; }
   .overview-card.is-visible .overview-point-check svg path { animation:overview-check-draw .62s cubic-bezier(.4,0,.2,1) both; animation-delay:calc(var(--check-delay, 0ms) + .2s); }
   
   @keyframes overview-check-arrive { to { opacity:1; transform:translateY(0); } }
   @keyframes overview-check-draw { to { stroke-dashoffset:0; } }
   .overview-point-copy { color:#e0f2fe; transition:color .22s ease; }
   .overview-card:hover .overview-point-copy { color:#fff; }
   .overview-card-action svg { transition:transform .28s ease; }
   .overview-card-action:hover svg { animation:overview-arrow-nudge .65s ease-in-out infinite; }
   @keyframes overview-arrow-nudge { 0%,100%{transform:translateX(0)} 50%{transform:translateX(4px)} }
   .overview-icon svg { transition:transform .35s ease,filter .35s ease; }
   .overview-card:hover .overview-icon svg { animation:overview-icon-hover .8s ease-in-out; filter:drop-shadow(0 2px 5px rgba(252,211,107,.35)); }
   @keyframes overview-icon-hover { 0%,100%{transform:translateY(0) rotate(0)} 35%{transform:translateY(-3px) rotate(-5deg)} 70%{transform:translateY(1px) rotate(3deg)} }
   .overview-card:hover { border-color:rgba(245,190,75,.88); box-shadow:0 22px 42px -22px rgba(245,190,75,.25),inset 0 0 0 1px rgba(245,190,75,.14); transform:translate3d(0,-7px,0); }
   /* Premium woven-fabric treatment for the four homepage overview CTA cards only. */
   .overview-card[data-overview-card-id="csc-tools"] { --overview-accent:#39c8ff; --overview-button:linear-gradient(105deg,#f6c94b,#d99a16); --overview-glow:rgba(33,177,255,.34); background-color:#102b58; background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(0,0,0,.055) 0 1px,transparent 1px 4px),repeating-linear-gradient(45deg,rgba(255,255,255,.018) 0 1px,transparent 1px 5px),linear-gradient(135deg,#102b58 0%,#153f79 54%,#174c78 100%); background-blend-mode:soft-light,soft-light,soft-light,normal; border:1px solid #d7b66b; outline:1px solid rgba(255,239,190,.52); outline-offset:-5px; box-shadow:0 14px 34px -23px rgba(2,132,199,.55),inset 0 1px 0 rgba(255,255,255,.16); }
   .overview-card[data-overview-card-id="sarkari-talk"] { --overview-accent:#ff75cf; --overview-button:linear-gradient(105deg,#ec4899,#a21caf); --overview-glow:rgba(225,74,190,.34); background-color:#32145f; background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(0,0,0,.055) 0 1px,transparent 1px 4px),repeating-linear-gradient(45deg,rgba(255,255,255,.018) 0 1px,transparent 1px 5px),linear-gradient(135deg,#32145f 0%,#4a1d70 54%,#57204f 100%); background-blend-mode:soft-light,soft-light,soft-light,normal; border:1px solid #d7b66b; outline:1px solid rgba(255,239,190,.52); outline-offset:-5px; box-shadow:0 14px 34px -23px rgba(168,85,247,.55),inset 0 1px 0 rgba(255,255,255,.16); }
   .overview-card[data-overview-card-id="digital-seva"] { --overview-accent:#73e7b1; --overview-button:linear-gradient(105deg,#10b981,#15803d); --overview-glow:rgba(16,185,129,.34); background-color:#073f3c; background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(0,0,0,.055) 0 1px,transparent 1px 4px),repeating-linear-gradient(45deg,rgba(255,255,255,.018) 0 1px,transparent 1px 5px),linear-gradient(135deg,#073f3c 0%,#07594d 54%,#14532d 100%); background-blend-mode:soft-light,soft-light,soft-light,normal; border:1px solid #d7b66b; outline:1px solid rgba(255,239,190,.52); outline-offset:-5px; box-shadow:0 14px 34px -23px rgba(16,185,129,.55),inset 0 1px 0 rgba(255,255,255,.16); }
   .overview-card[data-overview-card-id="academy"] { --overview-accent:#d9a7ff; --overview-button:linear-gradient(105deg,#f6c94b,#d99a16); --overview-glow:rgba(192,38,211,.36); background-color:#35105e; background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(0,0,0,.055) 0 1px,transparent 1px 4px),repeating-linear-gradient(45deg,rgba(255,255,255,.018) 0 1px,transparent 1px 5px),linear-gradient(115deg,#35105e 0%,#521b80 52%,#771d62 100%); background-blend-mode:soft-light,soft-light,soft-light,normal; border:1px solid #d7b66b; outline:1px solid rgba(255,239,190,.58); outline-offset:-5px; box-shadow:0 16px 38px -22px rgba(192,38,211,.58),inset 0 1px 0 rgba(255,255,255,.17); }
   .overview-card[data-overview-card-id="csc-tools"] .overview-icon,.overview-card[data-overview-card-id="sarkari-talk"] .overview-icon,.overview-card[data-overview-card-id="digital-seva"] .overview-icon,.overview-card[data-overview-card-id="academy"] .overview-icon { opacity:1; border:1px solid color-mix(in srgb,var(--overview-accent) 70%,white); background:linear-gradient(145deg,color-mix(in srgb,var(--overview-accent) 25%,transparent),rgba(255,255,255,.10)); color:var(--overview-accent); box-shadow:0 5px 18px color-mix(in srgb,var(--overview-accent) 25%,transparent),inset 0 1px 0 rgba(255,255,255,.22); }
   .overview-card[data-overview-card-id="csc-tools"] .overview-card-title,.overview-card[data-overview-card-id="sarkari-talk"] .overview-card-title,.overview-card[data-overview-card-id="digital-seva"] .overview-card-title,.overview-card[data-overview-card-id="academy"] .overview-card-title { color:#fff4cf; text-shadow:0 1px 12px rgba(255,255,255,.12); }
   .overview-card[data-overview-card-id="csc-tools"] .overview-card-description,.overview-card[data-overview-card-id="sarkari-talk"] .overview-card-description,.overview-card[data-overview-card-id="digital-seva"] .overview-card-description,.overview-card[data-overview-card-id="academy"] .overview-card-description { color:#f1f5f9; }
   .overview-card[data-overview-card-id="csc-tools"] .overview-point-copy,.overview-card[data-overview-card-id="sarkari-talk"] .overview-point-copy,.overview-card[data-overview-card-id="digital-seva"] .overview-point-copy,.overview-card[data-overview-card-id="academy"] .overview-point-copy { color:#f8fafc; }
   .overview-card[data-overview-card-id="csc-tools"] .overview-point-check,.overview-card[data-overview-card-id="sarkari-talk"] .overview-point-check,.overview-card[data-overview-card-id="digital-seva"] .overview-point-check,.overview-card[data-overview-card-id="academy"] .overview-point-check { color:var(--overview-accent); filter:drop-shadow(0 0 5px color-mix(in srgb,var(--overview-accent) 40%,transparent)); }
   .overview-card[data-overview-card-id="csc-tools"] [data-overview-action="primary"],.overview-card[data-overview-card-id="sarkari-talk"] [data-overview-action="primary"],.overview-card[data-overview-card-id="digital-seva"] [data-overview-action="primary"],.overview-card[data-overview-card-id="academy"] [data-overview-action="primary"] { border:1px solid rgba(255,239,190,.92); background:var(--overview-button); color:#fff; padding:.72rem 1rem; border-radius:.8rem; font-size:.78rem; font-weight:800; text-shadow:0 1px 2px rgba(0,0,0,.25); box-shadow:0 7px 18px rgba(0,0,0,.22),inset 0 1px 0 rgba(255,255,255,.38); transition:filter .28s ease,box-shadow .32s ease,transform .32s ease; }
   .overview-card[data-overview-card-id="digital-seva"] [data-overview-action="secondary"] { margin-left:0; border:1px solid rgba(255,239,190,.55); background:rgba(255,255,255,.10); color:#fff; padding:.72rem 1rem; border-radius:.8rem; }
   .overview-card[data-overview-card-id="csc-tools"]:hover,.overview-card[data-overview-card-id="sarkari-talk"]:hover,.overview-card[data-overview-card-id="digital-seva"]:hover,.overview-card[data-overview-card-id="academy"]:hover { border-color:#fff0bd; outline-color:#d9b66b; box-shadow:0 20px 42px -18px var(--overview-glow),0 0 0 1px rgba(255,239,190,.52),0 0 24px -8px rgba(245,190,75,.36),inset 0 1px 0 rgba(255,255,255,.22); }
   .overview-card[data-overview-card-id="csc-tools"] [data-overview-action="primary"]:hover,.overview-card[data-overview-card-id="sarkari-talk"] [data-overview-action="primary"]:hover,.overview-card[data-overview-card-id="digital-seva"] [data-overview-action="primary"]:hover,.overview-card[data-overview-card-id="academy"] [data-overview-action="primary"]:hover { filter:brightness(1.10) saturate(1.08); box-shadow:0 10px 24px var(--overview-glow),0 0 0 1px rgba(255,239,190,.65),inset 0 1px 0 rgba(255,255,255,.42); transform:translateY(-1px); }
   /* Uploaded poster/fabric images remain behind text and retain the woven finish. */
   .overview-card[data-overview-card-id="csc-tools"] .overview-card-title { color:#62dcff; text-shadow:0 2px 3px rgba(0,0,0,.94),0 4px 14px rgba(0,0,0,.66),0 0 15px rgba(56,189,248,.22); }
   .overview-card[data-overview-card-id="sarkari-talk"] .overview-card-title { color:#ff9cda; text-shadow:0 2px 3px rgba(0,0,0,.94),0 4px 14px rgba(0,0,0,.66),0 0 15px rgba(236,72,153,.24); }
   .overview-card[data-overview-card-id="digital-seva"] .overview-card-title { color:#8af2c3; text-shadow:0 2px 3px rgba(0,0,0,.94),0 4px 14px rgba(0,0,0,.66),0 0 15px rgba(16,185,129,.24); }
   .overview-card[data-overview-card-id="academy"] .overview-card-title { color:#e5c0ff; text-shadow:0 2px 3px rgba(0,0,0,.94),0 4px 14px rgba(0,0,0,.66),0 0 15px rgba(192,38,211,.24); }
   .overview-card[data-overview-card-id="csc-tools"] .overview-card-description { color:#c9f2ff; }
   .overview-card[data-overview-card-id="sarkari-talk"] .overview-card-description { color:#ffe0f2; }
   .overview-card[data-overview-card-id="digital-seva"] .overview-card-description { color:#d5ffeb; }
   .overview-card[data-overview-card-id="academy"] .overview-card-description { color:#f1dcff; }
   .overview-card[data-overview-card-id="csc-tools"] .overview-point-check,.overview-card[data-overview-card-id="sarkari-talk"] .overview-point-check,.overview-card[data-overview-card-id="digital-seva"] .overview-point-check,.overview-card[data-overview-card-id="academy"] .overview-point-check { color:#ffe08a; filter:drop-shadow(0 1px 3px rgba(0,0,0,.9)) drop-shadow(0 0 5px rgba(255,224,138,.35)); }
   .overview-card[data-overview-card-id="digital-seva"] [data-overview-action="secondary"] { background:linear-gradient(105deg,#2563eb,#0891b2); border-color:#bae6fd; color:#fff; text-shadow:0 1px 2px rgba(0,0,0,.55); box-shadow:0 7px 18px rgba(0,0,0,.24),inset 0 1px 0 rgba(255,255,255,.32); }
   .overview-card[data-overview-card-id="csc-tools"] .overview-point-copy,.overview-card[data-overview-card-id="sarkari-talk"] .overview-point-copy,.overview-card[data-overview-card-id="digital-seva"] .overview-point-copy,.overview-card[data-overview-card-id="academy"] .overview-point-copy { color:#fff; font-weight:650; text-shadow:0 2px 3px rgba(0,0,0,.92),0 3px 9px rgba(0,0,0,.48); }
   /* Improve woven-thread visibility while keeping every text line crisp and readable. */
   .overview-card[data-overview-card-id="csc-tools"],.overview-card[data-overview-card-id="sarkari-talk"],.overview-card[data-overview-card-id="digital-seva"],.overview-card[data-overview-card-id="academy"] { background-image:repeating-linear-gradient(0deg,rgba(255,248,220,.075) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(5,10,25,.12) 0 1px,transparent 1px 4px),repeating-linear-gradient(45deg,rgba(255,255,255,.035) 0 1px,transparent 1px 6px),linear-gradient(135deg,#102b58 0%,#153f79 54%,#174c78 100%); }
   .overview-card[data-overview-card-id="sarkari-talk"] { background-image:repeating-linear-gradient(0deg,rgba(255,248,220,.075) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(5,10,25,.12) 0 1px,transparent 1px 4px),repeating-linear-gradient(45deg,rgba(255,255,255,.035) 0 1px,transparent 1px 6px),linear-gradient(135deg,#32145f 0%,#4a1d70 54%,#57204f 100%); }
   .overview-card[data-overview-card-id="digital-seva"] { background-image:repeating-linear-gradient(0deg,rgba(255,248,220,.075) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(5,10,25,.12) 0 1px,transparent 1px 4px),repeating-linear-gradient(45deg,rgba(255,255,255,.035) 0 1px,transparent 1px 6px),linear-gradient(135deg,#073f3c 0%,#07594d 54%,#14532d 100%); }
   .overview-card[data-overview-card-id="academy"] { background-image:repeating-linear-gradient(0deg,rgba(255,248,220,.075) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(5,10,25,.12) 0 1px,transparent 1px 4px),repeating-linear-gradient(45deg,rgba(255,255,255,.035) 0 1px,transparent 1px 6px),linear-gradient(115deg,#35105e 0%,#521b80 52%,#771d62 100%); }
   .overview-card[data-overview-card-id="csc-tools"] .overview-card-title,.overview-card[data-overview-card-id="sarkari-talk"] .overview-card-title,.overview-card[data-overview-card-id="digital-seva"] .overview-card-title,.overview-card[data-overview-card-id="academy"] .overview-card-title { color:#fff9e8; font-weight:900; text-shadow:0 2px 2px rgba(0,0,0,.82),0 4px 12px rgba(0,0,0,.58),0 0 14px rgba(255,245,210,.18); }
   .overview-card[data-overview-card-id="csc-tools"] .overview-card-description,.overview-card[data-overview-card-id="sarkari-talk"] .overview-card-description,.overview-card[data-overview-card-id="digital-seva"] .overview-card-description,.overview-card[data-overview-card-id="academy"] .overview-card-description { color:#fff; text-shadow:0 1px 2px rgba(0,0,0,.72),0 2px 7px rgba(0,0,0,.38); }
   .overview-card[data-overview-card-id="csc-tools"] .overview-point-copy,.overview-card[data-overview-card-id="sarkari-talk"] .overview-point-copy,.overview-card[data-overview-card-id="digital-seva"] .overview-point-copy,.overview-card[data-overview-card-id="academy"] .overview-point-copy { color:#fff; font-weight:600; text-shadow:0 1px 2px rgba(0,0,0,.82),0 2px 6px rgba(0,0,0,.42); }
   .overview-card[data-overview-card-id="csc-tools"] [data-overview-action="primary"],.overview-card[data-overview-card-id="sarkari-talk"] [data-overview-action="primary"],.overview-card[data-overview-card-id="digital-seva"] [data-overview-action="primary"],.overview-card[data-overview-card-id="academy"] [data-overview-action="primary"] { color:#fff; font-weight:900; text-shadow:0 1px 2px rgba(0,0,0,.88),0 2px 5px rgba(0,0,0,.52); }
   .overview-card[data-overview-card-id="digital-seva"] [data-overview-action="secondary"] { color:#fff; font-weight:800; text-shadow:0 1px 2px rgba(0,0,0,.8); }
   .overview-card[data-overview-card-id="csc-tools"] .overview-icon,.overview-card[data-overview-card-id="sarkari-talk"] .overview-icon,.overview-card[data-overview-card-id="digital-seva"] .overview-icon,.overview-card[data-overview-card-id="academy"] .overview-icon { filter:drop-shadow(0 2px 4px rgba(0,0,0,.48)); }
   @media (prefers-reduced-motion:reduce) { .overview-card[data-overview-card-id="csc-tools"],.overview-card[data-overview-card-id="sarkari-talk"],.overview-card[data-overview-card-id="digital-seva"],.overview-card[data-overview-card-id="academy"] { box-shadow:inset 0 1px 0 rgba(255,255,255,.14); } }
   @media (prefers-reduced-motion: reduce) { .overview-card,.overview-icon,.overview-card-title,.overview-card-description,.overview-card-points,.overview-card-action,.overview-key-term,.overview-point-check { opacity:1; transform:none; transition:none; animation:none!important; }
   .overview-point-check svg path { stroke-dasharray:none; stroke-dashoffset:0; } }
  `}</style>
 </section>;
};

type AcademyVideoAction='about'|'checkout'|'intro';
export const HomepageLearningVideoShowcase:React.FC<{variant:'teaser'|'catalog'|'free';introVideo?:any;onOpenCourse:(courseId:string,action?:AcademyVideoAction)=>void;onExploreAll?:()=>void}>=({variant,introVideo,onOpenCourse,onExploreAll})=>{
 const {media}=useSiteMedia();
 const {isHindi}=useLanguage();
 const courseIds=['mobile-security','jio-guide','whatsapp'] as const;
 const courses=courseIds.map(id=>ACADEMY_COURSES.find(course=>course.id===id)).filter((course):course is (typeof ACADEMY_COURSES)[number]=>Boolean(course));
 const thumbnailFor=(id:string)=>{const raw=media['academy.intro.'+id]?.videoUrl||'';try{const u=new URL(raw);const host=u.hostname.replace(/^www\./,'');const videoId=host==='youtu.be'?u.pathname.split('/').filter(Boolean)[0]:u.searchParams.get('v')||u.pathname.match(/\/(?:embed|shorts)\/([\w-]{11})/)?.[1];if(videoId&&/^[\w-]{11}$/.test(videoId))return 'https://i.ytimg.com/vi/'+videoId+'/hqdefault.jpg';}catch{}return media['academy:'+id]?.imageUrl||null;};
 const teaser=variant==='teaser';
 const freeOnly=variant==='free';
 const defaultPrices:Record<string,number>={'mobile-security':199,'jio-guide':99,whatsapp:149};
 const priceFor=(id:string)=>{const configured=media['academy.pricing']?.coursePrices?.[id];return typeof configured==='number'&&configured>0?configured:defaultPrices[id]||null;};
 const welcomeIntroUrl=media['academy.intro.all-courses']?.videoUrl||'';
 const homepageWelcomeVideo={title:media['academy.intro.all-courses']?.title||'Welcome to Tanshu Online',description:media['academy.intro.all-courses']?.description||(isHindi?'Tanshu Online में आपका स्वागत है। सीखने और आगे बढ़ने की शुरुआत करें।':'Welcome to Tanshu Online. Start learning and growing with us.'),videoUrl:welcomeIntroUrl||undefined,thumbnailUrl:media['academy.intro.all-courses']?.imageUrl||undefined,isActive:true};
 const freeCard=<FreeIntroVideoCard video={homepageWelcomeVideo} variant="compact"/>;
 const homepageIntroVideo={...homepageWelcomeVideo,title:media['academy.intro.all-courses']?.title||'Free Intro Video',description:media['academy.intro.all-courses']?.description||(isHindi?'Welcome वीडियो का अलग homepage source प्रकाशित होने पर यहाँ दिखेगा।':'Welcome video will appear here when its separate homepage source is published.')};
 const homepageIntroCard=<FreeIntroVideoCard video={homepageIntroVideo} variant="homepage-intro"/>;
 const secondIntroUrl=media['academy.intro.mobile-security']?.videoUrl||'';
 const secondFreeVideo={title:media['academy.intro.mobile-security']?.title||'Start Learning & Growing with Tanshu Online',description:media['academy.intro.mobile-security']?.description||(isHindi?'Tanshu Online Digital Academy में सीखने और आगे बढ़ने की शुरुआत करें।':'Discover how to start learning and growing with Tanshu Online Digital Academy.'),videoUrl:secondIntroUrl&&secondIntroUrl!==introVideo?.youtubeUrl?secondIntroUrl:undefined,thumbnailUrl:media['academy.intro.mobile-security']?.imageUrl||undefined,isActive:true};
 const secondFreeCard=<FreeIntroVideoCard video={secondFreeVideo} variant="homepage-feature"/>;
 const paidCard=(course:(typeof ACADEMY_COURSES)[number],index:number)=><article key={course.id} className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-amber-200/25 bg-gradient-to-b from-[#172b49] to-[#21182f] shadow-lg shadow-black/20 transition duration-300 hover:-translate-y-1 hover:border-amber-200/70 hover:shadow-amber-950/30"><div className="relative aspect-video overflow-hidden bg-slate-900">{thumbnailFor(course.id)?<img src={thumbnailFor(course.id)!} alt={course.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>:<div className="flex h-full items-center justify-center bg-[radial-gradient(ellipse_at_50%_20%,rgba(217,185,105,.22),transparent_55%),linear-gradient(135deg,#102744,#302044)]"><span className="rounded-full border border-amber-200/50 bg-white/10 p-4 text-amber-200"><Video size={25}/></span></div>}<span className="absolute left-2 top-2 rounded-full border border-amber-200/35 bg-slate-950/85 px-2 py-1 text-[8px] font-black tracking-wider text-amber-200">PREMIUM COURSE {index+1}</span></div><div className="flex flex-1 flex-col p-3"><h4 className="line-clamp-2 min-h-[2.6rem] text-xs font-black leading-5 text-white sm:text-sm">{course.title}</h4><p className="mt-1 line-clamp-2 min-h-[2.5rem] text-[10px] leading-5 text-sky-100">{course.description}</p><div className="mt-2 flex items-center justify-between gap-2 border-t border-white/10 pt-2"><span className="text-[11px] font-black text-amber-200">{priceFor(course.id)!==null?'₹'+priceFor(course.id)!.toLocaleString('en-IN'):(isHindi?'कीमत जल्द घोषित होगी':'Price to be announced')}</span><span className="text-[8px] font-semibold text-slate-300">{isHindi?'एकमुश्त · 365 दिन':'One-time · 365 days'}</span></div><div className="mt-auto grid grid-cols-2 gap-2 pt-3"><button type="button" onClick={()=>onOpenCourse(course.id,'about')} className="rounded-lg border border-white/20 bg-white/[.07] px-2 py-2 text-[10px] font-extrabold text-white transition hover:bg-white/15">{isHindi?'जानकारी':'About'}</button><button type="button" onClick={()=>onOpenCourse(course.id,'checkout')} className="rounded-lg bg-gradient-to-r from-amber-300 to-orange-400 px-2 py-2 text-[10px] font-black text-slate-950 transition hover:brightness-110">{isHindi?'खरीदें':'Buy Now'}</button></div></div></article>;
 if(freeOnly) return <section aria-label={isHindi?'फ्री प्रैक्टिकल वीडियो':'Free practical videos'} className="relative isolate my-6 overflow-hidden border-y border-emerald-200/25 bg-gradient-to-br from-[#071a2a] via-[#10233d] to-[#211936] py-6 sm:my-8 sm:py-8"><style>{`.free-video-divider{position:relative;display:flex;align-items:center;justify-content:center;min-height:30px;min-width:34px}.free-video-divider::before{content:'';display:block;width:2px;height:72px;border-radius:999px;background:linear-gradient(180deg,transparent,#34d399 24%,#a5f3fc 52%,#818cf8 78%,transparent);box-shadow:0 0 10px rgba(52,211,153,.55),0 0 22px rgba(34,211,238,.28);background-size:100% 200%;animation:freeVideoRail 5.2s cubic-bezier(.45,0,.55,1) infinite}.free-video-divider::after{content:'';position:absolute;width:9px;height:9px;border-radius:50%;background:#d1fae5;box-shadow:0 0 8px #6ee7b7,0 0 18px #22d3ee;animation:freeVideoSpark 4.4s cubic-bezier(.45,0,.55,1) infinite}.free-video-grid{display:grid;grid-template-columns:minmax(0,1fr) 38px minmax(0,1fr);align-items:center;gap:10px}.free-video-cell{min-width:0;display:flex;justify-content:center}.free-video-cell>div{width:100%;max-width:320px}.free-video-divider::before{height:84px}@keyframes freeVideoRail{0%,100%{background-position:0% 0%;opacity:.55}50%{background-position:0% 100%;opacity:1}}@keyframes freeVideoSpark{0%,100%{transform:translateY(-24px);opacity:.45}50%{transform:translateY(24px);opacity:1}}@media(max-width:639px){.free-video-grid{grid-template-columns:minmax(0,1fr);gap:10px}.free-video-divider{min-height:24px;min-width:0}.free-video-divider::before{width:76%;height:2px;background:linear-gradient(90deg,transparent,#34d399 24%,#a5f3fc 52%,#818cf8 78%,transparent);background-size:200% 100%}.free-video-divider::after{animation:freeVideoSparkX 4.4s cubic-bezier(.45,0,.55,1) infinite}@keyframes freeVideoSparkX{0%,100%{transform:translateX(-34px);opacity:.45}50%{transform:translateX(34px);opacity:1}}}@media(prefers-reduced-motion:reduce){.free-video-divider::before,.free-video-divider::after{animation:none!important}.free-video-divider::after{opacity:.8}}`}</style><div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden opacity-70"><div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl"/><div className="absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl"/><div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_0%,rgba(52,211,153,.08)_48%,transparent_52%,rgba(34,211,238,.06)_100%)]"/><div className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-transparent via-emerald-200/35 to-transparent"/></div><div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="mb-4 text-center"><p className="text-[9px] font-black uppercase tracking-[.24em] text-emerald-200">TANSHU ONLINE • WATCH & LEARN</p><h3 className="mt-2 text-xl font-black text-white sm:text-2xl">{isHindi?'आपके लिए फ्री प्रैक्टिकल वीडियो':'Free Practical Videos Preview'}</h3><p className="mx-auto mt-2 max-w-2xl text-xs leading-6 text-sky-100 sm:text-sm">{isHindi?'सीखने की शुरुआत करें—दो फ्री वीडियो देखें।':'Start learning with two free videos before exploring the practical paid guides below.'}</p></div><div className="mx-auto max-w-5xl rounded-2xl border border-emerald-200/30 bg-gradient-to-br from-emerald-950/70 via-slate-900/90 to-cyan-950/70 p-3 shadow-[0_18px_55px_-25px_rgba(16,185,129,.45)] sm:p-4"><div className="free-video-grid"><div className="free-video-cell">{homepageIntroCard}</div><div className="free-video-divider" aria-hidden="true"/><div className="free-video-cell">{secondFreeCard}</div></div></div></div></section>;
 return <section id={freeOnly?'': 'learn-with-practical-video-guides'} aria-label={teaser?(isHindi?'वीडियो लर्निंग प्रीव्यू':'Video learning preview'):(isHindi?'वीडियो लर्निंग कैटलॉग':'Video Learning Catalog')} className={teaser?'relative my-5 overflow-hidden rounded-2xl border border-amber-200/25 bg-gradient-to-br from-[#111c34] via-[#1d1c38] to-[#351b36] p-3 shadow-[0_16px_38px_-24px_rgba(0,0,0,.9)] sm:p-4':'relative isolate overflow-hidden border-y border-amber-300/25 bg-gradient-to-br from-[#080f25] via-[#121c3b] to-[#24143d] py-10 sm:py-14'}><style>{`.guide-card-grid{position:relative;isolation:isolate}.guide-card-grid::before{content:'';position:absolute;z-index:0;left:0;right:0;top:50%;height:2px;background:linear-gradient(90deg,transparent,#7dd3fc 12%,#c4b5fd 35%,#fcd34d 50%,#c4b5fd 65%,#7dd3fc 88%,transparent);background-size:200% 100%;box-shadow:0 0 10px rgba(125,211,252,.35),0 0 20px rgba(196,181,253,.2);animation:guideRailFlow 5s linear infinite}.guide-card-grid::after{content:'';position:absolute;z-index:0;top:calc(50% - 3px);left:0;width:9px;height:9px;border-radius:50%;background:#fef3c7;box-shadow:0 0 10px #fbbf24,0 0 20px #7dd3fc;animation:guideRailSpark 4s ease-in-out infinite}@keyframes guideRailFlow{to{background-position:200% 50%}}@keyframes guideRailSpark{0%,100%{left:2%;opacity:.4}50%{left:96%;opacity:1}}@media(max-width:639px){.guide-card-grid::before{left:50%;right:auto;top:0;bottom:0;width:2px;height:auto;background:linear-gradient(180deg,transparent,#7dd3fc 12%,#c4b5fd 35%,#fcd34d 50%,#c4b5fd 65%,#7dd3fc 88%,transparent);background-size:100% 200%;animation:guideRailFlowVertical 5s linear infinite}.guide-card-grid::after{top:0;left:calc(50% - 3px);animation:guideRailSparkVertical 4s ease-in-out infinite}@keyframes guideRailFlowVertical{to{background-position:50% 200%}}@keyframes guideRailSparkVertical{0%,100%{top:2%;opacity:.4}50%{top:96%;opacity:1}}}.guide-card-grid>*{position:relative;z-index:1}@media(prefers-reduced-motion:reduce){.guide-card-grid::before,.guide-card-grid::after{animation:none!important}.guide-card-grid::after{opacity:.75}}`}</style><div className={teaser?'':'pointer-events-none absolute inset-0 opacity-60'}>{!teaser&&<><div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl"/><div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-fuchsia-500/10 blur-3xl"/></>}</div><div className={teaser?'relative':'relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'}><div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[9px] font-black uppercase tracking-[.2em] text-amber-300">{teaser?'TANSHU ONLINE • VIDEO PREVIEW':'TANSHU ONLINE • PRACTICAL VIDEO LEARNING'}</p><h3 className={teaser?'mt-1 text-base font-black text-white sm:text-lg':'mt-2 text-2xl font-black text-white sm:text-3xl'}>{isHindi?'वीडियो से सीखें, सुरक्षित तरीके से आगे बढ़ें':'Learn with Practical Video Guides'}</h3></div>{!teaser&&<span className="rounded-full border border-amber-200/25 bg-white/[.06] px-3 py-1 text-[10px] font-bold text-amber-100">3 PAID COURSES · 1 COMING SOON</span>}</div><div className={teaser?'grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3': 'guide-card-grid grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5'}>{!teaser&&courses.map(paidCard)}{teaser&&<div className="min-w-0 overflow-hidden rounded-xl border border-emerald-200/30 bg-white">{freeCard}</div>}{!teaser&&<article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-cyan-200/25 bg-gradient-to-b from-slate-900 to-[#1b1b36]"><div className="flex aspect-video items-center justify-center bg-[radial-gradient(ellipse_at_50%_25%,rgba(103,232,249,.18),transparent_55%),linear-gradient(135deg,#10223e,#241a38)]"><span className="rounded-full border border-cyan-200/40 bg-white/10 p-4 text-cyan-200"><Video size={25}/></span></div><div className="flex flex-1 flex-col p-3"><span className="text-[8px] font-black tracking-[.16em] text-cyan-200">COMING SOON</span><h4 className="mt-2 text-xs font-black leading-5 text-white sm:text-sm">Call History Delete Permanently – Real Guide</h4><p className="mt-2 text-[10px] leading-5 text-slate-300">{isHindi?'फोन से कॉल हिस्ट्री हटाने और टेलीकॉम कंपनी के रिकॉर्ड की सीमाओं को स्पष्ट करने वाली गाइड। फोन से हटाने पर कंपनी के रिकॉर्ड नहीं मिटते।':'Understand the difference between deleting call history on your own phone and records retained by a telecom provider. Deleting a phone log does not erase carrier records.'}</p><div className="mt-auto grid grid-cols-2 gap-2 pt-3"><button type="button" disabled className="cursor-not-allowed rounded-lg border border-white/15 bg-white/[.05] px-2 py-2 text-[10px] font-extrabold text-slate-400">{isHindi?'जानकारी':'About'}</button><button type="button" disabled className="cursor-not-allowed rounded-lg bg-slate-700 px-2 py-2 text-[10px] font-black text-slate-400">{isHindi?'जल्द उपलब्ध':'Buy Now'}</button></div></div></article>}</div>{teaser&&<div className="mt-3 flex justify-end"><button type="button" onClick={()=>onExploreAll?.()} className="inline-flex items-center gap-2 rounded-lg border border-amber-200/30 bg-amber-200/10 px-3 py-2 text-[10px] font-black text-amber-100 transition hover:bg-amber-200/20">{isHindi?'और वीडियो देखें':'Explore All Videos'} <ArrowRight size={13}/></button></div>}</div></section>;
};

import React from 'react';
import { MonitorSmartphone, Smartphone, Code2, Video, Palette, GraduationCap, ArrowRight, Gem, Wrench, Laptop, Sparkles, Landmark, BookOpen, BriefcaseBusiness } from 'lucide-react';
import cscCyberCafeImage from '../assets/images/cyber_services_center_1793209558824.jpg';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';

const PREMIUM_GUIDES_URL = typeof window !== 'undefined' && window.location.hostname.endsWith('.tanshu-online.pages.dev')
  ? 'https://release-premium-guides-media.tanshu-premium-guides.pages.dev/?mediaApiBase=https%3A%2F%2Frelease-premium-guides-media.tanshu-online.pages.dev'
  : 'https://tanshu-premium-guides.pages.dev';

type Shortcut = { id:string; title:string; hindi:string; subtitle:string; hiSubtitle:string; details?:string[]; hiDetails?:string[]; image:string; icon:React.ReactNode };
const items: Shortcut[] = [
 {id:'website',title:'Website Design',hindi:'वेबसाइट डिजाइन',subtitle:'Business websites & e-commerce',hiSubtitle:'बिज़नेस वेबसाइट और ई-कॉमर्स',image:'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=900&q=85',icon:<MonitorSmartphone size={20}/>},
 {id:'mobile',title:'Mobile App Development',hindi:'मोबाइल ऐप डेवलपमेंट',subtitle:'Android & iOS apps',hiSubtitle:'Android और iOS ऐप',image:'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=900&q=85',icon:<Smartphone size={20}/>},
 {id:'webapp',title:'Web Application',hindi:'वेब एप्लीकेशन',subtitle:'CRM, booking, ERP & more',hiSubtitle:'CRM, बुकिंग, ERP और अन्य',image:'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=900&q=85',icon:<Code2 size={20}/>},
 {id:'video-editing',title:'Video Editing',hindi:'वीडियो एडिटिंग',subtitle:'YouTube, Reels & business videos',hiSubtitle:'YouTube, Reels और बिज़नेस वीडियो',image:'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=900&q=85',icon:<Video size={20}/>},
 {id:'design',title:'Graphic & Creative Design',hindi:'ग्राफिक और क्रिएटिव डिजाइन',subtitle:'Posters, logos & social media',hiSubtitle:'पोस्टर, लोगो और सोशल मीडिया',image:'https://images.unsplash.com/photo-1545235617-9465d2a55698?w=900&q=85',icon:<Palette size={20}/>},
 {id:'video-learning',title:'Video Learning Center',hindi:'वीडियो लर्निंग सेंटर',subtitle:'Learn with practical tutorials',hiSubtitle:'प्रैक्टिकल वीडियो से सीखें',image:'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=85',icon:<GraduationCap size={20}/>},
 {id:'academy',title:'Learn & Earn Academy',hindi:'सीखो और कमाओ',subtitle:'YouTube • Editing • AI & Digital Skills',hiSubtitle:'YouTube • एडिटिंग • AI और डिजिटल स्किल्स',image:'/images/academy-presenters.jpg',icon:<GraduationCap size={20}/>},
 {id:'csc-tools',title:'Explore CSC Tools',hindi:'CSC टूल्स देखें',subtitle:'Digital tools for CSC & cyber cafes',hiSubtitle:'CSC और साइबर कैफे के उपयोगी डिजिटल टूल्स',image:cscCyberCafeImage,icon:<Wrench size={20}/>},
 {id:'premium-guides',title:'Tanshu Online Premium Guides',hindi:'तंसू ऑनलाइन प्रीमियम गाइड्स',subtitle:'Practical guidance for document corrections',hiSubtitle:'दस्तावेज़ सुधार के लिए प्रैक्टिकल गाइड',details:['Aadhaar name, surname and DOB guidance','Father Name / C/O corrections','Document requirements and official references'],hiDetails:['Aadhaar नाम, सरनेम और DOB की जानकारी','Father Name / C/O सुधार','दस्तावेज़ और आधिकारिक संदर्भ'],image:'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&q=85',icon:<Laptop size={20}/>},
];

const groups = [
 {id:'digital',number:'01',title:'Digital Services & Tools',hindi:'डिजिटल सेवाएँ और टूल्स',description:'Useful tools and clear guidance for everyday digital and document work.',hiDescription:'रोज़मर्रा के डिजिटल और दस्तावेज़ संबंधी काम के लिए उपयोगी टूल्स और सही जानकारी।',icon:<Landmark size={18}/>,ids:['csc-tools','premium-guides']},
 {id:'learning',number:'02',title:'Learn & Grow',hindi:'सीखें और आगे बढ़ें',description:'Build practical knowledge through guided learning and digital skills.',hiDescription:'गाइडेड लर्निंग और डिजिटल स्किल्स से व्यावहारिक जानकारी बढ़ाएँ।',icon:<BookOpen size={18}/>,ids:['video-learning','academy']},
 {id:'business',number:'03',title:'Build Your Business',hindi:'अपना बिज़नेस बनाएँ',description:'Bring your ideas online with websites, apps, creative design and video.',hiDescription:'वेबसाइट, ऐप, क्रिएटिव डिजाइन और वीडियो से अपने आइडिया को ऑनलाइन लाएँ।',icon:<BriefcaseBusiness size={18}/>,ids:['website','mobile','webapp','design','video-editing']},
];

export const HomepageServiceShortcuts: React.FC<{ onOpenVideoLearning:()=>void; onOpenAcademy:()=>void }> = ({onOpenVideoLearning,onOpenAcademy}) => {
 const {isHindi}=useLanguage();
 const {media}=useSiteMedia();
 const open=(id:string)=>{
  if(id==='csc-tools'){window.open('https://tanshu-digital-tools.pages.dev','_blank','noopener,noreferrer');return;}
  if(id==='premium-guides'){window.open(PREMIUM_GUIDES_URL,'_blank','noopener,noreferrer');return;}
  if(id==='video-learning'){onOpenVideoLearning();return;}
  if(id==='academy'){onOpenAcademy();return;}
  if(id==='video-editing'){document.getElementById('video-editing-services')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
  window.dispatchEvent(new CustomEvent('tanshu:open-business-service',{detail:{id}}));
  document.getElementById('business-services')?.scrollIntoView({behavior:'smooth',block:'start'});
 };
 return <section aria-labelledby="homepage-main-services" className="relative isolate w-full overflow-hidden border-y border-amber-200/15 bg-[#0c1428] px-4 py-12 text-white sm:px-6 sm:py-16 lg:px-8">
  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_8%,rgba(107,30,65,.28),transparent_38%),radial-gradient(ellipse_at_88%_85%,rgba(156,94,42,.13),transparent_34%),linear-gradient(130deg,#0d1830,#11152a_62%,#211329)]"/>
  <div className="relative mx-auto max-w-7xl">
   <div className="grid gap-7 border-b border-white/10 pb-8 lg:grid-cols-[1fr_auto] lg:items-end">
    <div>
     <div className="mb-3 inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.24em] text-amber-300"><Sparkles size={14}/> TANSHU ONLINE / EXPLORE WHAT'S POSSIBLE</div>
     <h2 id="homepage-main-services" className="max-w-3xl text-3xl font-black leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-5xl">{isHindi?'आपकी ज़रूरत। सही रास्ता। एक ही जगह।':'Your next step starts with the right place.'}</h2>
     <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">{isHindi?'सरकारी दस्तावेज़ों और डिजिटल टूल्स से लेकर सीखने और बिज़नेस बनाने तक—अपनी ज़रूरत चुनें और सही सेक्शन तक पहुँचें।':'From document guidance and digital tools to learning and business solutions, choose what you need and move forward with clarity.'}</p>
    </div>
    <div className="grid grid-cols-3 gap-3 text-center lg:min-w-[310px]">
     {[{n:'01',t:isHindi?'ज़रूरत बताएँ':'Find your need'},{n:'02',t:isHindi?'सही सेक्शन चुनें':'Choose a route'},{n:'03',t:isHindi?'आगे बढ़ें':'Take action'}].map(step=><div key={step.n} className="border-l border-amber-300/35 pl-3 first:border-0"><div className="text-xl font-black text-amber-300">{step.n}</div><div className="mt-1 text-[10px] font-semibold leading-4 text-slate-300 sm:text-xs">{step.t}</div></div>)}
    </div>
   </div>
   <div className="mt-8 grid gap-9">
    {groups.map(group=><div key={group.id}>
     <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div><div className="mb-1 flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-amber-300"><span>{group.number}</span><span className="h-px w-8 bg-amber-300/60"/>{isHindi?'TANSHU ONLINE':'TANSHU ONLINE'}</div><h3 className="text-xl font-extrabold text-white sm:text-2xl">{isHindi?group.hindi:group.title}</h3></div>
      <p className="max-w-xl text-xs leading-5 text-slate-400 sm:text-sm">{isHindi?group.hiDescription:group.description}</p>
     </div>
     <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {group.ids.map(id=>{const item=items.find(entry=>entry.id===id)!;const imageUrl=item.id==='academy'?(media['academy.presenter']?.imageUrl||item.image):item.id==='premium-guides'?(media['showcase.premium-guides']?.imageUrl||media['showcase.video-learning']?.imageUrl||item.image):(media['showcase.'+item.id]?.imageUrl||item.image);return <button key={item.id} type="button" onClick={()=>open(item.id)} className="group relative isolate flex min-h-[190px] w-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#17233c] p-4 text-left shadow-[0_16px_35px_-24px_rgba(0,0,0,.9)] transition duration-300 hover:-translate-y-1 hover:border-amber-200/55 hover:shadow-[0_22px_42px_-22px_rgba(0,0,0,.95)] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:min-h-[205px] sm:p-5">
       <img src={imageUrl} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-25 transition duration-500 group-hover:scale-105 group-hover:opacity-35"/>
       <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-br from-[#111b32]/95 via-[#121a2d]/85 to-[#35152b]/80"/>
       <div className="flex items-center justify-between gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl border border-amber-200/25 bg-white/10 text-amber-200">{item.icon}</span><span className="text-[10px] font-black tracking-[.2em] text-amber-300">{String(items.findIndex(entry=>entry.id===item.id)+1).padStart(2,'0')} / 09</span></div>
       <strong className="mt-5 block max-w-[90%] text-base font-extrabold leading-6 text-white sm:text-lg">{isHindi?item.hindi:item.title}</strong>
       <span className="mt-1 block max-w-[92%] text-xs leading-5 text-slate-300 sm:text-sm">{isHindi?item.hiSubtitle:item.subtitle}</span>
       {(isHindi?item.hiDetails:item.details)&&<ul className="mt-2 space-y-1 text-[10px] leading-4 text-slate-300">{(isHindi?item.hiDetails:item.details)?.slice(0,3).map(line=><li key={line} className="flex gap-2"><span className="text-amber-300">•</span><span>{line}</span></li>)}</ul>}
       <span className="mt-auto inline-flex items-center gap-2 pt-4 text-xs font-extrabold text-amber-200 transition group-hover:gap-3">{isHindi?'आगे बढ़ें':'Explore'} <ArrowRight size={15}/></span>
      </button>})}
     </div>
    </div>)}
   </div>
   <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-[10px] leading-5 text-slate-400"><span>{isHindi?'हर सेक्शन में उपलब्ध सुविधाएँ और प्रक्रिया अलग हो सकती हैं।':'Each destination provides its own current details, availability and next steps.'}</span><span className="font-bold tracking-[.16em] text-amber-300">EXPLORE · UNDERSTAND · MOVE FORWARD</span></div>
  </div>
 </section>;
};

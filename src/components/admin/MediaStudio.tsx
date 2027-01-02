import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CONFIRMED_TOOLS } from '../../data/toolsData';
import { GOVERNMENT_SERVICES } from '../../data/servicesData';
import { GOVERNMENT_SCHEMES } from '../../data/schemesData';
import { getToolPreviewImage } from '../../data/toolPreviewImages';
import { LATEST_VIDEOS } from '../../data/videosData';
import { ACADEMY_COURSES } from '../academy/AcademyExperience';
import { CSC_TOOLKIT_ENTRIES } from '../CscToolkitSeoPage';
import { FreeIntroVideoThumbnailMedia } from './FreeIntroVideoThumbnailMedia';
import { FreeIntroVideoManager } from './FreeIntroVideoManager';
import { AadhaarGuidesIntroManager } from './AadhaarGuidesIntroManager';
import { defaultAppIdeas } from '../../features/business-services/BusinessServicesShowcase';
import { guides as PREMIUM_GUIDES } from '../../../premium-guides/src/guideCatalog';
import { GOVERNMENT_GUIDE_CATALOG } from '../ExpandedGovernmentServices';
import { DEFAULT_DOCUMENT_TOPICS } from '../../features/document-library/documentLibraryDefaults';

type Asset = { key: string; title: string; location: string; category: string; current: string; aspect: string; searchKeywords?: string; details?: string };
type Value = { courses?: Record<string, { title?: string; hindiTitle?: string; subtitle?: string; hindiSubtitle?: string; description?: string; hindiDescription?: string; topics?: string[]; hindiTopics?: string[]; level?: string }>; documentTopics?: any[]; items?: Array<{id:string;title:string;hindiTitle?:string;description?:string;hindiDescription?:string;imageUrl?:string;enabled?:boolean;documents?:string[];hindiDocuments?:string[];steps?:string[];hindiSteps?:string[];officialUrl?:string;serviceId?:string;taskKey?:string;pending?:boolean}>; videos?: Array<{id:string;title:string;hindiTitle?:string;imageUrl?:string;videoUrl?:string}>; topics?: Array<{ id:string; title:string; hindiTitle?:string; imageUrl?:string; videoUrl?:string; enabled?:boolean }>; imageUrl?: string; aspect?: '9:16'|'16:9'; imageScale?: number; imageOpacity?: number; title?: string; hindiTitle?: string; description?: string; hindiDescription?: string; videoUrl?: string; coursePrices?: Record<string, number | null>; comboPrices?: Record<string, number | null>; allCoursesPrice?: number | null; courseMrpPrices?: Record<string, number | null>; comboMrpPrices?: Record<string, number | null>; allCoursesMrpPrice?: number | null; offerEndsAt?: string; ratingAverage?: number | null; ratingCount?: number | null };
const SERVICES: Record<string,string> = { 'aadhaar-services':'Aadhaar Services','pan-card-services':'PAN Card Services','voter-services':'Voter ID Services','parivahan-services':'Driving Licence Services','passport-seva':'Passport Seva','edistrict-certificates':'eDistrict Certificates' };
const SCHEMES: Record<string,string> = { 'pm-kisan':'PM-Kisan','ayushman-bharat':'Ayushman Bharat','pm-awas-yojana':'PM Awas Yojana','pm-vishwakarma':'PM Vishwakarma','e-shram-card':'e-Shram','sukanya-samriddhi':'Sukanya Samriddhi' };
const MEDIA_SEARCH_ALIASES:Record<string,string[]> = {
  'quick-government.background':['Government Services & Schemes','All in One Place','Government Service poster background'],
  'quick-government.find-service.background':['Find Your Government Service','Government Service Finder','search panel poster background'],
  'homepage.overview-card-background.csc-tools':['Smart CSC Tools','CSC Smart Tools','CSC Tools Background','Smart Tools Poster','Homepage CTA Background','Fabric Texture'],
  'homepage.overview-card-background.sarkari-talk':['Sarkari Talk','सरकारी टालक','Sarkari Talk Background','Government Information Card','Homepage CTA Background','Fabric Texture'],
  'homepage.overview-card-background.digital-seva':['Digital Seva Center','Digital Seva Background','Digital Seva Poster','Homepage CTA Background','Fabric Texture'],
  'homepage.overview-card-background.academy':['Learn and Earn Academy','Learn Earn Academy','Academy Background','Academy Poster','Homepage CTA Background','Fabric Texture'],
  'homepage.document-learning-showcase':['Document and Learning','Document & Learning','All Document List'],
  'vlc-guide:documents':['All Document List','Document Guide'],
  'vlc-guide:steps':['Step by Step Guide','How to Apply'],
  'vlc-guide:without-document':['Aadhaar Name Change','Premium Guides','Name Change Guide'],
  'homepage.hero':['Homepage Hero','Main Banner'],
  'manager:vlc.document-library':['All Document List','A4 Sample','Document Guidance'],
  'manager:homepage.document-learning-showcase':['Document and Learning','All Document List'],
  'manager:homepage.government-services-guides':['Government Services Guide','Service Details','Documents and Steps'],
  'manager:business-app-solutions':['App Software Ideas','Digital Product Studio'],
  'manager:academy.pricing':['Course Pricing','Combo','All Courses Pass'],
  'manager:academy.public-intros':['Academy Public Intro Videos','Academy course intro','public course videos'],
  'manager:academy.course-content':['Paid Lessons','Course Videos'],
  'manager:academy.homepage-free-preview':['Free Practical Video','Welcome','Mobile Security'],
  'manager:homepage.government-video-slots':['Government Services Videos','Three Video Slots'],
  'manager:video-thumbnails':['Video Thumbnail','Latest Videos','Video Title']
};
const field = 'block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white';

const resolveDriveImageUrl = (raw?: string) => {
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
const PlacementPreview: React.FC<{ item: Asset; image: string; settings?: { imageScale?: number; imageOpacity?: number } }> = ({ item, image, settings }) => {
  const logo = <div className="flex min-w-0 items-center gap-2">{image && <img src={image} alt="Selected brand symbol" className="h-7 w-7 shrink-0 object-contain" />}<span className="whitespace-nowrap text-sm font-black tracking-wide text-white">TANSHU <span className="text-blue-400">ONLINE</span></span></div>;
  if (item.key.startsWith('homepage.overview-card-background.')) return <div className="overflow-hidden rounded-xl border-2 border-[#d7b66b] bg-slate-950 text-white shadow-[0_8px_24px_rgba(0,0,0,.45)]"><div className="relative aspect-[3/2] overflow-hidden bg-slate-900">{image?<img src={image} alt={item.title} className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center text-center text-[10px] font-black text-amber-200">UPLOAD YOUR FABRIC / POSTER PHOTO</div>}<div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(3,9,24,.70),rgba(3,9,24,.42)),repeating-linear-gradient(0deg,rgba(255,248,220,.07)_0_1px,transparent_1px_3px),repeating-linear-gradient(90deg,rgba(5,10,25,.10)_0_1px,transparent_1px_4px)]"/><div className="absolute inset-x-3 bottom-3"><p className="text-[9px] font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,.95)]">CARD HEADING · CLEAR TEXT</p><p className="mt-1 text-[8px] font-semibold text-white drop-shadow-[0_2px_4px_rgba(0,0,0,.95)]">Description and check points stay readable</p><span className="mt-2 inline-flex rounded-md bg-amber-400 px-2 py-1 text-[8px] font-black text-slate-950">CTA BUTTON</span></div></div><p className="border-t border-amber-200/25 bg-slate-950 px-3 py-2 text-[8px] font-semibold text-amber-100">SAME CARD AREA · IMAGE COVERS INSIDE BORDER ONLY · 3:2 SAMPLE</p></div>;
  if (item.key === 'premium-guide:brand-dp') return <div className="overflow-hidden rounded-lg border border-slate-700 bg-[#0A1324] p-4 text-white"><div className="flex items-center gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#D8B96D] bg-white p-1">{image?<img src={image} alt="Premium Guides DP preview" className="h-full w-full object-contain"/>:<span className="text-xl font-black text-slate-800">T</span>}</div><div><strong className="text-xs">TANSHU ONLINE</strong><p className="text-[9px] text-slate-400">PREMIUM GUIDES · HEADER / READER</p></div></div><p className="mt-3 border-t border-white/10 pt-2 text-[8px] text-slate-400">SQUARE DP · 1:1 · SAME 36 / 44 PX DISPLAY SCALE AS MAIN HEADER</p></div>;
  if (item.key.startsWith('premium-guide:')) return <div className="overflow-hidden rounded-lg border border-slate-700 bg-slate-950 text-white"><div className="aspect-video overflow-hidden bg-slate-900">{image?<img src={image} alt={item.title} className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center text-[10px] text-slate-500">16:9 GUIDE THUMBNAIL</div>}</div><div className="p-3"><p className="text-[9px] font-black tracking-wide text-amber-300">TANSHU ONLINE · PREMIUM GUIDES</p><p className="mt-1 line-clamp-2 text-[10px] font-bold">{item.title.replace(' · Thumbnail','')}</p><p className="mt-2 text-[8px] text-slate-400">SAME IMAGE · DIRECTORY CARD + INSIDE GUIDE</p></div></div>;
  if (item.key === 'brand.footer-logo') return <div className="overflow-hidden rounded-lg border border-slate-700 bg-slate-950 text-slate-300 shadow-inner"><div className="grid gap-4 p-4 sm:grid-cols-2"><div className="space-y-2"><div className="flex items-center gap-3">{logo}<span className="text-[8px] text-slate-500">Digital Public Services &amp; Training</span></div><p className="text-[9px] leading-4 text-slate-400">India’s digital public utilities portal and cyber cafe toolkit for photo cropping, ID printing, and public information.</p><p className="text-[9px] text-slate-400">✉ Contact: tanshuonline@gmail.com</p></div><div className="grid grid-cols-2 gap-3 text-[9px]"><div><strong className="text-white">Portal Directory</strong><p className="mt-2 leading-5">Home<br/>All Tools<br/>Government Services<br/>Government Schemes</p></div><div><strong className="text-white">Featured Utilities</strong><p className="mt-2 leading-5">Passport Photo Maker<br/>PDF to PVC Card<br/>ID Card Print Layout</p></div></div></div><div className="border-t border-slate-800 px-4 py-2 text-[9px] text-slate-500">WEBSITE FOOTER · BOTTOM OF PAGE</div></div>;
  if (item.key === 'brand.header' || item.key === 'brand.footer' || item.key === 'brand.digital-seva') return <div className="overflow-hidden rounded-lg border border-slate-300 bg-white"><div className="flex items-center gap-3 bg-[#0A1324] p-3 text-white"><div className="h-9 w-9 overflow-hidden rounded-full border-2 border-blue-500 bg-slate-700">{image && <img src={image} alt="" className="h-full w-full object-cover"/>}</div><div><p className="text-[10px] font-bold">{item.key==='brand.header'?'Header profile photo':item.key==='brand.footer'?'Footer profile photo':'Digital Seva Center'}</p><p className="text-[8px] text-slate-400">{item.location}</p></div></div></div>;
  if (item.key === 'logo.video.receipt') return <div className="overflow-hidden rounded-lg border border-slate-200 bg-white text-slate-800"><div className="flex items-center justify-between gap-3 border-b-2 border-amber-500 bg-slate-950 p-4 text-white"><div><strong className="text-sm tracking-wide">TANSHU ONLINE</strong><p className="mt-1 text-[8px] font-bold tracking-[0.18em] text-amber-300">VIDEO LEARNING CENTER · PAYMENT RECEIPT</p></div><div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-amber-400/80 bg-slate-950 p-0.5 shadow-[0_0_0_3px_rgba(15,23,42,0.12)]">{image ? <img src={image} alt="Video receipt logo preview" className="h-full w-full rounded-lg object-contain"/> : <span className="flex h-full w-full items-center justify-center text-2xl font-black text-amber-300">T</span>}</div></div><div className="grid grid-cols-2 gap-3 p-4 text-[9px]"><div><span className="text-slate-500">CUSTOMER DETAILS</span><p className="mt-1 font-bold">Customer name &amp; mobile</p></div><div><span className="text-slate-500">PAYMENT DETAILS</span><p className="mt-1 font-bold">Cashfree order reference</p></div><div className="col-span-2 rounded-lg bg-emerald-50 p-3 font-bold text-emerald-800">✓ PAYMENT STATUS · SUCCESSFUL</div></div><div className="border-t border-slate-200 px-4 py-2 text-[8px] text-slate-500">PDF RECEIPT · USED ONLY FOR PAID VIDEO PURCHASES</div></div>;
  if (item.key === 'logo.digital-seva.receipt' || item.key === 'logo.digital-seva.completion') return <div className="overflow-hidden rounded-lg border border-slate-300 bg-white"><div className="flex items-center justify-between gap-3 border-b-2 border-rose-800 bg-rose-50 p-4"><div><strong className="text-sm text-slate-900">TANSHU ONLINE</strong><p className="text-[8px] font-bold tracking-wide text-slate-500">DIGITAL SEVA SERVICE RECEIPT</p></div><div className="flex h-12 w-16 items-center justify-center rounded border border-slate-200 bg-white p-1">{image ? <img src={image} alt="Receipt logo preview" className="max-h-full max-w-full object-contain"/> : <span className="text-[8px] text-slate-400">LOGO</span>}</div></div><div className="p-4 text-[9px] text-slate-500">BOOKING REFERENCE · CUSTOMER DETAILS · SERVICE DETAILS</div><div className="border-t border-slate-200 px-4 py-2 text-[8px] text-slate-500">CUSTOMER RECEIPT / ADMIN DOWNLOAD PREVIEW</div></div>;
  if (item.key === 'logo.admin.dashboard') return <div className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-950 p-4 text-white"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white p-1">{image ? <img src={image} alt="Admin logo preview" className="max-h-full max-w-full object-contain"/> : <strong className="text-xl">T</strong>}</div><div><strong className="text-sm">Tanshu Admin</strong><p className="text-[9px] text-emerald-400">Logged in as administrator</p></div></div>;
  if (item.key.startsWith('logo.')) return <div className="overflow-hidden rounded-lg border border-slate-300 bg-[#0A1324] p-4 text-white"><div className="flex min-h-16 items-center gap-3"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1">{image ? <img src={image} alt="Brand logo preview" className="max-h-full max-w-full object-contain"/> : <span className="text-[8px] text-slate-400">LOGO</span>}</div><strong className="text-sm">TANSHU <span className="text-blue-300">ONLINE</span></strong></div><p className="mt-2 border-t border-white/10 pt-2 text-[8px] text-slate-400">{item.location}</p></div>;
  if (item.key === 'quick-government.find-service.background') return <div className="relative aspect-[16/7] overflow-hidden rounded-xl border border-[#d8bd72]/70 bg-[#07172f] text-white shadow-xl"><div className="absolute inset-0">{image && <img src={image} alt="" className="h-full w-full object-cover" style={{opacity:(Number(settings?.imageOpacity ?? 18))/100,transform:'scale('+((Number(settings?.imageScale ?? 100))/100)+')'}}/>}</div><div className="absolute inset-0 bg-gradient-to-r from-[#07172f]/65 via-[#10284c]/48 to-[#091a34]/65"/><div className="relative z-10 p-3"><div className="flex items-center justify-between gap-2"><span className="rounded-full bg-rose-900 px-2 py-1 text-[8px] font-black tracking-widest">QUICK GOVERNMENT SERVICES</span><span className="text-[8px] font-black tracking-widest text-amber-200">SECURE SERVICES</span></div><strong className="mt-3 block text-sm font-black">Find Your Government Service</strong><p className="mt-1 text-[8px] text-blue-100">Choose a category or search by service name.</p><div className="mt-3 h-8 max-w-[65%] rounded-lg border border-slate-300 bg-white/95"/><div className="mt-3 flex justify-end"><span className="rounded-lg bg-white px-3 py-2 text-[8px] font-bold text-slate-800">Customer QR</span></div></div></div>;
  if (item.key === 'quick-government.background') return <div className="relative aspect-video overflow-hidden rounded-xl border border-[#d8bd72]/70 bg-[linear-gradient(135deg,#07172f,#10284c_52%,#091a34)] text-white shadow-xl"><div className="absolute inset-0">{image && <img src={image} alt="" className="h-full w-full object-cover" style={{opacity:0.48}}/>}</div><div className="absolute inset-0 bg-gradient-to-r from-[#07172f]/40 via-[#10284c]/22 to-[#091a34]/36"/><div className="relative z-10 flex h-full flex-col justify-between p-3"><div className="flex items-center gap-2 text-[8px] font-black tracking-widest text-[#e7c978]"><span>◈ QUICK GOVERNMENT SERVICES</span><span className="rounded-full border border-[#e7c978]/40 px-1.5 py-0.5">✓ SECURE SERVICES</span></div><div><strong className="text-sm font-black">Aadhaar, PAN &amp; Document Services</strong><p className="mt-1 text-[8px] text-blue-100">Background image blends into the navy panel · no separate photo frame</p></div></div></div>;
  if (item.key === 'homepage.hero') return <div className="overflow-hidden rounded-lg border border-slate-300 bg-[#050914] text-white"><div className="grid items-center gap-3 p-4 sm:grid-cols-[1fr_1fr]"><div><span className="text-[8px] font-bold uppercase tracking-widest text-cyan-300">All-in-one digital workspace</span><h4 className="mt-2 text-sm font-black leading-tight">Your Digital World,<br/><span className="text-cyan-400">All in One Place.</span></h4><p className="mt-2 text-[9px] leading-4 text-slate-300">Discover smart digital tools, useful public services, and clear citizen guides.</p><span className="mt-2 inline-block rounded bg-cyan-600 px-2 py-1 text-[8px] font-bold">Explore Tools</span></div><div className="relative aspect-video overflow-hidden rounded-lg border border-white/20 bg-slate-800">{image && <><img src={image} alt="" className="absolute inset-0 h-full w-full object-cover"/></>}</div></div><div className="border-t border-slate-700 px-4 py-2 text-[9px] text-slate-400">HOMEPAGE · MAIN HERO BANNER</div></div>;
  if (item.key.startsWith('academy:')) return <div className="overflow-hidden rounded-lg border border-slate-700 bg-slate-950 text-white"><div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-950">{image && <img src={image} alt={item.title} className="absolute inset-0 h-full w-full object-cover"/>}<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent px-3 pb-2 pt-6"><p className="text-[9px] font-black tracking-wide">TANSHU ONLINE · ACADEMY</p><p className="mt-0.5 line-clamp-1 text-[10px] font-bold">{item.title.replace(' · Course Thumbnail','')}</p></div></div><div className="border-t border-slate-800 px-3 py-1.5 text-[9px] text-slate-400">YOUTUBE THUMBNAIL PREVIEW · 16:9</div></div>;
  if (item.key.startsWith('csc-toolkit:')) return <div className="overflow-hidden rounded-lg border border-slate-300 bg-slate-100 text-slate-800"><div className={item.aspect === '16:9' ? 'aspect-video' : 'aspect-[4/3]'}>{image && <img src={image} alt={item.title} className="h-full w-full object-contain p-1"/>}</div><div className="border-t border-slate-200 bg-white px-3 py-2 text-[9px] font-semibold text-slate-600">CSC &amp; CYBER CAFE · {item.aspect} · FULL IMAGE FIT</div></div>;
  if (item.key.startsWith('vlc-guide:') && item.key.endsWith('-background')) return <div className="overflow-hidden rounded-lg border border-slate-300 bg-slate-950 text-white"><div className="relative mx-auto aspect-[3/4] max-h-40 overflow-hidden bg-slate-900">{image ? <img src={image} alt={item.title} className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center p-3 text-center text-[10px] font-bold text-slate-500">3:4 CARD BACKGROUND PHOTO</div>}<div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-slate-950/10"/><div className="absolute inset-x-2 bottom-2"><p className="text-[9px] font-black text-white">GUIDE CARD TITLE</p><p className="mt-1 text-[7px] text-slate-200">Description and actions stay above this background.</p></div></div><div className="border-t border-slate-800 bg-slate-950 px-3 py-2 text-center text-[9px] font-semibold text-slate-400">WEBSITE CARD · 3:4 BACKGROUND · NOT THE 16:9 THUMBNAIL</div></div>;
  if (item.key.startsWith('vlc-guide:')) return <div className="overflow-hidden rounded-lg border border-slate-300 bg-slate-950 text-white"><div className="mx-auto max-h-36 overflow-hidden bg-slate-900" style={{aspectRatio:item.aspect==='9:16'?'9 / 16':'16 / 9'}}>{image ? <img src={image} alt={item.title} className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center text-[10px] font-bold text-slate-500">{item.aspect==='9:16'?'9:16':'16:9'} GUIDE THUMBNAIL</div>}</div><div className="border-t border-slate-800 bg-slate-950 px-3 py-2 text-center text-[9px] font-semibold text-slate-400">WEBSITE CARD · {item.aspect||'16:9'} THUMBNAIL</div></div>;
  if (item.aspect === '9:16') return <div className="overflow-hidden rounded-lg border border-slate-300 bg-slate-100 text-slate-800"><div className="mx-auto aspect-[9/16] w-28 overflow-hidden bg-slate-900">{image ? <img src={image} alt={item.title} className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center p-2 text-center text-[9px] text-slate-500">9:16 VIDEO POSTER</div>}</div><div className="border-t border-slate-200 bg-white px-3 py-2 text-center text-[9px] font-semibold text-slate-600">9:16 · PORTRAIT VIDEO THUMBNAIL</div></div>;
  if (item.key === 'about.story') return <div className="overflow-hidden rounded-lg border border-slate-300 bg-white text-slate-800"><div className="grid items-center gap-3 p-4 sm:grid-cols-2"><div><span className="text-[8px] font-bold uppercase text-blue-700">About TANSHU ONLINE</span><h4 className="mt-2 text-sm font-extrabold leading-tight">Built for India’s Digital Kiosks, Cyber Cafes &amp; Every Citizen.</h4><p className="mt-2 text-[9px] leading-4 text-slate-500">Every day, citizens visit CSCs and cyber cafes for digital services and document printing.</p></div><div className="overflow-hidden rounded-lg bg-slate-100">{image && <img src={image} alt="" className="aspect-[4/3] w-full object-cover"/>}</div></div><div className="border-t border-slate-200 px-4 py-2 text-[9px] text-slate-500">HOMEPAGE · ABOUT SECTION · RIGHT-SIDE IMAGE</div></div>;
  return <div className="overflow-hidden rounded-lg border border-slate-300 bg-white text-slate-800"><div className="flex items-center gap-3 p-3"><div className="w-24 shrink-0 overflow-hidden rounded bg-slate-100">{image && <img src={image} alt="" className="aspect-[4/3] w-full object-cover"/>}</div><div className="min-w-0"><p className="text-[10px] font-bold">{item.title}</p><p className="mt-1 text-[9px] text-slate-500">{item.location}</p><p className="mt-1 text-[8px] font-semibold text-blue-700">{item.category} · IMAGE SLOT</p></div></div></div>;
};

const AdminImagePicker: React.FC<{ label: string; disabled?: boolean; className?: string; onSelect: (file?: File) => void }> = ({ label, disabled = false, className = '', onSelect }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  return <>
    <button type="button" disabled={disabled} onClick={() => inputRef.current?.click()} className={className}>{label}</button>
    <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden tabIndex={-1} aria-hidden="true" disabled={disabled} onChange={event => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = '';
      if (file) onSelect(file);
    }} />
  </>;
};

const ImageAssetPreview: React.FC<{ src: string; alt: string; emptyLabel: string }> = ({ src, alt, emptyLabel }) => (
  <div className="flex min-h-[150px] max-h-[360px] items-center justify-center overflow-hidden rounded-lg border border-slate-700 bg-slate-900 p-3">
    {src ? <img src={src} alt={alt} className="block h-auto max-h-[320px] w-auto max-w-full object-contain" /> : <p className="px-3 text-center text-[10px] text-slate-400">{emptyLabel}</p>}
  </div>
);

export const MediaStudio: React.FC<{ initialSection?: string; initialCategory?: string; onCategoryChange?: (category: string) => void; onOpenFreeIntroManager?: (target: 'digital-skills' | 'video-learning-center') => void }> = ({ initialSection = '', initialCategory = 'all', onCategoryChange }) => {
  const [assets, setAssets] = useState<Record<string, any>>({});
  const [videos, setVideos] = useState<any[]>([]);
  const [freeIntroRecords, setFreeIntroRecords] = useState<{ digitalSkills:any; videoLearningCenter:any }>({ digitalSkills:null, videoLearningCenter:null });
  const [homepageSections, setHomepageSections] = useState<any[]>([]);
  const [busyKey, setBusyKey] = useState('');
  const [uploadStatus, setUploadStatus] = useState<Record<string, string>>({});
  const [localPreviews, setLocalPreviews] = useState<Record<string, string>>({});
  const [savedActions, setSavedActions] = useState<Record<string, 'draft' | 'publish' | ''>>({});
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(initialCategory);
  useEffect(() => { setCategory(initialCategory); setQuery(''); setEditingKey(''); }, [initialCategory]);
  useEffect(() => { onCategoryChange?.(category); }, [category, onCategoryChange]);
  const previousCategory = useRef(category);
  useEffect(() => {
    if (previousCategory.current === category) return;
    previousCategory.current = category;
    // Media Studio lives inside the Admin's own scroll container. Calling
    // Element.scrollIntoView() here also scrolls ancestor/document containers,
    // which can move the fixed Admin shell and expose the page background.
    // Scroll only the Admin main pane to the category results instead.
    const timer = window.setTimeout(() => {
      const main = document.getElementById('admin-main-content');
      const target = document.getElementById('media-studio-category-results');
      if (!main || !target) return;
      const mainRect = main.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const targetTop = main.scrollTop + targetRect.top - mainRect.top - 20;
      main.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [category]);
  useEffect(() => {
    if (!initialSection) return;
    const timer = window.setTimeout(() => {
      const main = document.getElementById('admin-main-content');
      const target = document.getElementById(initialSection);
      if (!main || !target) return;
      if (target instanceof HTMLDetailsElement) target.open = true;
      const mainRect = main.getBoundingClientRect();
      const targetRect = target.getBoundingClientRect();
      const targetTop = main.scrollTop + targetRect.top - mainRect.top - 18;
      main.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    }, 220);
    return () => window.clearTimeout(timer);
  }, [initialSection]);

  const [values, setValues] = useState<Record<string, Value>>({});
  const [editingKey, setEditingKey] = useState('');
  const [activeIntroEditor, setActiveIntroEditor] = useState<'digital-skills' | 'video-learning-center' | ''>('');
  const [academyLessonCourse, setAcademyLessonCourse] = useState('mobile-security');
  const [academyLessons, setAcademyLessons] = useState<any[]>([]);
  const [academyLessonDraft, setAcademyLessonDraft] = useState({ id: '', title: '', description: '', descriptionEn: '', youtubeUrl: '', thumbnailUrl: '', sortOrder: 0, isPublished: false });
  const [academyLessonBusy, setAcademyLessonBusy] = useState(false);
  const [academyLessonStatus, setAcademyLessonStatus] = useState('');
  const [academyThumbnailPreview, setAcademyThumbnailPreview] = useState('');
  const load = async () => {
    const [mediaResponse, videoResponse, homepageResponse, videoIntroResponse, digitalSkillsIntroResponse] = await Promise.all([
      fetch('/api/site-media', { credentials: 'include', cache: 'no-store' }),
      fetch('/api/admin/videos', { credentials: 'include', cache: 'no-store' }),
      fetch('/api/homepage-content', { credentials: 'include', cache: 'no-store' }),
      fetch('/api/admin/video-intro', { credentials: 'include', cache: 'no-store' }),
      fetch('/api/aadhaar-guides-intro', { credentials: 'include', cache: 'no-store' })
    ]);
    const mediaData = await mediaResponse.json().catch(() => null);
    if (!mediaResponse.ok || !mediaData?.success || !mediaData.assets || typeof mediaData.assets !== 'object') throw new Error(mediaData?.error || `Media list could not load (HTTP ${mediaResponse.status}).`);
    setAssets(mediaData.assets || {});
    const videoData = await videoResponse.json().catch(() => ({}));
    if (videoResponse.ok && videoData.success) { const records = Array.isArray(videoData.videos) ? videoData.videos : []; for (const item of LATEST_VIDEOS) if (!records.some((record:any) => record.id === item.id)) records.push(item); setVideos(records); }
    const homepageData = await homepageResponse.json().catch(() => ({}));
    if (homepageResponse.ok && homepageData.success) setHomepageSections(Array.isArray(homepageData.draft?.sections) ? homepageData.draft.sections : []);
    const videoIntroData = await videoIntroResponse.json().catch(() => ({}));
    const digitalSkillsIntroData = await digitalSkillsIntroResponse.json().catch(() => ({}));
    setFreeIntroRecords({ videoLearningCenter: videoIntroResponse.ok && videoIntroData.success ? videoIntroData.video : null, digitalSkills: digitalSkillsIntroResponse.ok && digitalSkillsIntroData.success ? digitalSkillsIntroData.video : null });

  };
  useEffect(() => { load().catch(e => setStatus(e.message || 'Media list could not load.')); }, []);
  useEffect(() => {
    let active = true;
    fetch('/api/academy/lessons?courseId=' + encodeURIComponent(academyLessonCourse), { credentials: 'include', cache: 'no-store' })
      .then(async response => { const data = await response.json(); if (!response.ok || !data.success || !data.admin) throw new Error(data.error || 'Academy lesson admin access unavailable.'); if (active) setAcademyLessons(Array.isArray(data.lessons) ? data.lessons : []); })
      .catch(error => { if (active) setAcademyLessonStatus(error instanceof Error ? error.message : 'Could not load Academy lessons.'); });
    return () => { active = false; };
  }, [academyLessonCourse]);
  const catalog: Asset[] = useMemo(() => {
    const base: Asset[] = [
      { key:'brand.header', title:'Header Profile Photo', location:'Top sticky header · circular profile', category:'Brand Photos', current:'/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg', aspect:'1:1' },
      { key:'brand.footer', title:'Footer Profile Photo', location:'Website footer · circular profile', category:'Brand Photos', current:'/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg', aspect:'1:1' },
      { key:'brand.footer-logo', title:'Footer Brand Logo', location:'Website footer · wordmark area', category:'Logos', current:'', aspect:'3:1' },
      { key:'brand.digital-seva', title:'Digital Seva Center Profile Photo', location:'Main Homepage · Digital Seva entry card · circular profile photo', category:'Brand Photos', current:'/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg', aspect:'1:1' },
      { key:'logo.homepage.header', title:'Main Homepage Header Logo', location:'Main Homepage · Top header · beside TANSHU ONLINE wordmark', category:'Logos', current:'', aspect:'1:1' },
      { key:'logo.digital-seva.header', title:'Digital Seva Homepage Logo', location:'Digital Seva Homepage · Top navigation brand area', category:'Logos', current:'', aspect:'1:1' },
      { key:'logo.digital-seva.receipt', title:'Digital Seva Customer & Admin Form Receipt Logo', location:'Digital Seva · Customer submission receipt + Admin downloaded application slip', category:'Logos', current:'', aspect:'1:1' },
      { key:'logo.digital-seva.completion', title:'Digital Seva Completion Receipt Logo', location:'Digital Seva Admin · Customer completion receipt PDF', category:'Logos', current:'', aspect:'1:1' },
      { key:'logo.video.receipt', title:'Video Learning Center Payment Receipt Logo', location:'Video Learning Center · Customer payment receipt PDF only', category:'Logos', current:'', aspect:'1:1' },
      { key:'logo.digital-seva.admin', title:'Digital Seva Admin Page Logo', location:'Digital Seva Admin · Booking Admin header', category:'Logos', current:'', aspect:'1:1' },
      { key:'logo.admin.dashboard', title:'Main Admin Dashboard Logo', location:'Main Admin Dashboard · Left sidebar brand tile', category:'Logos', current:'', aspect:'1:1' },
      { key:'quick-government.background', title:'Quick Government Services · Blended Background Photo', location:'Homepage · Government Services & Schemes – All in One Place · larger section background/poster', category:'Homepage', current:'', aspect:'16:9', searchKeywords:'Government Services and Schemes All in One Place Government Service Sims All in One poster background photo thumbnail' },
      { key:'quick-government.find-service.background', title:'Find Your Government Service · Panel Background Image', location:'Homepage · Find Your Government Service search panel only · separate from the three videos and the larger Government Services background', category:'Homepage', current:'', aspect:'16:9', searchKeywords:'Find Your Government Service Quick Government Services search panel background poster photo thumbnail' },
      { key:'homepage.overview-card-background.csc-tools', title:'Homepage CTA Background · Smart CSC Tools', location:'Homepage · Digital Services & Tools · CSC Smart Tools card background inside existing gold border', category:'Homepage', current:'', aspect:'3:2', searchKeywords:'Smart CSC Tools CSC Smart Tools CSC Tools background photo fabric texture thread woven poster card' },
      { key:'homepage.overview-card-background.sarkari-talk', title:'Homepage CTA Background · Sarkari Talk', location:'Homepage · Digital Services & Tools · Sarkari Talk card background inside existing gold border', category:'Homepage', current:'', aspect:'3:2', searchKeywords:'Sarkari Talk सरकारी टालक Sarkari Talk background photo fabric texture thread woven poster card' },
      { key:'homepage.overview-card-background.digital-seva', title:'Homepage CTA Background · Digital Seva Center', location:'Homepage · Digital Services & Tools · Digital Seva Center card background inside existing gold border', category:'Homepage', current:'', aspect:'3:2', searchKeywords:'Digital Seva Center Digital Seva background photo fabric texture thread woven poster card' },
      { key:'homepage.overview-card-background.academy', title:'Homepage CTA Background · Learn and Earn Academy', location:'Homepage · Learn & Grow · Academy card background inside existing gold border', category:'Homepage', current:'', aspect:'3:2', searchKeywords:'Learn and Earn Academy Learn Earn Academy background photo fabric texture thread woven poster card' },
      { key:'homepage.hero', title:'Homepage Hero Banner', location:'Homepage · main hero banner', category:'Homepage', current:'https://i.ibb.co/GfvxN8Dm/Tanshu-Online-Digital-Studio-Hero.jpg', aspect:'16:9' },
      { key:'about.story', title:'About TANSHU ONLINE Image', location:'Homepage · About section · main image', category:'Homepage', current:'/assets/images/cyber_services_center_1793209558824.jpg', aspect:'16:9' },
      { key:'showcase.website', title:'Website Design Service Thumbnail', location:'Homepage Showcase · Website Design card', category:'Homepage', current:'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=1200&q=85', aspect:'16:9' },
      { key:'showcase.website.poster', title:'Website Design Service Poster', location:'Homepage Showcase · Website Design detail banner', category:'Homepage', current:'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=1200&q=85', aspect:'16:9' },
      { key:'showcase.mobile', title:'Mobile App Service Thumbnail', location:'Homepage Showcase · Mobile App card', category:'Homepage', current:'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=1200&q=85', aspect:'16:9' },
      { key:'showcase.mobile.poster', title:'Mobile App Service Poster', location:'Homepage Showcase · Mobile App detail banner', category:'Homepage', current:'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=1200&q=85', aspect:'16:9' },
      { key:'showcase.webapp', title:'Web Application Service Thumbnail', location:'Homepage Showcase · Web Application card', category:'Homepage', current:'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=1200&q=85', aspect:'16:9' },
      { key:'showcase.webapp.poster', title:'Web Application Service Poster', location:'Homepage Showcase · Web Application detail banner', category:'Homepage', current:'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=1200&q=85', aspect:'16:9' },
      { key:'showcase.software', title:'Custom Software Service Thumbnail', location:'Homepage Showcase · Custom Software card', category:'Homepage', current:'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=85', aspect:'16:9' },
      { key:'showcase.software.poster', title:'Custom Software Service Poster', location:'Homepage Showcase · Custom Software detail banner', category:'Homepage', current:'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=85', aspect:'16:9' },
      { key:'showcase.design', title:'Graphic Design Service Thumbnail', location:'Homepage Showcase · Graphic Design card', category:'Homepage', current:'https://images.unsplash.com/photo-1545235617-9465d2a55698?w=1200&q=85', aspect:'16:9' },
      { key:'showcase.design.poster', title:'Graphic Design Service Poster', location:'Homepage Showcase · Graphic Design detail banner', category:'Homepage', current:'https://images.unsplash.com/photo-1545235617-9465d2a55698?w=1200&q=85', aspect:'16:9' },
      { key:'showcase.video-editing', title:'Video Editing Service Thumbnail', location:'Homepage Showcase · Video Editing card', category:'Homepage', current:'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1200&q=85', aspect:'16:9' },
      { key:'showcase.video-editing.poster', title:'Video Editing Service Poster', location:'Homepage Showcase · Video Editing detail banner', category:'Homepage', current:'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1600&q=85', aspect:'16:9' },
      { key:'showcase.video-learning', title:'Video Learning Center Thumbnail', location:'Homepage Main Services · Video Learning Center card', category:'Homepage', current:'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&q=85', aspect:'16:9' },
      { key:'vlc-guide:documents', title:'Document Based Guide · Thumbnail', location:'Video Learning Center · Document Based Guide card · selectable 9:16 or 16:9 thumbnail', category:'Video Learning Center', current:'', aspect:'16:9' },
      { key:'vlc-guide:steps', title:'DOB Name Change / Step-by-Step Guide Thumbnail', location:'Video Learning Center · Step-by-step guide card · selectable 9:16 or 16:9 thumbnail', category:'Video Learning Center', current:'', aspect:'16:9' },
      { key:'vlc-guide:without-document', title:'Aadhaar Name Change · Premium Guide Thumbnail', location:'Video Learning Center · Aadhaar Name Change guide card · selectable 9:16 or 16:9 thumbnail', category:'Video Learning Center', current:'', aspect:'16:9' },
      { key:'vlc-guide:documents-background', title:'Aadhaar Guide · Document Card Background', location:'Video Learning Center · Aadhaar Guides · first card behind title and description · separate from thumbnail', category:'Video Learning Center', current:'', aspect:'3:4', searchKeywords:'Tanshu Online Aadhaar Guide Document All Document List background poster' },
      { key:'vlc-guide:dob-background', title:'Aadhaar Guide · DOB Card Background', location:'Video Learning Center · Aadhaar Guides · second card behind title and description · separate from thumbnail', category:'Video Learning Center', current:'', aspect:'3:4', searchKeywords:'Tanshu Online Aadhaar Guide DOB Date of Birth background poster' },
      { key:'vlc-guide:name-background', title:'Aadhaar Guide · Name Change Card Background', location:'Video Learning Center · Aadhaar Guides · third card behind title and description · separate from thumbnail', category:'Video Learning Center', current:'', aspect:'3:4', searchKeywords:'Tanshu Online Aadhaar Guide Name Change Surname background poster' },
      { key:'homepage.premium-guides', title:'Premium Guides Homepage Section Thumbnail', location:'Homepage · Premium Guides feature section between Quick Government Services and Digital Seva Center', category:'Homepage', current:'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1280&q=85', aspect:'16:9' },
      { key:'showcase.premium-guides', title:'Premium Guides Card Photo', location:'Homepage Main Services · Tanshu Online Premium Guides card · right-side photo', category:'Homepage', current:'', aspect:'16:9' },
      { key:'academy.presenter', title:'सीखो और कमाओ · Main Presenter Image', location:'Homepage Academy banners · Academy page hero', category:'Academy', current:'/images/academy-presenters.jpg', aspect:'16:9' }
    ];
    for (const service of GOVERNMENT_GUIDE_CATALOG) base.push({
      key:'government-guide:'+service.id,
      title:(service.title||service.id)+' · Government Guide Poster',
      location:'Government Services Guide · '+(service.state||service.group)+' · '+service.id,
      category:'Government Services Guide',
      current:'',
      aspect:'16:9'
    });
    base.push({ key:'premium-guide:brand-dp', title:'Tanshu Online Premium Guides · DP / Logo', location:'Premium Guides · Header + all guide readers + footer · same 1:1 square DP', category:'Premium Guides', current:'', aspect:'1:1' });
    for (const guide of PREMIUM_GUIDES) base.push({
      key:'premium-guide:'+guide.id,
      title:guide.title+' · Thumbnail',
      location:'Premium Guides · '+guide.title+' · one shared thumbnail for directory card + inside guide',
      category:'Premium Guides',
      current:'',
      aspect:'16:9'
    });
    for (const course of ACADEMY_COURSES) base.push({ key:'academy:'+course.id, title:course.title+' · Course Thumbnail', location:'सीखो और कमाओ · '+course.category+' · '+course.id, category:'Academy', current:'', aspect:'16:9' });
    for (const entry of CSC_TOOLKIT_ENTRIES) {
      const tool = entry.toolId ? CONFIRMED_TOOLS.find(item => item.id === entry.toolId) : undefined;
      const current = tool ? getToolPreviewImage(tool.id, tool.name, tool.categoryLabel) : '';
      base.push({ key:'csc-toolkit:'+entry.slug, title:entry.title+' · Thumbnail', location:'CSC & Cyber Cafe Toolkit · Seven-tool directory card', category:'CSC & Cyber Cafe Toolkit', current, aspect:'4:3' });
      base.push({ key:'csc-toolkit:'+entry.slug+'.poster', title:entry.title+' · Detail Poster', location:'CSC & Cyber Cafe Toolkit · Individual tool detail page', category:'CSC & Cyber Cafe Toolkit', current, aspect:'16:9' });
    }
    for (const section of homepageSections) base.push({ key:'section:'+section.id, title:section.title || 'Homepage Custom Section', location:'Homepage · Custom Homepage Sections · '+section.id, category:'Homepage', current:section.image || '', aspect:'16:9' });
    for (const tool of CONFIRMED_TOOLS) base.push({ key:'tool:'+tool.id, title:tool.name, location:tool.isFeatured ? 'Homepage · Featured Tools card + All Tools directory' : 'Ready-to-Use / All Tools directory · tool card thumbnail', category:tool.isFeatured && tool.id !== 'advanced-passport-photo-studio' ? 'Featured Tools' : 'Tools', current:getToolPreviewImage(tool.id,tool.name,tool.categoryLabel), aspect:'4:3' });
    for (const service of GOVERNMENT_SERVICES.filter(item => SERVICES[item.id])) base.push({ key:'service:'+service.id, title:SERVICES[service.id], location:'Government Services / Browse by Category · service card', category:'Government Services', current:({ 'aadhaar-services':'/assets/images/srv_aadhaar_card_1793213335581.jpg','pan-card-services':'/assets/images/srv_pan_card_1793213337829.jpg','voter-services':'/assets/images/srv_voter_id_evm_1793213338449.jpg','parivahan-services':'/assets/images/srv_driving_license_1793213339233.jpg','passport-seva':'/assets/images/srv_passport_travel_1793213340053.jpg','edistrict-certificates':'/assets/images/srv_edistrict_portal_1793213339753.jpg' } as Record<string,string>)[service.id], aspect:'4:3' });
    for (const scheme of GOVERNMENT_SCHEMES.filter(item => SCHEMES[item.id])) base.push({ key:'scheme:'+scheme.id, title:SCHEMES[scheme.id], location:'Government Schemes / Browse by Category · scheme card', category:'Government Schemes', current:({ 'pm-kisan':'/assets/images/scheme_pm_kisan_1793213628614.jpg','ayushman-bharat':'/assets/images/scheme_ayushman_bharat_1793213629585.jpg','pm-awas-yojana':'/assets/images/scheme_pm_awas_1793213630372.jpg','pm-vishwakarma':'/assets/images/scheme_pm_vishwakarma_1793213630511.jpg','e-shram-card':'/assets/images/scheme_eshram_worker_1793213631564.jpg','sukanya-samriddhi':'/assets/images/scheme_sukanya_samriddhi_1793213631693.jpg' } as Record<string,string>)[scheme.id], aspect:'4:3' });
    for (const video of videos) base.push({ key:'video:'+video.id, title:video.title||'Video Learning Center Video', location:'Video Learning Center · Latest Videos · '+video.id, category:'Video Learning Center', current:video.thumbnailUrl||video.thumbnail_url||'', aspect:'16:9', searchKeywords:[video.hindiTitle,video.description,video.descriptionEn,video.tags,video.id].filter(Boolean).join(' ') });
    return base;
  }, [homepageSections, videos]);
  const normalizeMediaSearch = (value:string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('en-IN').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/\s+/g,' ');
  const mediaSearchDistance = (left:string,right:string) => {
    if (Math.abs(left.length-right.length)>1) return 2;
    let previous=Array.from({length:right.length+1},(_,i)=>i);
    for(let i=1;i<=left.length;i++){const row=[i];let min=i;for(let j=1;j<=right.length;j++){row[j]=Math.min(row[j-1]+1,previous[j]+1,previous[j-1]+(left[i-1]===right[j-1]?0:1));min=Math.min(min,row[j]);}if(min>1)return 2;previous=row;}
    return previous[right.length];
  };
  const searchCorpus = (item:Asset) => {
    const storageKey=item.key.startsWith('manager:')?item.key.slice(8):item.key;
    const working=values[storageKey]||{};
    const draft=assets[storageKey]?.draft||{};
    const published=assets[storageKey]?.published||{};
    const relatedVideo=item.key.startsWith('video:')?videos.find(video=>video.id===item.key.slice(6)):undefined;
    return normalizeMediaSearch([item.title,item.location,item.details||'',item.key,item.category,item.aspect,item.searchKeywords||'',(MEDIA_SEARCH_ALIASES[item.key]||[]).join(' '),JSON.stringify({working,draft,published}),relatedVideo?JSON.stringify(relatedVideo):''].join(' '));
  };
  const searchScore = (item:Asset, raw:string) => {
    const needle=normalizeMediaSearch(raw); if(!needle)return 0;
    const corpus=searchCorpus(item); if(corpus.includes(needle))return 100;
    const queryTokens=needle.split(' ').filter(Boolean); const candidateTokens=corpus.split(' ').filter(Boolean); let score=0;
    for(const token of queryTokens){if(candidateTokens.some(candidate=>candidate.startsWith(token)||candidate.includes(token))){score+=20;continue;}if(token.length>=4&&candidateTokens.some(candidate=>mediaSearchDistance(token,candidate)<=1)){score+=10;continue;}return 0;}
    return score;
  };
  const hasQuery = Boolean(normalizeMediaSearch(query));
  const filtered = catalog.filter(item => (category === 'all' || item.category === category) && (!hasQuery || searchScore(item,query)>0));
  const mediaGroupFor = (item:Asset) => {
    if (item.key.startsWith('premium-guide:')) return 'premium-guides';
    if (item.key.startsWith('academy:') || item.key.startsWith('academy.')) return 'academy';
    if (item.key.startsWith('logo.digital-seva') || item.key === 'brand.digital-seva' || item.key.startsWith('service:') || item.key.startsWith('scheme:')) return 'digital-seva';
    if (item.key.startsWith('csc-toolkit:')) return 'csc-toolkit';
    if (item.key.startsWith('tool:')) return 'tools';
    if (item.key === 'logo.video.receipt' || item.key.startsWith('video:') || item.key.startsWith('vlc-guide:')) return 'video-learning';
    return 'tanshu-online';
  };
  const mediaGroupDetails:Record<string,{title:string;description:string}> = {
    'tanshu-online': { title:'Tanshu Online · Main Website & Brand', description:'मुख्य Tanshu Online वेबसाइट के header, footer, homepage, profile photos और brand logos.' },
    'digital-seva': { title:'Digital Seva Center · Logo & Service Media', description:'Digital Seva Center के logos, receipts, government services और schemes से जुड़े media controls.' },
    'video-learning': { title:'Video Learning Center – Poster Management', description:'Aadhaar Guides के तीन अलग कार्ड—Document, DOB और Name Change—हर कार्ड का अपना Thumbnail और अलग Background Photo. साथ में Digital Skills · CSC & Government Service Guides और Learn & Grow · Video Learning Center के अलग Free Intro editors.' },
    'premium-guides': { title:'Tanshu Online Premium Guides · DP, Logo & All Guide Thumbnails', description:'इस सेक्शन में Premium Guides का साझा 1:1 DP/logo और सभी individual 16:9 guide thumbnails एक साथ हैं.' },
    'academy': { title:'Tanshu Online Digital Academy · Course Media', description:'Academy के course thumbnails और learning media.' },
    'csc-toolkit': { title:'CSC & Cyber Cafe Toolkit · Tool Media', description:'CSC Toolkit के सभी tool thumbnails और detail posters.' },
    'tools': { title:'Tanshu Online · Other Tools & Utilities', description:'वेबसाइट के बाकी tools और utilities के media controls.' }
  };
  const mediaGroups = ['tanshu-online','digital-seva','video-learning','premium-guides','academy','csc-toolkit','tools']
    .map(groupKey => ({ key:groupKey, ...mediaGroupDetails[groupKey], items:filtered.filter(item => mediaGroupFor(item) === groupKey) }))
    .filter(group => group.items.length > 0);
  const managerSearchItems:Asset[] = [
    {key:'manager:free-intro.digital-skills',title:'Digital Skills · CSC & Government Service Guides · Free Intro',location:'WEBSITE PLACEMENT: Video Learning Center → DIGITAL SKILLS · CSC & GOVERNMENT SERVICE GUIDES',category:'Video Learning Center',current:freeIntroRecords.digitalSkills?.thumbnailUrl||'',aspect:freeIntroRecords.digitalSkills?.thumbnailAspectRatio||'16:9',details:[(!freeIntroRecords.digitalSkills?.title||freeIntroRecords.digitalSkills.title.trim().toLowerCase()==='welcome to tanshu online')?'Digital Skills · CSC & Government Service Guides':freeIntroRecords.digitalSkills.title,freeIntroRecords.digitalSkills?.hindiTitle,freeIntroRecords.digitalSkills?.description,freeIntroRecords.digitalSkills?.tags].flat().filter(Boolean).join(' · ')||'✓ Father Name Change · ✓ DOB Change · ✓ Aadhaar Name Change',searchKeywords:'Digital Skills CSC Government Service Guides Aadhaar Father Name Change Aadhaar DOB Change Aadhaar Name Change Aadhaar Guides Free Intro Video Thumbnail Poster Card Background' },
    {key:'manager:free-intro.video-learning-center',title:'Learn & Grow · Video Learning Center · Free Intro',location:'WEBSITE PLACEMENT: Video Learning Center → LEARN & GROW → Video Learning Center intro card',category:'Video Learning Center',current:freeIntroRecords.videoLearningCenter?.thumbnailUrl||'',aspect:freeIntroRecords.videoLearningCenter?.thumbnailAspectRatio||'16:9',details:[freeIntroRecords.videoLearningCenter?.title,freeIntroRecords.videoLearningCenter?.hindiTitle,freeIntroRecords.videoLearningCenter?.description,freeIntroRecords.videoLearningCenter?.tags].flat().filter(Boolean).join(' · ')||'✓ Four paid Aadhaar learning videos · Step-by-step guidance · Watch free intro',searchKeywords:'Learn Grow Video Learning Center Free Intro Video Thumbnail Poster Card Background Four Paid Videos Aadhaar Father Name Change C/O Father Name Update Without C/O Quick Aadhaar Guide' },
    {key:'manager:vlc.document-library',title:'All Document List · Guidance Library',location:'Video Learning Center · Topic headings, descriptions and A4 samples',category:'Video Learning Center',current:'',aspect:'A4',searchKeywords:'document library guidance sample pdf'},
    {key:'manager:homepage.document-learning-showcase',title:'Document & Learning Showcase',location:'Homepage · Document & Learning · portrait video slots',category:'Homepage',current:'',aspect:'9:16',searchKeywords:'document learning showcase videos'},
    {key:'manager:homepage.government-services-guides',title:'Government Services Guide · Content Manager',location:'Government Services · Guide headings, descriptions, documents and steps',category:'Government Services Guide',current:'',aspect:'16:9',searchKeywords:'government services guide content'},
    {key:'manager:business-app-solutions',title:'Digital Product Studio · App & Software Posters',location:'Homepage · App posters, descriptions and video tutorials',category:'Homepage',current:'',aspect:'4:5',searchKeywords:'app software ideas digital product studio'},
    {key:'manager:academy.pricing',title:'Academy · Course Pricing Draft',location:'Academy · Course, combo and pass pricing content',category:'Academy',current:'',aspect:'16:9',searchKeywords:'course price pricing combo pass'},
    {key:'manager:academy.public-intros',title:'Academy · Public Intro Videos',location:'Academy · Public course intro video sources',category:'Academy',current:'',aspect:'16:9',searchKeywords:'academy public course intros course videos public video source'},
    {key:'manager:academy.course-content',title:'Academy · Paid Lessons Manager',location:'Academy · Paid lesson video content',category:'Academy',current:'',aspect:'16:9',searchKeywords:'paid lessons course videos'},
    {key:'manager:academy.homepage-free-preview',title:'Homepage · Free Practical Video Preview',location:'Homepage · Two public free-video slots',category:'Academy',current:'',aspect:'16:9',searchKeywords:'academy homepage free practical video welcome mobile security'},
    {key:'manager:homepage.government-video-slots',title:'Government Services · Three Video Slots',location:'Expanded Government Services · Three portrait videos',category:'Government Services',current:'',aspect:'9:16',searchKeywords:'government services videos poster'},
    {key:'manager:video-thumbnails',title:'Video Thumbnail & Title Editor',location:'Video Learning Center · Latest Videos · Thumbnail and title settings',category:'Video Learning Center',current:'',aspect:'16:9',searchKeywords:'video thumbnail title latest videos'}
  ];
  const searchSuggestions = query.trim().length>=1 ? [...catalog,...managerSearchItems].map(item=>({item,score:searchScore(item,query)})).filter(result=>result.score>0).sort((a,b)=>b.score-a.score || a.item.title.localeCompare(b.item.title)).slice(0,30).map(result=>result.item) : [];
  const matchingCategories = query.trim().length>=1 ? ['Logos','Brand Photos','Homepage','Video Learning Center','Academy','Premium Guides','Featured Tools','CSC & Cyber Cafe Toolkit','Tools','Government Services','Government Schemes','Government Services Guide'].filter(value=>{const needle=normalizeMediaSearch(query);const label=normalizeMediaSearch(value==='Logos'?'Logo':value);return label.includes(needle)||needle.includes(label);}) : [];
  const valueFor = (key:string): Value => values[key] || assets[key]?.draft || assets[key]?.published || {};
  const linkedToolkitAssetKey = (key:string):string => {
    if (key.startsWith('csc-toolkit:') && !key.endsWith('.poster')) {
      const slug=key.slice('csc-toolkit:'.length);
      const entry=CSC_TOOLKIT_ENTRIES.find(item=>item.slug===slug);
      return entry?.toolId ? 'tool:'+entry.toolId : '';
    }
    if (key.startsWith('tool:')) {
      const toolId=key.slice('tool:'.length);
      const entry=CSC_TOOLKIT_ENTRIES.find(item=>item.toolId===toolId);
      return entry ? 'csc-toolkit:'+entry.slug : '';
    }
    return '';
  };
  const imageFor = (item:Asset) => {
    const linkedKey=linkedToolkitAssetKey(item.key);
    return localPreviews[item.key] || valueFor(item.key).imageUrl || assets[item.key]?.published?.imageUrl ||
      (linkedKey ? (localPreviews[linkedKey] || valueFor(linkedKey).imageUrl || assets[linkedKey]?.published?.imageUrl) : '') ||
      (item.key==='premium-guide:brand-dp' ? (assets['logo.homepage.header']?.published?.imageUrl || assets['logo.admin.dashboard']?.published?.imageUrl || '') : '') || item.current;
  };
  const upload = async (key:string, file?:File) => {
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size <= 0 || file.size > 5*1024*1024) {
      const message = 'JPG, PNG या WebP चुनें (अधिकतम 5 MB)।';
      setUploadStatus(prev => ({ ...prev, [key]: message })); setStatus(message); return;
    }
    const localUrl = URL.createObjectURL(file);
    setLocalPreviews(prev => ({ ...prev, [key]: localUrl }));
    setUploadStatus(prev => ({ ...prev, [key]: 'फोटो चुनी गई। अब सुरक्षित सर्वर पर अपलोड हो रही है…' }));
    setBusyKey(key); setSavedActions(prev => ({ ...prev, [key]: '' })); setStatus('Image upload हो रही है…');
    try {
      const form = new FormData(); form.append('file',file,file.name); form.append('assetKey',key);
      const response = await fetch('/api/homepage-image-upload',{method:'POST',credentials:'include',body:form});
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success || typeof data.url !== 'string') throw new Error(data.error || `अपलोड असफल (HTTP ${response.status})।`);
      setValues(prev=>({...prev,[key]:{...(prev[key] || assets[key]?.draft || assets[key]?.published || {}),imageUrl:data.url}}));
      setLocalPreviews(prev => { const next = { ...prev }; delete next[key]; return next; });
      URL.revokeObjectURL(localUrl);
      setUploadStatus(prev => ({ ...prev, [key]: '✓ फोटो सफलतापूर्वक अपलोड हो गई। अब Save Preview दबाएँ।' }));
      setStatus('Upload पूरी हुई। अब Save Preview करें।');
    } catch(e) {
      const message = e instanceof Error ? e.message : 'Upload failed.';
      setUploadStatus(prev => ({ ...prev, [key]: 'अपलोड नहीं हुई: ' + message }));
      setStatus(message);
    } finally { setBusyKey(''); }
  };
  const save = async (key:string, action:'draft'|'publish') => {
    const value = valueFor(key);
    if (key==='homepage.premium-guides' && value.videoUrl) { const videoPath=value.videoUrl.trim().split('?')[0].toLowerCase(); if (!value.videoUrl.trim().startsWith('https://') || (!videoPath.endsWith('.mp4') && !videoPath.endsWith('.webm'))) { setStatus('Video के लिए सीधे HTTPS .mp4 या .webm लिंक दें, या वीडियो URL खाली करें।'); return; } }
    if (!value.imageUrl && !value.title && !value.hindiTitle && !value.videoUrl && !value.topics && !value.documentTopics && !value.items && !value.videos && !value.coursePrices && !value.comboPrices && value.allCoursesPrice == null) { setStatus('पहले कोई बदलाव करें।'); return; }
    setBusyKey(key); setSavedActions(prev => ({ ...prev, [key]: '' })); setStatus(action==='publish'?'Live प्रकाशित हो रहा है…':'Preview draft सेव हो रहा है…');
    try {
      const linkedKey=linkedToolkitAssetKey(key);
      const response=await fetch('/api/site-media',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,value,action})});
      const data=await response.json(); if(!response.ok||!data.success) throw new Error(data.error||'Save failed.');
      await load(); setSavedActions(prev => ({ ...prev, [key]: action })); setStatus(action==='publish'?'✓ यह media item सेव हो गया। Matching CSC Toolkit / Tool thumbnail exact toolId mapping से दिखेगा।':'✓ यह media item Preview draft में सेव हो गया। Matching CSC Toolkit / Tool thumbnail exact toolId mapping से दिखेगा।');
    } catch(e) { setStatus(e instanceof Error?e.message:'Save failed.'); }
    finally { setBusyKey(''); }
  };
  const update = (key:string, patch:Partial<Value>) => { setSavedActions(prev => ({ ...prev, [key]: '' })); setValues(prev=>({...prev,[key]:{...valueFor(key),...patch}})); };
  const uploadShowcaseImage = async (topicId:string, file?:File, mediaKey='homepage.document-learning-showcase', assetPrefix='document-showcase', fallbackTopics:any[] = []) => {
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size <= 0 || file.size > 5*1024*1024) { setStatus('JPG, PNG या WebP चुनें (अधिकतम 5 MB)।'); return; }
    const key=mediaKey;
    const current=valueFor(key);
    const existingTopics=Array.isArray(current.topics)?current.topics:[];
    const base=fallbackTopics.map((fallback:any,index:number)=>({...fallback,...(existingTopics.find((topic:any)=>topic.id===fallback.id)||existingTopics[index]||{})}));
    const originalImage=base.find((topic:any)=>topic.id===topicId)?.imageUrl||'';
    const setTopicImage=(imageUrl:string)=>{
      setSavedActions(prev=>({...prev,[key]:''}));
      setValues(prev=>{
        const previous=prev[key]||assets[key]?.draft||assets[key]?.published||{};
        const latestTopics=Array.isArray(previous.topics)?previous.topics:base;
        const merged=base.map((fallback:any,index:number)=>({...fallback,...(latestTopics.find((topic:any)=>topic.id===fallback.id)||latestTopics[index]||{})}));
        return {...prev,[key]:{...previous,topics:merged.map((topic:any)=>topic.id===topicId?{...topic,imageUrl}:topic)}};
      });
    };
    const localUrl=URL.createObjectURL(file);
    setTopicImage(localUrl);
    setBusyKey(assetPrefix+':'+topicId); setStatus('Document sample photo upload हो रही है…');
    try {
      const form=new FormData(); form.append('file',file,file.name); form.append('assetKey',assetPrefix+'-'+topicId);
      const response=await fetch('/api/homepage-image-upload',{method:'POST',credentials:'include',body:form});
      const data=await response.json().catch(()=>({}));
      if(!response.ok||!data.success||typeof data.url!=='string') throw new Error(data.error||'Thumbnail upload failed.');
      setTopicImage(data.url);
      setStatus('✓ Thumbnail upload हो गई। फोटो Preview में सेट है—अब Save Preview दबाएँ।');
    } catch(error) {
      setTopicImage(originalImage);
      setStatus(error instanceof Error?error.message:'Thumbnail upload failed.');
    } finally { URL.revokeObjectURL(localUrl); setBusyKey(''); }
  };
  const uploadBusinessSolutionImage = async (kind:'poster'|'video', id:string, file?:File) => {
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size<=0 || file.size>5*1024*1024) { setStatus('JPG, PNG या WebP चुनें (अधिकतम 5 MB)।'); return; }
    const key='business-app-solutions'; setBusyKey('business-'+kind+':'+id); setStatus('पोस्टर / वीडियो थंबनेल अपलोड हो रहा है…');
    try {
      const form=new FormData(); form.append('file',file,file.name); form.append('assetKey','business-app-'+kind+'-'+id);
      const response=await fetch('/api/homepage-image-upload',{method:'POST',credentials:'include',body:form});
      const data=await response.json().catch(()=>({}));
      if(!response.ok||!data.success||typeof data.url!=='string') throw new Error(data.error||'Image upload failed.');
      const current=valueFor(key);
      if(kind==='poster') { const baseItems=current.items?.length?current.items:defaultAppIdeas.map((idea:any)=>({id:idea.id,title:idea.title,hindiTitle:idea.hiTitle,description:idea.description,hindiDescription:idea.hiDescription,enabled:true})); update(key,{items:baseItems.map((item:any)=>item.id===id?{...item,imageUrl:data.url}:item)}); }
      else { const baseVideos=current.videos?.length?current.videos:[{id:'app-tutorial-1',title:'App Idea to Working Product',hindiTitle:'ऐप आइडिया से प्रोडक्ट तक'},{id:'app-tutorial-2',title:'Plan Features & User Experience',hindiTitle:'फीचर और यूज़र अनुभव समझें'},{id:'app-tutorial-3',title:'Launch Your Digital Business',hindiTitle:'अपना डिजिटल बिज़नेस शुरू करें'}]; update(key,{videos:baseVideos.map((item:any)=>item.id===id?{...item,imageUrl:data.url}:item)}); }
      setStatus('✓ फोटो अपलोड हो गई। अब Save Preview दबाएँ।');
    } catch(error) { setStatus(error instanceof Error?error.message:'Image upload failed.'); }
    finally { setBusyKey(''); }
  };
  const uploadAcademyLessonThumbnail = async (file?: File) => {
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size <= 0 || file.size > 5*1024*1024) {
      setAcademyLessonStatus('Thumbnail के लिए JPG, PNG या WebP चुनें (अधिकतम 5 MB)।'); return;
    }
    const localUrl = URL.createObjectURL(file);
    setAcademyThumbnailPreview(localUrl);
    setAcademyLessonBusy(true); setAcademyLessonStatus('Thumbnail सुरक्षित storage पर upload हो रहा है…');
    try {
      const form = new FormData(); form.append('file', file, file.name); form.append('assetKey', 'academy-paid-lesson');
      const response = await fetch('/api/homepage-image-upload', { method:'POST', credentials:'include', body:form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success || typeof data.url !== 'string') throw new Error(data.error || 'Thumbnail upload failed.');
      setAcademyLessonDraft(v => ({ ...v, thumbnailUrl:data.url }));
      setAcademyLessonStatus('✓ Thumbnail upload हो गया। अब Save Lesson दबाएँ।');
    } catch (error) {
      setAcademyLessonStatus(error instanceof Error ? error.message : 'Thumbnail upload failed.');
      URL.revokeObjectURL(localUrl); setAcademyThumbnailPreview('');
    } finally { setAcademyLessonBusy(false); }
  };
  const saveAcademyLesson = async () => {
    const draft = academyLessonDraft;
    if (!draft.title.trim() || !draft.youtubeUrl.trim()) { setAcademyLessonStatus('Lesson title और YouTube URL दोनों भरें।'); return; }
    const id = draft.id || ('academy_' + academyLessonCourse.replace(/[^a-z0-9]/gi, '_') + '_' + Date.now());
    setAcademyLessonBusy(true); setAcademyLessonStatus('सेव हो रहा है…');
    try {
      const response = await fetch('/api/academy/lessons', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...draft, id, courseId: academyLessonCourse }) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Lesson save failed.');
      const refreshed = await fetch('/api/academy/lessons?courseId=' + encodeURIComponent(academyLessonCourse), { credentials: 'include', cache: 'no-store' });
      const list = await refreshed.json();
      if (!refreshed.ok || !list.success) throw new Error(list.error || 'Saved, but lesson list could not refresh.');
      setAcademyLessons(Array.isArray(list.lessons) ? list.lessons : []);
      setAcademyLessonDraft({ id: '', title: '', description: '', descriptionEn: '', youtubeUrl: '', thumbnailUrl: '', sortOrder: 0, isPublished: false });
      setAcademyThumbnailPreview('');
      setAcademyLessonStatus(data.message || 'Lesson saved.');
    } catch (error) { setAcademyLessonStatus(error instanceof Error ? error.message : 'Lesson save failed.'); }
    finally { setAcademyLessonBusy(false); }
  };
  const openWebsitePreview = async (path = '/') => {
    const previewWindow = window.open('about:blank', '_blank');
    if (!previewWindow) { setStatus('Preview tab browser ने block कर दिया। Pop-ups allow करके फिर कोशिश करें।'); return; }
    previewWindow.opener = null;
    setStatus('सुरक्षित Preview लिंक तैयार हो रहा है…');
    try {
      const response = await fetch('/api/site-media', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'preview-token' }) });
      const data = await response.json();
      if (!response.ok || !data.success || typeof data.previewToken !== 'string') throw new Error(data.error || 'Preview authorization failed.');
      const target = new URL(path, window.location.origin);
      target.searchParams.set('mediaPreview', '1');
      target.searchParams.set('previewToken', data.previewToken);
      previewWindow.location.href = target.toString();
      setStatus('Preview लिंक तैयार है। इसमें सेव किया हुआ Draft दिखेगा।');
    } catch (error) {
      previewWindow.close();
      setStatus(error instanceof Error ? error.message : 'Preview link could not be created.');
    }
  };
  const openPremiumGuidesPreview = async () => {
    const previewWindow = window.open('about:blank', '_blank');
    if (!previewWindow) { setStatus('Preview tab browser ने block कर दिया। Pop-ups allow करके फिर कोशिश करें।'); return; }
    previewWindow.opener = null;
    setStatus('Premium Guides का सुरक्षित Draft Preview तैयार हो रहा है…');
    try {
      const response = await fetch('/api/site-media', { method:'POST', credentials:'include', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action:'preview-token'}) });
      const data = await response.json();
      if (!response.ok || !data.success || typeof data.previewToken !== 'string') throw new Error(data.error || 'Premium Guides Preview authorization failed.');
      const target = new URL('/premium-guides', window.location.origin);
      target.searchParams.set('mediaPreview','1');
      target.searchParams.set('previewToken',data.previewToken);
      previewWindow.location.href = target.toString();
      setStatus('Tanshu Online पर Premium Guides का सुरक्षित Draft Preview खुल रहा है। सेव किए गए Draft DP और thumbnails दिखेंगे; Go Live अलग से प्रकाशित करेगा।');
    } catch (error) {
      previewWindow.close();
      setStatus(error instanceof Error ? error.message : 'Premium Guides Preview could not be opened.');
    }
  };
  const videoValue = (video:any):Value => valueFor('video:'+video.id);
  const saveVideo = async (video:any, action:'draft'|'publish') => {
    await save('video:'+video.id,action);
  };


  const renderDocumentLibraryManager = () => {
    const key = 'vlc.document-library';
    const defaults = DEFAULT_DOCUMENT_TOPICS;
    const current = valueFor(key);
    const topics:any[] = defaults.map((fallback:any)=>{const saved=(current.documentTopics||[]).find((item:any)=>item.id===fallback.id);const savedDocs=Array.isArray(saved?.documents)?saved.documents:[];const defaultDocs=Array.isArray(fallback.documents)?fallback.documents:[];return {...fallback,...(saved||{}),documents:defaultDocs.map((doc:any)=>({...doc,...(savedDocs.find((item:any)=>item.id===doc.id)||{})})).concat(savedDocs.filter((doc:any)=>doc?.id&&!defaultDocs.some((item:any)=>item.id===doc.id)))};}).concat((current.documentTopics||[]).filter((item:any)=>item?.id&&!defaults.some((fallback:any)=>fallback.id===item.id)));
    const patchTopic = (id:string, changes:any) => update(key,{documentTopics:topics.map(topic=>topic.id===id?{...topic,...changes}:topic)});
    const patchDoc = (topicId:string, docId:string, changes:any) => update(key,{documentTopics:topics.map(topic=>topic.id===topicId?{...topic,documents:(topic.documents||[]).map((doc:any)=>doc.id===docId?{...doc,...changes}:doc)}:topic)});
    const addDoc = (topicId:string) => update(key,{documentTopics:topics.map(topic=>topic.id===topicId?{...topic,documents:[...(topic.documents||[]),{id:'document-'+Date.now(),title:'',hindiTitle:'',description:'',hindiDescription:'',imageUrl:'',officialUrl:''}]}:topic)});
    const uploadDocImage = async (topicId:string,docId:string,file?:File) => {
      if(!file)return;
      if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size<=0||file.size>5*1024*1024){setStatus('JPG, PNG या WebP चुनें (अधिकतम 5 MB)।');return;}
      setBusyKey('vlc-doc:'+topicId+':'+docId);setStatus('A4 document sample सुरक्षित storage पर upload हो रहा है…');
      try{
        const form=new FormData();form.append('file',file,file.name);form.append('assetKey','vlc-doc-'+topicId+'-'+docId);
        const response=await fetch('/api/homepage-image-upload',{method:'POST',credentials:'include',body:form});
        const data=await response.json().catch(()=>({}));
        if(!response.ok||!data.success||typeof data.url!=='string')throw new Error(data.error||'Document image upload failed.');
        const latest=valueFor(key);const latestTopics=Array.isArray(latest.documentTopics)?latest.documentTopics:topics;
        update(key,{documentTopics:latestTopics.map((topic:any)=>topic.id===topicId?{...topic,documents:(topic.documents||[]).map((doc:any)=>doc.id===docId?{...doc,imageUrl:data.url}:doc)}:topic)});
        setStatus('✓ A4 sample image upload हो गई। अब Save Preview करें।');
      }catch(error){setStatus(error instanceof Error?error.message:'Document image upload failed.');}
      finally{setBusyKey('');}
    };
    return <section id="media-manager-vlc.document-library" className="space-y-4 rounded-2xl border border-cyan-700/60 bg-slate-950/80 p-4">
      <div><h3 className="text-sm font-extrabold text-cyan-200">Video Learning Center · All Document List — Guidance Library</h3><p className="mt-1 text-[10px] leading-5 text-slate-300">तीनों विषयों का heading, विवरण, A4 document sample image और official source link यहाँ एडिट करें। हर document के लिए अलग विवरण और फोटो होगी। क्रम अपने-आप alternate left/right रहेगा। अभी केवल Save Preview करें।</p></div>
      <div className="space-y-4">
        {topics.map((topic:any,index:number)=><article key={topic.id} className="space-y-3 rounded-xl border border-slate-700 bg-slate-900/80 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-black text-amber-200">TOPIC {index+1} · {topic.id}</p><label className="flex items-center gap-2 text-[10px] font-bold text-slate-300"><input type="checkbox" checked={topic.enabled!==false} onChange={e=>patchTopic(topic.id,{enabled:e.target.checked})}/> वेबसाइट पर दिखाएँ</label></div>
          <div className="grid gap-2 sm:grid-cols-2"><input className={field} value={topic.title||''} onChange={e=>patchTopic(topic.id,{title:e.target.value})} placeholder="Topic title (English)"/><input className={field} value={topic.hindiTitle||''} onChange={e=>patchTopic(topic.id,{hindiTitle:e.target.value})} placeholder="विषय का नाम (Hindi)"/></div>
          <div className="grid gap-2 sm:grid-cols-2"><textarea className={field} rows={2} value={topic.description||''} onChange={e=>patchTopic(topic.id,{description:e.target.value})} placeholder="Short description (English)"/><textarea className={field} rows={2} value={topic.hindiDescription||''} onChange={e=>patchTopic(topic.id,{hindiDescription:e.target.value})} placeholder="संक्षिप्त विवरण (Hindi)"/></div>
          <div className="grid gap-2 sm:grid-cols-2"><textarea className={field} rows={3} value={topic.intro||''} onChange={e=>patchTopic(topic.id,{intro:e.target.value})} placeholder="Topic introduction / detailed opening (English)"/><textarea className={field} rows={3} value={topic.hindiIntro||''} onChange={e=>patchTopic(topic.id,{hindiIntro:e.target.value})} placeholder="विषय का परिचय / विस्तृत जानकारी (Hindi)"/></div>
          <input className={field} type="url" value={topic.officialUrl||''} onChange={e=>patchTopic(topic.id,{officialUrl:e.target.value})} placeholder="Official UIDAI / source page URL (optional)"/>
          <div className="space-y-3 border-t border-slate-700 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-xs font-extrabold text-white">Document samples ({(topic.documents||[]).length})</h4><button type="button" disabled={Boolean(busyKey)} onClick={()=>addDoc(topic.id)} className="rounded-lg border border-cyan-400/60 bg-cyan-950/60 px-3 py-2 text-[10px] font-bold text-cyan-100">+ Add Document</button></div>
            {(topic.documents||[]).map((doc:any,docIndex:number)=><div key={doc.id} className="grid gap-3 rounded-lg border border-slate-700 bg-slate-950 p-3 lg:grid-cols-[145px_minmax(0,1fr)]">
              <div className="space-y-2"><div className="mx-auto aspect-[210/297] w-full max-w-[115px] overflow-hidden rounded-md border-4 border-white bg-slate-100">{doc.imageUrl?<img src={resolveDriveImageUrl(doc.imageUrl)} alt={doc.title||'A4 sample'} className="h-full w-full object-contain"/>:<div className="flex h-full items-center justify-center p-2 text-center text-[9px] font-bold text-slate-500">A4 SAMPLE</div>}</div><label className="block cursor-pointer rounded-lg border border-amber-300/60 px-2 py-2 text-center text-[9px] font-bold text-amber-200">Upload A4 Photo<input type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(busyKey)} onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';void uploadDocImage(topic.id,doc.id,file);}} className="sr-only"/></label><p className="text-center text-[8px] text-slate-500">JPG / PNG / WebP · Max 5 MB</p></div>
              <div className="min-w-0 space-y-2"><p className="text-[9px] font-black text-cyan-200">DOCUMENT {docIndex+1} · {docIndex%2===0?'PHOTO LEFT / TEXT RIGHT':'TEXT LEFT / PHOTO RIGHT'}</p><div className="grid gap-2 sm:grid-cols-2"><input className={field} value={doc.title||''} onChange={e=>patchDoc(topic.id,doc.id,{title:e.target.value})} placeholder="Document title (English)"/><input className={field} value={doc.hindiTitle||''} onChange={e=>patchDoc(topic.id,doc.id,{hindiTitle:e.target.value})} placeholder="दस्तावेज़ का नाम (Hindi)"/></div><div className="grid gap-2 sm:grid-cols-2"><textarea className={field} rows={4} value={doc.description||''} onChange={e=>patchDoc(topic.id,doc.id,{description:e.target.value})} placeholder="Full explanation: what must be present, format, validity, common mistakes (English)"/><textarea className={field} rows={4} value={doc.hindiDescription||''} onChange={e=>patchDoc(topic.id,doc.id,{hindiDescription:e.target.value})} placeholder="पूरा विवरण: क्या होना चाहिए, फॉर्मेट, वैधता, सामान्य गलतियाँ (Hindi)"/></div><input className={field} type="url" value={doc.officialUrl||''} onChange={e=>patchDoc(topic.id,doc.id,{officialUrl:e.target.value})} placeholder="Document-specific official download / reference URL (optional)"/><input className={field} type="url" value={doc.imageUrl||''} onChange={e=>patchDoc(topic.id,doc.id,{imageUrl:e.target.value})} placeholder="Image URL / Google Drive share URL (Anyone with link)"/><button type="button" onClick={()=>update(key,{documentTopics:topics.map(item=>item.id===topic.id?{...item,documents:(item.documents||[]).filter((entry:any)=>entry.id!==doc.id)}:item)})} className="rounded-md border border-rose-800 px-3 py-1.5 text-[9px] font-bold text-rose-300">Remove this document</button></div>
            </div>)}
          </div>
        </article>)}
      </div>
      <div className="flex flex-wrap gap-2 border-t border-slate-700 pt-4"><button type="button" disabled={Boolean(busyKey)} onClick={()=>save(key,'draft')} className="rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40">Save Preview</button><span className="rounded-lg border border-emerald-800/70 px-4 py-2.5 text-[10px] font-bold text-emerald-200/80">Go Live · after your Preview approval</span><button type="button" onClick={()=>openWebsitePreview()} className="rounded-lg border border-amber-400 px-4 py-2.5 text-xs font-bold text-amber-200">Preview on Website ↗</button></div>
      <p className="text-[9px] leading-4 text-slate-500">Images upload to the existing secure website media storage. Google Drive share links work when access is set to Anyone with the link · Viewer. File upload is recommended for the most reliable previews. Saving a draft does not publish it.</p>
    </section>;
  };

  const renderDocumentLibraryTopicCards = () => {
    const key = 'vlc.document-library-cards';
    const current = valueFor(key);
    const defaults = DEFAULT_DOCUMENT_TOPICS.map((topic:any) => ({
      id: topic.id,
      title: topic.title,
      hindiTitle: topic.hindiTitle,
      description: topic.description,
      hindiDescription: topic.hindiDescription,
      imageUrl: '',
      enabled: true
    }));
    const topics:any[] = defaults.map((fallback:any) => ({
      ...fallback,
      ...(Array.isArray(current.topics) ? current.topics.find((item:any) => item.id === fallback.id) || {} : {})
    }));
    const patch = (id:string, changes:any) => update(key, {
      topics: topics.map((topic:any) => topic.id === id ? { ...topic, ...changes } : topic)
    });
    return <section className="space-y-4 rounded-2xl border border-violet-500/60 bg-slate-950/80 p-4">
      <header>
        <h3 className="text-sm font-extrabold text-violet-200">All Document List · 3 Premium Topic Cards</h3>
        <p className="mt-1 text-[10px] leading-5 text-slate-300">यह अलग सुरक्षित media setting है। तीनों विकल्पों का 16:9 thumbnail, English/Hindi title और description यहाँ एडिट करें। Preview draft और Go Live अलग-अलग हैं। पुराने paid guide documents, A4 samples और payment/access data इस setting में शामिल नहीं हैं।</p>
      </header>
      <div className="grid gap-4 xl:grid-cols-3">
        {topics.map((topic:any,index:number) => <article key={topic.id} className="min-w-0 space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-3">
          <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-black tracking-wider text-amber-300">TOPIC 0{index+1} · 16:9</span><span className="text-[9px] text-slate-400">{topic.id}</span></div>
          <div className="relative mx-1 mt-1">
            <div className="absolute inset-1 translate-x-1.5 translate-y-2 rotate-2 rounded-xl bg-gradient-to-br from-amber-300 via-rose-400 to-indigo-400 opacity-70 blur-[1px]"/>
            <div className="relative aspect-video overflow-hidden rounded-xl border border-white/70 bg-slate-950 shadow-[0_12px_22px_rgba(0,0,0,.38)] ring-1 ring-slate-600">
              {topic.imageUrl ? <img src={topic.imageUrl} alt={topic.title} className="h-full w-full object-cover"/> : <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-800 via-slate-700 to-amber-950 p-3 text-center text-xs font-bold text-amber-100">16:9 THUMBNAIL PREVIEW<br/>{topic.title}</div>}
            </div>
          </div>
          <AdminImagePicker label="📁 16:9 Thumbnail Upload" disabled={Boolean(busyKey)} onSelect={file => void uploadShowcaseImage(topic.id,file,key,'vlc-document-library-card',topics)} className="block w-full rounded-lg border border-amber-400/70 bg-amber-950/40 p-2.5 text-center text-[10px] font-extrabold text-amber-200 disabled:opacity-50"/>
          <p className="text-[9px] leading-4 text-slate-500">Recommended 1280 × 720 px · JPG / PNG / WebP · Max 5 MB</p>
          <input className={field} value={topic.title || ''} onChange={e=>patch(topic.id,{title:e.target.value})} placeholder="Topic title (English)"/>
          <input className={field} value={topic.hindiTitle || ''} onChange={e=>patch(topic.id,{hindiTitle:e.target.value})} placeholder="विषय का नाम (Hindi)"/>
          <textarea className={field} rows={3} value={topic.description || ''} onChange={e=>patch(topic.id,{description:e.target.value})} placeholder="Short description (English)"/>
          <textarea className={field} rows={3} value={topic.hindiDescription || ''} onChange={e=>patch(topic.id,{hindiDescription:e.target.value})} placeholder="संक्षिप्त विवरण (Hindi)"/>
          <div className="flex flex-wrap gap-1.5 border-t border-slate-700 pt-3">
            <button type="button" disabled={Boolean(busyKey)} onClick={()=>save(key,'draft')} className="rounded-lg bg-blue-700 px-2.5 py-2 text-[10px] font-bold text-white disabled:opacity-40">{savedActions[key]==='draft'?'✓ Preview Saved':'Save Preview'}</button>
            <button type="button" disabled={Boolean(busyKey)} onClick={()=>save(key,'publish')} className="rounded-lg bg-emerald-700 px-2.5 py-2 text-[10px] font-bold text-white disabled:opacity-40">{savedActions[key]==='publish'?'✓ Live Published':'Go Live'}</button>
            <button type="button" onClick={()=>openWebsitePreview('/document-library?topic='+encodeURIComponent(topic.id))} className="rounded-lg border border-amber-400 px-2.5 py-2 text-[10px] font-bold text-amber-200">Preview on Website ↗</button>
          </div>
        </article>)}
      </div>
      <p className="text-[9px] leading-4 text-slate-500">हर कार्ड का Preview उसी topic पर खुलेगा। Save Preview और Go Live इस साझा 3-card media set के सभी वर्तमान बदलाव सेव/प्रकाशित करते हैं; paid guide content, pricing और access rules अलग रहेंगे।</p>
      <p className="text-[9px] leading-4 text-slate-500">केवल इसी नए card-media key को publish किया जाएगा। मौजूदा Document Library के paid content, guide pricing, Cashfree, access expiry, restore और A4 document samples अपरिवर्तित रहेंगे।</p>
    </section>;
  };

  const renderHomepageVideoManager=(key:string,title:string,defaults:any[],assetPrefix:string)=>{
    const current=valueFor(key);const topics:any[]=defaults.map((fallback:any,index:number)=>({...fallback,...((Array.isArray(current.topics)?current.topics.find((topic:any)=>topic.id===fallback.id):undefined)||(Array.isArray(current.topics)?current.topics[index]:undefined)||{})}));
    const patch=(id:string,changes:any)=>update(key,{topics:topics.map(topic=>topic.id===id?{...topic,...changes}:topic)});
    const valid=(value:string)=>{if(!value)return true;try{const u=new URL(value);if(u.protocol!=='https:')return false;const host=u.hostname.toLowerCase();if(['youtube.com','www.youtube.com','m.youtube.com'].includes(host))return Boolean(u.searchParams.get('v')||/^\/(embed|shorts)\/[^/]+/.test(u.pathname));if(host==='youtu.be')return Boolean(u.pathname.split('/').filter(Boolean)[0]);if(host==='drive.google.com')return /^\/file\/d\/[^/]+/.test(u.pathname);return /\.(mp4|webm)$/i.test(u.pathname);}catch{return false;}};
    const canSave=topics.length===defaults.length&&topics.every(t=>t.title?.trim()&&valid(t.videoUrl||''));
    return <section key={key} className="space-y-3 rounded-2xl border border-amber-500/60 bg-slate-950/70 p-4"><h3 className="text-sm font-extrabold text-amber-200">{title} · तीन 9:16 वीडियो स्लॉट</h3><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{topics.map((t:any,i:number)=><article key={t.id} className="min-w-0 space-y-2 rounded-xl border border-slate-700 bg-slate-900 p-3"><div className="flex items-center justify-between text-[10px] text-amber-300">VIDEO {i+1} · 9:16<label className="text-slate-300"><input type="checkbox" checked={t.enabled!==false} onChange={e=>patch(t.id,{enabled:e.target.checked})}/> दिखाएँ</label></div><div className="mx-auto aspect-[9/16] w-full max-w-[145px] overflow-hidden rounded-lg bg-slate-950">{t.imageUrl?<img src={t.imageUrl} alt="" className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center p-2 text-center text-xs text-slate-500">{t.title}</div>}</div><input className={field} value={t.title||''} onChange={e=>patch(t.id,{title:e.target.value})} placeholder="Video title"/><input className={field} value={t.hindiTitle||''} onChange={e=>patch(t.id,{hindiTitle:e.target.value})} placeholder="Hindi title"/><AdminImagePicker label="9:16 Thumbnail Upload" disabled={Boolean(busyKey)} onSelect={file=>void uploadShowcaseImage(t.id,file,key,assetPrefix,topics)} className="block w-full rounded-lg border border-slate-700 p-2 text-center text-[10px] text-amber-200 disabled:opacity-50"/><input className={field} type="url" value={t.videoUrl||''} onChange={e=>patch(t.id,{videoUrl:e.target.value})} placeholder="HTTPS MP4 / YouTube / Drive URL"/></article>)}</div><div className="flex flex-wrap gap-2"><button type="button" disabled={Boolean(busyKey)||!canSave} onClick={()=>save(key,'draft')} className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-40">Save Preview</button><button type="button" disabled={Boolean(busyKey)||!canSave} onClick={()=>save(key,'publish')} className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-40">Go Live</button><button type="button" onClick={()=>openWebsitePreview()} className="rounded-lg border border-amber-400 px-4 py-2 text-xs font-bold text-amber-200">Preview on Website</button></div></section>;
   };
  return <div className="media-studio space-y-5 px-4 pb-4 sm:px-6 sm:pb-6 lg:px-8 lg:pb-8">
    <style>{`.media-studio { color: #d8e2ee; } .media-studio .text-slate-300 { color: #c6d1df !important; } .media-studio .text-slate-400 { color: #aebdd0 !important; } .media-studio .text-slate-500 { color: #91a2b8 !important; } .media-studio .text-white:not(button):not(a) { color: #dce6f1 !important; } .media-studio h3 { display: inline-flex; max-width: 100%; align-items: center; border: 1px solid rgba(198, 166, 75, .82); border-radius: 10px; background: linear-gradient(110deg, #493817 0%, #34402b 52%, #254137 100%); color: #fff1c7; padding: 7px 12px; box-shadow: 0 4px 16px rgba(0,0,0,.34), inset 0 1px 0 rgba(255,238,190,.14); text-shadow: 0 1px 1px rgba(0,0,0,.55); } .media-studio h4 { color: #e8d7ae; } .media-studio button strong.text-white { color: #fff4cf !important; text-shadow: 0 1px 2px rgba(0,0,0,.7); } .media-studio button .text-slate-300 { color: #d4dfec !important; }`}</style>
    <div className="sticky top-0 z-[100] -mx-4 border-b border-amber-600/70 bg-[#101827] px-4 pb-2 pt-2 shadow-[0_12px_28px_rgba(2,6,23,.85)] sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <header className="flex min-w-0 items-center gap-3 border-b border-slate-700/80 px-2 pb-2">
        <div className="min-w-0"><h2 className="text-lg font-extrabold tracking-wide text-amber-100 sm:text-xl">Media Studio</h2><p className="mt-0.5 text-[10px] text-slate-300 sm:text-xs">YouTube Studio की तरह हर मीडिया आइटम की जगह पहचानें, एडिट करें और पहले Preview draft सेव करें।</p></div>
      </header>
      <nav aria-label="Media Studio quick shortcuts" className="flex items-center gap-1.5 overflow-x-auto overscroll-x-contain px-1 pt-2 pb-1 [scrollbar-width:thin]">
        {['all','Logos','Brand Photos','Homepage','Video Learning Center','Academy','Premium Guides','Featured Tools','CSC & Cyber Cafe Toolkit','Tools','Government Services','Government Schemes','Government Services Guide'].map(c=><button key={c} type="button" onClick={()=>{setCategory(c);setQuery('');setEditingKey('');}} className={`shrink-0 whitespace-nowrap rounded-lg border px-3 py-2 text-[10px] font-bold transition-colors ${category===c?'border-amber-300 bg-amber-800/80 text-amber-50 shadow-sm':'border-slate-600 bg-slate-800/90 text-slate-200 hover:border-amber-500 hover:bg-slate-700'}`}>{c==='all'?'All Media':c}</button>)}
      </nav>
    </div>
    <form className="flex flex-col gap-2 rounded-2xl border border-cyan-300/50 bg-gradient-to-r from-[#102b45] via-[#18243e] to-[#302044] p-3 shadow-[0_10px_30px_rgba(34,211,238,0.12)] sm:flex-row sm:items-center" onSubmit={e=>{e.preventDefault();setEditingKey('');}}><label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-cyan-200/50 bg-slate-950/80 px-3 shadow-inner focus-within:border-amber-300 focus-within:ring-2 focus-within:ring-cyan-300/30"><span aria-hidden="true" className="text-lg font-black text-cyan-300">⌕</span><input className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm font-semibold text-white outline-none placeholder:text-slate-400" value={query} autoComplete="off" onChange={e=>setQuery(e.target.value)} placeholder="यहाँ Logo, Government Services, CSC Tool या heading खोजें…" aria-label="Search all website media locations"/></label><button type="submit" className="rounded-xl border border-cyan-200/50 bg-gradient-to-r from-cyan-600 to-blue-700 px-5 py-3 text-xs font-extrabold text-white shadow-md transition hover:brightness-110">⌕ Search Settings</button><button type="button" onClick={()=>{setQuery('');setCategory('all');setEditingKey('');}} className="rounded-xl border border-white/25 bg-slate-800/90 px-4 py-3 text-xs font-bold text-slate-100 transition hover:bg-slate-700">Clear</button></form>
    {(matchingCategories.length>0 || (searchSuggestions.length>0 && query.trim())) && <section className="rounded-2xl border border-cyan-400/50 bg-gradient-to-br from-[#10243f] via-slate-950 to-[#24152f] p-3 shadow-[0_12px_32px_rgba(8,145,178,0.12)]"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><p className="text-[11px] font-black uppercase tracking-[0.16em] text-cyan-200">Smart Media Suggestions</p><p className="mt-1 text-[10px] text-slate-200">Thumbnail के साथ सही setting चुनें और पूरा editor खोलें।</p></div><span className="rounded-full border border-cyan-300/40 bg-cyan-400/10 px-2.5 py-1 text-[9px] font-extrabold text-cyan-100">{searchSuggestions.length} MATCHES</span></div><div className="mb-3 flex flex-wrap gap-2">{matchingCategories.map(value=><button key={value} type="button" onClick={()=>{setCategory(value);setQuery('');setEditingKey('');}} className="rounded-full border border-cyan-200/40 bg-cyan-950/60 px-3 py-1.5 text-[9px] font-bold text-cyan-100 hover:border-amber-300">OPEN ALL · {value}</button>)}</div><div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{searchSuggestions.map(item=>{const isIntroManager=item.key.startsWith('manager:free-intro.');const isManager=item.key.startsWith('manager:');const thumbnail=imageFor(item);const guideBackgroundKey=item.key==='vlc-guide:documents'?'vlc-guide:documents-background':item.key==='vlc-guide:steps'?'vlc-guide:dob-background':item.key==='vlc-guide:without-document'?'vlc-guide:name-background':'';const secondary=isIntroManager?(item.key.endsWith('digital-skills')?freeIntroRecords.digitalSkills?.backgroundImageUrl:freeIntroRecords.videoLearningCenter?.backgroundImageUrl):(guideBackgroundKey?(valueFor(guideBackgroundKey).imageUrl||assets[guideBackgroundKey]?.published?.imageUrl||''):'');return <button key={item.key} type="button" onClick={()=>{if(isIntroManager){setActiveIntroEditor(item.key.endsWith('digital-skills')?'digital-skills':'video-learning-center');setEditingKey('');}else if(isManager){const targetId='media-manager-'+item.key.slice(8);setCategory('all');setQuery('');setEditingKey('');window.requestAnimationFrame(()=>{const target=document.getElementById(targetId);if(target){target.scrollIntoView({behavior:'smooth',block:'start'});if(target instanceof HTMLDetailsElement)target.open=true;}});}else{setCategory(item.category);setQuery(item.title);setEditingKey(item.key);}}} className="group flex min-w-0 items-center gap-3 rounded-xl border border-cyan-300/25 bg-slate-900/90 p-2.5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"><span className="flex h-16 w-24 shrink-0 gap-1 overflow-hidden rounded-lg border border-white/20 bg-gradient-to-br from-cyan-950 to-slate-800 p-0.5"><span className="min-w-0 flex-1 overflow-hidden rounded">{thumbnail?<img src={thumbnail} alt="Thumbnail preview" loading="lazy" className="h-full w-full object-cover" onError={e=>{e.currentTarget.style.display='none';}}/>:<span className="flex h-full items-center justify-center text-[8px] font-black text-cyan-200">NO THUMB</span>}</span>{(isIntroManager||guideBackgroundKey)&&<span className="min-w-0 flex-1 overflow-hidden rounded border border-amber-300/30">{secondary?<img src={secondary} alt="Text background preview" loading="lazy" className="h-full w-full object-cover"/>:<span className="flex h-full items-center justify-center text-[7px] font-black text-amber-200">NO BG</span>}</span>}</span><span className="min-w-0 flex-1"><strong className="block line-clamp-2 text-[11px] font-extrabold leading-4 text-white group-hover:text-amber-200">{item.title}</strong><span className="mt-1 block text-[9px] font-bold text-cyan-200">{item.category}</span><span className="mt-0.5 block line-clamp-2 text-[9px] text-slate-300">{item.location}</span>{item.details&&<span className="mt-1 block line-clamp-2 text-[9px] leading-3 text-amber-100/90">{item.details}</span>}<span className="mt-1 inline-flex items-center gap-1 text-[9px] font-extrabold text-amber-300">{isIntroManager?'OPEN CORRECT VIDEO EDITOR':'OPEN SETTINGS'} <span aria-hidden="true">↗</span></span></span></button>})}</div></section>}
    {activeIntroEditor && <section id="media-studio-free-intro-editor" className="scroll-mt-4 space-y-3 rounded-2xl border border-amber-400/60 bg-gradient-to-br from-[#14243a] via-slate-950 to-[#2b1d35] p-3 shadow-[0_12px_32px_rgba(0,0,0,.28)]"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[10px] font-black uppercase tracking-[0.16em] text-amber-300">Media Studio · Direct Video & Media Editor</p><p className="mt-1 text-xs text-slate-300">Thumbnail और Poster / Card Background एक ही editor में बदलें। नीचे वही मौजूदा Free Intro record और API इस्तेमाल होती है।</p></div><button type="button" onClick={()=>setActiveIntroEditor('')} className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-[10px] font-bold text-slate-200">Close Editor ✕</button></div>{activeIntroEditor==='digital-skills'?<AadhaarGuidesIntroManager/>:<FreeIntroVideoManager/>}</section>}

    <p className="text-[10px] text-slate-400">{filtered.length} media item(s) {query.trim()?'matching your search':''} · चुनी गई श्रेणी: {category==='all'?'All Media':category}</p>
    {status && <p role="status" className="rounded-lg border border-cyan-900 bg-cyan-950/40 p-3 text-xs text-cyan-200">{status}</p>}
    {category === 'all' && <>
    <details id="media-manager-academy.pricing" className="rounded-xl border border-violet-800 bg-slate-950/60 p-3"><summary className="cursor-pointer text-xs font-extrabold text-violet-200">Academy · Course Pricing Draft (खोलने के लिए क्लिक करें)</summary><div className="mt-4">
    <section className="space-y-4 rounded-2xl border border-violet-700/60 bg-violet-950/20 p-4">
      <div><h3 className="text-sm font-extrabold text-white">Academy · Course Pricing Draft</h3><p className="mt-1 text-[11px] leading-5 text-slate-300">हर Single Course, अलग Combo Course और All Courses Pass की कीमत यहाँ अलग-अलग Draft में सेव करें। सभी कीमतें खाली रखी गई हैं—कोई प्रस्तावित कीमत अपने-आप लागू नहीं होगी। Checkout अभी बंद रहेगा।</p></div>
      {(() => {
        const priceValue = valueFor('academy.pricing');
        const coursePrices = priceValue.coursePrices || {};
        const comboPrices = priceValue.comboPrices || {};
        const courseMrpPrices = priceValue.courseMrpPrices || {};
        const comboMrpPrices = priceValue.comboMrpPrices || {};
        const setCourseMrp = (id:string, raw:string) => update('academy.pricing',{courseMrpPrices:{...courseMrpPrices,[id]:raw===''?null:Math.max(0,Math.floor(Number(raw)||0))}});
        const setComboMrp = (id:string, raw:string) => update('academy.pricing',{comboMrpPrices:{...comboMrpPrices,[id]:raw===''?null:Math.max(0,Math.floor(Number(raw)||0))}});
        const combos = [
          {id:'edit-combo',name:'KineMaster + CapCut Combo Course'},
          {id:'web-app',name:'Website + Application Development Combo'},
          {id:'web-soft',name:'Website + Software Development Combo'}
        ];
        const setCoursePrice = (id:string, raw:string) => update('academy.pricing',{coursePrices:{...coursePrices,[id]:raw===''?null:Math.max(0,Math.floor(Number(raw)||0))}});
        const setComboPrice = (id:string, raw:string) => update('academy.pricing',{comboPrices:{...comboPrices,[id]:raw===''?null:Math.max(0,Math.floor(Number(raw)||0))}});
        return <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{ACADEMY_COURSES.filter(course=>!['edit-combo','web-app','web-soft'].includes(course.id)).map(course=><label key={course.id} className="space-y-1 rounded-lg border border-slate-700 bg-slate-950 p-3"><span className="block text-[11px] font-bold text-slate-200">{course.title}</span><span className="block text-[9px] text-slate-500">Single Course · INR</span><input className={field} type="number" min="1" step="1" placeholder="Offer Price (₹)" value={coursePrices[course.id] ?? ''} onChange={e=>setCoursePrice(course.id,e.target.value)}/><input className={field} type="number" min="1" step="1" placeholder="MRP / पुरानी कीमत (₹)" value={courseMrpPrices[course.id] ?? (course.id==='yt-video'?499:'')} onChange={e=>setCourseMrp(course.id,e.target.value)}/></label>)}</div>
          <div><h4 className="mb-2 text-xs font-extrabold text-violet-200">Standalone Combo Course Price</h4><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{combos.map(combo=><label key={combo.id} className="space-y-1 rounded-lg border border-violet-800 bg-slate-950 p-3"><span className="block text-[11px] font-bold text-slate-200">{combo.name}</span><span className="block text-[9px] text-slate-500">One-time Combo · INR</span><input className={field} type="number" min="1" step="1" placeholder="Offer Price (₹)" value={comboPrices[combo.id] ?? ''} onChange={e=>setComboPrice(combo.id,e.target.value)}/><input className={field} type="number" min="1" step="1" placeholder="MRP / पुरानी कीमत (₹)" value={comboMrpPrices[combo.id] ?? ''} onChange={e=>setComboMrp(combo.id,e.target.value)}/></label>)}</div></div>
          <label className="block max-w-md space-y-1 rounded-lg border border-amber-700 bg-slate-950 p-3"><span className="block text-xs font-extrabold text-amber-200">All Courses Pass · INR</span><input className={field} type="number" min="1" step="1" placeholder="Offer Price (₹)" value={priceValue.allCoursesPrice ?? ''} onChange={e=>update('academy.pricing',{allCoursesPrice:e.target.value===''?null:Math.max(0,Math.floor(Number(e.target.value)||0))})}/><input className={field} type="number" min="1" step="1" placeholder="MRP / पुरानी कीमत (₹)" value={priceValue.allCoursesMrpPrice ?? ''} onChange={e=>update('academy.pricing',{allCoursesMrpPrice:e.target.value===''?null:Math.max(0,Math.floor(Number(e.target.value)||0))})}/></label>
          <label className="block max-w-sm space-y-1 rounded-lg border border-amber-700 bg-slate-950 p-3"><span className="block text-xs font-extrabold text-amber-200">Limited Time Offer · आख़िरी तारीख</span><input className={field} type="date" min={new Date().toISOString().slice(0,10)} value={priceValue.offerEndsAt || '2026-12-17'} onChange={e=>update('academy.pricing',{offerEndsAt:e.target.value})}/><span className="block text-[9px] text-slate-400">अस्थायी ऑफर: 17 दिसंबर 2026, रात 11:59:59 तक (15 दिन)। बाद में तारीख बदलकर Publish Price List करें।</span></label>
          <div className="grid max-w-xl gap-3 sm:grid-cols-2">
            <label className="block space-y-1 rounded-lg border border-cyan-800 bg-slate-950 p-3"><span className="block text-xs font-extrabold text-cyan-200">Future Rating · Average (1–5)</span><input className={field} type="number" min="1" max="5" step="0.1" placeholder="जैसे 4.8" value={priceValue.ratingAverage ?? ''} onChange={e=>update('academy.pricing',{ratingAverage:e.target.value===''?null:Math.min(5,Math.max(1,Number(e.target.value)||1))})}/></label>
            <label className="block space-y-1 rounded-lg border border-cyan-800 bg-slate-950 p-3"><span className="block text-xs font-extrabold text-cyan-200">Verified Review Count</span><input className={field} type="number" min="1" step="1" placeholder="जैसे 120" value={priceValue.ratingCount ?? ''} onChange={e=>update('academy.pricing',{ratingCount:e.target.value===''?null:Math.max(1,Math.floor(Number(e.target.value)||1))})}/></label>
          </div><p className="max-w-xl text-[10px] text-cyan-200">नया होने पर Rating नहीं दिखेगी। वास्तविक verified reviews मिलने के बाद ही औसत rating और review count भरें।</p>
          <div className="flex flex-wrap items-center gap-2"><button type="button" disabled={Boolean(busyKey)} onClick={()=>save('academy.pricing','draft')} className="rounded-lg bg-blue-700 px-4 py-2 text-[11px] font-bold text-white disabled:opacity-50">Save Pricing Draft</button><button type="button" disabled={Boolean(busyKey)} onClick={()=>save('academy.pricing','publish')} className="rounded-lg bg-emerald-700 px-4 py-2 text-[11px] font-bold text-white disabled:opacity-50">Publish Price List</button><span className="text-[10px] text-amber-200">ध्यान दें: Publish करने पर भी Checkout तब तक बंद रहेगा जब तक सुरक्षित भुगतान/एक्सेस सिस्टम तैयार और अनुमोदित न हो।</span></div>
        </div>;
      })()}
    </section>
    </div></details>
    <details id="media-manager-academy.course-content" className="rounded-xl border border-amber-800 bg-slate-950/60 p-3"><summary className="cursor-pointer text-xs font-extrabold text-amber-200">Academy · Paid Lessons Manager (खोलने के लिए क्लिक करें)</summary><div className="mt-4 space-y-4">
      <div><h3 className="text-sm font-extrabold text-white">Paid Course Lessons · YouTube Unlisted</h3><p className="mt-1 text-[11px] leading-5 text-slate-300">Paid lessons यहाँ जोड़ें। Draft lessons ग्राहकों को नहीं दिखेंगे। Publish करने के बाद भी वीडियो केवल verified purchase और active 365-day access वाले सदस्य को API से मिलेगा।</p></div>
      <label className="block space-y-1"><span className="text-[10px] font-bold text-amber-200">Course चुनें</span><select className={field} value={academyLessonCourse} onChange={e=>{setAcademyLessonCourse(e.target.value);setAcademyLessonDraft({id:'',title:'',description:'',descriptionEn:'',youtubeUrl:'',thumbnailUrl:'',sortOrder:0,isPublished:false});setAcademyLessonStatus('');}}>{ACADEMY_COURSES.map(course=><option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
      <div className="grid gap-2 md:grid-cols-2"><input className={field} value={academyLessonDraft.title} onChange={e=>setAcademyLessonDraft(v=>({...v,title:e.target.value}))} placeholder="Lesson title"/><input className={field} type="url" value={academyLessonDraft.youtubeUrl} onChange={e=>setAcademyLessonDraft(v=>({...v,youtubeUrl:e.target.value}))} placeholder="https://youtu.be/VIDEO_ID"/></div>
      <div className="grid gap-2 md:grid-cols-2"><label className="space-y-1"><span className="text-[10px] font-bold text-amber-200">वीडियो का विवरण · हिंदी</span><textarea className={field+" min-h-28 resize-y"} maxLength={1800} value={academyLessonDraft.description} onChange={e=>setAcademyLessonDraft(v=>({...v,description:e.target.value}))} placeholder="इस वीडियो में ग्राहक क्या सीखेंगे? केवल वही लिखें जो वीडियो में समझाया गया है।"/></label><label className="space-y-1"><span className="text-[10px] font-bold text-amber-200">Video description · English</span><textarea className={field+" min-h-28 resize-y"} maxLength={1800} value={academyLessonDraft.descriptionEn} onChange={e=>setAcademyLessonDraft(v=>({...v,descriptionEn:e.target.value}))} placeholder="Describe only what this lesson actually teaches."/></label></div>
      <div className="grid gap-3 rounded-lg border border-slate-700 bg-slate-900/70 p-3 md:grid-cols-[1fr_180px]"><div><label className="block space-y-2"><span className="text-[10px] font-bold text-amber-200">Paid Lesson Thumbnail · JPG / PNG / WebP · अधिकतम 5 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>void uploadAcademyLessonThumbnail(e.target.files?.[0])} className="block w-full text-[10px] text-slate-300 file:mr-3 file:rounded-md file:border-0 file:bg-amber-500 file:px-3 file:py-2 file:text-[10px] file:font-black file:text-slate-950"/></label><p className="mt-2 text-[9px] leading-4 text-slate-400">अलग thumbnail रखने से public page पर YouTube Video ID दिखाई नहीं जाएगी। वीडियो URL फिर भी केवल payment verification और active access के बाद मिलेगा।</p></div><div className="overflow-hidden rounded-lg border border-slate-700 bg-slate-950">{(academyThumbnailPreview||academyLessonDraft.thumbnailUrl)?<img src={academyThumbnailPreview||academyLessonDraft.thumbnailUrl} alt="Paid lesson thumbnail preview" className="aspect-video w-full object-cover"/>:<div className="flex aspect-video items-center justify-center text-[10px] text-slate-500">Thumbnail Preview</div>}</div></div>
      <div className="flex flex-wrap items-center gap-3"><label className="flex items-center gap-2 text-[10px] text-slate-300">क्रम <input className={field+' w-20'} type="number" min="0" max="9999" value={academyLessonDraft.sortOrder} onChange={e=>setAcademyLessonDraft(v=>({...v,sortOrder:Number(e.target.value)}))}/></label><label className="flex items-center gap-2 text-xs font-bold text-amber-100"><input type="checkbox" checked={academyLessonDraft.isPublished} disabled={academyLessonCourse!=='mobile-security'} onChange={e=>setAcademyLessonDraft(v=>({...v,isPublished:e.target.checked}))}/> {academyLessonCourse==='mobile-security'?'Publish lesson (paid members only)':'Draft only · course checkout inactive'}</label><button type="button" disabled={academyLessonBusy} onClick={()=>void saveAcademyLesson()} className="rounded-md bg-amber-500 px-4 py-2 text-[10px] font-black text-slate-950 disabled:opacity-50">{academyLessonBusy?'Saving…':'Save Lesson'}</button><button type="button" onClick={()=>setAcademyLessonDraft({id:'',title:'',description:'',descriptionEn:'',youtubeUrl:'',thumbnailUrl:'',sortOrder:0,isPublished:false})} className="rounded-md border border-slate-600 px-3 py-2 text-[10px] font-bold text-slate-200">New Lesson</button></div>
      {academyLessonStatus&&<p role="status" className="text-[10px] text-amber-200">{academyLessonStatus}</p>}
      <div className="space-y-2">{academyLessons.map((lesson:any)=><article key={lesson.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-700 bg-slate-950 p-3"><div className="min-w-0"><p className="text-xs font-bold text-white">{lesson.title}</p><p className="mt-1 break-all text-[9px] text-slate-400">{lesson.youtube_url}</p><p className="mt-1 text-[9px] text-amber-300">{Number(lesson.is_published)===1?'Published · paid members only':'Draft · hidden'}</p></div><button type="button" onClick={()=>{setAcademyLessonDraft({id:lesson.id,title:lesson.title,description:lesson.description||'',descriptionEn:lesson.description_en||'',youtubeUrl:lesson.youtube_url,thumbnailUrl:lesson.thumbnail_url||'',sortOrder:Number(lesson.sort_order)||0,isPublished:Number(lesson.is_published)===1});setAcademyThumbnailPreview('');}} className="rounded-md border border-slate-600 px-3 py-1.5 text-[10px] font-bold text-white">Edit</button></article>)}{academyLessons.length===0&&<p className="text-[10px] text-slate-500">इस कोर्स में अभी कोई Paid Lesson नहीं जोड़ा गया है।</p>}</div>
    </div></details>
    <details id="media-manager-academy.public-intros" className="rounded-xl border border-cyan-800 bg-slate-950/60 p-3"><summary className="cursor-pointer text-xs font-extrabold text-cyan-200">Academy · Public Intro Videos (खोलने के लिए क्लिक करें)</summary><div className="mt-4">
    <section className="space-y-3 rounded-2xl border border-cyan-800/60 bg-cyan-950/15 p-4">
      <div><h3 className="text-sm font-extrabold text-white">Academy · Public Intro Videos</h3><p className="mt-1 text-[11px] leading-5 text-slate-300">हर कोर्स के लिए सार्वजनिक Intro का YouTube Unlisted लिंक या HTTPS direct MP4/WebM URL डालें। यह वीडियो सभी visitors देख सकेंगे; paid lessons यहाँ कभी न डालें। पहले Draft Preview सेव करें।</p></div>
      <div className="grid gap-3 xl:grid-cols-2">{[...ACADEMY_COURSES.map(({id,title})=>({id,title})),{id:'all-courses',title:'All Courses Pass – Complete Academy'}].map(course=>{const key='academy.intro.'+course.id;const value=valueFor(key);const youtubeUrl=/^https:\/\/(www\.)?(youtube\.com\/(watch\?v=|embed\/|shorts\/)|youtu\.be\/)[\w-]{11}/i.test(value.videoUrl||'');const directVideoUrl=Boolean(value.videoUrl && /^https:\/\//i.test(value.videoUrl) && /\.(mp4|webm)(\?|$)/i.test(value.videoUrl));const valid=youtubeUrl||directVideoUrl;return <article key={course.id} className="space-y-2 rounded-xl border border-slate-700 bg-slate-950 p-3"><p className="text-xs font-bold text-white">{course.title}</p><input className={field} type="url" value={value.videoUrl||''} onChange={e=>update(key,{videoUrl:e.target.value})} placeholder="https://youtu.be/VIDEO_ID या https://example.com/intro.mp4"/><p className="text-[10px] text-slate-500">केवल सार्वजनिक Intro · YouTube Unlisted या MP4/WebM · HTTPS</p><div className="flex flex-wrap gap-2"><button type="button" disabled={Boolean(busyKey)||!valid} onClick={()=>save(key,'draft')} className="rounded-md bg-blue-700 px-3 py-1.5 text-[10px] font-bold text-white disabled:opacity-40">Save Intro Draft</button><button type="button" disabled={Boolean(busyKey)||!valid} onClick={()=>save(key,'publish')} className="rounded-md bg-emerald-700 px-3 py-1.5 text-[10px] font-bold text-white disabled:opacity-40">Publish Intro</button>{assets[key]?.published?.videoUrl&&<span className="self-center text-[10px] text-emerald-300">Published intro set</span>}</div></article>})}</div>
    </section>
    </div></details>
    <details id="media-manager-homepage.government-services-guides" className="rounded-xl border border-amber-500/60 bg-slate-950/70 p-3">
      <summary className="cursor-pointer text-xs font-extrabold text-amber-200">Government Services Guide · Content Manager (सभी सेवाओं की गाइड एडिट करें)</summary>
      <div className="mt-4 space-y-3">
       <header><h3 className="text-sm font-extrabold text-amber-200">Government Services Guide Manager</h3><p className="mt-1 text-[10px] leading-5 text-slate-300">हर सरकारी सेवा का About, जरूरी दस्तावेज़ और Tanshu Online आवेदन के चरण हिंदी / English में एडिट करें। Poster / thumbnail अलग-अलग Government Services Guide media category में upload करें। पहले Save Preview करें; Go Live केवल अंतिम जाँच और स्पष्ट अनुमति के बाद।</p></header>
       {(() => {
        const key='homepage.government-services-guides';
        const stored=valueFor(key);
        const defaults=GOVERNMENT_GUIDE_CATALOG.map(service=>({
         id:service.id,title:service.title,hindiTitle:service.hindi,
         description:service.note||'Check the eligibility, local rules and current service availability before applying.',
         hindiDescription:service.note||'आवेदन से पहले पात्रता, स्थानीय नियम और सेवा की उपलब्धता जाँचें।',
         documents:service.group==='aadhaar'?['Aadhaar details and UIDAI-accepted supporting proof, where applicable','Registered mobile access for customer-side authentication; never share OTP']:service.group==='pan'?['Existing PAN details','Aadhaar and correction-specific supporting proof, where applicable']:service.group==='driving'?['Existing licence / learner licence details, where applicable','Age and address proof accepted by the State / RTO']:service.group==='ration'?['Family member identity details and existing ration-card details, if any','Current residence proof and State-specific supporting documents']:service.group==='state'?['Applicant identity proof accepted by the State','Residence and category / income evidence as applicable']:['Identity and contact details required by the authority','Scheme / service-specific eligibility evidence as required'],
         steps:['Choose the exact service and check State / district eligibility and required documents.','Select Continue with Tanshu Online only if this service has a verified Tanshu service mapping.','Complete the existing Tanshu customer form and accept the displayed terms.','Complete payment only through the existing enabled checkout.','Upload the requested documents and follow the existing application and receipt instructions.'],
         hindiDocuments:['आवेदक की पहचान और सेवा के अनुसार जरूरी प्रमाणपत्र तैयार रखें।','राज्य / जिला के नियमों के अनुसार पता, परिवार, आय या श्रेणी के प्रमाण तैयार रखें।','जहाँ जरूरी हो, मौजूदा कार्ड, आवेदन संख्या या संबंधित दस्तावेज़ साथ रखें।'],
         hindiSteps:['सही सेवा चुनें और राज्य / जिला की पात्रता तथा दस्तावेज़ जाँचें।','केवल सत्यापित Tanshu सेवा उपलब्ध होने पर Tanshu Online से आवेदन जारी रखें।','मौजूदा Tanshu ग्राहक फॉर्म भरें और दिखाई गई शर्तें स्वीकार करें।','भुगतान केवल सक्षम मौजूदा checkout के माध्यम से करें।','माँगे गए दस्तावेज़ अपलोड करें और मौजूदा आवेदन तथा रसीद प्रक्रिया पूरी करें।'],
         officialUrl:service.officialUrl||'',serviceId:service.serviceId||'',taskKey:service.taskKey||'',pending:Boolean(service.pending)
        }));
        const items=GOVERNMENT_GUIDE_CATALOG.map(service=>stored.items?.find((item:any)=>item.id===service.id)||defaults.find(item=>item.id===service.id));
        const patch=(id:string,changes:any)=>update(key,{items:items.map((item:any)=>item.id===id?{...item,...changes}:item)});
        const textList=(value:any)=>Array.isArray(value)?value.join('\n'):'';
        const parseList=(value:string)=>value.split('\n').map(line=>line.trim()).filter(Boolean);
        return <div className="space-y-3">
         <p className="text-[10px] text-slate-400">{items.length} Government Service Guides · प्रत्येक service का poster अलग से upload करें।</p>
         <div className="grid gap-3 xl:grid-cols-2">{items.map((item:any,index:number)=>{
          const poster=valueFor('government-guide:'+item.id).imageUrl||assets['government-guide:'+item.id]?.published?.imageUrl||'';
          return <details key={item.id} className="min-w-0 rounded-xl border border-slate-700 bg-slate-900/80 p-3">
           <summary className="cursor-pointer text-[11px] font-bold text-white">{index+1}. {item.title}</summary>
           <div className="mt-3 space-y-2">
            <div className="grid gap-2 sm:grid-cols-2"><input className={field} value={item.title||''} onChange={e=>patch(item.id,{title:e.target.value})} placeholder="Service name (English)"/><input className={field} value={item.hindiTitle||''} onChange={e=>patch(item.id,{hindiTitle:e.target.value})} placeholder="सेवा का नाम (Hindi)"/></div>
            <div className="grid gap-3 sm:grid-cols-[120px_1fr]"><div className="aspect-[4/3] overflow-hidden rounded-lg border border-slate-700 bg-slate-950">{poster?<img src={poster} alt="" className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center p-2 text-center text-[9px] text-slate-500">Poster upload करें</div>}</div><div className="space-y-2"><p className="text-[9px] text-slate-400">Poster / Thumbnail · JPG, PNG, WebP · अधिकतम 5 MB</p><label className="block cursor-pointer rounded-lg border border-amber-500/50 bg-slate-950 p-2 text-center text-[10px] font-bold text-amber-200">Poster Upload<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={Boolean(busyKey)} onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';if(file)void upload('government-guide:'+item.id,file);}}/></label><p className="text-[9px] text-slate-500">Upload होने के बाद Save Preview दबाएँ।</p></div></div>
            <label className="block space-y-1"><span className="text-[9px] font-bold text-amber-200">About · English</span><textarea className={field+' min-h-20'} value={item.description||''} onChange={e=>patch(item.id,{description:e.target.value})}/></label>
            <label className="block space-y-1"><span className="text-[9px] font-bold text-amber-200">जानकारी · हिंदी</span><textarea className={field+' min-h-20'} value={item.hindiDescription||''} onChange={e=>patch(item.id,{hindiDescription:e.target.value})}/></label>
            <div className="grid gap-2 sm:grid-cols-2">
             <label className="space-y-1"><span className="text-[9px] font-bold text-amber-200">Required documents · English</span><textarea className={field+' min-h-28'} value={textList(item.documents)} onChange={e=>patch(item.id,{documents:parseList(e.target.value)})}/></label>
             <label className="space-y-1"><span className="text-[9px] font-bold text-amber-200">जरूरी दस्तावेज़ · हिंदी</span><textarea className={field+' min-h-28'} value={textList(item.hindiDocuments)} onChange={e=>patch(item.id,{hindiDocuments:parseList(e.target.value)})}/></label>
             <label className="space-y-1"><span className="text-[9px] font-bold text-amber-200">Tanshu application steps · English</span><textarea className={field+' min-h-28'} value={textList(item.steps)} onChange={e=>patch(item.id,{steps:parseList(e.target.value)})}/></label>
             <label className="space-y-1"><span className="text-[9px] font-bold text-amber-200">Tanshu आवेदन के चरण · हिंदी</span><textarea className={field+' min-h-28'} value={textList(item.hindiSteps)} onChange={e=>patch(item.id,{hindiSteps:parseList(e.target.value)})}/></label>
            </div>
            <div className="flex flex-wrap items-center gap-2"><span className="rounded bg-slate-950 px-2 py-1 text-[9px] text-slate-400">{item.serviceId&&!item.pending?'Tanshu mapping configured':'Tanshu mapping pending / official reference only'}</span><span className="text-[9px] text-slate-500">{item.officialUrl||'No official URL mapped'}</span></div>
           </div>
          </details>;
         })}</div>
         <div className="flex flex-wrap gap-2"><button type="button" disabled={Boolean(busyKey)} onClick={()=>save(key,'draft')} className="rounded-lg bg-blue-700 px-4 py-2 text-[10px] font-bold text-white disabled:opacity-50">Save Guide Preview</button><button type="button" disabled={Boolean(busyKey)} onClick={()=>save(key,'publish')} className="rounded-lg bg-emerald-700 px-4 py-2 text-[10px] font-bold text-white disabled:opacity-50">Publish Guides</button></div>
        </div>;
       })()}
      </div>
    </details>
    <section id="media-manager-homepage.document-learning-showcase" className="space-y-3 rounded-2xl border border-amber-500/60 bg-slate-950/70 p-4">
      <header><h3 className="text-sm font-extrabold text-amber-200">Document &amp; Learning Showcase · Homepage</h3><p className="mt-1 text-[10px] leading-5 text-slate-300">हर विषय का अपना अलग 9:16 thumbnail और direct HTTPS MP4/WebM वीडियो रखें। नए विषय जोड़ सकते हैं; कोई फोटो/वीडियो न हो तो खाली स्लॉट पर केवल विषय का नाम दिखेगा। बदलाव पहले Draft Preview में सेव करें।</p></header>
      {(() => {
        const key='homepage.document-learning-showcase';
        const current=valueFor(key);
        const topics=current.topics || [
          {id:'aadhaar-update',title:'Aadhaar Update',hindiTitle:'आधार अपडेट',enabled:true},
          {id:'pan-card-update',title:'PAN Card Update',hindiTitle:'पैन कार्ड अपडेट',enabled:true},
          {id:'birth-certificate-update',title:'Birth Certificate Update',hindiTitle:'जन्म प्रमाणपत्र अपडेट',enabled:true}
        ];
        const setTopics=(next:any[])=>update(key,{topics:next});
        const patchTopic=(id:string,patch:any)=>setTopics(topics.map(topic=>topic.id===id?{...topic,...patch}:topic));
        const addTopic=()=>{const id='topic-'+Date.now().toString(36);setTopics([...topics,{id,title:'New Topic',hindiTitle:'नया विषय',enabled:true}]);};
        return <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">{topics.map((topic:any,index:number)=><article key={topic.id} className="min-w-0 space-y-2 rounded-xl border border-slate-700 bg-slate-900 p-3">
            <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-bold text-amber-300">TOPIC {index+1} · 9:16</span><label className="flex items-center gap-1 text-[9px] text-slate-300"><input type="checkbox" checked={topic.enabled!==false} onChange={e=>patchTopic(topic.id,{enabled:e.target.checked})}/> दिखाएँ</label></div>
            <div className="mx-auto aspect-[9/16] w-24 overflow-hidden rounded-lg border border-slate-700 bg-slate-950">{topic.imageUrl?<img src={topic.imageUrl} alt="" className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center p-2 text-center text-[9px] text-slate-500">{topic.title}</div>}</div>
            <input className={field} value={topic.title||''} onChange={e=>patchTopic(topic.id,{title:e.target.value})} placeholder="Topic title (English)"/>
            <input className={field} value={topic.hindiTitle||''} onChange={e=>patchTopic(topic.id,{hindiTitle:e.target.value})} placeholder="विषय का नाम (Hindi)"/>
            <AdminImagePicker label="9:16 फोटो चुनें" disabled={Boolean(busyKey)} onSelect={file=>void uploadShowcaseImage(topic.id,file,key,'document-showcase',topics)} className="block w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-center text-[10px] font-bold text-amber-200 disabled:opacity-50"/>
            <input className={field} type="url" value={topic.videoUrl||''} onChange={e=>patchTopic(topic.id,{videoUrl:e.target.value})} placeholder="HTTPS MP4/WebM, YouTube or Drive video URL"/>
            <p className="text-[9px] leading-4 text-slate-500">Direct HTTPS MP4/WebM link · वीडियो वैकल्पिक</p>
            <button type="button" disabled={Boolean(busyKey)} onClick={()=>setTopics(topics.filter(item=>item.id!==topic.id))} className="rounded-md border border-rose-800 px-2 py-1 text-[9px] font-bold text-rose-300">यह विषय हटाएँ</button>
          </article>)}</div>
          <div className="flex flex-wrap gap-2"><button type="button" disabled={Boolean(busyKey)||topics.length>=12} onClick={addTopic} className="rounded-md border border-amber-400 px-3 py-2 text-[10px] font-bold text-amber-200 disabled:opacity-40">＋ नया विषय जोड़ें</button><button type="button" disabled={Boolean(busyKey)||!topics.length||topics.some((topic:any)=>!topic.title?.trim()||((topic.videoUrl||'')&&!(/^https:\/\//i.test(topic.videoUrl)&&(/\.mp4(\?|$)/i.test(topic.videoUrl)||/\.webm(\?|$)/i.test(topic.videoUrl)))))} onClick={()=>save(key,'draft')} className="rounded-md bg-blue-700 px-3 py-2 text-[10px] font-bold text-white disabled:opacity-40">{savedActions[key]==='draft'?'✓ Preview Saved':'Save Preview'}</button><button type="button" disabled={Boolean(busyKey)||!topics.length||topics.some((topic:any)=>!topic.title?.trim()||((topic.videoUrl||'')&&!(/^https:\/\//i.test(topic.videoUrl)&&(/\.mp4(\?|$)/i.test(topic.videoUrl)||/\.webm(\?|$)/i.test(topic.videoUrl)))))} onClick={()=>save(key,'publish')} className="rounded-md bg-emerald-700 px-3 py-2 text-[10px] font-bold text-white disabled:opacity-40">Go Live</button><button type="button" onClick={()=>openWebsitePreview()} className="rounded-md border border-amber-400 px-3 py-2 text-[10px] font-bold text-amber-200">Preview on Website ↗</button></div>
          <p className="text-[9px] leading-4 text-slate-500">अधिकतम 12 विषय। फोटो JPG/PNG/WebP · 5 MB तक। अभी Go Live न दबाएँ—पहले Preview जाँचें।</p>
        </div>;
      })()}
    </section>
    <section id="media-manager-homepage.government-video-slots" className="space-y-3 rounded-2xl border border-amber-500/60 bg-slate-950/70 p-4">
      <header className="space-y-2"><div className="flex justify-center"><h3 className="inline-flex max-w-full items-center justify-center rounded-xl border border-amber-200/50 bg-gradient-to-r from-amber-950 via-orange-950 to-rose-950 px-4 py-2 text-center text-sm font-black tracking-wide text-amber-100 shadow-[0_6px_20px_rgba(251,191,36,0.14)]">Government Services · Three Video Slots</h3></div><p className="text-center text-[10px] leading-5 text-slate-200">Expanded Government Services section के तीन अलग 9:16 वीडियो स्लॉट। हर स्लॉट का title, Hindi title, thumbnail और optional HTTPS MP4/WebM, YouTube या Google Drive video URL अलग से सेट करें। यह मौजूदा Quick Government Services या Document &amp; Learning Showcase की media key से अलग है।</p></header>
      {(() => {
        const key='homepage.expanded-government-services';
        const current=valueFor(key);
        const topics=current.topics || [
          {id:'documents',title:'Document Checklist',hindiTitle:'जरूरी दस्तावेज़',enabled:true},
          {id:'how-to-apply',title:'Step-by-Step Apply',hindiTitle:'आवेदन कैसे करें',enabled:true},
          {id:'scheme-guide',title:'Scheme & Card Guide',hindiTitle:'योजना और कार्ड गाइड',enabled:true}
        ];
        const patch=(id:string,changes:any)=>update(key,{topics:topics.map((topic:any)=>topic.id===id?{...topic,...changes}:topic)});
        const valid=(value:string)=>{if(!value)return true;try{const url=new URL(value);if(url.protocol!=='https:')return false;const host=url.hostname.toLowerCase();if(['youtube.com','www.youtube.com','m.youtube.com'].includes(host))return Boolean(url.searchParams.get('v')||/^\/(embed|shorts)\/[^/]+/.test(url.pathname));if(host==='youtu.be')return Boolean(url.pathname.split('/').filter(Boolean)[0]);if(host==='drive.google.com')return /^\/file\/d\/[^/]+/.test(url.pathname);return /\.(mp4|webm)$/i.test(url.pathname);}catch{return false;}};
        return <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">{topics.map((topic:any,index:number)=><article key={topic.id} className="space-y-2 rounded-xl border border-slate-700 bg-slate-900 p-3">
            <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-bold text-amber-300">VIDEO {index+1} · 9:16</span><label className="flex items-center gap-1 text-[9px] text-slate-300"><input type="checkbox" checked={topic.enabled!==false} onChange={e=>patch(topic.id,{enabled:e.target.checked})}/> दिखाएँ</label></div>
            <div className="mx-auto aspect-[9/16] w-24 overflow-hidden rounded-lg border border-slate-700 bg-slate-950">{topic.imageUrl?<img src={topic.imageUrl} alt="" className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center p-2 text-center text-[9px] text-slate-500">{topic.title}</div>}</div>
            <input className={field} value={topic.title||''} onChange={e=>patch(topic.id,{title:e.target.value})} placeholder="Title (English)"/>
            <input className={field} value={topic.hindiTitle||''} onChange={e=>patch(topic.id,{hindiTitle:e.target.value})} placeholder="शीर्षक (Hindi)"/>
            <AdminImagePicker label="9:16 Thumbnail Upload" disabled={Boolean(busyKey)} onSelect={file=>void uploadShowcaseImage(topic.id,file,key,'government-services-video',topics)} className="block w-full rounded-lg border border-slate-700 bg-slate-950 p-2 text-center text-[10px] font-bold text-amber-200 disabled:opacity-50"/>
            <input className={field} type="url" value={topic.videoUrl||''} onChange={e=>patch(topic.id,{videoUrl:e.target.value})} placeholder="https://.../video.mp4"/>
            <p className="text-[9px] leading-4 text-slate-500">HTTPS MP4/WebM · YouTube · Google Drive · खाली हो तो Coming Soon</p>
          </article>)}</div>
          <div className="flex flex-wrap gap-2"><button type="button" disabled={Boolean(busyKey)||topics.length!==3||topics.some((topic:any)=>!topic.title?.trim()||!valid(topic.videoUrl||''))} onClick={()=>save(key,'draft')} className="rounded-md bg-blue-700 px-3 py-2 text-[10px] font-bold text-white disabled:opacity-40">Save Preview</button><button type="button" disabled={Boolean(busyKey)||topics.length!==3||topics.some((topic:any)=>!topic.title?.trim()||!valid(topic.videoUrl||''))} onClick={()=>save(key,'publish')} className="rounded-md bg-emerald-700 px-3 py-2 text-[10px] font-bold text-white disabled:opacity-40">Go Live</button><button type="button" onClick={()=>openWebsitePreview()} className="rounded-md border border-amber-400 px-3 py-2 text-[10px] font-bold text-amber-200">Preview on Website ↗</button></div>
          <p className="text-[9px] leading-4 text-slate-500">Exactly three slots are maintained in this first release. Save Preview first; do not publish before the homepage preview is tested.</p>
        </div>;
      })()}
    </section>
    {renderHomepageVideoManager('homepage.explore-possible-videos','Explore What’s Possible · Digital Services & Tools',[{id:'explore-video-1',title:'CSC Smart Tools',hindiTitle:'CSC स्मार्ट टूल्स',enabled:true},{id:'explore-video-2',title:'Sarkari Talk',hindiTitle:'सरकारी टालक',enabled:true},{id:'explore-video-3',title:'Digital Seva Center',hindiTitle:'डिजिटल सेवा सेंटर',enabled:true}],'homepage-explore-video')}
     {renderHomepageVideoManager('homepage.learn-grow-videos','Learn & Grow · Learn and Earn Academy',[{id:'academy-video-1',title:'Learn and Earn Academy',hindiTitle:'लर्न एंड अर्न एकेडमी',enabled:true},{id:'academy-video-2',title:'Digital Skills & Learning',hindiTitle:'डिजिटल स्किल्स और सीखना',enabled:true},{id:'academy-video-3',title:'Learn, Create & Grow',hindiTitle:'सीखें, बनाएँ और आगे बढ़ें',enabled:true}],'homepage-academy-video')}
     <details id="media-manager-business-app-solutions" open className="rounded-2xl border border-amber-500/40 bg-slate-950/70 p-4">
      <summary className="cursor-pointer text-sm font-extrabold text-amber-200">Digital Product Studio · App Posters & Short Video Tutorials · खोलें</summary>
      {(() => {
        const key='business-app-solutions'; const current=valueFor(key);
        const initialItems=defaultAppIdeas.map((idea:any)=>({id:idea.id,title:idea.title,hindiTitle:idea.hiTitle,description:idea.description,hindiDescription:idea.hiDescription,enabled:true}));
        const items=current.items?.length?current.items:initialItems;
        const initialVideos=[
          {id:'app-tutorial-1',title:'App Idea to Working Product',hindiTitle:'ऐप आइडिया से प्रोडक्ट तक'},
          {id:'app-tutorial-2',title:'Plan Features & User Experience',hindiTitle:'फीचर और यूज़र अनुभव समझें'},
          {id:'app-tutorial-3',title:'Launch Your Digital Business',hindiTitle:'अपना डिजिटल बिज़नेस शुरू करें'}
        ];
        const videos=current.videos?.length?current.videos:initialVideos;
        const patchItem=(id:string,patch:any)=>update(key,{items:items.map((item:any)=>item.id===id?{...item,...patch}:item)});
        const moveItem=(index:number,delta:number)=>{const next=[...items];const target=index+delta;if(target<0||target>=next.length)return;[next[index],next[target]]=[next[target],next[index]];update(key,{items:next});};
        const patchVideo=(id:string,patch:any)=>update(key,{videos:videos.map((video:any)=>video.id===id?{...video,...patch}:video)});
        const addItem=()=>{const id='custom-app-'+Date.now().toString(36);update(key,{items:[...items,{id,title:'New App / Software Idea',hindiTitle:'नया ऐप / सॉफ्टवेयर आइडिया',description:'Describe this solution.',hindiDescription:'इस समाधान का विवरण लिखें।',enabled:true}]});};
        const validVideo=(url:string)=>!url||(/^https:\/\//i.test(url)&&(/\.mp4(\?|$)/i.test(url)||/\.webm(\?|$)/i.test(url)||/youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\//i.test(url)));
        return <div className="mt-4 space-y-5">
          <div><h3 className="text-xs font-extrabold text-white">तीन Short Video Tutorial Slots</h3><p className="mt-1 text-[10px] leading-4 text-slate-400">हर वीडियो का अलग Thumbnail अपलोड करें और YouTube (Public/Unlisted) या direct HTTPS MP4/WebM URL दें।</p>
            <div className="mt-3 grid gap-3 lg:grid-cols-3">{videos.map((video:any)=> <article key={video.id} className="space-y-2 rounded-xl border border-slate-700 bg-slate-900 p-3">
              <div className="aspect-video overflow-hidden rounded-lg bg-slate-800">{video.imageUrl?<img src={video.imageUrl} alt="" className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center text-[10px] text-slate-500">16:9 VIDEO THUMBNAIL</div>}</div>
              <input className={field} value={video.title||''} onChange={e=>patchVideo(video.id,{title:e.target.value})} placeholder="Tutorial title"/>
              <input className={field} value={video.hindiTitle||''} onChange={e=>patchVideo(video.id,{hindiTitle:e.target.value})} placeholder="हिंदी शीर्षक"/>
              <input className={field} type="url" value={video.videoUrl||''} onChange={e=>patchVideo(video.id,{videoUrl:e.target.value})} placeholder="YouTube / HTTPS MP4 / WebM URL"/>
              <label className="block rounded-lg border border-amber-400/60 px-3 py-2 text-center text-[10px] font-bold text-amber-200">Thumbnail Upload<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={Boolean(busyKey)} onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';void uploadBusinessSolutionImage('video',video.id,file);}}/></label>
              <p className="text-[9px] text-slate-500">JPG/PNG/WebP · 5 MB · Video optional</p>
            </article>)}</div>
          </div>
          <div><div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="text-xs font-extrabold text-white">App & Software Poster Cards ({items.length})</h3><p className="mt-1 text-[10px] text-slate-400">हर कार्ड का अलग poster, नाम और विवरण। अधिकतम 30 आइटम।</p></div><button type="button" disabled={Boolean(busyKey)||items.length>=30} onClick={addItem} className="rounded-lg border border-amber-400 px-3 py-2 text-[10px] font-bold text-amber-200 disabled:opacity-40">＋ नया विकल्प जोड़ें</button></div>
            <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{items.map((item:any,index:number)=><article key={item.id} className="grid grid-cols-[92px_minmax(0,1fr)] gap-3 rounded-xl border border-slate-700 bg-slate-900 p-3">
              <div className="min-w-0"><div className="aspect-[4/5] overflow-hidden rounded-lg bg-slate-800">{item.imageUrl?<img src={item.imageUrl} alt="" className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center p-2 text-center text-[9px] text-slate-500">Poster {index+1}</div>}</div><label className="mt-2 block rounded border border-amber-400/60 px-2 py-2 text-center text-[9px] font-bold text-amber-200">Poster Upload<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={Boolean(busyKey)} onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';void uploadBusinessSolutionImage('poster',item.id,file);}}/></label><label className="mt-2 flex items-center gap-1 text-[9px] text-slate-300"><input type="checkbox" checked={item.enabled!==false} onChange={e=>patchItem(item.id,{enabled:e.target.checked})}/> वेबसाइट पर दिखाएँ</label></div>
              <div className="min-w-0 space-y-2"><div className="flex items-center justify-between gap-2"><p className="text-[9px] font-bold text-amber-300">CARD {index+1}</p><div className="flex gap-1"><button type="button" disabled={index===0||Boolean(busyKey)} onClick={()=>moveItem(index,-1)} className="rounded border border-slate-600 px-2 py-1 text-[9px] text-slate-200 disabled:opacity-30">↑</button><button type="button" disabled={index===items.length-1||Boolean(busyKey)} onClick={()=>moveItem(index,1)} className="rounded border border-slate-600 px-2 py-1 text-[9px] text-slate-200 disabled:opacity-30">↓</button></div></div><input className={field} value={item.title||''} onChange={e=>patchItem(item.id,{title:e.target.value})} placeholder="Title (English)"/><input className={field} value={item.hindiTitle||''} onChange={e=>patchItem(item.id,{hindiTitle:e.target.value})} placeholder="शीर्षक (Hindi)"/><textarea className={field} rows={2} value={item.description||''} onChange={e=>patchItem(item.id,{description:e.target.value})} placeholder="Short description"/><textarea className={field} rows={2} value={item.hindiDescription||''} onChange={e=>patchItem(item.id,{hindiDescription:e.target.value})} placeholder="छोटा विवरण (Hindi)"/><button type="button" disabled={Boolean(busyKey)} onClick={()=>update(key,{items:items.filter((entry:any)=>entry.id!==item.id)})} className="rounded border border-rose-800 px-2 py-1 text-[9px] font-bold text-rose-300">Remove card</button></div>
            </article>)}</div>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-slate-700 pt-4"><button type="button" disabled={Boolean(busyKey)||items.some((item:any)=>!item.title?.trim())||videos.some((video:any)=>!validVideo(video.videoUrl||''))} onClick={()=>save(key,'draft')} className="rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40">{savedActions[key]==='draft'?'✓ Preview Saved':'Save Preview'}</button><button type="button" disabled={Boolean(busyKey)||items.some((item:any)=>!item.title?.trim())||videos.some((video:any)=>!validVideo(video.videoUrl||''))} onClick={()=>save(key,'publish')} className="rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-40">Go Live</button><button type="button" onClick={()=>openWebsitePreview()} className="rounded-lg border border-amber-400 px-4 py-2.5 text-xs font-bold text-amber-200">Preview on Website ↗</button></div>
          <p className="text-[9px] leading-4 text-slate-500">Preview draft सेव करने से वेबसाइट पर केवल Preview token में दिखेगा। Go Live अभी न करें। Existing website/app services, checkout और Digital Seva से अलग media key है।</p>
        </div>;
      })()}
    </details>
    </>}
    {category === 'Video Learning Center' && <>
      <FreeIntroVideoThumbnailMedia />
      {renderDocumentLibraryManager()}
      {renderDocumentLibraryTopicCards()}
    </>}
    <div id="media-studio-category-results" className="scroll-mt-5 space-y-4">
    {mediaGroups.map(group => <section key={group.key} className="space-y-3 rounded-2xl border border-slate-700 bg-slate-950/40 p-4"><header className="space-y-2"><div className="flex justify-center"><h3 className="inline-flex max-w-full items-center justify-center rounded-xl border border-amber-600/50 bg-gradient-to-r from-amber-950 via-[#3b2b22] to-rose-950 px-4 py-2 text-center text-sm font-black tracking-wide text-amber-100 shadow-[0_6px_20px_rgba(34,211,238,0.12)]">{group.title} ({group.items.length})</h3></div><p className="text-center text-[10px] leading-4 text-slate-300">{group.description}</p></header><div className="grid gap-3 xl:grid-cols-2">{group.items.map(item=>{const value=valueFor(item.key);const image=imageFor(item);const pending=Boolean(assets[item.key]?.draft?.imageUrl && assets[item.key]?.draft?.imageUrl!==assets[item.key]?.published?.imageUrl);return <article id={`media-item-${item.key}`} key={item.key} className="grid grid-cols-[minmax(150px,190px)_minmax(0,1fr)] items-start gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3"><div className="min-w-0"><p className="mb-1 text-[9px] font-semibold text-cyan-300">वेबसाइट पर असली जगह</p><div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900"><div className="h-[139%] w-[139%] origin-top-left scale-[0.72]"><PlacementPreview item={{...item,aspect:value.aspect||item.aspect}} image={image || item.current || ''} settings={value} /></div></div><p className="mt-1 truncate text-[9px] text-slate-500">{value.aspect||item.aspect} · छोटा लाइव-लेआउट प्रीव्यू</p></div><div className="min-w-0 space-y-2"><div><p className="inline-block rounded-md border border-amber-700/50 bg-amber-950/50 px-2 py-1 text-xs font-bold text-amber-100">{item.title}</p><p className="mt-1 text-[10px] leading-4 text-slate-300">{item.location}</p><p className="mt-1 inline-block rounded bg-slate-800 px-2 py-1 text-[9px] font-semibold text-slate-300">{item.category} · {item.key}</p></div><div className="flex flex-wrap gap-2"><button type="button" disabled={Boolean(busyKey)} onClick={()=>setEditingKey(editingKey===item.key?'':item.key)} className={`rounded-md border px-2.5 py-1.5 text-[10px] font-bold transition-colors ${editingKey===item.key?'border-amber-300 bg-amber-400 text-slate-950 ring-2 ring-amber-200':'border-slate-600 bg-slate-800 text-white hover:border-amber-300'}`}>{editingKey===item.key?'✓ एडिटिंग चालू · बंद करें':'✎ Edit / फोटो बदलें'}</button></div>{editingKey===item.key&&<div className="rounded-lg border border-amber-400/70 bg-amber-950/30 p-3">{item.key==='premium-guide:brand-dp'&&<div className="mb-3 rounded-lg border border-cyan-700/60 bg-slate-950/70 p-3"><p className="mb-2 text-xs font-extrabold text-cyan-200">Tanshu Online DP · 1:1 Square</p><button type="button" disabled={Boolean(busyKey)||!(assets['logo.homepage.header']?.published?.imageUrl||assets['logo.admin.dashboard']?.published?.imageUrl)} onClick={()=>update(item.key,{imageUrl:assets['logo.homepage.header']?.published?.imageUrl||assets['logo.admin.dashboard']?.published?.imageUrl||''})} className="rounded-md border border-cyan-500/70 bg-cyan-950/60 px-3 py-2 text-[10px] font-bold text-cyan-100 disabled:opacity-40">Use existing Main Tanshu DP / Logo</button><p className="mt-2 text-[9px] leading-4 text-slate-400">मुख्य साइट के प्रकाशित 1:1 logo slot से वही image कॉपी होगी। आप चाहें तो अलग square DP upload भी कर सकते हैं।</p></div>}{(item.key.startsWith('showcase.') && !item.key.endsWith('.poster') || (item.key.startsWith('vlc-guide:') && !item.key.endsWith('-background'))) && <div className="mb-3 space-y-2"><p className="text-xs font-extrabold text-amber-200">{item.key.startsWith('vlc-guide:')?'Guide Card का टेक्स्ट एडिट करें':'सर्विस का टेक्स्ट एडिट करें'}</p>{item.key.startsWith('vlc-guide:')&&!item.key.endsWith('-background')&&<label className="block space-y-1 text-[10px] font-bold text-amber-100">Thumbnail Ratio<select className={field} value={value.aspect||item.aspect||'16:9'} onChange={e=>update(item.key,{aspect:e.target.value as '9:16'|'16:9'})}><option value="9:16">Portrait · 9:16</option><option value="16:9">Landscape · 16:9</option></select></label>}<input className={field} value={value.title ?? ''} onChange={e=>update(item.key,{title:e.target.value})} placeholder="Service title (English)"/><input className={field} value={value.hindiTitle ?? ''} onChange={e=>update(item.key,{hindiTitle:e.target.value})} placeholder="सर्विस का नाम (Hindi)"/><textarea className={field} rows={2} value={value.description ?? ''} onChange={e=>update(item.key,{description:e.target.value})} placeholder="Service description (English)"/><textarea className={field} rows={2} value={value.hindiDescription ?? ''} onChange={e=>update(item.key,{hindiDescription:e.target.value})} placeholder="सर्विस विवरण (Hindi)"/></div>}{(item.key==='quick-government.background'||item.key==='quick-government.find-service.background') && <div className="mb-3 space-y-3 rounded-lg border border-cyan-700/60 bg-slate-950/70 p-3"><p className="text-xs font-extrabold text-cyan-200">{item.key==='quick-government.find-service.background'?'Find Your Government Service · Background Photo Settings':'Background Photo Blend Settings'}</p><label className="block space-y-1"><span className="flex justify-between text-[10px] font-bold text-amber-100"><span>फोटो का आकार</span><span>{value.imageScale ?? 100}%</span></span><input type="range" min="70" max="150" step="5" value={value.imageScale ?? 100} onChange={e=>update(item.key,{imageScale:Number(e.target.value)})} className="w-full accent-amber-400"/></label><label className="block space-y-1"><span className="flex justify-between text-[10px] font-bold text-amber-100"><span>फोटो की visibility / opacity</span><span>{value.imageOpacity ?? 18}%</span></span><input type="range" min="0" max="40" step="1" value={value.imageOpacity ?? 18} onChange={e=>update(item.key,{imageOpacity:Number(e.target.value)})} className="w-full accent-amber-400"/></label><p className="text-[9px] leading-4 text-slate-400">{item.key==='quick-government.find-service.background'?'फोटो केवल Find Your Government Service panel के पीछे blend होगी। तीन Government Services वीडियो और बड़ा Quick Government Services background अलग रहेंगे।':'फोटो पूरे Navy panel में blend होगी—अलग बॉक्स या फ्रेम नहीं बनेगा। टेक्स्ट पढ़ने योग्य रखने के लिए opacity सीमित है।'}</p></div>}{item.key==='homepage.premium-guides'&&<div className="mb-3 space-y-2 rounded-lg border border-cyan-700/60 bg-slate-950/70 p-3"><p className="text-xs font-extrabold text-cyan-200">Image या Video Showcase</p><label className="block space-y-1"><span className="text-[10px] font-bold text-amber-100">Direct video URL · HTTPS MP4 / WebM (वैकल्पिक)</span><input className={field} type="url" inputMode="url" value={value.videoUrl ?? ''} onChange={e=>update(item.key,{videoUrl:e.target.value})} placeholder="https://example.com/document-showcase.mp4"/></label><p className="text-[9px] leading-4 text-slate-400">वीडियो URL खाली रखने पर अपलोड की गई फोटो दिखेगी। वीडियो muted, autoplay और loop में चलेगा। सीधे MP4/WebM फ़ाइल का HTTPS लिंक दें; YouTube watch लिंक यहाँ काम नहीं करेगा।</p><button type="button" onClick={()=>update(item.key,{videoUrl:''})} className="rounded-md border border-slate-600 px-2.5 py-1.5 text-[10px] font-bold text-slate-200">वीडियो हटाएँ · फोटो दिखाएँ</button></div>}<p className="mb-2 text-xs font-extrabold text-amber-200">नई फोटो अपलोड करें</p><AdminImagePicker label="📁 फोटो चुनें" disabled={Boolean(busyKey)} onSelect={file=>void upload(item.key,file)} className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-amber-300 bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-md transition hover:bg-amber-300 disabled:opacity-50"/><p className="mt-2 text-[10px] text-amber-100/80">{item.key.startsWith('homepage.overview-card-background.')?'Homepage card background · 3:2 sample fit · recommended 1200 × 800 px · ':item.key.startsWith('vlc-guide:')?(item.key.endsWith('-background')?'Guide Card Background · 3:4 · recommended 900 × 1200 px · ':'Guide Thumbnail · '+(value.aspect||item.aspect||'16:9')+' · choose 1080 × 1920 or 1280 × 720 px · '):item.key.startsWith('premium-guide:')&&item.key!=='premium-guide:brand-dp'?'Premium Guide Thumbnail · 16:9 · recommended 1280 × 720 px · ':item.key==='premium-guide:brand-dp'?'Brand DP · square 1:1 · ':item.key.startsWith('academy:')?'YouTube Thumbnail · 16:9 · बेहतर परिणाम के लिए 1280 × 720 px · ':''}JPG, PNG या WebP · अधिकतम 5 MB</p>{uploadStatus[item.key] && <p role="status" className={`mt-2 rounded-md border p-2 text-[10px] leading-4 ${uploadStatus[item.key].startsWith('✓')?'border-emerald-700 bg-emerald-950/50 text-emerald-200':uploadStatus[item.key].startsWith('अपलोड नहीं हुई')?'border-red-700 bg-red-950/50 text-red-200':'border-amber-700 bg-amber-950/50 text-amber-100'}`}>{uploadStatus[item.key]}</p>}{imageFor(item) && <div className="mt-3 rounded-lg border border-cyan-400/70 bg-slate-950 p-2"><p className="mb-2 text-[10px] font-bold text-cyan-200">अभी चुनी गई फोटो · सेव करने से पहले Preview</p><div className="flex items-center gap-3"><img src={imageFor(item)} alt="Selected replacement preview" className={item.key.startsWith('homepage.overview-card-background.')?'aspect-[3/2] w-24 shrink-0 rounded object-cover':item.key==='premium-guide:brand-dp'?'h-14 w-14 shrink-0 rounded-lg bg-white p-1 object-contain':item.aspect==='1:1'?'h-14 w-14 shrink-0 rounded-full object-cover':item.aspect==='9:16'?'h-24 w-14 shrink-0 rounded object-cover':item.key.startsWith('vlc-guide:')?(item.key.endsWith('-background')?'aspect-[3/4] h-24 w-16 shrink-0 rounded object-cover':value.aspect==='9:16'?'aspect-[9/16] h-24 w-14 shrink-0 rounded object-cover':'aspect-video w-24 shrink-0 rounded object-cover'):item.key.startsWith('academy:')||item.key.startsWith('premium-guide:')?'aspect-video w-24 shrink-0 rounded object-cover':'h-14 w-24 shrink-0 rounded object-contain'}/><span className="text-[10px] leading-4 text-slate-300">यह फोटो ऊपर वेबसाइट के नमूना स्थान में दिखाई देनी चाहिए। सही दिखने पर ही Save Preview दबाएँ।</span></div></div>}</div>}<div className="flex flex-wrap gap-2"><button disabled={Boolean(busyKey)||(!value.imageUrl&&!value.videoUrl)} onClick={()=>save(item.key,'draft')} className={`rounded-md px-2.5 py-1.5 text-[10px] font-bold text-white transition-colors disabled:opacity-40 ${busyKey===item.key?'bg-blue-950 ring-2 ring-blue-400':savedActions[item.key]==='draft'?'bg-blue-500 ring-2 ring-blue-300':'bg-blue-700'}`}>{busyKey===item.key?'Saving…':savedActions[item.key]==='draft'?'✓ Preview Saved':'Save Preview'}</button><button disabled={Boolean(busyKey)||(!value.imageUrl&&!value.videoUrl)} onClick={()=>save(item.key,'publish')} className={`rounded-md px-2.5 py-1.5 text-[10px] font-bold text-white transition-colors disabled:opacity-40 ${busyKey===item.key?'bg-emerald-950 ring-2 ring-emerald-400':savedActions[item.key]==='publish'?'bg-emerald-500 ring-2 ring-emerald-300':'bg-emerald-700'}`}>{busyKey===item.key?'Saving…':savedActions[item.key]==='publish'?'✓ Live Published':'Go Live'}</button>{item.category==='Premium Guides'?<button type="button" onClick={openPremiumGuidesPreview} className="rounded-md border border-amber-400 bg-amber-950/60 px-2.5 py-1.5 text-[10px] font-bold text-amber-200 hover:bg-amber-900">Preview on Tanshu Online ↗</button>:<button type="button" onClick={()=>openWebsitePreview()} className="rounded-md border border-amber-400 bg-amber-950/60 px-2.5 py-1.5 text-[10px] font-bold text-amber-200 hover:bg-amber-900">Preview on Website ↗</button>}{pending&&<span className="self-center text-[10px] text-amber-300">Draft pending</span>}</div></div></article>})}</div></section>)}
    

    <details id="media-manager-academy.homepage-free-preview" className="rounded-xl border border-cyan-800 bg-slate-950/60 p-3">
      <summary className="cursor-pointer text-xs font-extrabold text-cyan-200">Academy · Public Intro Videos (खोलने के लिए क्लिक करें)</summary>
      <div className="mt-4 space-y-3">
        <div><h3 className="text-sm font-extrabold text-white">Homepage · Free Practical Video Preview</h3><p className="mt-1 text-[11px] leading-5 text-slate-300">दो स्वतंत्र public free-video slots: Video 1 = All Courses Pass / Welcome और Video 2 = Mobile Security. इनके thumbnail, title, description और video source अलग-अलग बदलें। YouTube Unlisted, Google Drive Viewer, Cloudflare Stream और HTTPS MP4/WebM supported हैं। Paid lessons यहाँ न डालें।</p></div>
        <div className="grid gap-3 xl:grid-cols-2">{[{id:'all-courses',title:'HOMEPAGE FREE PRACTICAL PREVIEW · VIDEO 1 / ALL COURSES PASS'},{id:'mobile-security',title:'HOMEPAGE FREE PRACTICAL PREVIEW · VIDEO 2 / MOBILE SECURITY'}].map(course=>{const key='academy.intro.'+course.id;const value=valueFor(key);const valid=(()=>{try{const u=new URL(value.videoUrl||'');if(u.protocol!=='https:')return false;const host=u.hostname.toLowerCase().replace(/^www[.]/,'');if(['youtube.com','m.youtube.com','music.youtube.com','youtu.be'].includes(host)){const parts=u.pathname.split('/').filter(Boolean);const id=host==='youtu.be'?parts[0]:u.pathname==='/watch'?u.searchParams.get('v'):['embed','shorts','live'].includes(parts[0])?parts[1]:'';return /^[A-Za-z0-9_-]{11}$/.test(id||'');}if(host==='drive.google.com'){const id=u.pathname.match(/^[/]file[/]d[/]([A-Za-z0-9_-]{10,200})(?:[/]|$)/)?.[1]||(['/open','/uc'].includes(u.pathname)?u.searchParams.get('id')||'':'');return /^[A-Za-z0-9_-]{10,200}$/.test(id);}if(host==='iframe.videodelivery.net'){const id=u.pathname.split('/').filter(Boolean)[0]||'';return /^[a-f0-9]{32}$/i.test(id)&&u.pathname==='/'+id;}return /[.](mp4|webm)([?]|$)/i.test(u.pathname+u.search);}catch{return false;}})();return <article key={course.id} className="space-y-2 rounded-xl border border-slate-700 bg-slate-950 p-3"><p className="text-xs font-bold text-white">{course.title}</p><input className={field} value={value.title||''} onChange={e=>update(key,{title:e.target.value})} placeholder="Video title (optional)"/><textarea className={field+' min-h-16'} value={value.description||''} onChange={e=>update(key,{description:e.target.value})} placeholder="Short description (optional)"/><input className={field} type="url" value={value.videoUrl||''} onChange={e=>update(key,{videoUrl:e.target.value})} placeholder="YouTube Unlisted / Google Drive / Cloudflare Stream URL"/><div className="grid gap-2 sm:grid-cols-[1fr_120px]"><div className="space-y-1"><input className={field} value={value.imageUrl||''} onChange={e=>update(key,{imageUrl:e.target.value})} placeholder="Thumbnail image URL (optional)"/><AdminImagePicker label="Upload thumbnail · JPG / PNG / WebP" disabled={Boolean(busyKey)} onSelect={file=>void upload(key,file)} className="block w-full rounded-lg border border-cyan-700 bg-slate-900 p-2 text-center text-[10px] font-bold text-cyan-200 disabled:opacity-50"/></div><ImageAssetPreview src={localPreviews[key] || value.imageUrl || assets[key]?.published?.imageUrl || ''} alt="Intro thumbnail preview" emptyLabel="Thumbnail preview · original aspect ratio will be preserved"/></div><p className="text-[10px] text-slate-500">Public free preview · YouTube Unlisted, Google Drive Viewer link, Cloudflare Stream iframe URL या HTTPS MP4/WebM. Paid lesson URLs यहाँ न डालें।</p><div className="flex flex-wrap gap-2"><button type="button" disabled={Boolean(busyKey)||!valid} onClick={()=>save(key,'draft')} className="rounded-md bg-blue-700 px-3 py-1.5 text-[10px] font-bold text-white disabled:opacity-40">Save Intro Draft</button><button type="button" disabled={Boolean(busyKey)||!valid} onClick={()=>save(key,'publish')} className="rounded-md bg-emerald-700 px-3 py-1.5 text-[10px] font-bold text-white disabled:opacity-40">Publish Intro</button>{assets[key]?.published?.videoUrl&&<span className="self-center text-[10px] text-emerald-300">Published intro set</span>}</div></article>})}</div>
        <div className="flex flex-wrap gap-2"><button type="button" onClick={()=>openWebsitePreview()} className="rounded-lg border border-amber-400 px-4 py-2 text-[10px] font-bold text-amber-200">Preview on Website ↗</button></div>
      </div>
    </details>

    <details id="media-manager-academy-course-content" className="rounded-xl border border-violet-800 bg-slate-950/60 p-3">
      <summary className="cursor-pointer text-xs font-extrabold text-violet-200">Learn and Earn · All Course Complete Pass Content Manager</summary>
      <div className="mt-4 space-y-3">
        {(() => {
          const key='academy.course-content';
          const stored=valueFor(key);
          const course={id:'all-courses',title:'All Courses Pass – Complete Academy',subtitle:'One payment for every course in the Academy',description:'Get access to all currently available Academy courses in one package, including their published lessons and future additions.',topics:['YouTube Channel Creation and Monetization','YouTube Video Creation and YouTube SEO','KineMaster and CapCut Video Editing','AI Website, App and Software Development','Website and Application Development Combos','Mobile Security and Data Recovery','WhatsApp Security and Digital Business Skills'],level:'Complete Access'};
          const item=stored.courses?.['all-courses']||{};
          const patch=(changes:any)=>update(key,{courses:{...(stored.courses||{}),['all-courses']:{...(stored.courses?.['all-courses']||{}),...changes}}});
          const lines=(value:any)=>Array.isArray(value)?value.join('\n'):'';
          const parse=(value:string)=>value.split('\n').map(line=>line.trim()).filter(Boolean);
          const imageKey='academy:all-courses';
          const image=valueFor(imageKey).imageUrl||assets[imageKey]?.published?.imageUrl||'';
          return <article className="space-y-3 rounded-xl border border-slate-700 bg-slate-950 p-3">
            <h4 className="text-xs font-black text-white">ALL COURSE COMPLETE PASS</h4>
            <input className={field} value={item.title||''} onChange={e=>patch({title:e.target.value})} placeholder={'English title · default: '+course.title}/>
            <input className={field} value={item.hindiTitle||''} onChange={e=>patch({hindiTitle:e.target.value})} placeholder="Hindi title (optional; blank keeps existing)"/>
            <input className={field} value={item.subtitle||''} onChange={e=>patch({subtitle:e.target.value})} placeholder={'English subtitle · default: '+course.subtitle}/>
            <input className={field} value={item.hindiSubtitle||''} onChange={e=>patch({hindiSubtitle:e.target.value})} placeholder="Hindi subtitle (optional)"/>
            <textarea className={field+' min-h-20'} value={item.description||''} onChange={e=>patch({description:e.target.value})} placeholder="English description"/>
            <textarea className={field+' min-h-20'} value={item.hindiDescription||''} onChange={e=>patch({hindiDescription:e.target.value})} placeholder="Hindi description (optional)"/>
            <div className="grid gap-2 sm:grid-cols-2"><label className="space-y-1"><span className="text-[9px] font-bold text-violet-200">Topics / Tags · English (one per line)</span><textarea className={field+' min-h-24'} value={lines(item.topics)} onChange={e=>patch({topics:parse(e.target.value)})} placeholder={lines(course.topics)}/></label><label className="space-y-1"><span className="text-[9px] font-bold text-violet-200">Topics / Tags · Hindi (one per line)</span><textarea className={field+' min-h-24'} value={lines(item.hindiTopics)} onChange={e=>patch({hindiTopics:parse(e.target.value)})} placeholder="हिंदी टॉपिक एक-एक लाइन में"/></label></div>
            <input className={field} value={item.level||''} onChange={e=>patch({level:e.target.value})} placeholder={'Course level · default: '+course.level}/>
            <div className="grid gap-2 sm:grid-cols-[1fr_180px]"><div className="space-y-1"><input className={field} value={image} readOnly placeholder="Course thumbnail not set"/><AdminImagePicker label="Upload course thumbnail · JPG / PNG / WebP" disabled={Boolean(busyKey)} onSelect={file=>void upload(imageKey,file)} className="block w-full rounded-lg border border-violet-700 bg-slate-900 p-2 text-center text-[10px] font-bold text-violet-200 disabled:opacity-50"/><button type="button" disabled={Boolean(busyKey)||!image} onClick={()=>save(imageKey,'draft')} className="rounded-md bg-blue-700 px-3 py-1.5 text-[10px] font-bold text-white disabled:opacity-40">Save Thumbnail Preview</button></div><ImageAssetPreview src={localPreviews[imageKey]||image} alt="All Course Complete Pass thumbnail preview" emptyLabel="Thumbnail · original aspect ratio will be preserved"/></div>
          </article>;
        })()}
        <div className="flex flex-wrap gap-2"><button type="button" disabled={Boolean(busyKey)} onClick={()=>save('academy.course-content','draft')} className="rounded-lg bg-blue-700 px-4 py-2 text-[10px] font-bold text-white disabled:opacity-50">Save Course Content Preview</button><button type="button" disabled={Boolean(busyKey)} onClick={()=>save('academy.course-content','publish')} className="rounded-lg bg-emerald-700 px-4 py-2 text-[10px] font-bold text-white disabled:opacity-50">Publish Course Content</button><button type="button" onClick={()=>openWebsitePreview()} className="rounded-lg border border-amber-400 px-4 py-2 text-[10px] font-bold text-amber-200">Preview on Website ↗</button></div>
        <p className="text-[10px] leading-5 text-slate-500">यहाँ केवल All Course Complete Pass का content और thumbnail बदलता है। Course ID, कीमत, Cashfree checkout, purchase records और access rules अलग और unchanged रहते हैं।</p>
      </div>
    </details>
    <details id="media-manager-video-thumbnails" className="rounded-xl border border-slate-700 bg-slate-950/60 p-3"><summary className="cursor-pointer text-xs font-extrabold text-slate-200">Video Thumbnail & Title Editor ({videos.length}) · खोलें</summary><div className="mt-4">
    <section className="space-y-3"><h3 className="text-sm font-bold text-white">Video Thumbnail & Title Editor ({videos.length})</h3><div className="grid gap-3 xl:grid-cols-2">{videos.map(video=>{const value=videoValue(video);return <article key={video.id} className="grid grid-cols-[minmax(150px,190px)_minmax(0,1fr)] gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3"><div className="min-w-0"><div className="aspect-video overflow-hidden rounded-lg border border-slate-700 bg-slate-900"><img src={value.imageUrl||video.thumbnailUrl||video.thumbnail_url||''} alt={video.title} className="h-full w-full object-cover"/></div><p className="mt-1 text-[9px] text-slate-500">वीडियो थंबनेल · 16:9</p></div><div className="min-w-0 space-y-2"><p className="text-xs font-bold text-white">{video.title}</p><p className="text-[10px] text-slate-400">Video Learning Center / Latest Videos · {video.id}</p><button type="button" disabled={Boolean(busyKey)} onClick={()=>setEditingKey(editingKey==='video:'+video.id?'':'video:'+video.id)} className={`rounded-md border px-2.5 py-1.5 text-[10px] font-bold transition-colors ${editingKey==='video:'+video.id?'border-amber-300 bg-amber-400 text-slate-950 ring-2 ring-amber-200':'border-slate-600 bg-slate-800 text-white hover:border-amber-300'}`}>{editingKey==='video:'+video.id?'✓ एडिटिंग चालू · बंद करें':'✎ Edit / फोटो बदलें'}</button>{editingKey==='video:'+video.id&&<div className="w-full space-y-2 rounded-lg border border-amber-400/70 bg-amber-950/30 p-3"><p className="text-xs font-extrabold text-amber-200">वीडियो का नाम और फोटो बदलें</p><input className={field} value={value.title??video.title} onChange={e=>update('video:'+video.id,{title:e.target.value})} placeholder="Video title"/><input className={field} value={value.hindiTitle??video.hindiTitle??''} onChange={e=>update('video:'+video.id,{hindiTitle:e.target.value})} placeholder="Hindi title (optional)"/><label className="block space-y-1"><span className="text-[10px] font-bold text-amber-100">Thumbnail Image URL (वैकल्पिक)</span><input className={field} type="url" value={value.imageUrl??''} onChange={e=>update('video:'+video.id,{imageUrl:e.target.value})} placeholder="https://... (direct JPG / PNG / WebP image URL)"/></label><label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-amber-300 bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-md hover:bg-amber-300">📁 फोटो अपलोड करें<input type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(busyKey)} onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value='';void upload('video:'+video.id,file);}} className="sr-only"/></label><p className="text-[10px] text-amber-100/80">JPG, PNG या WebP · अधिकतम 5 MB</p></div>}<div className="flex flex-wrap gap-2"><button disabled={Boolean(busyKey)} onClick={()=>saveVideo(video,'draft')} className={`rounded-md px-2.5 py-1.5 text-[10px] font-bold text-white ${busyKey==='video:'+video.id?'bg-blue-950 ring-2 ring-blue-400':savedActions['video:'+video.id]==='draft'?'bg-blue-500 ring-2 ring-blue-300':'bg-blue-700'}`}>{busyKey==='video:'+video.id?'Saving…':savedActions['video:'+video.id]==='draft'?'✓ Preview Saved':'Save Preview'}</button><button disabled={Boolean(busyKey)} onClick={()=>saveVideo(video,'publish')} className={`rounded-md px-2.5 py-1.5 text-[10px] font-bold text-white ${busyKey==='video:'+video.id?'bg-emerald-950 ring-2 ring-emerald-400':savedActions['video:'+video.id]==='publish'?'bg-emerald-500 ring-2 ring-emerald-300':'bg-emerald-700'}`}>{busyKey==='video:'+video.id?'Saving…':savedActions['video:'+video.id]==='publish'?'✓ Live Published':'Go Live'}</button><button type="button" onClick={()=>openWebsitePreview()} className="rounded-md border border-amber-400 bg-amber-950/60 px-2.5 py-1.5 text-[10px] font-bold text-amber-200">Preview on Website ↗</button></div></div></article>})}</div></section>
    </div></details>
    <p className="text-[10px] leading-5 text-slate-500">Premium Guides: one 1:1 shared DP plus 31 individual 16:9 guide thumbnails. Each guide thumbnail is reused on its directory card and inside the guide. Save Preview stages drafts; Go Live publishes only the selected media item. Existing Video Learning Center prices, Stream IDs, purchases and Digital Seva media remain unchanged.</p>
    <p className="text-[10px] leading-5 text-slate-500">Images JPG/PNG/WebP, max 5 MB. Video title/thumbnail updates are staged separately from the existing paid-video catalog and never change price, Stream UID, purchase access or payment records.</p>
    </div>
  </div>;
};

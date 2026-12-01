import React, { useEffect, useMemo, useState } from 'react';
import { CONFIRMED_TOOLS } from '../../data/toolsData';
import { GOVERNMENT_SERVICES } from '../../data/servicesData';
import { GOVERNMENT_SCHEMES } from '../../data/schemesData';
import { getToolPreviewImage } from '../../data/toolPreviewImages';
import { LATEST_VIDEOS } from '../../data/videosData';
import { ACADEMY_COURSES } from '../academy/AcademyExperience';

type Asset = { key: string; title: string; location: string; category: string; current: string; aspect: string };
type Value = { imageUrl?: string; title?: string; hindiTitle?: string; description?: string; hindiDescription?: string; videoUrl?: string; coursePrices?: Record<string, number | null>; comboPrices?: Record<string, number | null>; allCoursesPrice?: number | null };
const SERVICES: Record<string,string> = { 'aadhaar-services':'Aadhaar Services','pan-card-services':'PAN Card Services','voter-services':'Voter ID Services','parivahan-services':'Driving Licence Services','passport-seva':'Passport Seva','edistrict-certificates':'eDistrict Certificates' };
const SCHEMES: Record<string,string> = { 'pm-kisan':'PM-Kisan','ayushman-bharat':'Ayushman Bharat','pm-awas-yojana':'PM Awas Yojana','pm-vishwakarma':'PM Vishwakarma','e-shram-card':'e-Shram','sukanya-samriddhi':'Sukanya Samriddhi' };
const field = 'block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white';
const PlacementPreview: React.FC<{ item: Asset; image: string }> = ({ item, image }) => {
  const logo = <div className="flex min-w-0 items-center gap-2">{image && <img src={image} alt="Selected brand symbol" className="h-7 w-7 shrink-0 object-contain" />}<span className="whitespace-nowrap text-sm font-black tracking-wide text-white">TANSHU <span className="text-blue-400">ONLINE</span></span></div>;
  if (item.key === 'brand.footer-logo') return <div className="overflow-hidden rounded-lg border border-slate-700 bg-slate-950 text-slate-300 shadow-inner"><div className="grid gap-4 p-4 sm:grid-cols-2"><div className="space-y-2"><div className="flex items-center gap-3">{logo}<span className="text-[8px] text-slate-500">Digital Public Services &amp; Training</span></div><p className="text-[9px] leading-4 text-slate-400">India’s digital public utilities portal and cyber cafe toolkit for photo cropping, ID printing, and public information.</p><p className="text-[9px] text-slate-400">✉ Contact: tanshuonline@gmail.com</p></div><div className="grid grid-cols-2 gap-3 text-[9px]"><div><strong className="text-white">Portal Directory</strong><p className="mt-2 leading-5">Home<br/>All Tools<br/>Government Services<br/>Government Schemes</p></div><div><strong className="text-white">Featured Utilities</strong><p className="mt-2 leading-5">Passport Photo Maker<br/>PDF to PVC Card<br/>ID Card Print Layout</p></div></div></div><div className="border-t border-slate-800 px-4 py-2 text-[9px] text-slate-500">WEBSITE FOOTER · BOTTOM OF PAGE</div></div>;
  if (item.key === 'brand.header' || item.key === 'brand.footer' || item.key === 'brand.digital-seva') return <div className="overflow-hidden rounded-lg border border-slate-300 bg-white"><div className="flex items-center gap-3 bg-[#0A1324] p-3 text-white"><div className="h-9 w-9 overflow-hidden rounded-full border-2 border-blue-500 bg-slate-700">{image && <img src={image} alt="" className="h-full w-full object-cover"/>}</div><div><p className="text-[10px] font-bold">{item.key==='brand.header'?'Header profile photo':item.key==='brand.footer'?'Footer profile photo':'Digital Seva Center'}</p><p className="text-[8px] text-slate-400">{item.location}</p></div></div></div>;
  if (item.key === 'homepage.hero') return <div className="overflow-hidden rounded-lg border border-slate-300 bg-[#050914] text-white"><div className="grid items-center gap-3 p-4 sm:grid-cols-[1fr_1fr]"><div><span className="text-[8px] font-bold uppercase tracking-widest text-cyan-300">All-in-one digital workspace</span><h4 className="mt-2 text-sm font-black leading-tight">Your Digital World,<br/><span className="text-cyan-400">All in One Place.</span></h4><p className="mt-2 text-[9px] leading-4 text-slate-300">Discover smart digital tools, useful public services, and clear citizen guides.</p><span className="mt-2 inline-block rounded bg-cyan-600 px-2 py-1 text-[8px] font-bold">Explore Tools</span></div><div className="overflow-hidden rounded-lg border border-white/20 bg-slate-800">{image && <img src={image} alt="" className="aspect-video w-full object-cover"/>}</div></div><div className="border-t border-slate-700 px-4 py-2 text-[9px] text-slate-400">HOMEPAGE · MAIN HERO BANNER</div></div>;
  if (item.key === 'about.story') return <div className="overflow-hidden rounded-lg border border-slate-300 bg-white text-slate-800"><div className="grid items-center gap-3 p-4 sm:grid-cols-2"><div><span className="text-[8px] font-bold uppercase text-blue-700">About TANSHU ONLINE</span><h4 className="mt-2 text-sm font-extrabold leading-tight">Built for India’s Digital Kiosks, Cyber Cafes &amp; Every Citizen.</h4><p className="mt-2 text-[9px] leading-4 text-slate-500">Every day, citizens visit CSCs and cyber cafes for digital services and document printing.</p></div><div className="overflow-hidden rounded-lg bg-slate-100">{image && <img src={image} alt="" className="aspect-[4/3] w-full object-cover"/>}</div></div><div className="border-t border-slate-200 px-4 py-2 text-[9px] text-slate-500">HOMEPAGE · ABOUT SECTION · RIGHT-SIDE IMAGE</div></div>;
  return <div className="overflow-hidden rounded-lg border border-slate-300 bg-white text-slate-800"><div className="flex items-center gap-3 p-3"><div className="w-24 shrink-0 overflow-hidden rounded bg-slate-100">{image && <img src={image} alt="" className="aspect-[4/3] w-full object-cover"/>}</div><div className="min-w-0"><p className="text-[10px] font-bold">{item.title}</p><p className="mt-1 text-[9px] text-slate-500">{item.location}</p><p className="mt-1 text-[8px] font-semibold text-blue-700">{item.category} · IMAGE SLOT</p></div></div></div>;
};

export const MediaStudio: React.FC = () => {
  const [assets, setAssets] = useState<Record<string, any>>({});
  const [videos, setVideos] = useState<any[]>([]);
  const [homepageSections, setHomepageSections] = useState<any[]>([]);
  const [busyKey, setBusyKey] = useState('');
  const [uploadStatus, setUploadStatus] = useState<Record<string, string>>({});
  const [localPreviews, setLocalPreviews] = useState<Record<string, string>>({});
  const [savedActions, setSavedActions] = useState<Record<string, 'draft' | 'publish' | ''>>({});
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [values, setValues] = useState<Record<string, Value>>({});
  const [editingKey, setEditingKey] = useState('');
  const load = async () => {
    const [mediaResponse, videoResponse, homepageResponse] = await Promise.all([
      fetch('/api/site-media', { credentials: 'include', cache: 'no-store' }),
      fetch('/api/admin/videos', { credentials: 'include', cache: 'no-store' }),
      fetch('/api/homepage-content', { credentials: 'include', cache: 'no-store' })
    ]);
    const mediaData = await mediaResponse.json();
    if (!mediaResponse.ok || !mediaData.success) throw new Error(mediaData.error || 'Media list could not load.');
    setAssets(mediaData.assets || {});
    const videoData = await videoResponse.json();
    if (videoResponse.ok && videoData.success) { const records = Array.isArray(videoData.videos) ? videoData.videos : []; for (const item of LATEST_VIDEOS) if (!records.some((record:any) => record.id === item.id)) records.push(item); setVideos(records); }
    const homepageData = await homepageResponse.json();
    if (homepageResponse.ok && homepageData.success) setHomepageSections(Array.isArray(homepageData.draft?.sections) ? homepageData.draft.sections : []);
  };
  useEffect(() => { load().catch(e => setStatus(e.message || 'Media list could not load.')); }, []);
  const catalog: Asset[] = useMemo(() => {
    const base: Asset[] = [
      { key:'brand.header', title:'Header Profile Photo', location:'Top sticky header · circular profile', category:'Logos', current:'/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg', aspect:'1:1' },
      { key:'brand.footer', title:'Footer Profile Photo', location:'Website footer · circular profile', category:'Logos', current:'/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg', aspect:'1:1' },
      { key:'brand.footer-logo', title:'Footer Brand Logo', location:'Website footer · wordmark area', category:'Logos', current:'', aspect:'3:1' },
      { key:'brand.digital-seva', title:'Digital Seva Center Profile', location:'Homepage · Digital Seva entry card', category:'Logos', current:'/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg', aspect:'1:1' },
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
      { key:'academy.presenter', title:'सीखो और कमाओ · Main Presenter Image', location:'Homepage Academy banners · Academy page hero', category:'Academy', current:'/images/academy-presenters.jpg', aspect:'16:9' }
    ];
    for (const course of ACADEMY_COURSES) base.push({ key:'academy:'+course.id, title:course.title+' · Course Thumbnail', location:'सीखो और कमाओ · '+course.category+' · '+course.id, category:'Academy', current:'', aspect:'16:9' });
    for (const section of homepageSections) base.push({ key:'section:'+section.id, title:section.title || 'Homepage Custom Section', location:'Homepage · Custom Homepage Sections · '+section.id, category:'Homepage', current:section.image || '', aspect:'16:9' });
    for (const tool of CONFIRMED_TOOLS) base.push({ key:'tool:'+tool.id, title:tool.name, location:'Ready-to-Use / Featured / All Tools · tool card thumbnail', category:'Tools', current:getToolPreviewImage(tool.id,tool.name,tool.categoryLabel), aspect:'4:3' });
    for (const service of GOVERNMENT_SERVICES.filter(item => SERVICES[item.id])) base.push({ key:'service:'+service.id, title:SERVICES[service.id], location:'Government Services / Browse by Category · service card', category:'Government Services', current:({ 'aadhaar-services':'/assets/images/srv_aadhaar_card_1793213335581.jpg','pan-card-services':'/assets/images/srv_pan_card_1793213337829.jpg','voter-services':'/assets/images/srv_voter_id_evm_1793213338449.jpg','parivahan-services':'/assets/images/srv_driving_license_1793213339233.jpg','passport-seva':'/assets/images/srv_passport_travel_1793213340053.jpg','edistrict-certificates':'/assets/images/srv_edistrict_portal_1793213339753.jpg' } as Record<string,string>)[service.id], aspect:'4:3' });
    for (const scheme of GOVERNMENT_SCHEMES.filter(item => SCHEMES[item.id])) base.push({ key:'scheme:'+scheme.id, title:SCHEMES[scheme.id], location:'Government Schemes / Browse by Category · scheme card', category:'Government Schemes', current:({ 'pm-kisan':'/assets/images/scheme_pm_kisan_1793213628614.jpg','ayushman-bharat':'/assets/images/scheme_ayushman_bharat_1793213629585.jpg','pm-awas-yojana':'/assets/images/scheme_pm_awas_1793213630372.jpg','pm-vishwakarma':'/assets/images/scheme_pm_vishwakarma_1793213630511.jpg','e-shram-card':'/assets/images/scheme_eshram_worker_1793213631564.jpg','sukanya-samriddhi':'/assets/images/scheme_sukanya_samriddhi_1793213631693.jpg' } as Record<string,string>)[scheme.id], aspect:'4:3' });
    return base;
  }, [homepageSections]);
  const filtered = catalog.filter(item => (category === 'all' || item.category === category) && (item.title+' '+item.location+' '+item.key+' '+item.category).toLowerCase().includes(query.trim().toLowerCase()));
  const valueFor = (key:string): Value => values[key] || assets[key]?.draft || assets[key]?.published || {};
  const imageFor = (item:Asset) => localPreviews[item.key] || valueFor(item.key).imageUrl || assets[item.key]?.published?.imageUrl || item.current;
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
    if (!value.imageUrl && !value.title && !value.hindiTitle && !value.videoUrl && !value.coursePrices && !value.comboPrices && value.allCoursesPrice == null) { setStatus('पहले कोई बदलाव करें।'); return; }
    setBusyKey(key); setSavedActions(prev => ({ ...prev, [key]: '' })); setStatus(action==='publish'?'Live प्रकाशित हो रहा है…':'Preview draft सेव हो रहा है…');
    try {
      const response = await fetch('/api/site-media',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,value,action})});
      const data=await response.json(); if(!response.ok||!data.success) throw new Error(data.error||'Save failed.');
      await load(); setSavedActions(prev => ({ ...prev, [key]: action })); setStatus(action==='publish'?'✓ यह media item Live प्रकाशित हो गया।':'✓ यह बदलाव Preview draft में सेव हो गया।');
    } catch(e) { setStatus(e instanceof Error?e.message:'Save failed.'); }
    finally { setBusyKey(''); }
  };
  const update = (key:string, patch:Partial<Value>) => { setSavedActions(prev => ({ ...prev, [key]: '' })); setValues(prev=>({...prev,[key]:{...valueFor(key),...patch}})); };
  const openWebsitePreview = async () => {
    const previewWindow = window.open('about:blank', '_blank');
    if (!previewWindow) { setStatus('Preview tab browser ने block कर दिया। Pop-ups allow करके फिर कोशिश करें।'); return; }
    previewWindow.opener = null;
    setStatus('सुरक्षित Preview लिंक तैयार हो रहा है…');
    try {
      const response = await fetch('/api/site-media', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'preview-token' }) });
      const data = await response.json();
      if (!response.ok || !data.success || typeof data.previewToken !== 'string') throw new Error(data.error || 'Preview authorization failed.');
      previewWindow.location.href = new URL('/?mediaPreview=1&previewToken=' + encodeURIComponent(data.previewToken), window.location.origin).toString();
      setStatus('Preview लिंक तैयार है। इसमें सेव किया हुआ Draft दिखेगा।');
    } catch (error) {
      previewWindow.close();
      setStatus(error instanceof Error ? error.message : 'Preview link could not be created.');
    }
  };
  const videoValue = (video:any):Value => valueFor('video:'+video.id);
  const saveVideo = async (video:any, action:'draft'|'publish') => {
    await save('video:'+video.id,action);
  };
  return <div className="space-y-5">
    <header><h2 className="text-xl font-extrabold text-white">Media Studio</h2><p className="mt-1 text-xs text-slate-400">YouTube Studio की तरह हर मीडिया आइटम की जगह पहचानें, एडिट करें और पहले Preview draft सेव करें।</p></header>
    <div className="flex flex-wrap gap-2"><input className={field+' max-w-sm'} value={query} onChange={e=>setQuery(e.target.value)} placeholder="जगह का नाम खोजें: Header, Footer, Hero, Tool, Service…"/><select className={field+' max-w-[220px]'} value={category} onChange={e=>setCategory(e.target.value)}><option value="all">सभी मीडिया</option>{['Logos','Homepage','Academy','Tools','Government Services','Government Schemes'].map(c=><option key={c}>{c}</option>)}</select></div>
    {status && <p role="status" className="rounded-lg border border-cyan-900 bg-cyan-950/40 p-3 text-xs text-cyan-200">{status}</p>}
    <section className="space-y-4 rounded-2xl border border-violet-700/60 bg-violet-950/20 p-4">
      <div><h3 className="text-sm font-extrabold text-white">Academy · Course Pricing Draft</h3><p className="mt-1 text-[11px] leading-5 text-slate-300">हर कोर्स, Combo और All Courses Pass की कीमत यहाँ एडिट करके पहले Draft में सेव करें। सभी कीमतें खाली रखी गई हैं—कोई प्रस्तावित कीमत अपने-आप लागू नहीं होगी। Checkout अभी बंद रहेगा।</p></div>
      {(() => {
        const priceValue = valueFor('academy.pricing');
        const coursePrices = priceValue.coursePrices || {};
        const comboPrices = priceValue.comboPrices || {};
        const combos = [
          {id:'youtube-pack',name:'YouTube Creator Pack'},
          {id:'editing-pack',name:'KineMaster + CapCut Combo Pack'},
          {id:'ai-pack',name:'AI Developer Pack'},
          {id:'web-pack',name:'Web Developer Pack'},
          {id:'mobile-pack',name:'Mobile Safety Pack'}
        ];
        const setCoursePrice = (id:string, raw:string) => update('academy.pricing',{coursePrices:{...coursePrices,[id]:raw===''?null:Math.max(0,Math.floor(Number(raw)||0))}});
        const setComboPrice = (id:string, raw:string) => update('academy.pricing',{comboPrices:{...comboPrices,[id]:raw===''?null:Math.max(0,Math.floor(Number(raw)||0))}});
        return <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{ACADEMY_COURSES.map(course=><label key={course.id} className="space-y-1 rounded-lg border border-slate-700 bg-slate-950 p-3"><span className="block text-[11px] font-bold text-slate-200">{course.title}</span><span className="block text-[9px] text-slate-500">Single Course · INR</span><input className={field} type="number" min="1" step="1" placeholder="कीमत दर्ज करें" value={coursePrices[course.id] ?? ''} onChange={e=>setCoursePrice(course.id,e.target.value)}/></label>)}</div>
          <div><h4 className="mb-2 text-xs font-extrabold text-violet-200">Combo Course Prices</h4><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{combos.map(combo=><label key={combo.id} className="space-y-1 rounded-lg border border-violet-800 bg-slate-950 p-3"><span className="block text-[11px] font-bold text-slate-200">{combo.name}</span><span className="block text-[9px] text-slate-500">One-time Combo · INR</span><input className={field} type="number" min="1" step="1" placeholder="कीमत दर्ज करें" value={comboPrices[combo.id] ?? ''} onChange={e=>setComboPrice(combo.id,e.target.value)}/></label>)}</div></div>
          <label className="block max-w-md space-y-1 rounded-lg border border-amber-700 bg-slate-950 p-3"><span className="block text-xs font-extrabold text-amber-200">All Courses Pass · INR</span><input className={field} type="number" min="1" step="1" placeholder="पूरी Academy की कीमत दर्ज करें" value={priceValue.allCoursesPrice ?? ''} onChange={e=>update('academy.pricing',{allCoursesPrice:e.target.value===''?null:Math.max(0,Math.floor(Number(e.target.value)||0))})}/></label>
          <div className="flex flex-wrap items-center gap-2"><button type="button" disabled={Boolean(busyKey)} onClick={()=>save('academy.pricing','draft')} className="rounded-lg bg-blue-700 px-4 py-2 text-[11px] font-bold text-white disabled:opacity-50">Save Pricing Draft</button><button type="button" disabled={Boolean(busyKey)} onClick={()=>save('academy.pricing','publish')} className="rounded-lg bg-emerald-700 px-4 py-2 text-[11px] font-bold text-white disabled:opacity-50">Publish Price List</button><span className="text-[10px] text-amber-200">ध्यान दें: Publish करने पर भी Checkout तब तक बंद रहेगा जब तक सुरक्षित भुगतान/एक्सेस सिस्टम तैयार और अनुमोदित न हो।</span></div>
        </div>;
      })()}
    </section>
    <section className="space-y-3"><h3 className="text-sm font-bold text-white">Website Images, Logos & Academy Course Thumbnails ({filtered.length})</h3><div className="grid gap-3 xl:grid-cols-2">{filtered.map(item=>{const value=valueFor(item.key);const image=imageFor(item);const pending=Boolean(assets[item.key]?.draft?.imageUrl && assets[item.key]?.draft?.imageUrl!==assets[item.key]?.published?.imageUrl);return <article key={item.key} className="grid grid-cols-[minmax(150px,190px)_minmax(0,1fr)] items-start gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3"><div className="min-w-0"><p className="mb-1 text-[9px] font-semibold text-cyan-300">वेबसाइट पर असली जगह</p><div className="aspect-video w-full overflow-hidden rounded-lg border border-slate-700 bg-slate-900"><div className="h-[139%] w-[139%] origin-top-left scale-[0.72]"><PlacementPreview item={item} image={image || item.current || ''} /></div></div><p className="mt-1 truncate text-[9px] text-slate-500">{item.aspect} · छोटा लाइव-लेआउट प्रीव्यू</p></div><div className="min-w-0 space-y-2"><div><p className="text-xs font-bold text-white">{item.title}</p><p className="text-[10px] leading-4 text-slate-400">{item.location}</p><p className="text-[10px] text-slate-500">{item.category} · {item.key}</p></div><div className="flex flex-wrap gap-2"><button type="button" disabled={Boolean(busyKey)} onClick={()=>setEditingKey(editingKey===item.key?'':item.key)} className={`rounded-md border px-2.5 py-1.5 text-[10px] font-bold transition-colors ${editingKey===item.key?'border-amber-300 bg-amber-400 text-slate-950 ring-2 ring-amber-200':'border-slate-600 bg-slate-800 text-white hover:border-amber-300'}`}>{editingKey===item.key?'✓ एडिटिंग चालू · बंद करें':'✎ Edit / फोटो बदलें'}</button></div>{editingKey===item.key&&<div className="rounded-lg border border-amber-400/70 bg-amber-950/30 p-3">{item.key.startsWith('showcase.') && !item.key.endsWith('.poster') && <div className="mb-3 space-y-2"><p className="text-xs font-extrabold text-amber-200">सर्विस का टेक्स्ट एडिट करें</p><input className={field} value={value.title ?? ''} onChange={e=>update(item.key,{title:e.target.value})} placeholder="Service title (English)"/><input className={field} value={value.hindiTitle ?? ''} onChange={e=>update(item.key,{hindiTitle:e.target.value})} placeholder="सर्विस का नाम (Hindi)"/><textarea className={field} rows={2} value={value.description ?? ''} onChange={e=>update(item.key,{description:e.target.value})} placeholder="Service description (English)"/><textarea className={field} rows={2} value={value.hindiDescription ?? ''} onChange={e=>update(item.key,{hindiDescription:e.target.value})} placeholder="सर्विस विवरण (Hindi)"/></div>}<p className="mb-2 text-xs font-extrabold text-amber-200">नई फोटो अपलोड करें</p><label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-amber-300 bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-md transition hover:bg-amber-300">📁 फोटो चुनें<input type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(busyKey)} onChange={e=>{const file=e.target.files?.[0]; e.currentTarget.value=''; void upload(item.key,file);}} className="sr-only"/></label><p className="mt-2 text-[10px] text-amber-100/80">JPG, PNG या WebP · अधिकतम 5 MB</p>{uploadStatus[item.key] && <p role="status" className={`mt-2 rounded-md border p-2 text-[10px] leading-4 ${uploadStatus[item.key].startsWith('✓')?'border-emerald-700 bg-emerald-950/50 text-emerald-200':uploadStatus[item.key].startsWith('अपलोड नहीं हुई')?'border-red-700 bg-red-950/50 text-red-200':'border-amber-700 bg-amber-950/50 text-amber-100'}`}>{uploadStatus[item.key]}</p>}{imageFor(item) && <div className="mt-3 rounded-lg border border-cyan-400/70 bg-slate-950 p-2"><p className="mb-2 text-[10px] font-bold text-cyan-200">अभी चुनी गई फोटो · सेव करने से पहले Preview</p><div className="flex items-center gap-3"><img src={imageFor(item)} alt="Selected replacement preview" className={item.aspect==='1:1'?'h-14 w-14 shrink-0 rounded-full object-cover':'h-14 w-24 shrink-0 rounded object-contain'}/><span className="text-[10px] leading-4 text-slate-300">यह फोटो ऊपर वेबसाइट के नमूना स्थान में दिखाई देनी चाहिए। सही दिखने पर ही Save Preview दबाएँ।</span></div></div>}</div>}<div className="flex flex-wrap gap-2"><button disabled={Boolean(busyKey)||!value.imageUrl} onClick={()=>save(item.key,'draft')} className={`rounded-md px-2.5 py-1.5 text-[10px] font-bold text-white transition-colors disabled:opacity-40 ${busyKey===item.key?'bg-blue-950 ring-2 ring-blue-400':savedActions[item.key]==='draft'?'bg-blue-500 ring-2 ring-blue-300':'bg-blue-700'}`}>{busyKey===item.key?'Saving…':savedActions[item.key]==='draft'?'✓ Preview Saved':'Save Preview'}</button><button disabled={Boolean(busyKey)||!value.imageUrl} onClick={()=>save(item.key,'publish')} className={`rounded-md px-2.5 py-1.5 text-[10px] font-bold text-white transition-colors disabled:opacity-40 ${busyKey===item.key?'bg-emerald-950 ring-2 ring-emerald-400':savedActions[item.key]==='publish'?'bg-emerald-500 ring-2 ring-emerald-300':'bg-emerald-700'}`}>{busyKey===item.key?'Saving…':savedActions[item.key]==='publish'?'✓ Live Published':'Go Live'}</button><button type="button" onClick={openWebsitePreview} className="rounded-md border border-amber-400 bg-amber-950/60 px-2.5 py-1.5 text-[10px] font-bold text-amber-200 hover:bg-amber-900">Preview on Website ↗</button>{pending&&<span className="self-center text-[10px] text-amber-300">Draft pending</span>}</div></div></article>})}</div></section>
    <section className="space-y-3"><h3 className="text-sm font-bold text-white">Video Thumbnail & Title Editor ({videos.length})</h3><div className="grid gap-3 xl:grid-cols-2">{videos.map(video=>{const value=videoValue(video);return <article key={video.id} className="grid grid-cols-[minmax(150px,190px)_minmax(0,1fr)] gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3"><div className="min-w-0"><div className="aspect-video overflow-hidden rounded-lg border border-slate-700 bg-slate-900"><img src={value.imageUrl||video.thumbnailUrl||video.thumbnail_url||''} alt={video.title} className="h-full w-full object-cover"/></div><p className="mt-1 text-[9px] text-slate-500">वीडियो थंबनेल · 16:9</p></div><div className="min-w-0 space-y-2"><p className="text-xs font-bold text-white">{video.title}</p><p className="text-[10px] text-slate-400">Video Learning Center / Latest Videos · {video.id}</p><button type="button" disabled={Boolean(busyKey)} onClick={()=>setEditingKey(editingKey==='video:'+video.id?'':'video:'+video.id)} className={`rounded-md border px-2.5 py-1.5 text-[10px] font-bold transition-colors ${editingKey==='video:'+video.id?'border-amber-300 bg-amber-400 text-slate-950 ring-2 ring-amber-200':'border-slate-600 bg-slate-800 text-white hover:border-amber-300'}`}>{editingKey==='video:'+video.id?'✓ एडिटिंग चालू · बंद करें':'✎ Edit / फोटो बदलें'}</button>{editingKey==='video:'+video.id&&<div className="w-full space-y-2 rounded-lg border border-amber-400/70 bg-amber-950/30 p-3"><p className="text-xs font-extrabold text-amber-200">वीडियो का नाम और फोटो बदलें</p><input className={field} value={value.title??video.title} onChange={e=>update('video:'+video.id,{title:e.target.value})} placeholder="Video title"/><input className={field} value={value.hindiTitle??video.hindiTitle??''} onChange={e=>update('video:'+video.id,{hindiTitle:e.target.value})} placeholder="Hindi title (optional)"/><label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-amber-300 bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-md hover:bg-amber-300">📁 फोटो चुनें<input type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(busyKey)} onChange={e=>upload('video:'+video.id,e.target.files?.[0])} className="sr-only"/></label><p className="text-[10px] text-amber-100/80">JPG, PNG या WebP · अधिकतम 5 MB</p></div>}<div className="flex flex-wrap gap-2"><button disabled={Boolean(busyKey)} onClick={()=>saveVideo(video,'draft')} className={`rounded-md px-2.5 py-1.5 text-[10px] font-bold text-white ${busyKey==='video:'+video.id?'bg-blue-950 ring-2 ring-blue-400':savedActions['video:'+video.id]==='draft'?'bg-blue-500 ring-2 ring-blue-300':'bg-blue-700'}`}>{busyKey==='video:'+video.id?'Saving…':savedActions['video:'+video.id]==='draft'?'✓ Preview Saved':'Save Preview'}</button><button disabled={Boolean(busyKey)} onClick={()=>saveVideo(video,'publish')} className={`rounded-md px-2.5 py-1.5 text-[10px] font-bold text-white ${busyKey==='video:'+video.id?'bg-emerald-950 ring-2 ring-emerald-400':savedActions['video:'+video.id]==='publish'?'bg-emerald-500 ring-2 ring-emerald-300':'bg-emerald-700'}`}>{busyKey==='video:'+video.id?'Saving…':savedActions['video:'+video.id]==='publish'?'✓ Live Published':'Go Live'}</button><button type="button" onClick={openWebsitePreview} className="rounded-md border border-amber-400 bg-amber-950/60 px-2.5 py-1.5 text-[10px] font-bold text-amber-200">Preview on Website ↗</button></div></div></article>})}</div></section>
    <p className="text-[10px] leading-5 text-slate-500">Images JPG/PNG/WebP, max 5 MB. Video title/thumbnail updates are staged separately from the existing paid-video catalog and never change price, Stream UID, purchase access or payment records.</p>
  </div>;
};

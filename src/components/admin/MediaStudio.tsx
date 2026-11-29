import React, { useEffect, useMemo, useState } from 'react';
import { CONFIRMED_TOOLS } from '../../data/toolsData';
import { GOVERNMENT_SERVICES } from '../../data/servicesData';
import { GOVERNMENT_SCHEMES } from '../../data/schemesData';
import { getToolPreviewImage } from '../../data/toolPreviewImages';
import { LATEST_VIDEOS } from '../../data/videosData';

type Asset = { key: string; title: string; location: string; category: string; current: string; aspect: string };
type Value = { imageUrl?: string; title?: string; hindiTitle?: string };
const SERVICES: Record<string,string> = { 'aadhaar-services':'Aadhaar Services','pan-card-services':'PAN Card Services','voter-services':'Voter ID Services','parivahan-services':'Driving Licence Services','passport-seva':'Passport Seva','edistrict-certificates':'eDistrict Certificates' };
const SCHEMES: Record<string,string> = { 'pm-kisan':'PM-Kisan','ayushman-bharat':'Ayushman Bharat','pm-awas-yojana':'PM Awas Yojana','pm-vishwakarma':'PM Vishwakarma','e-shram-card':'e-Shram','sukanya-samriddhi':'Sukanya Samriddhi' };
const field = 'block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white';
const PlacementPreview: React.FC<{ item: Asset; image: string }> = ({ item, image }) => {
  const frame = 'relative flex h-[92px] w-full items-center justify-center overflow-hidden rounded-lg border border-slate-700 bg-slate-900';
  if (item.key === 'brand.header-logo') return <div className={frame}><div className="absolute inset-x-0 top-0 flex h-7 items-center gap-2 border-b border-slate-700 bg-slate-950 px-2">{image ? <img src={image} alt="" className="h-5 max-w-[76px] object-contain"/> : <span className="text-[8px] text-slate-500">Brand logo area</span>}<span className="ml-auto text-[7px] text-slate-500">MENU</span></div><span className="mt-8 text-[8px] text-slate-500">TOP OF WEBSITE</span></div>;
  if (item.key === 'brand.footer-logo') return <div className={frame}><div className="absolute inset-x-0 bottom-0 space-y-1 bg-slate-950 px-2 py-2">{image ? <img src={image} alt="" className="h-6 max-w-[76px] object-contain"/> : <span className="text-[8px] text-slate-500">Brand logo area</span>}<div className="h-px bg-slate-700"/><span className="text-[7px] text-slate-500">FOOTER · BOTTOM OF WEBSITE</span></div></div>;
  if (item.key.startsWith('brand.')) return <div className={frame}><div className="flex flex-col items-center gap-1"><div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-amber-400 bg-slate-800">{image && <img src={image} alt="" className="h-full w-full object-cover"/>}</div><span className="text-[7px] text-slate-400">{item.key === 'brand.header' ? 'HEADER PROFILE' : item.key === 'brand.footer' ? 'FOOTER PROFILE' : 'DIGITAL SEVA CARD'}</span></div></div>;
  if (item.key === 'homepage.hero') return <div className={frame}><div className="absolute inset-0 opacity-60">{image && <img src={image} alt="" className="h-full w-full object-cover"/>}</div><span className="relative rounded bg-slate-950/80 px-2 py-1 text-[8px] font-bold text-white">HOMEPAGE HERO</span></div>;
  if (item.key === 'about.story') return <div className={frame}><div className="grid w-full grid-cols-2 items-center gap-1 p-2"><div><span className="text-[8px] font-bold text-white">About Us</span><div className="mt-1 h-1 w-10 rounded bg-slate-600"/><div className="mt-1 h-1 w-8 rounded bg-slate-700"/></div>{image && <img src={image} alt="" className="h-14 w-full rounded object-cover"/>}</div></div>;
  return <div className={frame}><div className="w-full p-2"><div className="mb-1 text-[7px] font-semibold text-slate-400">{item.category.toUpperCase()} · CARD PREVIEW</div><div className="flex items-center gap-2 rounded-md border border-slate-700 bg-slate-950 p-1.5">{image ? <img src={image} alt="" className="h-10 max-w-[56px] object-contain"/> : <div className="h-10 w-14 rounded bg-slate-800"/>}<div className="min-w-0 flex-1"><div className="h-1.5 w-4/5 rounded bg-slate-500"/><div className="mt-1 h-1 w-3/5 rounded bg-slate-700"/></div></div></div></div>;
};

export const MediaStudio: React.FC = () => {
  const [assets, setAssets] = useState<Record<string, any>>({});
  const [videos, setVideos] = useState<any[]>([]);
  const [homepageSections, setHomepageSections] = useState<any[]>([]);
  const [busyKey, setBusyKey] = useState('');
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
      { key:'brand.header-logo', title:'Header Brand Logo', location:'Top sticky header · wordmark area', category:'Logos', current:'', aspect:'3:1' },
      { key:'brand.footer', title:'Footer Profile Photo', location:'Website footer · circular profile', category:'Logos', current:'/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg', aspect:'1:1' },
      { key:'brand.footer-logo', title:'Footer Brand Logo', location:'Website footer · wordmark area', category:'Logos', current:'', aspect:'3:1' },
      { key:'brand.digital-seva', title:'Digital Seva Center Profile', location:'Homepage · Digital Seva entry card', category:'Logos', current:'/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg', aspect:'1:1' },
      { key:'homepage.hero', title:'Homepage Hero Banner', location:'Homepage · main hero banner', category:'Homepage', current:'https://i.ibb.co/GfvxN8Dm/Tanshu-Online-Digital-Studio-Hero.jpg', aspect:'16:9' },
      { key:'about.story', title:'About TANSHU ONLINE Image', location:'Homepage · About section · main image', category:'Homepage', current:'/assets/images/cyber_services_center_1793209558824.jpg', aspect:'16:9' },
    ];
    for (const section of homepageSections) base.push({ key:'section:'+section.id, title:section.title || 'Homepage Custom Section', location:'Homepage · Custom Homepage Sections · '+section.id, category:'Homepage', current:section.image || '', aspect:'16:9' });
    for (const tool of CONFIRMED_TOOLS) base.push({ key:'tool:'+tool.id, title:tool.name, location:'Ready-to-Use / Featured / All Tools · tool card thumbnail', category:'Tools', current:getToolPreviewImage(tool.id,tool.name,tool.categoryLabel), aspect:'4:3' });
    for (const service of GOVERNMENT_SERVICES.filter(item => SERVICES[item.id])) base.push({ key:'service:'+service.id, title:SERVICES[service.id], location:'Government Services / Browse by Category · service card', category:'Government Services', current:({ 'aadhaar-services':'/assets/images/srv_aadhaar_card_1793213335581.jpg','pan-card-services':'/assets/images/srv_pan_card_1793213337829.jpg','voter-services':'/assets/images/srv_voter_id_evm_1793213338449.jpg','parivahan-services':'/assets/images/srv_driving_license_1793213339233.jpg','passport-seva':'/assets/images/srv_passport_travel_1793213340053.jpg','edistrict-certificates':'/assets/images/srv_edistrict_portal_1793213339753.jpg' } as Record<string,string>)[service.id], aspect:'4:3' });
    for (const scheme of GOVERNMENT_SCHEMES.filter(item => SCHEMES[item.id])) base.push({ key:'scheme:'+scheme.id, title:SCHEMES[scheme.id], location:'Government Schemes / Browse by Category · scheme card', category:'Government Schemes', current:({ 'pm-kisan':'/assets/images/scheme_pm_kisan_1793213628614.jpg','ayushman-bharat':'/assets/images/scheme_ayushman_bharat_1793213629585.jpg','pm-awas-yojana':'/assets/images/scheme_pm_awas_1793213630372.jpg','pm-vishwakarma':'/assets/images/scheme_pm_vishwakarma_1793213630511.jpg','e-shram-card':'/assets/images/scheme_eshram_worker_1793213631564.jpg','sukanya-samriddhi':'/assets/images/scheme_sukanya_samriddhi_1793213631693.jpg' } as Record<string,string>)[scheme.id], aspect:'4:3' });
    return base;
  }, [homepageSections]);
  const filtered = catalog.filter(item => (category === 'all' || item.category === category) && (item.title+' '+item.location).toLowerCase().includes(query.toLowerCase()));
  const valueFor = (key:string): Value => values[key] || assets[key]?.draft || assets[key]?.published || {};
  const imageFor = (item:Asset) => valueFor(item.key).imageUrl || assets[item.key]?.published?.imageUrl || item.current;
  const upload = async (key:string, file?:File) => {
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size <= 0 || file.size > 5*1024*1024) { setStatus('JPG, PNG या WebP चुनें (अधिकतम 5 MB)।'); return; }
    setBusyKey(key); setStatus('Image upload हो रही है…');
    try {
      const form = new FormData(); form.append('file',file,file.name); form.append('assetKey',key);
      const response = await fetch('/api/homepage-image-upload',{method:'POST',credentials:'include',body:form});
      const data = await response.json();
      if (!response.ok || !data.success || typeof data.url !== 'string') throw new Error(data.error || 'Upload failed.');
      setValues(prev=>({...prev,[key]:{...valueFor(key),imageUrl:data.url}}));
      setStatus('Upload पूरी हुई। अब Save Preview करें।');
    } catch(e) { setStatus(e instanceof Error?e.message:'Upload failed.'); }
    finally { setBusyKey(''); }
  };
  const save = async (key:string, action:'draft'|'publish') => {
    const value = valueFor(key);
    if (!value.imageUrl && !value.title && !value.hindiTitle) { setStatus('पहले कोई बदलाव करें।'); return; }
    setBusyKey(key); setStatus('');
    try {
      const response = await fetch('/api/site-media',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,value,action})});
      const data=await response.json(); if(!response.ok||!data.success) throw new Error(data.error||'Save failed.');
      await load(); setStatus(action==='publish'?'यह media item Live प्रकाशित हो गया।':'यह बदलाव Preview draft में सेव हो गया।');
    } catch(e) { setStatus(e instanceof Error?e.message:'Save failed.'); }
    finally { setBusyKey(''); }
  };
  const update = (key:string, patch:Partial<Value>) => setValues(prev=>({...prev,[key]:{...valueFor(key),...patch}}));
  const videoValue = (video:any):Value => valueFor('video:'+video.id);
  const saveVideo = async (video:any, action:'draft'|'publish') => {
    await save('video:'+video.id,action);
  };
  return <div className="space-y-5">
    <header><h2 className="text-xl font-extrabold text-white">Media Studio</h2><p className="mt-1 text-xs text-slate-400">YouTube Studio की तरह हर मीडिया आइटम की जगह पहचानें, एडिट करें और पहले Preview draft सेव करें।</p></header>
    <div className="flex flex-wrap gap-2"><input className={field+' max-w-sm'} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Logo, tool, service, scheme खोजें…"/><select className={field+' max-w-[220px]'} value={category} onChange={e=>setCategory(e.target.value)}><option value="all">सभी मीडिया</option>{['Logos','Homepage','Tools','Government Services','Government Schemes'].map(c=><option key={c}>{c}</option>)}</select></div>
    {status && <p role="status" className="rounded-lg border border-cyan-900 bg-cyan-950/40 p-3 text-xs text-cyan-200">{status}</p>}
    <section className="space-y-3"><h3 className="text-sm font-bold text-white">Website Images & Logos ({filtered.length})</h3><div className="grid gap-3 xl:grid-cols-2">{filtered.map(item=>{const value=valueFor(item.key);const image=imageFor(item);const pending=Boolean(assets[item.key]?.draft?.imageUrl && assets[item.key]?.draft?.imageUrl!==assets[item.key]?.published?.imageUrl);return <article key={item.key} className="grid grid-cols-[88px_112px_minmax(0,1fr)] gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3"><div className="min-w-0"><p className="mb-1 text-[9px] font-semibold text-slate-500">वर्तमान इमेज</p><div className="flex h-[92px] items-center justify-center overflow-hidden rounded-lg bg-slate-900"><img src={image || item.current || ''} alt={item.title} className="max-h-full w-full object-contain" /></div></div><div className="min-w-0"><p className="mb-1 text-[9px] font-semibold text-cyan-300">वेबसाइट पर जगह</p><PlacementPreview item={item} image={image || item.current || ''} /></div><div className="min-w-0 space-y-2"><div><p className="text-xs font-bold text-white">{item.title}</p><p className="text-[10px] leading-4 text-slate-400">{item.location}</p><p className="text-[10px] text-slate-500">{item.category} · {item.aspect}</p></div><div className="flex flex-wrap gap-2"><button type="button" disabled={Boolean(busyKey)} onClick={()=>setEditingKey(editingKey===item.key?'':item.key)} className="rounded-md border border-slate-600 bg-slate-800 px-2.5 py-1.5 text-[10px] font-bold text-white">{editingKey===item.key?'Cancel Edit':'Edit'}</button></div>{editingKey===item.key&&<label className="block text-[10px] font-semibold text-slate-300">फोटो चुनें<input type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(busyKey)} onChange={e=>upload(item.key,e.target.files?.[0])} className="mt-1 block w-full text-[10px] text-slate-400"/></label>}<div className="flex flex-wrap gap-2"><button disabled={Boolean(busyKey)||!value.imageUrl} onClick={()=>save(item.key,'draft')} className="rounded-md bg-blue-700 px-2.5 py-1.5 text-[10px] font-bold text-white disabled:opacity-40">Save Preview</button><button disabled={Boolean(busyKey)||!value.imageUrl} onClick={()=>save(item.key,'publish')} className="rounded-md bg-emerald-700 px-2.5 py-1.5 text-[10px] font-bold text-white disabled:opacity-40">Go Live</button>{pending&&<span className="self-center text-[10px] text-amber-300">Draft pending</span>}</div></div></article>})}</div></section>
    <section className="space-y-3"><h3 className="text-sm font-bold text-white">Video Thumbnail & Title Editor ({videos.length})</h3><div className="grid gap-3 xl:grid-cols-2">{videos.map(video=>{const value=videoValue(video);return <article key={video.id} className="grid grid-cols-[112px_minmax(0,1fr)] gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3"><img src={value.imageUrl||video.thumbnailUrl||video.thumbnail_url||''} alt={video.title} className="h-28 w-full rounded-lg bg-slate-900 object-cover"/><div className="min-w-0 space-y-2"><p className="text-xs font-bold text-white">{video.title}</p><p className="text-[10px] text-slate-400">Video Learning Center / Latest Videos · {video.id}</p><input className={field} value={value.title??video.title} onChange={e=>update('video:'+video.id,{title:e.target.value})} placeholder="Video title"/><input className={field} value={value.hindiTitle??video.hindiTitle??''} onChange={e=>update('video:'+video.id,{hindiTitle:e.target.value})} placeholder="Hindi title (optional)"/><label className="block text-[10px] text-slate-300">Thumbnail upload<input type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(busyKey)} onChange={e=>upload('video:'+video.id,e.target.files?.[0])} className="mt-1 block w-full text-[10px] text-slate-400"/></label><div className="flex gap-2"><button disabled={Boolean(busyKey)} onClick={()=>saveVideo(video,'draft')} className="rounded-md bg-blue-700 px-2.5 py-1.5 text-[10px] font-bold text-white">Save Preview</button><button disabled={Boolean(busyKey)} onClick={()=>saveVideo(video,'publish')} className="rounded-md bg-emerald-700 px-2.5 py-1.5 text-[10px] font-bold text-white">Go Live</button></div></div></article>})}</div></section>
    <p className="text-[10px] leading-5 text-slate-500">Images JPG/PNG/WebP, max 5 MB. Video title/thumbnail updates are staged separately from the existing paid-video catalog and never change price, Stream UID, purchase access or payment records.</p>
  </div>;
};

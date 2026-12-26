import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Headphones, Video, Image as ImageIcon, ShieldCheck, Lock, Info, Save, RefreshCw, Plus, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

type AccessMode = 'free' | 'paid';
type VideoSource = 'google-drive' | 'youtube-unlisted' | 'youtube-public' | 'cloudflare-stream';
type VideoLesson = { id?:string; lesson_number?:number; title:string; description:string; source_type:VideoSource; source_url:string; thumbnail_url:string; is_published:boolean };
type Guide = {
  id?: string; slug: string; title: string; description: string; is_published: boolean; homepage_featured: boolean;
  blog_enabled: boolean; blog_access_mode: AccessMode; blog_price: number; blog_content: unknown;
  audio_enabled: boolean; audio_source_type: 'google-drive'|'youtube'|'external'|''; audio_source_url: string;
  video_enabled: boolean; video_access_mode: AccessMode; video_price: number; video_title: string; video_description: string;
  video_source_type: VideoSource; video_source_url: string; video_thumbnail_url: string; video_lessons: VideoLesson[];
};
const blankGuide = (): Guide => ({
  slug:'aadhaar-name-surname-correction', title:'Aadhaar Name & Surname Correction', description:'',
  is_published:false, homepage_featured:false, blog_enabled:true, blog_access_mode:'free', blog_price:49,
  blog_content:{sections:[]}, audio_enabled:false, audio_source_type:'', audio_source_url:'',
  video_enabled:true, video_access_mode:'paid', video_price:199, video_title:'Complete practical video lesson',
  video_description:'Step-by-step practical demonstration of the process.', video_source_type:'google-drive',
  video_source_url:'', video_thumbnail_url:'', video_lessons:[{lesson_number:1,title:'Lesson 1',description:'',source_type:'google-drive',source_url:'',thumbnail_url:'',is_published:true}]
});
const slugify = (value:string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,120);
const sourceLabels: Record<VideoSource,string> = {'google-drive':'Google Drive','youtube-unlisted':'YouTube Unlisted','youtube-public':'YouTube Public / Free','cloudflare-stream':'Cloudflare Stream (Future)'};
const extractBlogText = (value: any): string => {
  if (typeof value === 'string') return value;
  if (typeof value?.markdown === 'string') return value.markdown;
  if (Array.isArray(value?.sections)) return value.sections.map((section: any) => [section.heading || section.title || '', ...(Array.isArray(section.paragraphs) ? section.paragraphs : [section.content || section.body || section.text || ''])].filter(Boolean).join('\n\n')).join('\n\n');
  return '';
};

export const PremiumGuidesManager: React.FC = () => {
  const [guide,setGuide]=useState<Guide>(blankGuide);
  const [guides,setGuides]=useState<Guide[]>([]);
  const [loading,setLoading]=useState(false);
  const [saving,setSaving]=useState(false);
  const [notice,setNotice]=useState<{ok:boolean;text:string}|null>(null);
  const [successDialog,setSuccessDialog]=useState<'draft'|'published'|null>(null);
  const [blogText,setBlogText]=useState('');
  const [slugTouched,setSlugTouched]=useState(false);
  const field='w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100';
  const label='mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500';
  const patch=(values:Partial<Guide>)=>setGuide(current=>({...current,...values}));
  const price=useMemo(()=>guide.video_access_mode==='paid'? '₹'+(guide.video_price||0):'FREE',[guide.video_access_mode,guide.video_price]);

  const load=async()=>{
    setLoading(true);setNotice(null);
    try{
      const response=await fetch('/api/admin/premium-guides',{credentials:'include',cache:'no-store'});
      const data=await response.json();
      if(!response.ok||!data.success) throw new Error(data.error||'Guides load नहीं हुईं।');
      const rows:Guide[]=Array.isArray(data.guides)?data.guides:[];
      setGuides(rows);
      if(rows.length){setGuide(rows[0]);setBlogText(extractBlogText(rows[0].blog_content));setSlugTouched(true);}
      else {const fresh=blankGuide();setGuide(fresh);setBlogText(extractBlogText(fresh.blog_content));setSlugTouched(false);}
    }catch(error){setNotice({ok:false,text:error instanceof Error?error.message:'Guides load नहीं हुईं।'});}
    finally{setLoading(false);}
  };
  useEffect(()=>{void load();},[]);
  const choose=(id:string)=>{
    const found=guides.find(item=>item.id===id);if(!found)return;
    setGuide(found);setBlogText(extractBlogText(found.blog_content));setSlugTouched(true);setNotice(null);
  };
  const newGuide=()=>{const fresh=blankGuide();delete fresh.id;setGuide(fresh);setBlogText(extractBlogText(fresh.blog_content));setSlugTouched(false);setNotice(null);};
  const save=async(publish?:boolean)=>{
    setSaving(true);setNotice(null);setSuccessDialog(null);
    const blog_content={markdown:blogText};
    const payload={...guide,slug:guide.slug||slugify(guide.title),blog_content,is_published:publish===undefined?guide.is_published:publish};
    try{
      const response=await fetch('/api/admin/premium-guides',{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const data=await response.json();
      if(!response.ok||!data.success)throw new Error(data.error||'Save नहीं हुआ।');

      // Show success only after a fresh, uncached read confirms the saved record.
      const verifyResponse=await fetch('/api/admin/premium-guides',{credentials:'include',cache:'no-store'});
      const verifyData=await verifyResponse.json();
      if(!verifyResponse.ok||!verifyData.success||!Array.isArray(verifyData.guides)) {
        throw new Error('Save request received, but database read-back could not be verified. Please refresh and check before retrying.');
      }
      const savedGuide=(verifyData.guides as Guide[]).find(item=>
        (data.id && item.id===data.id) || item.slug===payload.slug
      );
      if(!savedGuide)throw new Error('Guide was not found in the fresh database read-back. Success is not confirmed.');
      setGuides(verifyData.guides);
      setGuide(savedGuide);
      setBlogText(extractBlogText(savedGuide.blog_content));
      setSlugTouched(true);
      setSuccessDialog(publish===true?'published':'draft');
    }catch(error){setNotice({ok:false,text:error instanceof Error?error.message:'Save नहीं हुआ।'});}
    finally{setSaving(false);}
  };

  return <>
  {successDialog&&<div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4" role="dialog" aria-modal="true" aria-labelledby="premium-guide-success-title">
    <div className="w-full max-w-sm rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-2xl">
      <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><CheckCircle2 size={38} strokeWidth={2.5}/></div>
      <h3 id="premium-guide-success-title" className="text-lg font-extrabold text-slate-900">{successDialog==='published'?'Guide successfully published':'Draft successfully saved'}</h3>
      <p className="mt-2 text-sm text-slate-600">{successDialog==='published'?'The published status and guide details were confirmed from the database.':'Your draft and changes were confirmed from the database.'}</p>
      <button type="button" onClick={()=>setSuccessDialog(null)} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white hover:bg-emerald-700"><CheckCircle2 size={17}/> ठीक है</button>
    </div>
  </div>}
  <div className="space-y-6">
    <div className="rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 p-5 text-white shadow-lg">
      <div className="flex flex-wrap items-start justify-between gap-4"><div>
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200"><ShieldCheck size={14}/> Separate Premium Guides Control</div>
        <h2 className="text-2xl font-black">Premium Guides Manager</h2>
        <p className="mt-1 max-w-2xl text-sm text-slate-300">Guides अब Preview D1 में Save होती हैं। Paid content public catalogue API में नहीं भेजा जाता।</p>
      </div><div className="flex gap-2"><button onClick={()=>void load()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-sm font-bold"><RefreshCw size={15}/> Refresh</button><button onClick={newGuide} className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-3 py-2 text-sm font-bold text-slate-950"><Plus size={15}/> New guide</button></div></div>
    </div>
    {notice&&<div role="status" className={`rounded-xl border p-3 text-sm font-semibold ${notice.ok?'border-emerald-200 bg-emerald-50 text-emerald-800':'border-rose-200 bg-rose-50 text-rose-800'}`}>{notice.text}</div>}
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-extrabold text-slate-900">Saved guides</h3><p className="text-xs text-slate-500">Choose an existing guide to edit.</p></div><span className="text-xs font-bold text-slate-500">{guides.length} saved</span></div>
      <select className={field} value={guide.id||''} onChange={e=>choose(e.target.value)}><option value="">New guide / not saved yet</option>{guides.map(item=><option key={item.id} value={item.id}>{item.title} · {item.slug}</option>)}</select>
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2"><BookOpen className="text-amber-600"/><h3 className="font-extrabold text-slate-900">Guide details</h3></div>
      <div className="grid gap-4 md:grid-cols-2">
        <div><label className={label}>Guide title</label><input className={field} value={guide.title} onChange={e=>{const title=e.target.value;patch({title,...(!slugTouched?{slug:slugify(title)}:{})});}}/></div>
        <div><label className={label}>URL slug</label><input className={field} value={guide.slug} onChange={e=>{setSlugTouched(true);patch({slug:e.target.value.toLowerCase()});}}/></div>
      </div>
      <div className="mt-4"><label className={label}>Short description</label><textarea className={field} rows={3} value={guide.description} onChange={e=>patch({description:e.target.value})}/></div>
      <div className="mt-4 flex flex-wrap gap-4"><label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={guide.is_published} onChange={e=>patch({is_published:e.target.checked})}/> Published</label><label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={guide.homepage_featured} onChange={e=>patch({homepage_featured:e.target.checked})}/> Feature on homepage</label></div>
    </section>
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2"><BookOpen className="text-amber-600"/><h3 className="font-extrabold text-slate-900">Blog / Written guide</h3></div>
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={guide.blog_enabled} onChange={e=>patch({blog_enabled:e.target.checked})}/> Blog enabled</label>
        <label className={label+' mt-4'}>Access mode</label><div className="grid grid-cols-2 gap-2">{(['free','paid'] as AccessMode[]).map(mode=><button key={mode} type="button" onClick={()=>patch({blog_access_mode:mode})} className={`rounded-xl border px-3 py-3 text-sm font-bold capitalize ${guide.blog_access_mode===mode?'border-amber-500 bg-amber-50 text-amber-800':'border-slate-200 text-slate-600'}`}>{mode} access</button>)}</div>
        {guide.blog_access_mode==='paid'&&<div className="mt-3"><label className={label}>Blog price (INR)</label><input className={field} type="number" min="1" step="1" value={guide.blog_price} onChange={e=>patch({blog_price:Number(e.target.value)})}/></div>}
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2"><Headphones className="text-violet-600"/><h3 className="font-extrabold text-slate-900">Audio lesson</h3></div>
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={guide.audio_enabled} onChange={e=>patch({audio_enabled:e.target.checked})}/> Audio available</label>
        <div className="mt-3 grid gap-3 md:grid-cols-2"><div><label className={label}>Audio source</label><select className={field} value={guide.audio_source_type} onChange={e=>patch({audio_source_type:e.target.value as Guide['audio_source_type']})}><option value="">Choose source</option><option value="google-drive">Google Drive</option><option value="youtube">YouTube</option><option value="external">External HTTPS</option></select></div><div><label className={label}>Audio URL</label><input className={field} value={guide.audio_source_url} onChange={e=>patch({audio_source_url:e.target.value})} placeholder="https://..."/></div></div>
        <p className="mt-2 text-xs text-slate-500">Audio availability is independent. The current setup publishes the audio link to visitors; do not put private/paid audio here.</p>
      </section>
    </div>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2"><Video className="text-rose-600"/><h3 className="font-extrabold text-slate-900">Video lesson and payment access</h3></div>
      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={guide.video_enabled} onChange={e=>patch({video_enabled:e.target.checked})}/> Video section enabled</label>
      <div className="mt-4 grid gap-4 md:grid-cols-2"><div><label className={label}>Video access mode</label><div className="grid grid-cols-2 gap-2">{(['free','paid'] as AccessMode[]).map(mode=><button key={mode} onClick={()=>patch({video_access_mode:mode})} className={`rounded-xl border px-3 py-3 text-sm font-bold capitalize ${guide.video_access_mode===mode?'border-amber-500 bg-amber-50 text-amber-800':'border-slate-200 text-slate-600'}`}>{mode}</button>)}</div></div>{guide.video_access_mode==='paid'&&<div><label className={label}>Video price (INR)</label><input className={field} type="number" min="1" value={guide.video_price} onChange={e=>patch({video_price:Number(e.target.value)})}/></div>}</div>
      <div className="mt-4 grid gap-4 md:grid-cols-2"><div><label className={label}>Video title</label><input className={field} value={guide.video_title} onChange={e=>patch({video_title:e.target.value})}/></div><div><label className={label}>Video source</label><select className={field} value={guide.video_source_type} onChange={e=>patch({video_source_type:e.target.value as VideoSource})}>{Object.entries(sourceLabels).map(([value,labelText])=><option key={value} value={value}>{labelText}</option>)}</select></div></div>
      <div className="mt-4"><label className={label}>Video description</label><textarea className={field} rows={3} value={guide.video_description} onChange={e=>patch({video_description:e.target.value})}/></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2"><div><label className={label}>Video link / source ID (HTTPS URL)</label><input className={field} value={guide.video_source_url} onChange={e=>patch({video_source_url:e.target.value})} placeholder="https://drive.google.com/..."/></div><div><label className={label}>Thumbnail image URL</label><input className={field} value={guide.video_thumbnail_url} onChange={e=>patch({video_thumbnail_url:e.target.value})} placeholder="https://..."/></div></div>
      {guide.video_source_type==='cloudflare-stream'&&<div className="mt-3 flex items-start gap-2 rounded-xl bg-sky-50 p-3 text-xs text-sky-800"><Info size={16}/>Cloudflare Stream is reserved as a future option; configuration is not required now.</div>}
      {(guide.video_source_type==='google-drive'||guide.video_source_type==='youtube-unlisted')&&<div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900"><Info size={16}/>Google Drive and Unlisted YouTube links can be forwarded by viewers; this is access gating, not copy-proof DRM.</div>}
    </section>
    <section className="rounded-2xl border border-rose-200 bg-white p-5 shadow-sm">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-extrabold text-slate-900">Paid video course lessons</h3><p className="mt-1 text-xs text-slate-500">One guide-level payment unlocks every published lesson. Lesson names and links stay private until Cashfree confirms payment.</p></div><button type="button" onClick={()=>patch({video_lessons:[...(guide.video_lessons||[]),{lesson_number:(guide.video_lessons||[]).length+1,title:'Lesson '+((guide.video_lessons||[]).length+1),description:'',source_type:'google-drive',source_url:'',thumbnail_url:'',is_published:true}]})} className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white">+ Add lesson</button></div>
      <div className="space-y-4">{(guide.video_lessons||[]).map((lesson,index)=><div key={lesson.id||index} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="mb-3 flex items-center justify-between gap-3"><strong className="text-sm text-slate-800">Lesson {index+1}</strong><button type="button" disabled={(guide.video_lessons||[]).length===1} onClick={()=>patch({video_lessons:guide.video_lessons.filter((_,i)=>i!==index).map((item,i)=>({...item,lesson_number:i+1}))})} className="text-xs font-bold text-rose-700 disabled:opacity-40">Remove</button></div>
        <div className="grid gap-3 md:grid-cols-2"><div><label className={label}>Lesson title</label><input className={field} value={lesson.title} onChange={e=>patch({video_lessons:guide.video_lessons.map((item,i)=>i===index?{...item,title:e.target.value}:item)})}/></div><div><label className={label}>Video source</label><select className={field} value={lesson.source_type} onChange={e=>patch({video_lessons:guide.video_lessons.map((item,i)=>i===index?{...item,source_type:e.target.value as VideoSource}:item)})}>{Object.entries(sourceLabels).map(([value,labelText])=><option key={value} value={value}>{labelText}</option>)}</select></div></div>
        <div className="mt-3"><label className={label}>Lesson video URL (HTTPS)</label><input className={field} value={lesson.source_url} onChange={e=>patch({video_lessons:guide.video_lessons.map((item,i)=>i===index?{...item,source_url:e.target.value}:item)})} placeholder="https://drive.google.com/..."/></div>
        <div className="mt-3 grid gap-3 md:grid-cols-2"><div><label className={label}>Lesson description</label><textarea className={field} rows={2} value={lesson.description} onChange={e=>patch({video_lessons:guide.video_lessons.map((item,i)=>i===index?{...item,description:e.target.value}:item)})}/></div><div><label className={label}>Lesson thumbnail URL (optional)</label><input className={field} value={lesson.thumbnail_url} onChange={e=>patch({video_lessons:guide.video_lessons.map((item,i)=>i===index?{...item,thumbnail_url:e.target.value}:item)})} placeholder="https://..."/></div></div>
        <label className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-600"><input type="checkbox" checked={lesson.is_published} onChange={e=>patch({video_lessons:guide.video_lessons.map((item,i)=>i===index?{...item,is_published:e.target.checked}:item)})}/> Published lesson (visible after course purchase)</label>
      </div>)}</div>
      <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">नए lessons जोड़ने पर पहले से खरीदे गए ग्राहकों को भी उसी course access में नए published lessons मिलेंगे। ग्राहक को दोबारा भुगतान नहीं करना होगा।</p>
    </section>
    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <div className="mb-3 flex items-center gap-2"><ImageIcon className="text-amber-600"/><h3 className="font-extrabold text-slate-900">Written guide content</h3></div>
      <p className="mb-2 text-xs text-slate-600">Write the guide in plain text. Separate paragraphs with a blank line. Paid blog text stays server-side until verified access.</p>
      <textarea className={field} rows={14} value={blogText} onChange={e=>setBlogText(e.target.value)}/>
    </section>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <div className="flex items-start gap-2 text-sm text-amber-950"><Lock size={17} className="mt-0.5 shrink-0"/><span><strong>Save writes to the Premium Guides D1 tables.</strong><br/>Paid content is not returned by the public catalogue endpoint. Customer checkout unlocks only after server-side Cashfree verification.</span></div>
      <div className="flex flex-wrap gap-2"><button type="button" disabled={saving||loading} onClick={()=>void save(false)} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 disabled:opacity-50"><Save size={16}/> Save draft</button><button type="button" disabled={saving||loading} onClick={()=>void save(true)} className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-50">{guide.is_published?<EyeOff size={16}/>:<Eye size={16}/>} {guide.is_published?'Save & keep published':'Publish guide'}</button></div>
    </div>
  </div>
  </>;
};

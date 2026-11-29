import React, { useEffect, useState } from 'react';
import { Eye, Image as ImageIcon, Save, RotateCcw, Rocket } from 'lucide-react';

export type HomepageSection = { id: string; title: string; body: string; image?: string };
export type HomepageContent = {
  heroTitle: string; heroSubtitle: string; heroImage: string; profilePhoto: string; logoText: string; sections: HomepageSection[];
};
const DEFAULT_CONTENT: HomepageContent = {
  heroTitle: 'Your Digital World, All in One Place.',
  heroSubtitle: 'Discover smart digital tools, useful public services, and clear citizen guides—all in one simple workspace.',
  heroImage: 'https://i.ibb.co/GfvxN8Dm/Tanshu-Online-Digital-Studio-Hero.jpg',
  profilePhoto: '/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg',
  logoText: 'TANSHU ONLINE',
  sections: [],
};
export const HomepageEditor: React.FC = () => {
  const [draft, setDraft] = useState<HomepageContent>(DEFAULT_CONTENT);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch('/api/homepage-content', { credentials: 'include', cache: 'no-store' })
      .then(async r => { const d = await r.json(); if (!r.ok || !d.success) throw new Error(d.error || 'Could not load saved draft'); setDraft({ ...DEFAULT_CONTENT, ...(d.draft || d.content) }); })
      .catch(e => setStatus(e.message || 'Saved draft load नहीं हुआ।'));
  }, []);
  const update = (key: keyof HomepageContent, value: string) => { setDraft(current => ({ ...current, [key]: value })); setStatus('Unsaved changes'); };
  const save = async (action: 'draft' | 'publish') => {
    setBusy(true); setStatus('');
    try {
      const response = await fetch('/api/homepage-content', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, content: draft }) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Save failed');
      setStatus(action === 'publish' ? 'Homepage is published live.' : 'Preview draft server पर save हो गया।');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Save failed'); }
    finally { setBusy(false); }
  };
  const uploadImage = async (key: 'heroImage' | 'profilePhoto' | 'sectionImage', file?: File, sectionId?: string) => {
    if (!file) return;
    const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    if (!allowedTypes.has(file.type)) { setStatus('केवल JPG, PNG या WebP image चुनें।'); return; }
    if (file.size <= 0 || file.size > 5 * 1024 * 1024) { setStatus('Image 5 MB से छोटी होनी चाहिए।'); return; }
    setBusy(true);
    setStatus('Image सुरक्षित रूप से upload हो रही है…');
    try {
      const form = new FormData();
      form.append('file', file, file.name);
      const response = await fetch('/api/homepage-image-upload', { method: 'POST', credentials: 'include', body: form });
      const data = await response.json();
      if (!response.ok || !data.success || typeof data.url !== 'string') throw new Error(data.error || 'Image upload failed.');
      if (key === 'sectionImage' && sectionId) {
        setDraft(current => ({ ...current, sections: current.sections.map(section => section.id === sectionId ? { ...section, image: data.url } : section) }));
      } else {
        setDraft(current => ({ ...current, [key]: data.url }));
      }
      setStatus('Image Supabase Storage में upload हो गई। अब Save Preview दबाएँ।');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Image upload नहीं हो सकी।');
    } finally {
      setBusy(false);
    }
  };
  const addSection = () => { const section = { id: `section-${Date.now()}`, title: 'New section', body: 'Add your homepage content here.', image: '' }; setDraft(current => ({ ...current, sections: [...current.sections, section] })); setStatus('Unsaved changes'); };
  const updateSection = (id: string, key: 'title' | 'body', value: string) => { setDraft(current => ({ ...current, sections: current.sections.map(section => section.id === id ? { ...section, [key]: value } : section) })); setStatus('Unsaved changes'); };
  const removeSection = (id: string) => { setDraft(current => ({ ...current, sections: current.sections.filter(section => section.id !== id) })); setStatus('Unsaved changes'); };
  const reset = () => { setDraft(DEFAULT_CONTENT); setStatus('Defaults loaded—Save Preview दबाएँ तभी draft बदलेगा।'); };
  return <div className="space-y-6">
    <header className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl font-extrabold text-white">Homepage Editor</h2><p className="mt-1 text-xs text-slate-400">पहले Preview draft सेव करें; तैयार होने पर Go Live करें।</p></div><span className="rounded-full border border-cyan-500/30 bg-cyan-950/40 px-3 py-1.5 text-[11px] font-bold text-cyan-200">Draft & Publish</span></header>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950 p-5"><h3 className="text-sm font-bold text-white">Content & Images</h3>
        <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-300">Logo / brand text</span><input value={draft.logoText} onChange={e=>update('logoText',e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"/></label>
        <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-300">Hero heading</span><textarea value={draft.heroTitle} onChange={e=>update('heroTitle',e.target.value)} rows={2} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"/></label>
        <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-300">Hero description</span><textarea value={draft.heroSubtitle} onChange={e=>update('heroSubtitle',e.target.value)} rows={3} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"/></label>
        <label className="block space-y-1.5"><span className="flex items-center gap-2 text-xs font-semibold text-slate-300"><ImageIcon className="h-3.5 w-3.5"/> Hero image URL (16:9)</span><input value={draft.heroImage} onChange={e=>update('heroImage',e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" placeholder="https://..."/><input type="file" accept="image/*" onChange={e=>uploadImage('heroImage',e.target.files?.[0])} className="text-xs text-slate-400"/></label>
        <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/60 p-3"><div className="flex items-center justify-between gap-2"><h4 className="text-xs font-bold text-white">Custom homepage sections</h4><button type="button" onClick={addSection} className="rounded-lg bg-cyan-700 px-3 py-1.5 text-xs font-bold text-white">+ Add section</button></div>{draft.sections.map(section => <div key={section.id} className="space-y-2 rounded-lg border border-slate-700 p-3"><input aria-label="Section title" value={section.title} onChange={e=>updateSection(section.id,'title',e.target.value)} placeholder="Section heading" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"/><textarea aria-label="Section text" value={section.body} onChange={e=>updateSection(section.id,'body',e.target.value)} rows={3} placeholder="Section content" className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"/><label className="block space-y-1 text-xs text-slate-300">Section poster / image (optional)<input type="file" accept="image/*" onChange={e=>uploadImage('sectionImage',e.target.files?.[0],section.id)} className="block text-xs text-slate-400"/>{section.image && <img src={section.image} alt="Section poster preview" className="mt-2 max-h-40 rounded-lg object-contain"/>}</label><button type="button" onClick={()=>removeSection(section.id)} className="rounded border border-red-800 px-2 py-1 text-xs font-semibold text-red-300">Delete section</button></div>)}{draft.sections.length===0 && <p className="text-xs text-slate-500">अभी custom sections नहीं हैं।</p>}</div>
        <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-300">Profile photo URL</span><input value={draft.profilePhoto} onChange={e=>update('profilePhoto',e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" placeholder="/assets/..."/><input type="file" accept="image/*" onChange={e=>uploadImage('profilePhoto',e.target.files?.[0])} className="text-xs text-slate-400"/></label>
        <div className="flex flex-wrap gap-2 pt-2"><button disabled={busy} onClick={()=>void save('draft')} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"><Save className="h-4 w-4"/> Save Preview</button><button disabled={busy} onClick={()=>void save('publish')} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"><Rocket className="h-4 w-4"/> Go Live</button><button disabled={busy} onClick={reset} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300"><RotateCcw className="h-4 w-4"/> Reset fields</button></div>
        {status && <p className="text-xs text-cyan-200" role="status">{status}</p>}<p className="text-[11px] leading-relaxed text-slate-500">इमेज Supabase Storage में सुरक्षित रूप से upload होती है (JPG, PNG, WebP; 5 MB तक)। Upload के बाद Save Preview ड्राफ्ट सेव करता है; Go Live प्रकाशित करता है।</p>
      </section>
      <section className="min-w-0 space-y-3"><div className="flex items-center gap-2 text-sm font-bold text-white"><Eye className="h-4 w-4 text-cyan-300"/> Preview</div><div className="overflow-hidden rounded-2xl border border-slate-700 bg-[#050914] text-white shadow-xl"><div className="flex items-center gap-3 border-b border-white/10 bg-[#0A1324] px-4 py-3"><img src={draft.profilePhoto} alt="Profile preview" className="h-9 w-9 rounded-full border border-blue-400 object-cover"/><span className="font-black tracking-wide">{draft.logoText}</span></div><div className="grid items-center gap-6 p-5 lg:grid-cols-[.9fr_1.1fr]"><div><h3 className="text-2xl font-black leading-tight sm:text-3xl">{draft.heroTitle}</h3><p className="mt-3 text-sm leading-6 text-slate-300">{draft.heroSubtitle}</p></div><div className="aspect-video overflow-hidden rounded-xl border border-white/15 bg-slate-900">{draft.heroImage ? <img src={draft.heroImage} alt="Hero preview" className="h-full w-full object-cover"/> : <div className="grid h-full place-items-center text-sm text-slate-500">Hero image URL डालें</div>}</div></div></div></section>
    </div>
  </div>;
};

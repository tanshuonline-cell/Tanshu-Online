import React, { useEffect, useState } from 'react';
import { Eye, Image as ImageIcon, Save, RotateCcw } from 'lucide-react';

type HomepageDraft = {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  profilePhoto: string;
  logoText: string;
};

const DEFAULT_DRAFT: HomepageDraft = {
  heroTitle: 'Your Digital World, All in One Place.',
  heroSubtitle: 'Discover smart digital tools, useful public services, and clear citizen guides—all in one simple workspace.',
  heroImage: 'https://i.ibb.co/GfvxN8Dm/Tanshu-Online-Digital-Studio-Hero.jpg',
  profilePhoto: '/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg',
  logoText: 'TANSHU ONLINE',
};

const STORAGE_KEY = 'tanshu-homepage-editor-draft-v1';

export const HomepageEditor: React.FC = () => {
  const [draft, setDraft] = useState<HomepageDraft>(DEFAULT_DRAFT);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setDraft({ ...DEFAULT_DRAFT, ...JSON.parse(raw) });
    } catch { /* Keep defaults if local draft is unavailable. */ }
  }, []);

  const update = (key: keyof HomepageDraft, value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };

  const saveDraft = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
      setSaved(true);
    } catch {
      setSaved(false);
      window.alert('इस ब्राउज़र में draft save नहीं हो पाया।');
    }
  };

  const resetDraft = () => {
    setDraft(DEFAULT_DRAFT);
    window.localStorage.removeItem(STORAGE_KEY);
    setSaved(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white">Homepage Editor</h2>
          <p className="mt-1 text-xs text-slate-400">होमपेज की मुख्य ब्रांडिंग और hero content का preview बनाएं।</p>
        </div>
        <span className="rounded-full border border-amber-500/30 bg-amber-950/40 px-3 py-1.5 text-[11px] font-bold text-amber-200">Preview / local draft</span>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-950 p-5">
          <h3 className="text-sm font-bold text-white">Content & Images</h3>
          <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-300">Logo / brand text</span><input value={draft.logoText} onChange={(e) => update('logoText', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" /></label>
          <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-300">Hero heading</span><textarea value={draft.heroTitle} onChange={(e) => update('heroTitle', e.target.value)} rows={2} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" /></label>
          <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-300">Hero description</span><textarea value={draft.heroSubtitle} onChange={(e) => update('heroSubtitle', e.target.value)} rows={3} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" /></label>
          <label className="block space-y-1.5"><span className="flex items-center gap-2 text-xs font-semibold text-slate-300"><ImageIcon className="h-3.5 w-3.5" /> Hero image URL (16:9 preview)</span><input value={draft.heroImage} onChange={(e) => update('heroImage', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" placeholder="https://..." /></label>
          <label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-300">Profile photo URL</span><input value={draft.profilePhoto} onChange={(e) => update('profilePhoto', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white" placeholder="/assets/..." /></label>
          <div className="flex flex-wrap gap-2 pt-2">
            <button onClick={saveDraft} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500"><Save className="h-4 w-4" /> Save local draft</button>
            <button onClick={resetDraft} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-900"><RotateCcw className="h-4 w-4" /> Reset</button>
            {saved && <span className="self-center text-xs text-emerald-400">इस ब्राउज़र में draft सेव है</span>}
          </div>
          <p className="text-[11px] leading-relaxed text-amber-200/80">अभी यह केवल इसी ब्राउज़र में preview/draft है। Public homepage पर publish या server पर permanent save नहीं करता।</p>
        </section>

        <section className="min-w-0 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white"><Eye className="h-4 w-4 text-cyan-300" /> Live preview</div>
          <div className="overflow-hidden rounded-2xl border border-slate-700 bg-[#050914] text-white shadow-xl">
            <div className="flex items-center gap-3 border-b border-white/10 bg-[#0A1324] px-4 py-3">
              <img src={draft.profilePhoto} alt="Profile preview" className="h-9 w-9 rounded-full border border-blue-400 object-cover" />
              <span className="font-black tracking-wide">{draft.logoText}</span>
            </div>
            <div className="grid items-center gap-6 p-5 lg:grid-cols-[.9fr_1.1fr]">
              <div>
                <span className="mb-3 inline-block rounded-full border border-cyan-400/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-200">All-in-one digital workspace</span>
                <h3 className="text-2xl font-black leading-tight sm:text-3xl">{draft.heroTitle}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-300">{draft.heroSubtitle}</p>
                <div className="mt-4 flex flex-wrap gap-2"><span className="rounded-lg bg-gradient-to-r from-cyan-500 to-violet-600 px-4 py-2 text-xs font-bold">Explore Tools →</span><span className="rounded-lg border border-white/20 px-4 py-2 text-xs">View Schemes →</span></div>
              </div>
              <div className="aspect-video overflow-hidden rounded-xl border border-white/15 bg-slate-900">
                {draft.heroImage ? <img src={draft.heroImage} alt="Hero preview" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-sm text-slate-500">Hero image URL डालें</div>}
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-500">Hero image का preview 16:9 ratio में दिखाया गया है।</p>
        </section>
      </div>
    </div>
  );
};

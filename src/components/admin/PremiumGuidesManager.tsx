import React, { useMemo, useState } from 'react';
import { BookOpen, Headphones, Video, Image as ImageIcon, ShieldCheck, Lock, Cloud, Youtube, HardDrive, Save, Info } from 'lucide-react';

type AccessMode = 'free' | 'paid';
type VideoSource = 'google-drive' | 'youtube-unlisted' | 'youtube-public' | 'cloudflare-stream';

const sourceLabels: Record<VideoSource, string> = {
  'google-drive': 'Google Drive',
  'youtube-unlisted': 'YouTube Unlisted',
  'youtube-public': 'YouTube Public / Free',
  'cloudflare-stream': 'Cloudflare Stream (Future)',
};

export const PremiumGuidesManager: React.FC = () => {
  const [guideTitle, setGuideTitle] = useState('Aadhaar Name & Surname Correction');
  const [blogAccess, setBlogAccess] = useState<AccessMode>('free');
  const [videoAccess, setVideoAccess] = useState<AccessMode>('paid');
  const [blogPrice, setBlogPrice] = useState('49');
  const [videoPrice, setVideoPrice] = useState('199');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [videoSource, setVideoSource] = useState<VideoSource>('google-drive');
  const [videoTitle, setVideoTitle] = useState('Complete practical video lesson');
  const [videoDescription, setVideoDescription] = useState('Step-by-step practical demonstration of the process.');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const previewPrice = useMemo(() => videoAccess === 'paid' ? `₹${videoPrice || '0'}` : 'FREE', [videoAccess, videoPrice]);

  const fieldClass = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100';
  const labelClass = 'mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-amber-950 p-5 text-white shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200"><ShieldCheck size={14}/> Separate Premium Guides Control</div>
            <h2 className="text-2xl font-black">Premium Guides Manager</h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">Manage guide content, audio availability, video sources, pricing and customer access independently from the Video Learning Center.</p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-amber-100">Preview foundation</div>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2"><BookOpen className="text-amber-600"/><h3 className="font-extrabold text-slate-900">Guide details</h3></div>
        <label className={labelClass}>Guide title</label>
        <input className={fieldClass} value={guideTitle} onChange={e => setGuideTitle(e.target.value)} />
        <p className="mt-2 text-xs text-slate-500">This manager is designed to support multiple guides. Existing Aadhaar guide content will not be overwritten by this setup screen.</p>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2"><BookOpen className="text-amber-600"/><h3 className="font-extrabold text-slate-900">Blog / Written guide</h3></div>
          <label className={labelClass}>Access mode</label>
          <div className="grid grid-cols-2 gap-2">
            {(['free','paid'] as AccessMode[]).map(mode => <button key={mode} type="button" onClick={() => setBlogAccess(mode)} className={`rounded-xl border px-3 py-3 text-sm font-bold capitalize ${blogAccess === mode ? 'border-amber-500 bg-amber-50 text-amber-800' : 'border-slate-200 text-slate-600'}`}>{mode === 'free' ? 'Free access' : 'Paid access'}</button>)}
          </div>
          {blogAccess === 'paid' && <div className="mt-3"><label className={labelClass}>Blog price (INR)</label><input className={fieldClass} type="number" min="1" value={blogPrice} onChange={e => setBlogPrice(e.target.value)}/></div>}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2"><Headphones className="text-violet-600"/><h3 className="font-extrabold text-slate-900">Audio lesson</h3></div>
          <label className={labelClass}>Audio availability</label>
          <button type="button" onClick={() => setAudioEnabled(v => !v)} className={`w-full rounded-xl border px-4 py-3 text-left text-sm font-bold ${audioEnabled ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>{audioEnabled ? 'Available to customers' : 'Hidden / unavailable'}</button>
          <p className="mt-2 text-xs text-slate-500">Audio availability is independent; it is not automatically made paid.</p>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2"><Video className="text-rose-600"/><h3 className="font-extrabold text-slate-900">Video lesson and payment access</h3></div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={() => setVideoEnabled(v => !v)} className={`rounded-xl border px-4 py-2 text-sm font-bold ${videoEnabled ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-slate-200 text-slate-500'}`}>{videoEnabled ? 'Video section enabled' : 'Video section hidden'}</button>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">Customer preview price: {previewPrice}</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className={labelClass}>Video access mode</label><div className="grid grid-cols-2 gap-2">{(['free','paid'] as AccessMode[]).map(mode => <button key={mode} type="button" onClick={() => setVideoAccess(mode)} className={`rounded-xl border px-3 py-3 text-sm font-bold capitalize ${videoAccess === mode ? 'border-amber-500 bg-amber-50 text-amber-800' : 'border-slate-200 text-slate-600'}`}>{mode === 'free' ? 'Free' : 'Paid'}</button>)}</div></div>
          {videoAccess === 'paid' && <div><label className={labelClass}>Video price (INR)</label><input className={fieldClass} type="number" min="1" value={videoPrice} onChange={e => setVideoPrice(e.target.value)}/></div>}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div><label className={labelClass}>Video title</label><input className={fieldClass} value={videoTitle} onChange={e => setVideoTitle(e.target.value)}/></div>
          <div><label className={labelClass}>Video source</label><select className={fieldClass} value={videoSource} onChange={e => setVideoSource(e.target.value as VideoSource)}>{Object.entries(sourceLabels).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></div>
        </div>
        <div className="mt-4"><label className={labelClass}>Video description</label><textarea className={fieldClass} rows={3} value={videoDescription} onChange={e => setVideoDescription(e.target.value)}/></div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div><label className={labelClass}>Video link / source ID</label><input className={fieldClass} value={videoUrl} onChange={e => setVideoUrl(e.target.value)} placeholder={videoSource === 'google-drive' ? 'Google Drive file link' : videoSource === 'cloudflare-stream' ? 'Cloudflare Stream UID' : 'YouTube URL'}/></div>
          <div><label className={labelClass}>Thumbnail image URL</label><input className={fieldClass} value={thumbnailUrl} onChange={e => setThumbnailUrl(e.target.value)} placeholder="Thumbnail URL (upload integration next)"/></div>
        </div>
        {videoSource === 'cloudflare-stream' && <div className="mt-3 flex items-start gap-2 rounded-xl bg-sky-50 p-3 text-xs text-sky-800"><Info size={16} className="mt-0.5 shrink-0"/>Cloudflare Stream is reserved as a future option. No Stream purchase or configuration is required now.</div>}
        {(videoSource === 'google-drive' || videoSource === 'youtube-unlisted') && <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900"><Info size={16} className="mt-0.5 shrink-0"/>Google Drive and Unlisted YouTube are supported as the initial low-cost choices, but their shareable links may be forwarded by a viewer.</div>}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <div className="mb-3 flex items-center gap-2"><ImageIcon className="text-amber-600"/><h3 className="font-extrabold text-slate-900">Customer card preview</h3></div>
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
          <div className="flex h-28 w-full items-center justify-center rounded-lg bg-slate-900 text-amber-300 sm:w-48"><Video size={34}/></div>
          <div className="min-w-0 flex-1"><div className="mb-1 text-xs font-bold uppercase tracking-wide text-amber-700">Practical video lesson</div><h4 className="font-extrabold text-slate-900">{videoTitle || 'Video title'}</h4><p className="mt-1 text-sm text-slate-600">{videoDescription || 'Video description'}</p><div className="mt-3 flex flex-wrap items-center gap-2"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{sourceLabels[videoSource]}</span><span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">{videoAccess === 'paid' ? `Locked · ${previewPrice}` : 'Free to watch'}</span></div></div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <div className="flex items-start gap-2 text-sm text-blue-900"><Lock size={17} className="mt-0.5 shrink-0"/><span><strong>Secure save and payment integration is the next build step.</strong><br/>These controls are a preview foundation only; changes are not saved and no payment can be collected from this screen yet.</span></div>
        <button type="button" disabled className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-slate-300 px-4 py-2.5 text-sm font-bold text-slate-600"><Save size={16}/> Save after secure backend</button>
      </div>
    </div>
  );
};

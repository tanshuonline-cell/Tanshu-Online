import React, { useEffect, useState } from 'react';

type IntroVideo = {
  title: string;
  hindiTitle?: string;
  youtubeUrl: string;
  thumbnailUrl?: string;
  thumbnailAspectRatio?: '9:16' | '16:9';
  duration?: string;
  description?: string;
  aboutHi?: string;
  aboutEn?: string;
  tags?: string[];
  isActive: boolean;
  [key: string]: unknown;
};

export const FreeIntroVideoThumbnailMedia: React.FC = () => {
  const [video, setVideo] = useState<IntroVideo | null>(null);
  const [pendingUrl, setPendingUrl] = useState('');
  const [savedAspect, setSavedAspect] = useState<'9:16'|'16:9'>('9:16');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState(false);

  const load = async () => {
    setBusy(true);
    try {
      const response = await fetch('/api/admin/video-intro', { credentials: 'include', cache: 'no-store' });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Free Intro Video settings could not load.');
      setVideo(data.video || null);
      setPendingUrl(data.video?.thumbnailUrl || '');
      setSavedAspect(data.video?.thumbnailAspectRatio === '16:9' ? '16:9' : '9:16');
      setStatus('');
      setError(false);
    } catch (e) {
      setError(true);
      setStatus(e instanceof Error ? e.message : 'Could not load Free Intro Video.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const upload = async (file?: File) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size <= 0 || file.size > 5 * 1024 * 1024) {
      setError(true);
      setStatus('JPG, PNG या WebP चुनें (अधिकतम 5 MB)।');
      return;
    }
    if (!video) {
      setError(true);
      setStatus('पहले Free Intro Video Manager में वीडियो सेव करें।');
      return;
    }
    setBusy(true);
    setError(false);
    setStatus('Thumbnail सुरक्षित storage पर upload हो रहा है…');
    try {
      const form = new FormData();
      form.append('file', file, file.name);
      form.append('assetKey', 'free-intro-video-thumbnail');
      const uploadResponse = await fetch('/api/homepage-image-upload', { method: 'POST', credentials: 'include', body: form });
      const uploadData = await uploadResponse.json().catch(() => ({}));
      if (!uploadResponse.ok || !uploadData.success || typeof uploadData.url !== 'string') {
        throw new Error(uploadData.error || 'Thumbnail upload failed.');
      }
      setPendingUrl(uploadData.url);
      setStatus('✓ Thumbnail upload हो गया। Preview जाँचें और Save Thumbnail दबाएँ।');
    } catch (e) {
      setError(true);
      setStatus(e instanceof Error ? e.message : 'Thumbnail upload failed.');
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!video || !pendingUrl.trim()) return;
    setBusy(true);
    setError(false);
    setStatus('Thumbnail setting सेव हो रही है…');
    try {
      const response = await fetch('/api/admin/video-intro', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...video, thumbnailUrl: pendingUrl.trim() }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Thumbnail setting could not be saved.');
      setVideo(data.video);
      setPendingUrl(data.video?.thumbnailUrl || pendingUrl.trim());
      setSavedAspect(data.video?.thumbnailAspectRatio === '16:9' ? '16:9' : '9:16');
      setStatus('✓ Free Intro Video thumbnail सेव हो गया।');
    } catch (e) {
      setError(true);
      setStatus(e instanceof Error ? e.message : 'Thumbnail save failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-3 rounded-2xl border border-emerald-800/70 bg-emerald-950/15 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-white">Free Video · Intro Video Thumbnail</h3>
          <p className="mt-1 text-[11px] leading-5 text-slate-300">यह विकल्प केवल Free Intro Video की thumbnail image बदलता है। वीडियो URL, title, duration और publish status जस के तस रहेंगे।</p>
        </div>
        <button type="button" onClick={() => void load()} disabled={busy} className="rounded-lg border border-slate-600 bg-slate-900 px-3 py-1.5 text-[10px] font-bold text-slate-200 disabled:opacity-50">Refresh</button>
      </div>
      {!video && !busy && <p className="rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-[11px] text-amber-200">अभी Free Intro Video का रिकॉर्ड नहीं मिला। पहले Admin के Free Intro Video Manager में वीडियो सेव करें; उसके बाद यहाँ से thumbnail अपलोड कर सकेंगे।</p>}
      {video && <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
        <div className="space-y-2">
          <p className="text-xs font-bold text-white">{video.title}</p>
          <p className="text-[10px] text-slate-400">Free Intro Video · {video.isActive ? 'Active / Published' : 'Inactive / Hidden'}</p>
          <label className="inline-flex cursor-pointer items-center justify-center rounded-lg border-2 border-emerald-300 bg-emerald-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-emerald-300">
            📁 Thumbnail Upload करें
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e => { const file = e.currentTarget.files?.[0]; e.currentTarget.value = ''; void upload(file); }} className="sr-only" />
          </label>
          <label className="block space-y-1 text-[10px] font-bold text-emerald-100">Thumbnail Ratio<select value={video.thumbnailAspectRatio || '9:16'} onChange={e=>setVideo(current=>current?{...current,thumbnailAspectRatio:e.target.value as '9:16'|'16:9'}:current)} disabled={busy} className="mt-1 block w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-xs text-white"><option value="9:16">Portrait · 9:16</option><option value="16:9">Landscape · 16:9</option></select></label>
          <p className="text-[10px] text-slate-400">JPG, PNG या WebP · अधिकतम 5 MB · चुने हुए अनुपात के अनुसार फोटो तैयार करें।</p>
          <button type="button" onClick={() => void save()} disabled={busy || !pendingUrl.trim() || (pendingUrl.trim() === (video.thumbnailUrl || '') && (video.thumbnailAspectRatio || '9:16') === savedAspect)} className="rounded-lg bg-blue-700 px-4 py-2 text-[10px] font-bold text-white disabled:opacity-40">{busy ? 'Saving…' : 'Save Thumbnail'}</button>
          {status && <p role="status" className={'rounded-md border p-2 text-[10px] leading-4 ' + (error ? 'border-red-800 bg-red-950/40 text-red-200' : 'border-emerald-800 bg-emerald-950/40 text-emerald-200')}>{status}</p>}
        </div>
        <div className="overflow-hidden rounded-lg border border-slate-700 bg-slate-900">
          {pendingUrl ? <img src={pendingUrl} alt="Free Intro Video thumbnail preview" className="w-full object-contain" style={{aspectRatio:(video.thumbnailAspectRatio||'9:16')==='16:9'?'16 / 9':'9 / 16'}} /> : <div className="flex w-full items-center justify-center px-3 text-center text-[10px] text-slate-500" style={{aspectRatio:(video.thumbnailAspectRatio||'9:16')==='16:9'?'16 / 9':'9 / 16'}}>YouTube default thumbnail will be used</div>}
          <p className="border-t border-slate-700 px-2 py-1.5 text-[9px] text-slate-400">Thumbnail Preview · {video.thumbnailAspectRatio || '9:16'}</p>
        </div>
      </div>}
      {busy && !video && <p className="text-[10px] text-slate-400">Free Intro Video settings लोड हो रही हैं…</p>}
      {status && !video && <p role="status" className={'text-[10px] ' + (error ? 'text-red-300' : 'text-emerald-300')}>{status}</p>}
    </section>
  );
};

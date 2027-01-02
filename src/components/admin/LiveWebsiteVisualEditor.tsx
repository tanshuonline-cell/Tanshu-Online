import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, MousePointer2, Save, Rocket, RefreshCw, Monitor, Smartphone, Image as ImageIcon, ExternalLink, ShieldCheck, Trash2, RotateCcw } from 'lucide-react';

type HeroMedia = { imageUrl?: string; [key: string]: unknown };
type MediaAsset = { draft?: HeroMedia | null; published?: HeroMedia | null };
type MediaResponse = { success?: boolean; assets?: Record<string, MediaAsset | HeroMedia>; error?: string };

const DEFAULT_HERO = 'https://i.ibb.co/GfvxN8Dm/Tanshu-Online-Digital-Studio-Hero.jpg';

type ExistingManagerTab = 'homepage' | 'media' | 'manage' | 'free-intro' | 'academy-finance' | 'contact-access' | 'premium-guides' | 'csp-customers' | 'free-practical-preview' | 'academy-all-courses';

const SEARCH_GROUPS = [
  { title: 'Video Learning Center · Free Intro Video', description: 'पुराना Video Learning Center intro — Thumbnail, Background photo और 9:16 / 16:9 ratio सहित।', keywords: 'free intro video learning center video intro thumbnail background portrait 9:16', manager: 'free-intro' as const },
  { title: 'Digital Skills · CSC & Government Service Guides', description: 'CSC & Government Service Guides के नीचे वाला अलग Free Intro Video — सही Title, Thumbnail और Background photo।', keywords: 'digital skills csc government service guides free intro video thumbnail background', manager: 'free-intro' as const },
  { title: 'Aadhaar Guides · Document Guide Card', description: 'एक ही guide के दोनों image controls: Thumbnail और Card Background.', keywords: 'aadhaar guide document documents choose guide thumbnail background अपनी जरूरत गाइड', keys: ['vlc.guide.documents.thumbnail','vlc.guide.documents.background'] },
  { title: 'Aadhaar Guides · DOB Guide Card', description: 'एक ही guide के दोनों image controls: Thumbnail और Card Background.', keywords: 'aadhaar dob date of birth guide thumbnail background', keys: ['vlc.guide.dob.thumbnail','vlc.guide.dob.background'] },
  { title: 'Aadhaar Guides · Name Guide Card', description: 'एक ही guide के दोनों image controls: Thumbnail और Card Background.', keywords: 'aadhaar name without document surname guide thumbnail background', keys: ['vlc.guide.name.thumbnail','vlc.guide.name.background'] },
  { title: 'Digital Skills · Section Heading', description: 'DIGITAL SKILLS · CSC & GOVERNMENT SERVICE GUIDES heading text.', keywords: 'digital skills csc government service guides heading section' , keys: ['vlc.heading.digital-skills'] },
  { title: 'Aadhaar Guides · Section Heading', description: 'Choose the guide you need / अपनी जरूरत के हिसाब से गाइड चुनें.', keywords: 'aadhaar guides choose the guide you need अपनी जरूरत के हिसाब से गाइड चुनें', keys: ['vlc.heading.aadhaar-guides'] },
];
export const LiveWebsiteVisualEditor: React.FC<{ onOpenManager?: (tab: ExistingManagerTab) => void }> = ({ onOpenManager }) => {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const selectionCleanupRef = useRef<(() => void) | null>(null);
  const [heroImage, setHeroImage] = useState(DEFAULT_HERO);
  const [heroMedia, setHeroMedia] = useState<HeroMedia>({ imageUrl: DEFAULT_HERO });
  const [selected, setSelected] = useState<string | null>(null);
  const [selectedMediaKey, setSelectedMediaKey] = useState('homepage.hero');
  const [selectedLabel, setSelectedLabel] = useState('Homepage · Hero Background Image');
  const [selectedKind, setSelectedKind] = useState<'image' | 'text'>('image');
  const [selectedField, setSelectedField] = useState('');
  const [textValue, setTextValue] = useState('');
  const [hindiTextValue, setHindiTextValue] = useState('');
  const [editMode, setEditMode] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('वेबसाइट लोड हो रही है…');
  const [frameUrl, setFrameUrl] = useState('/');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [hasDraft, setHasDraft] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const response = await fetch('/api/site-media', { credentials: 'include', cache: 'no-store' });
      const data = await response.json() as MediaResponse;
      if (!response.ok || !data.success) throw new Error(data.error || 'Media settings लोड नहीं हो सकीं।');
      const asset = data.assets?.['homepage.hero'];
      const wrapped = Boolean(asset && ('draft' in asset || 'published' in asset));
      const draft = wrapped ? (asset as MediaAsset).draft || undefined : asset as HeroMedia | undefined;
      const published = wrapped ? (asset as MediaAsset).published || undefined : undefined;
      const source = draft?.imageUrl ? draft : published?.imageUrl ? published : { imageUrl: DEFAULT_HERO };
      const value = source.imageUrl || DEFAULT_HERO;
      setHeroMedia(source);
      setHeroImage(value);
      setHasDraft(Object.values(data.assets || {}).some((item) => Boolean(item && typeof item === 'object' && 'draft' in item && (item as MediaAsset).draft)));
      setStatus('Homepage Hero image की मौजूदा setting लोड हो गई।');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Settings लोड नहीं हो सकीं।');
    } finally { setBusy(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const attachSelection = useCallback(() => {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    const handler = (event: MouseEvent) => {
      if (!editMode) return;
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-visual-editor-key]');
      if (!target) return;
      const key = target.dataset.visualEditorKey;
      const supported: Record<string, { assetKey: string; label: string; kind: 'image' | 'text'; field?: string; defaultTitle?: string; defaultHindi?: string }> = {
        'homepage.hero.image': { assetKey: 'homepage.hero', label: 'Homepage · Hero Background Image', kind: 'image' },
        'brand.header.image': { assetKey: 'brand.header', label: 'Header · Brand Profile Image', kind: 'image' },
        'brand.footer.image': { assetKey: 'brand.footer', label: 'Footer · Profile Image', kind: 'image' },
        'brand.footer-logo.image': { assetKey: 'brand.footer-logo', label: 'Footer · Brand Logo', kind: 'image' },
        'vlc.guide.documents.thumbnail': { assetKey: 'vlc-guide:documents', label: 'Aadhaar Guides · Document Guide Thumbnail (16:9)', kind: 'image' },
        'vlc.guide.dob.thumbnail': { assetKey: 'vlc-guide:steps', label: 'Aadhaar Guides · DOB Guide Thumbnail (16:9)', kind: 'image' },
        'vlc.guide.name.thumbnail': { assetKey: 'vlc-guide:without-document', label: 'Aadhaar Guides · Name Guide Thumbnail (16:9)', kind: 'image' },
        'vlc.guide.documents.background': { assetKey: 'vlc-guide:documents-background', label: 'Aadhaar Guides · Document Guide Card Background Photo', kind: 'image' },
        'vlc.guide.dob.background': { assetKey: 'vlc-guide:dob-background', label: 'Aadhaar Guides · DOB Guide Card Background Photo', kind: 'image' },
        'vlc.guide.name.background': { assetKey: 'vlc-guide:name-background', label: 'Aadhaar Guides · Name Guide Card Background Photo', kind: 'image' },
        'vlc.heading.digital-skills-eyebrow': { assetKey: 'vlc.section-headings', label: 'Video Learning Center · Digital Skills Eyebrow', kind: 'text', field: 'vlcDigitalSkillsEyebrow', defaultTitle: 'TANSHU ONLINE · DIGITAL SKILLS', defaultHindi: 'तनशु ऑनलाइन · डिजिटल स्किल्स' },
        'vlc.heading.digital-skills': { assetKey: 'vlc.section-headings', label: 'Video Learning Center · Digital Skills / CSC Guides Heading', kind: 'text', field: 'vlcDigitalSkills', defaultTitle: 'DIGITAL SKILLS · CSC & GOVERNMENT SERVICE GUIDES', defaultHindi: 'डिजिटल स्किल्स · CSC और सरकारी सेवा गाइड' },
        'vlc.heading.aadhaar-guides': { assetKey: 'vlc.section-headings', label: 'Video Learning Center · Aadhaar Guides Heading', kind: 'text', field: 'vlcAadhaarGuides', defaultTitle: 'TANSHU ONLINE · AADHAAR GUIDES', defaultHindi: 'तनशु ऑनलाइन · आधार गाइड' },
        'vlc.heading.learn-grow-eyebrow': { assetKey: 'vlc.section-headings', label: 'Video Learning Center · Learn & Grow Eyebrow', kind: 'text', field: 'vlcLearnGrowEyebrow', defaultTitle: 'TANSHU ONLINE · LEARN & GROW', defaultHindi: 'तनशु ऑनलाइन · सीखें और आगे बढ़ें' },
        'vlc.heading.video-learning-center': { assetKey: 'vlc.section-headings', label: 'Video Learning Center · Main Heading', kind: 'text', field: 'vlcVideoLearningCenter', defaultTitle: 'Video Learning Center', defaultHindi: 'वीडियो लर्निंग सेंटर' },
        'vlc.heading.video-learning-center-description': { assetKey: 'vlc.section-headings', label: 'Video Learning Center · Main Description', kind: 'text', field: 'vlcVideoLearningCenterDescription', defaultTitle: 'Step-by-step video masterclasses and quick guides for daily cyber cafe operations and government portals.', defaultHindi: 'डेली साइबर कैफे और सरकारी पोर्टल के लिए स्टेप-बाय-स्टेप वीडियो गाइड।' },
        'homepage.heading.government-services': { assetKey: 'homepage.section-headings', label: 'Homepage · Government Services Heading', kind: 'text', field: 'governmentServices', defaultTitle: 'Government Services & Schemes — All in One Place', defaultHindi: 'सरकारी सेवाएँ और योजनाएँ — एक ही जगह' },
        'homepage.heading.government-services-guide': { assetKey: 'homepage.section-headings', label: 'Homepage · Government Services Guide Heading', kind: 'text', field: 'governmentServicesGuide', defaultTitle: 'Government Services Guide', defaultHindi: 'सरकारी सेवा गाइड' },
        'homepage.heading.core-services': { assetKey: 'homepage.section-headings', label: 'Homepage · Core Services Heading', kind: 'text', field: 'coreServices', defaultTitle: 'Our Core Services', defaultHindi: 'हमारी प्रमुख सेवाएँ' },
        'homepage.heading.overview': { assetKey: 'homepage.section-headings', label: 'Homepage · Overview Heading', kind: 'text', field: 'homepageOverview', defaultTitle: 'Your Next Step Starts With The Right Place.', defaultHindi: 'आपकी अगली शुरुआत, सही जगह से।' },
        'homepage.heading.ready-tools': { assetKey: 'homepage.section-headings', label: 'Homepage · CSC Tools Heading', kind: 'text', field: 'readyTools', defaultTitle: 'TANSHU ONLINE LAB', defaultHindi: 'TANSHU ONLINE LAB' },
        'homepage.heading.highlights': { assetKey: 'homepage.section-headings', label: 'Homepage · Highlights Heading', kind: 'text', field: 'highlights', defaultTitle: 'One Platform. Practical Digital Solutions.', defaultHindi: 'एक प्लेटफॉर्म, कई डिजिटल सुविधाएँ' },
        'homepage.heading.hero-eyebrow': { assetKey: 'homepage.section-headings', label: 'Homepage · Hero Eyebrow', kind: 'text', field: 'heroEyebrow', defaultTitle: 'THE TANSHU ONLINE DIFFERENCE', defaultHindi: 'तनशु ऑनलाइन की खासियत' },
        'homepage.heading.hero-headline': { assetKey: 'homepage.section-headings', label: 'Homepage · Hero Main Heading', kind: 'text', field: 'heroHeadline', defaultTitle: 'Explore · Learn · Grow', defaultHindi: 'खोजें। सीखें। आगे बढ़ें।' },
        'homepage.heading.hero-intro': { assetKey: 'homepage.section-headings', label: 'Homepage · Hero Description', kind: 'text', field: 'heroIntro', defaultTitle: 'One place for your digital business and online services', defaultHindi: 'आपके डिजिटल बिज़नेस और ऑनलाइन सेवाओं के लिए एक ही जगह' },
        'homepage.heading.find-service': { assetKey: 'homepage.section-headings', label: 'Homepage · Government Service Finder Heading', kind: 'text', field: 'findService', defaultTitle: 'Find Your Government Service', defaultHindi: 'अपनी सरकारी सेवा खोजें' },
        'homepage.heading.ready-tools-subtitle': { assetKey: 'homepage.section-headings', label: 'Homepage · CSC Tools Subtitle', kind: 'text', field: 'readyToolsSubtitle', defaultTitle: 'Explore All Seven CSC & Cyber Cafe Tools', defaultHindi: 'सभी सात CSC और साइबर कैफे टूल्स देखें' },
        'homepage.heading.ready-tools-description': { assetKey: 'homepage.section-headings', label: 'Homepage · CSC Tools Description', kind: 'text', field: 'readyToolsDescription', defaultTitle: 'Essential digital service, cyber cafe and document tools — all in one place.', defaultHindi: 'डिजिटल सेवा, साइबर कैफे और दस्तावेज़ के जरूरी टूल्स — एक ही जगह।' },
        'homepage.heading.highlights-eyebrow': { assetKey: 'homepage.section-headings', label: 'Homepage · Highlights Eyebrow', kind: 'text', field: 'highlightsEyebrow', defaultTitle: 'THE TANSHU ONLINE DIFFERENCE', defaultHindi: 'TANSHU ONLINE की खासियत' },
        'homepage.heading.highlights-description': { assetKey: 'homepage.section-headings', label: 'Homepage · Highlights Description', kind: 'text', field: 'highlightsDescription', defaultTitle: 'A simple place to explore digital tools, service assistance and learning.', defaultHindi: 'डिजिटल काम, सेवा सहायता और सीखने के लिए एक ही जगह।' },
        'homepage.heading.overview-description': { assetKey: 'homepage.section-headings', label: 'Homepage · Overview Description', kind: 'text', field: 'overviewDescription', defaultTitle: 'Discover what Tanshu Online offers: government-service guidance, digital tools, learning resources and business solutions. Understand each option first, then explore the one that fits your need.', defaultHindi: 'Tanshu Online पर सरकारी सेवाओं की जानकारी, डिजिटल टूल्स, सीखने के संसाधन और बिज़नेस सॉल्यूशन—सबका परिचय यहीं पाएँ। अपनी ज़रूरत समझें और फिर सही विकल्प चुनें।' },
      };
      let config: (typeof supported)[string] | undefined = key ? supported[key] : undefined;
      if (!config && key?.startsWith('tool.image.')) {
        const toolId = key.slice('tool.image.'.length);
        if (/^[a-z0-9-]{1,80}$/.test(toolId)) config = { assetKey: 'tool:' + toolId, label: 'CSC Toolkit · ' + toolId.replace(/-/g, ' '), kind: 'image' };
      }
      if (config && key) {
        event.preventDefault();
        event.stopPropagation();
        const isCardBackground = config.assetKey.startsWith('vlc-guide:') && config.assetKey.endsWith('-background');
        const backgroundValue = isCardBackground
          ? (target.style.backgroundImage || doc.defaultView?.getComputedStyle(target).backgroundImage || '')
          : '';
        const backgroundMatch = backgroundValue.match(/url\\((["']?)(.*?)\\1\\)/);
        const image = target instanceof HTMLImageElement ? target : target.querySelector('img');
        const imageUrl = isCardBackground ? (backgroundMatch?.[2] || '') : (image?.currentSrc || image?.src || '');
        setSelected(key);
        setSelectedMediaKey(config.assetKey);
        setSelectedLabel(config.label);
        setSelectedKind(config.kind);
        setSelectedField(config.field || '');
        if (config.kind === 'image') setHeroImage(imageUrl);
        void fetch('/api/site-media', { credentials: 'include', cache: 'no-store' }).then(r => r.json()).then((data: MediaResponse) => {
          const asset = data.assets?.[config.assetKey];
          const wrapped = Boolean(asset && ('draft' in asset || 'published' in asset));
          const value = !asset ? {} : wrapped ? (asset as MediaAsset).draft || (asset as MediaAsset).published || {} : asset as HeroMedia;
          setHeroMedia(value);
          if (config.kind === 'image') setHeroImage(value.imageUrl || imageUrl);
          else {
            const heading = (value as Record<string, unknown>)[config.field || ''] as { title?: string; hindiTitle?: string } | undefined;
            setTextValue(heading?.title || config.defaultTitle || '');
            setHindiTextValue(heading?.hindiTitle || config.defaultHindi || '');
          }
        }).catch(() => setHeroMedia({ imageUrl }));
        setStatus(config.label + ' चुनी गई। Content बदलकर Save Preview करें।');
      }
    };
    doc.addEventListener('click', handler, true);
    const style = doc.createElement('style');
    style.dataset.visualEditorOverlay = 'true';
    style.textContent = editMode ? '[data-visual-editor-key]{outline:2px dashed #fbbf24!important;outline-offset:3px;cursor:crosshair!important}[data-visual-editor-key]:hover{outline:3px solid #34d399!important;outline-offset:4px}' : '';
    doc.head.appendChild(style);
    return () => { doc.removeEventListener('click', handler, true); style.remove(); };
  }, [editMode]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const onLoad = () => { selectionCleanupRef.current?.(); selectionCleanupRef.current = attachSelection() || null; };
    frame.addEventListener('load', onLoad);
    if (frame.contentDocument?.readyState === 'complete') onLoad();
    return () => { frame.removeEventListener('load', onLoad); selectionCleanupRef.current?.(); selectionCleanupRef.current = null; };
  }, [attachSelection]);

  const uploadSelectedImage = async (file?: File) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size <= 0 || file.size > 5 * 1024 * 1024) {
      setStatus('केवल JPG, PNG या WebP image चुनें (अधिकतम 5 MB)।');
      return;
    }
    setBusy(true);
    setStatus('Image सुरक्षित रूप से upload हो रही है…');
    try {
      const form = new FormData();
      form.append('file', file, file.name);
      const response = await fetch('/api/homepage-image-upload', { method: 'POST', credentials: 'include', body: form });
      const data = await response.json();
      if (!response.ok || !data.success || typeof data.url !== 'string') throw new Error(data.error || 'Image upload नहीं हो सकी।');
      setHeroImage(data.url);
      setStatus('Image upload हो गई। अब Save Preview दबाएँ; अभी public website नहीं बदली है।');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Image upload नहीं हो सकी।'); }
    finally { setBusy(false); }
  };

  const save = async (action: 'draft' | 'publish') => {
    if (selectedKind === 'image' && heroImage.trim() && !(/^(https:\/\/|http:\/\/|\/[^/])/.test(heroImage.trim()))) {
      setStatus('कृपया valid HTTPS/HTTP image URL या website-relative path दें।');
      return;
    }
    if (action === 'publish' && !window.confirm('क्या आप चुनी गई website setting को अभी Live प्रकाशित करना चाहते हैं?')) return;
    setBusy(true);
    try {
      const response = await fetch('/api/site-media', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: selectedMediaKey, value: selectedKind === 'image' ? { ...heroMedia, imageUrl: heroImage.trim() || undefined } : { ...heroMedia, [selectedField]: { title: textValue.trim(), hindiTitle: hindiTextValue.trim() } }, action })
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Save नहीं हुआ।');
      setHeroMedia(current => { const next = { ...current }; if (selectedKind === 'image') { if (heroImage.trim()) next.imageUrl = heroImage.trim(); else delete next.imageUrl; } else { next[selectedField] = { title: textValue.trim(), hindiTitle: hindiTextValue.trim() }; } return next; });
      setHasDraft(true);
      setStatus(action === 'publish' ? 'चुनी गई website setting प्रकाशित हो गई।' : 'Draft सुरक्षित सेव हो गया। अब Preview Draft खोल सकते हैं।');
      if (action === 'publish') setFrameUrl('/');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Save नहीं हुआ।');
    } finally { setBusy(false); }
  };

  const previewDraft = async () => {
    setBusy(true);
    try {
      const response = await fetch('/api/site-media', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'preview-token' }) });
      const data = await response.json();
      if (!response.ok || !data.success || !data.previewToken) throw new Error(data.error || 'Preview token नहीं मिला।');
      setFrameUrl('/?mediaPreview=1&previewToken=' + encodeURIComponent(data.previewToken));
      setStatus('सुरक्षित Draft Preview खुल रहा है। यह public visitors को नहीं दिखता।');
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Preview नहीं खुला।'); }
    finally { setBusy(false); }
  };

  return <div className="space-y-4 text-slate-100">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><h2 className="text-xl font-black tracking-tight">LIVE WEBSITE VISUAL EDITOR</h2><p className="mt-1 max-w-3xl text-xs leading-5 text-slate-400">असली customer website पर समर्थित element चुनें, उसका content बदलें, Draft सेव करें और अलग Preview में जाँचें। पुराने Admin managers स्वतंत्र रहेंगे।</p></div>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/40 px-3 py-1.5 text-[10px] font-bold text-emerald-200"><ShieldCheck size={13}/> EXISTING ADMIN SESSION</span>
    </header>
    <section className="rounded-2xl border border-amber-500/30 bg-slate-950 p-3">
      <label className="mb-2 block text-xs font-extrabold text-amber-200" htmlFor="visual-editor-search">SEARCH WEBSITE CONTENT & MEDIA</label>
      <input id="visual-editor-search" value={searchQuery} onChange={e=>setSearchQuery(e.target.value)} placeholder="Search: Free Intro Video, Welcome to Tanshu Online, Aadhaar DOB…" className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-3 text-sm text-white outline-none focus:border-amber-400" />
      <p className="mt-2 text-[10px] text-slate-400">Search result में सही video/guide पहचानें। Intro videos अपने मौजूदा manager में खुलेंगे; guide cards में Thumbnail और Background साथ दिखेंगे।</p>
      {searchQuery.trim() && <div className="mt-3 space-y-2">
        {SEARCH_GROUPS.filter(item => (item.title+' '+item.description+' '+item.keywords).toLowerCase().includes(searchQuery.trim().toLowerCase())).map(item => <div key={item.title} className="rounded-xl border border-slate-700 bg-slate-900 p-3">
          <div className="text-xs font-extrabold text-white">{item.title}</div><p className="mt-1 text-[10px] leading-4 text-slate-400">{item.description}</p>
          {'manager' in item ? <button type="button" onClick={()=>onOpenManager?.(item.manager as ExistingManagerTab)} disabled={!onOpenManager} className="mt-2 rounded-lg border border-amber-500/50 bg-amber-950/50 px-3 py-2 text-[10px] font-bold text-amber-100 disabled:opacity-50">Open existing video manager ↗</button> : <div className="mt-2 flex flex-wrap gap-2">{item.keys.map(key=><button key={key} type="button" onClick={()=>{const target=frameRef.current?.contentDocument?.querySelector<HTMLElement>('[data-visual-editor-key="'+key+'"]');if(target)target.click();else setStatus('यह item website canvas में अभी उपलब्ध नहीं है।');}} className="rounded-lg border border-amber-500/40 px-3 py-2 text-[10px] font-bold text-amber-100 hover:bg-amber-950/50">{key.endsWith('.thumbnail')?'Thumbnail':'Background'} edit</button>)}</div>}
        </div>)}
        {SEARCH_GROUPS.filter(item => (item.title+' '+item.description+' '+item.keywords).toLowerCase().includes(searchQuery.trim().toLowerCase())).length===0 && <p className="rounded-lg border border-dashed border-slate-700 p-3 text-xs text-slate-400">कोई matching supported item नहीं मिला। छोटा keyword या section name लिखकर देखें।</p>}
      </div>}
    </section>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={()=>setEditMode(true)} className={`rounded-lg px-3 py-2 text-xs font-bold ${editMode?'bg-amber-500 text-slate-950':'bg-slate-800 text-slate-300'}`}><MousePointer2 className="mr-1 inline h-3.5 w-3.5"/> Edit on Website</button>
        <button type="button" onClick={()=>setEditMode(false)} className={`rounded-lg px-3 py-2 text-xs font-bold ${!editMode?'bg-cyan-600 text-white':'bg-slate-800 text-slate-300'}`}><Eye className="mr-1 inline h-3.5 w-3.5"/> Normal View</button>
        <button type="button" onClick={()=>setViewport('desktop')} className={`rounded-lg p-2 ${viewport==='desktop'?'bg-slate-700 text-white':'text-slate-400'}`} aria-label="Desktop view"><Monitor size={16}/></button>
        <button type="button" onClick={()=>setViewport('mobile')} className={`rounded-lg p-2 ${viewport==='mobile'?'bg-slate-700 text-white':'text-slate-400'}`} aria-label="Mobile view"><Smartphone size={16}/></button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={()=>void load()} className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-bold text-slate-300 disabled:opacity-50"><RefreshCw className="mr-1 inline h-3.5 w-3.5"/> Reload</button>
        <button type="button" disabled={busy||!hasDraft} onClick={()=>void previewDraft()} className="rounded-lg bg-cyan-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-40"><Eye className="mr-1 inline h-3.5 w-3.5"/> Preview Draft</button>
      </div>
    </div>
    <div className="grid min-w-0 gap-4 2xl:grid-cols-[minmax(0,1fr)_330px]">
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-700 bg-slate-950">
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-3 py-2"><span className="text-[10px] font-black tracking-widest text-slate-400">CUSTOMER WEBSITE CANVAS</span><a href="/" target="_blank" rel="noreferrer" className="text-[10px] font-bold text-cyan-300">Open website <ExternalLink className="ml-1 inline h-3 w-3"/></a></div>
        <div className="flex justify-center overflow-auto bg-slate-900 p-2 sm:p-4">
          <div className={`h-[68vh] min-h-[520px] overflow-hidden rounded-lg border border-slate-700 bg-white shadow-2xl transition-all ${viewport==='mobile'?'w-[390px] max-w-full':'w-full'}`}>
            <iframe ref={frameRef} title="Live customer website visual editor canvas" src={frameUrl} className="h-full w-full border-0" />
          </div>
        </div>
      </section>
      <aside className="space-y-3">
        <section className="rounded-2xl border border-slate-700 bg-slate-950 p-4">
          <div className="mb-3 flex items-center gap-2"><ImageIcon className="h-4 w-4 text-amber-300"/><h3 className="text-sm font-extrabold">Selected Element</h3></div>
          {selected ? <><p className="mb-3 rounded-lg bg-slate-900 p-2 text-[11px] font-bold text-amber-200">{selectedLabel}</p>{selectedKind === 'image' ? <><label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-300">Image URL (खाली छोड़ने पर custom image हटेगी)</span><input value={heroImage} onChange={e=>setHeroImage(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white" placeholder="https://…"/><span className="block text-[10px] text-slate-400">या JPG / PNG / WebP upload करें (5 MB तक)</span><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{void uploadSelectedImage(e.target.files?.[0]);e.currentTarget.value='';}} className="block w-full text-[10px] text-slate-400 file:mr-2 file:rounded-md file:border-0 file:bg-slate-700 file:px-2 file:py-1.5 file:text-[10px] file:font-bold file:text-white"/></label><div className="mt-3 aspect-video overflow-hidden rounded-lg border border-slate-700 bg-slate-900">{heroImage?<img src={heroImage} alt="Selected image preview" className="h-full w-full object-contain"/>:<p className="grid h-full place-items-center px-3 text-center text-xs text-slate-400">Custom image हटेगी। वेबसाइट अपनी default/fallback image दिखाएगी।</p>}</div><div className="mt-3 grid grid-cols-2 gap-2"><button type="button" disabled={busy || !heroImage} onClick={()=>{setHeroImage('');setStatus('Custom image हटाने के लिए तैयार है। Save Preview दबाएँ; अभी live बदलाव नहीं हुआ।');}} className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs font-bold text-rose-200 disabled:opacity-40"><Trash2 className="mr-1 inline h-3.5 w-3.5"/> Remove Image</button><button type="button" disabled={busy} onClick={()=>{setHeroImage('');setStatus('Custom override हटेगा और वेबसाइट अपनी मूल/default image पर लौटेगी। Save Preview दबाकर सेव करें।');}} className="rounded-lg border border-slate-600 px-3 py-2 text-xs font-bold text-slate-300"><RotateCcw className="mr-1 inline h-3.5 w-3.5"/> Clear Override</button></div></> : <div className="space-y-3"><label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-300">English heading</span><input value={textValue} onChange={e=>setTextValue(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"/></label><label className="block space-y-1.5"><span className="text-xs font-semibold text-slate-300">Hindi heading</span><input value={hindiTextValue} onChange={e=>setHindiTextValue(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"/></label></div>}<div className="mt-3 grid grid-cols-2 gap-2"><button type="button" disabled={busy} onClick={()=>void save('draft')} className="rounded-lg bg-blue-600 px-3 py-2.5 text-xs font-extrabold text-white disabled:opacity-50"><Save className="mr-1 inline h-3.5 w-3.5"/> Save Preview</button><button type="button" disabled={busy} onClick={()=>void save('publish')} className="rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-extrabold text-white disabled:opacity-50"><Rocket className="mr-1 inline h-3.5 w-3.5"/> Go Live</button></div></> : <p className="rounded-lg border border-dashed border-slate-700 p-4 text-xs leading-5 text-slate-400">वेबसाइट में पीले dashed outline वाला समर्थित element क्लिक करें। अभी ग्यारह image targets और पंद्रह bilingual text targets जुड़े हैं।</p>}
        </section>
        <section className="rounded-xl border border-slate-700 bg-slate-950 p-3"><h3 className="text-[11px] font-black text-slate-200">EXISTING ADMIN MANAGERS</h3><p className="mt-1 text-[10px] leading-5 text-slate-400">जिन settings का अपना सुरक्षित manager है, उन्हें यहीं से खोलें। इनका मौजूदा workflow और data source वही रहेगा।</p><div className="mt-3 grid grid-cols-2 gap-2">{([["homepage","Homepage Editor"],["media","Media Studio"],["manage","Video Catalog"],["free-intro","Free Video Manager"],["academy-finance","Academy Finance"],["premium-guides","Premium Guides"],["free-practical-preview","Free Practical Video Preview"],["academy-all-courses","Learn and Earn – All Course Complete Pass"],["contact-access","Contact & Access"],["csp-customers","Membership / Customers"]] as [ExistingManagerTab,string][]).map(([tab,label])=><button key={tab} type="button" onClick={()=>onOpenManager?.(tab)} disabled={!onOpenManager} className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-left text-[10px] font-bold text-slate-200 transition hover:border-amber-400/60 hover:bg-slate-800 disabled:opacity-50">{label} <span className="float-right text-amber-300">↗</span></button>)}</div></section>
        <section className="rounded-xl border border-amber-500/20 bg-amber-950/20 p-3"><h3 className="text-[11px] font-black text-amber-200">COVERAGE STATUS</h3><p className="mt-1 text-[11px] leading-5 text-slate-400">अभी 11 image adapters और 15 bilingual text targets जुड़े हैं: Hero eyebrow/headline/description; Government Services, Government Service Finder और Guide headings; Core Services और Overview heading/description; CSC Tools heading/subtitle/description; Highlights eyebrow/heading/description। Image और दोनों भाषाओं की heading मौजूदा Site Media API में Draft/Publish होती हैं। बाकी headings, paragraphs, buttons, cards, video thumbnail/order और अन्य sections जोड़ना बाकी है। असमर्थित या payment/access वाले controls यहाँ से edit नहीं होंगे।</p></section>
        <p role="status" className="min-h-10 text-[11px] leading-5 text-cyan-200">{status}</p>
      </aside>
    </div>
  </div>;
};

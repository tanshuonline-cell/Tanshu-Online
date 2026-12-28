import React, { useState } from 'react';
import { ArrowRight, AudioLines, BookOpen, BookOpenCheck, CalendarDays, Check, FileCheck2, Play, RefreshCw, ShieldCheck, UserRoundPen, Video } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';

const PREMIUM_GUIDES_URL = '/premium-guides';

export const HomepagePremiumGuidesSection: React.FC = () => {
  const { isHindi } = useLanguage();
  const { media } = useSiteMedia();
  const hi = isHindi;
  const [playingTopic, setPlayingTopic] = useState<string>('');
  const defaultShowcaseTopics = [
    { id:'aadhaar-update', title:'Aadhaar Update', hindiTitle:'आधार अपडेट', enabled:true },
    { id:'pan-card-update', title:'PAN Card Update', hindiTitle:'पैन कार्ड अपडेट', enabled:true },
    { id:'birth-certificate-update', title:'Birth Certificate Update', hindiTitle:'जन्म प्रमाणपत्र अपडेट', enabled:true }
  ];
  const configuredShowcaseTopics = media['homepage.document-learning-showcase']?.topics;
  const showcaseTopics = (Array.isArray(configuredShowcaseTopics) ? configuredShowcaseTopics : defaultShowcaseTopics).filter((topic:any) => topic && topic.enabled !== false && topic.title && topic.id).slice(0, 12);
  const topics = [
    { icon: <CalendarDays size={22}/>, title: 'Date of Birth (DOB) Correction', hindi: 'जन्मतिथि (DOB) में सुधार', desc: 'See when a DOB entry may be corrected, which date-of-birth proofs are relevant, how to avoid date-format or document mismatches, and what changes when DOB has already been updated once.', hiDesc: 'जन्मतिथि में गलती, सही DOB प्रमाण, तारीख/फॉर्मेट की गड़बड़ी और पहले एक बार DOB अपडेट हो चुका हो तो आगे क्या विकल्प हैं—समझें।', tone: 'from-amber-50 to-orange-100', ink: 'text-amber-900' },
    { icon: <UserRoundPen size={22}/>, title: 'Name & Surname Correction', hindi: 'नाम और सरनेम में सुधार', desc: 'Explore first, middle and surname spelling corrections, missing or added surname, name-order differences and full-name changes—plus the proof appropriate to each case.', hiDesc: 'First/Middle Name की स्पेलिंग, सरनेम जोड़ना या सुधारना, नाम का क्रम और पूरा नाम बदलने जैसे मामलों में कौन-सा प्रमाण काम आ सकता है—जानें।', tone: 'from-sky-50 to-blue-100', ink: 'text-blue-900' },
    { icon: <RefreshCw size={22}/>, title: 'Repeat Update / Limit Reached', hindi: 'दोबारा अपडेट या लिमिट पूरी होने पर', desc: 'Understand UIDAI update limits, why a request may be rejected as limit-exceeded, what acknowledgement/EID details to keep, and how to ask UIDAI about the official exception route. Approval is not guaranteed.', hiDesc: 'UIDAI की अपडेट सीमा, Limit Exceeded रिजेक्शन, acknowledgement/EID संभालना और आधिकारिक exception प्रक्रिया के लिए UIDAI से कैसे संपर्क करें—जानें। मंजूरी की गारंटी नहीं है।', tone: 'from-violet-50 to-purple-100', ink: 'text-violet-900' },
    { icon: <FileCheck2 size={22}/>, title: 'First-Time Correction', hindi: 'पहली बार सुधार कैसे करें?', desc: 'First-time examples: correcting your own first or middle name, adding/correcting a surname, fixing a child’s name in Aadhaar, or adding a child’s name when the birth was registered without one, or correcting a genuine spelling/entry error in a birth record. Aadhaar updates go through UIDAI; birth-record additions/corrections go to the local Registrar under applicable timelines and state rules.', hiDesc: 'पहली बार अपने First/Middle Name में सुधार, सरनेम जोड़ना/ठीक करना, बच्चे के Aadhaar में नाम सुधारना या जन्म के समय नाम दर्ज न हुआ हो तो बच्चे का नाम दर्ज करवाना अथवा जन्म रिकॉर्ड की वास्तविक स्पेलिंग/एंट्री गलती ठीक करना—इनके उदाहरण समझें। Aadhaar का काम UIDAI और जन्म रिकॉर्ड में नाम जोड़ने/सुधारने का काम लागू समय-सीमा व राज्य नियमों के अनुसार स्थानीय Registrar करता है।', tone: 'from-emerald-50 to-green-100', ink: 'text-emerald-900' },
    { icon: <BookOpenCheck size={22}/>, title: 'Father Name & C/O Update', hindi: 'पिता का नाम और C/O अपडेट', desc: 'Learn how parent/guardian details relate to the Aadhaar address, what C/O means, when it may be omitted, and why a C/O entry is not proof of a legal relationship. Check the current UIDAI/HoF process before applying.', hiDesc: 'Aadhaar के पते में माता-पिता/अभिभावक का विवरण कैसे जुड़ता है, C/O का अर्थ क्या है, इसे कब खाली छोड़ा जा सकता है और C/O कानूनी रिश्ते का प्रमाण क्यों नहीं है—समझें। आवेदन से पहले UIDAI/HoF की मौजूदा प्रक्रिया जाँचें।', tone: 'from-rose-50 to-pink-100', ink: 'text-rose-900' },
    { icon: <ShieldCheck size={22}/>, title: 'Documents & Step-by-Step Guidance', hindi: 'दस्तावेज और स्टेप-बाय-स्टेप गाइड', desc: 'Learn the difference between PoI (Proof of Identity) and PoA (Proof of Address), how to match the applicant’s name and details, prepare clear document scans, check the current accepted-document list and avoid incomplete applications.', hiDesc: 'PoI (पहचान का प्रमाण) और PoA (पते का प्रमाण) का अंतर, आवेदक के नाम/विवरण का मिलान, साफ दस्तावेज स्कैन, मान्य दस्तावेजों की मौजूदा सूची और अधूरे आवेदन से बचना सीखें।', tone: 'from-cyan-50 to-teal-100', ink: 'text-teal-900' },
  ];
  return <section id="premium-guides-intro" aria-labelledby="premium-guides-home-title" className="mx-auto w-full max-w-7xl px-3 py-6 sm:px-6 sm:py-8 lg:px-8">
    <div className="relative overflow-hidden rounded-[28px] border border-amber-300/70 bg-gradient-to-br from-[#101c38] via-[#172744] to-[#260f2d] p-5 shadow-[0_22px_60px_-28px_rgba(8,16,38,.75)] sm:p-8 lg:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-rose-500/20 blur-3xl"/>
      <div className="relative">
    <style>{`
      @keyframes pg-book-open { 0%,100% { transform: perspective(90px) rotateY(0deg) scale(1); } 35%,65% { transform: perspective(90px) rotateY(-24deg) scale(1.04); } }
      @keyframes pg-check-pop { 0%,24% { opacity:0; transform:scale(.35) rotate(-18deg); } 42% { opacity:1; transform:scale(1.18) rotate(7deg); } 55%,100% { opacity:1; transform:scale(1) rotate(0); } }
      @keyframes pg-audio-wave { 0%,100% { transform:scaleY(.55); opacity:.72; } 50% { transform:scaleY(1.25); opacity:1; } }
      @keyframes pg-video-pulse { 0%,100% { transform:scale(1); filter:drop-shadow(0 0 0 rgba(255,255,255,0)); } 50% { transform:scale(1.13); filter:drop-shadow(0 0 7px rgba(255,255,255,.65)); } }
      @keyframes pg-icon-float { 0%,100% { transform:translateY(0) rotate(0); } 35% { transform:translateY(-3px) rotate(-4deg); } 70% { transform:translateY(1px) rotate(3deg); } }
      @keyframes pg-check-draw { 0%,18% { stroke-dashoffset:22; opacity:.35; } 55%,100% { stroke-dashoffset:0; opacity:1; } }
      .pg-format-card { position:relative; isolation:isolate; overflow:hidden; border:1px solid rgba(255,255,255,.22); box-shadow:0 8px 18px -12px rgba(15,23,42,.65); transition:transform .2s ease,box-shadow .2s ease; }
      .pg-format-card:hover { transform:translateY(-3px); box-shadow:0 13px 24px -12px rgba(15,23,42,.7); }
      .pg-book-motion { animation:pg-book-open 3.4s ease-in-out infinite; transform-origin:center; }
      .pg-check-motion { animation:pg-check-pop 3.4s ease-out infinite; transform-origin:center; }
      .pg-audio-motion { animation:pg-audio-wave 1.05s ease-in-out infinite; transform-origin:center; }
      .pg-video-motion { animation:pg-video-pulse 1.8s ease-in-out infinite; transform-origin:center; }
      .pg-topic-icon { animation:pg-icon-float 3.8s ease-in-out infinite; transform-origin:center; }
      .pg-topic-card:nth-child(2) .pg-topic-icon { animation-delay:.25s; }
      .pg-topic-card:nth-child(3) .pg-topic-icon { animation-delay:.5s; }
      .pg-topic-card:nth-child(4) .pg-topic-icon { animation-delay:.75s; }
      .pg-topic-card:nth-child(5) .pg-topic-icon { animation-delay:1s; }
      .pg-topic-card:nth-child(6) .pg-topic-icon { animation-delay:1.25s; }
      .pg-topic-card:nth-child(4) .pg-topic-icon svg path { stroke-dasharray:22; animation:pg-check-draw 3.8s ease-in-out infinite; }
      @media (prefers-reduced-motion:reduce) { .pg-format-card,.pg-book-motion,.pg-check-motion,.pg-audio-motion,.pg-video-motion,.pg-topic-icon,.pg-topic-icon svg path { animation:none!important; transition:none!important; } }
    `}</style>

        <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-rose-950/70 px-3 py-1 text-[10px] font-extrabold tracking-[.16em] text-amber-200 shadow-sm"><BookOpenCheck size={14}/> TANSHU ONLINE • PREMIUM GUIDES</div>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
          <div className="min-w-0">
            <div className="relative mb-5 aspect-[16/5] min-h-[112px] w-full max-w-3xl overflow-hidden rounded-2xl border border-amber-300/35 bg-gradient-to-br from-[#182d50] via-[#13213d] to-[#3b173b] shadow-[0_18px_42px_-24px_rgba(0,0,0,.8)] sm:mb-6 sm:aspect-[16/4.6]">
              {(() => {
                const videoUrl = media['homepage.premium-guides']?.videoUrl?.trim() || '';
                const videoPath = videoUrl.split('?')[0].toLowerCase();
                const validVideo = videoUrl.startsWith('https://') && (videoPath.endsWith('.mp4') || videoPath.endsWith('.webm'));
                if (validVideo) return <video key={videoUrl} src={videoUrl} autoPlay muted loop playsInline preload="metadata" aria-label={hi ? 'दस्तावेज़ों का डेमो वीडियो' : 'Document showcase video'} className="absolute inset-0 h-full w-full object-cover"/>;
                if (media['homepage.premium-guides']?.imageUrl) return <img src={media['homepage.premium-guides'].imageUrl} alt={hi ? 'आधार, PAN और प्रमाणपत्र के नमूना दस्तावेज़' : 'Sample Aadhaar, PAN and certificate documents'} loading="lazy" className="absolute inset-0 h-full w-full object-cover"/>;
                return <div className="absolute inset-0 flex items-center justify-center gap-2 px-3 sm:gap-4 sm:px-6">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(218,180,91,.2),transparent_45%),radial-gradient(ellipse_at_85%_80%,rgba(190,24,93,.22),transparent_48%)]"/>
                  <div className="relative z-10 w-[28%] max-w-[150px] -rotate-6 rounded-lg border border-amber-200/80 bg-[#fffaf0] p-2 shadow-xl sm:p-3">
                    <div className="text-[7px] font-black tracking-wider text-rose-900 sm:text-[9px]">INDIA · SAMPLE</div><div className="mt-2 flex items-center gap-2"><div className="h-7 w-7 rounded-full bg-gradient-to-br from-amber-200 to-rose-200 sm:h-10 sm:w-10"/><div className="min-w-0 flex-1 space-y-1"><div className="h-1.5 w-full rounded bg-slate-400/70"/><div className="h-1.5 w-3/4 rounded bg-slate-300"/></div></div><div className="mt-2 h-1.5 w-full rounded bg-slate-300"/><div className="mt-1 h-1.5 w-2/3 rounded bg-slate-300"/><div className="mt-2 text-center text-[8px] font-black text-rose-900 sm:text-[10px]">AADHAAR · DEMO</div>
                  </div>
                  <div className="relative z-10 w-[28%] max-w-[150px] rotate-3 rounded-lg border border-sky-200 bg-gradient-to-br from-[#f1fbff] to-[#dbeafe] p-2 shadow-xl sm:p-3">
                    <div className="text-[7px] font-black tracking-wider text-sky-900 sm:text-[9px]">INCOME TAX DEPT.</div><div className="mt-2 flex items-center gap-2"><div className="grid h-7 w-7 place-items-center rounded bg-sky-200 text-[8px] font-black text-sky-900 sm:h-10 sm:w-10 sm:text-xs">PAN</div><div className="min-w-0 flex-1 space-y-1"><div className="h-1.5 w-full rounded bg-sky-800/40"/><div className="h-1.5 w-2/3 rounded bg-sky-800/20"/></div></div><div className="mt-2 text-center text-[8px] font-black text-sky-900 sm:text-[10px]">PAN CARD · DEMO</div>
                  </div>
                  <div className="relative z-10 w-[28%] max-w-[150px] -rotate-2 rounded-lg border border-emerald-200 bg-[#f4fff8] p-2 shadow-xl sm:p-3">
                    <div className="text-[7px] font-black tracking-wider text-emerald-900 sm:text-[9px]">REGISTRATION RECORD</div><div className="mt-2 flex items-center gap-2"><div className="grid h-7 w-7 place-items-center rounded bg-emerald-100 text-emerald-800 sm:h-10 sm:w-10 sm:text-xs">CERT</div><div className="min-w-0 flex-1 space-y-1"><div className="h-1.5 w-full rounded bg-emerald-800/30"/><div className="h-1.5 w-3/4 rounded bg-emerald-800/20"/></div></div><div className="mt-2 text-center text-[8px] font-black text-emerald-900 sm:text-[10px]">BIRTH CERT. · DEMO</div>
                  </div>
                  <span className="absolute bottom-2 left-2 rounded-full border border-amber-200/30 bg-slate-950/65 px-2 py-1 text-[7px] font-bold tracking-wider text-amber-100 sm:bottom-3 sm:left-4 sm:text-[9px]">ILLUSTRATIVE SAMPLES · NO REAL PERSONAL DATA</span>
                </div>;
              })()}
              {media['homepage.premium-guides']?.videoUrl && <span className="absolute right-2 top-2 rounded-full border border-white/20 bg-slate-950/65 px-2 py-1 text-[8px] font-bold text-white">VIDEO · MUTED</span>}
            </div>
            {showcaseTopics.length > 0 && <section aria-label={hi ? 'दस्तावेज़ और सीखने के वीडियो' : 'Document and learning showcase'} className="mt-5 sm:mt-6">
              <div className="mb-3 flex items-center justify-between gap-2"><h3 className="text-sm font-extrabold tracking-wide text-amber-100 sm:text-base">{hi ? 'दस्तावेज़ और सीखने की झलक' : 'DOCUMENT & LEARNING SHOWCASE'}</h3><span className="text-[9px] font-semibold text-slate-300 sm:text-[10px]">{hi ? 'फोटो और छोटे वीडियो' : 'Photos & short videos'}</span></div>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {showcaseTopics.map((topic:any) => {
                  const videoPath = (topic.videoUrl || '').split('?')[0].toLowerCase();
                  const validVideo = /^https:\/\//i.test(topic.videoUrl || '') && (videoPath.endsWith('.mp4') || videoPath.endsWith('.webm'));
                  const playing = playingTopic === topic.id && validVideo;
                  return <article key={topic.id} className="min-w-0 overflow-hidden rounded-xl border border-amber-200/30 bg-slate-950/70 shadow-lg">
                    <div className="relative aspect-[9/16] overflow-hidden bg-gradient-to-br from-slate-800 via-slate-900 to-rose-950">
                      {playing ? <video key={topic.videoUrl} src={topic.videoUrl} controls autoPlay playsInline className="absolute inset-0 h-full w-full object-contain" onEnded={() => setPlayingTopic('')}/> : topic.imageUrl ? <img src={topic.imageUrl} alt={hi ? (topic.hindiTitle || topic.title) : topic.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover"/> : <div className="absolute inset-0 flex items-center justify-center p-2 text-center"><span className="text-[10px] font-bold leading-4 text-slate-300 sm:text-xs">{hi ? (topic.hindiTitle || topic.title) : topic.title}</span></div>}
                      {validVideo && !playing && <button type="button" onClick={() => setPlayingTopic(topic.id)} aria-label={hi ? (topic.hindiTitle || topic.title) + ' वीडियो चलाएँ' : 'Play ' + topic.title + ' video'} className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-slate-950/75 text-white shadow-xl transition hover:scale-110 sm:h-11 sm:w-11"><span className="ml-0.5 text-lg">▶</span></button>}
                    </div>
                    <div className="px-2 py-2 text-center"><p className="line-clamp-2 text-[10px] font-extrabold leading-4 text-white sm:text-xs">{hi ? (topic.hindiTitle || topic.title) : topic.title}</p><p className="mt-1 text-[8px] font-semibold text-amber-200/80 sm:text-[9px]">{validVideo ? (hi ? 'वीडियो देखें' : 'Watch video') : (hi ? 'फोटो' : 'Photo')}</p></div>
                  </article>;
                })}
              </div>
            </section>}
            <h2 id="premium-guides-home-title" className="max-w-3xl text-2xl font-black leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">{hi ? 'आधार और जरूरी दस्तावेज़ों में सुधार की सही प्रक्रिया सीखें' : 'Learn the right process for Aadhaar and important document updates'}</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-100/90 sm:text-base">{hi ? 'DOB, नाम, सरनेम या पिता के नाम में सुधार करवाना है? अपनी स्थिति के अनुसार प्रक्रिया, जरूरी प्रमाण और अगले कदम को आसान भाषा में समझें।' : 'Need to correct your date of birth, name, surname or father’s name? Understand the process, supporting proof and next steps for your situation in simple language.'}</p>
            <p className="mt-2 max-w-3xl text-xs leading-6 text-slate-300">{hi ? 'पहली बार सुधार हो या दोबारा अनुरोध और लिमिट की समस्या — गाइड में लागू आधिकारिक नियमों और उपलब्ध विकल्पों को समझाया जाएगा।' : 'Whether it is a first-time correction, a repeat request or an update-limit issue, guides explain the applicable official rules and available options.'}</p>
          </div>
          <div className="rounded-2xl border border-amber-300/70 bg-gradient-to-br from-white via-[#fffaf2] to-rose-50 p-4 shadow-[0_12px_32px_-18px_rgba(0,0,0,.55)] sm:p-5">
            <div className="mb-4 relative aspect-[16/7] w-full overflow-hidden rounded-xl border border-amber-200/80 bg-slate-900 shadow-inner">
              <img
                src={media['homepage.premium-guides']?.imageUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1280&q=85'}
                alt={hi ? 'प्रीमियम दस्तावेज़ गाइड' : 'Premium document guidance'}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/25 to-transparent"/>
              <div className="absolute inset-y-0 left-0 flex max-w-[78%] flex-col justify-center p-3 sm:p-4">
                <span className="text-[9px] font-black tracking-[.18em] text-amber-200 sm:text-[10px]">TANSHU ONLINE</span>
                <span className="mt-1 text-sm font-black leading-tight text-white drop-shadow sm:text-lg">{hi ? 'सही जानकारी · सही दस्तावेज़ · सही अगला कदम' : 'Clear guidance · Relevant documents · Next steps'}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-rose-100 to-amber-100 text-rose-950"><BookOpenCheck size={25}/></span>
              <div><div className="text-sm font-extrabold text-slate-900">{hi ? 'सीखने के विकल्प' : 'Learning formats'}</div><div className="mt-1 text-xs text-slate-500">{hi ? 'लिखित गाइड उपलब्ध · ऑडियो बाद में जोड़ा जा सकता है · वीडियो जल्द आएगा' : 'Written Guide available · Audio may be added later · Video coming soon'}</div></div>
            </div>
            <div className="mt-4 grid grid-cols-1 min-[420px]:grid-cols-3 gap-2">
              <div className="pg-format-card rounded-xl bg-gradient-to-br from-[#5b1238] via-[#861747] to-[#3c1748] p-3 text-center text-white">
                <span className="relative mx-auto grid h-8 w-9 place-items-center text-amber-200"><BookOpen size={25} className="pg-book-motion"/><Check size={13} className="pg-check-motion absolute -right-1 -top-1 rounded-full bg-emerald-400 p-[2px] text-white"/></span>
                <div className="mt-2 text-[11px] font-extrabold text-white">{hi ? 'लिखित गाइड' : 'Written Guide'}</div><div className="mt-1 text-[9px] font-semibold text-rose-100/90">{hi ? 'पढ़ें और समझें' : 'Read & understand'}</div>
              </div>
              <div className="pg-format-card rounded-xl bg-gradient-to-br from-[#075985] via-[#0e7490] to-[#164e63] p-3 text-center text-white">
                <span className="mx-auto flex h-8 items-center justify-center gap-[3px] text-cyan-100"><i className="pg-audio-motion h-3 w-[3px] rounded-full bg-current"/><i className="pg-audio-motion h-6 w-[3px] rounded-full bg-current"/><i className="pg-audio-motion h-4 w-[3px] rounded-full bg-current"/><i className="pg-audio-motion h-7 w-[3px] rounded-full bg-current"/><i className="pg-audio-motion h-3 w-[3px] rounded-full bg-current"/><AudioLines size={19} className="ml-1"/></span>
                <div className="mt-2 text-[11px] font-extrabold text-white">{hi ? 'ऑडियो' : 'Audio'}</div><div className="mt-1 text-[9px] font-semibold text-cyan-100/90">{hi ? 'भविष्य में संभव' : 'May be added later'}</div>
              </div>
              <div className="pg-format-card rounded-xl bg-gradient-to-br from-[#86104b] via-[#be185d] to-[#701a75] p-3 text-center text-white">
                <span className="relative mx-auto grid h-8 w-9 place-items-center text-pink-100"><Video size={25} className="pg-video-motion"/><Play size={10} className="absolute text-white"/></span>
                <div className="mt-2 text-[11px] font-extrabold text-white">{hi ? 'वीडियो' : 'Video'}</div><div className="mt-1 text-[9px] font-semibold text-pink-100/90">{hi ? 'जल्द उपलब्ध' : 'Coming Soon'}</div>
              </div>
            </div>
            <a href={PREMIUM_GUIDES_URL} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#790b3b] via-[#9b1249] to-[#6f123e] px-5 py-3 text-sm font-extrabold text-white shadow-md shadow-rose-900/20 transition hover:from-[#5b082c] hover:to-[#4b1235]">{hi ? 'सभी प्रीमियम गाइड देखें' : 'Explore Premium Guides'} <ArrowRight size={16}/></a>
          </div>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {topics.map((topic) => <a key={topic.title} href={PREMIUM_GUIDES_URL} className={`pg-topic-card group rounded-2xl border border-white/90 bg-gradient-to-br ${topic.tone} p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600`}>
            <div className={`flex items-center gap-3 ${topic.ink}`}><span className="pg-topic-icon grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/90 shadow-sm">{topic.icon}</span><h3 className="text-sm font-extrabold leading-5 text-slate-950">{hi ? topic.hindi : topic.title}</h3></div>
            <p className="mt-3 text-xs leading-6 text-slate-700">{hi ? topic.hiDesc : topic.desc}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-900">{hi ? 'गाइड देखें' : 'Explore guide'} <ArrowRight size={13} className="transition-transform group-hover:translate-x-1"/></span>
          </a>)}
        </div>
        <p className="mt-5 text-[11px] leading-5 text-slate-300">{hi ? 'जानकारी सीखने और मार्गदर्शन के लिए है। अंतिम पात्रता, दस्तावेज और स्वीकृति संबंधित सरकारी विभाग/UIDAI के वर्तमान नियमों पर निर्भर करते हैं।' : 'Guides are for learning and assistance. Final eligibility, documents and approval depend on current UIDAI and relevant government rules.'}</p>
      </div>
    </div>
  </section>;
};

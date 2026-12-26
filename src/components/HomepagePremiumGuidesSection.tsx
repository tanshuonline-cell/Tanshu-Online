import React from 'react';
import { ArrowRight, BookOpenCheck, CalendarDays, FileCheck2, Headphones, RefreshCw, ShieldCheck, UserRoundPen, Video } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const PREMIUM_GUIDES_URL = 'https://8fee5643.tanshu-premium-guides.pages.dev';

export const HomepagePremiumGuidesSection: React.FC = () => {
  const { isHindi } = useLanguage();
  const hi = isHindi;
  const topics = [
    { icon: <CalendarDays size={22}/>, title: 'Date of Birth (DOB) Correction', hindi: 'जन्मतिथि (DOB) में सुधार', desc: 'Understand first-time updates, repeat requests, proof requirements and the correct next step.', hiDesc: 'पहली बार सुधार, दोबारा अनुरोध, जरूरी प्रमाण और आगे का सही कदम समझें।', tone: 'from-amber-50 to-orange-100', ink: 'text-amber-900' },
    { icon: <UserRoundPen size={22}/>, title: 'Name & Surname Correction', hindi: 'नाम और सरनेम में सुधार', desc: 'Learn about spelling differences, surname changes and supporting documents.', hiDesc: 'नाम की स्पेलिंग, सरनेम बदलने और सहायक दस्तावेजों की जानकारी लें।', tone: 'from-sky-50 to-blue-100', ink: 'text-blue-900' },
    { icon: <RefreshCw size={22}/>, title: 'Repeat Update / Limit Reached', hindi: 'दोबारा अपडेट या लिमिट पूरी होने पर', desc: 'Know what options may be available when an update limit is reached, including the applicable official exception route.', hiDesc: 'अपडेट लिमिट पूरी होने पर उपलब्ध विकल्प और लागू आधिकारिक अपवाद प्रक्रिया समझें।', tone: 'from-violet-50 to-purple-100', ink: 'text-violet-900' },
    { icon: <FileCheck2 size={22}/>, title: 'First-Time Correction', hindi: 'पहली बार सुधार कैसे करें?', desc: 'Check the right process, valid proof and common application mistakes before applying.', hiDesc: 'आवेदन से पहले सही प्रक्रिया, मान्य प्रमाण और आम गलतियाँ समझें।', tone: 'from-emerald-50 to-green-100', ink: 'text-emerald-900' },
    { icon: <BookOpenCheck size={22}/>, title: 'Father Name & C/O Update', hindi: 'पिता का नाम और C/O अपडेट', desc: 'Understand what the record displays and which correction route applies to your case.', hiDesc: 'रिकॉर्ड में क्या दिखता है और आपके मामले में कौन-सा सुधार रास्ता लागू है, जानें।', tone: 'from-rose-50 to-pink-100', ink: 'text-rose-900' },
    { icon: <ShieldCheck size={22}/>, title: 'Documents & Step-by-Step Guidance', hindi: 'दस्तावेज और स्टेप-बाय-स्टेप गाइड', desc: 'Prepare a document checklist, understand the application flow and verify official requirements.', hiDesc: 'दस्तावेजों की सूची, आवेदन का क्रम और आधिकारिक शर्तें समझें।', tone: 'from-cyan-50 to-teal-100', ink: 'text-teal-900' },
  ];
  return <section id="premium-guides-intro" aria-labelledby="premium-guides-home-title" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <div className="relative overflow-hidden rounded-[28px] border border-amber-300/70 bg-gradient-to-br from-[#101c38] via-[#172744] to-[#260f2d] p-5 shadow-[0_22px_60px_-28px_rgba(8,16,38,.75)] sm:p-8 lg:p-10">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-rose-500/20 blur-3xl"/>
      <div className="relative">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-rose-950/70 px-3 py-1 text-[10px] font-extrabold tracking-[.16em] text-amber-200 shadow-sm"><BookOpenCheck size={14}/> TANSHU ONLINE • PREMIUM GUIDES</div>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1.1fr_.9fr] lg:items-end">
          <div>
            <h2 id="premium-guides-home-title" className="max-w-3xl text-2xl font-black leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">{hi ? 'आधार और जरूरी दस्तावेज़ों में सुधार की सही प्रक्रिया सीखें' : 'Learn the right process for Aadhaar and important document updates'}</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-100/90 sm:text-base">{hi ? 'DOB, नाम, सरनेम या पिता के नाम में सुधार करवाना है? अपनी स्थिति के अनुसार प्रक्रिया, जरूरी प्रमाण और अगले कदम को आसान भाषा में समझें।' : 'Need to correct your date of birth, name, surname or father’s name? Understand the process, supporting proof and next steps for your situation in simple language.'}</p>
            <p className="mt-2 max-w-3xl text-xs leading-6 text-slate-300">{hi ? 'पहली बार सुधार हो या दोबारा अनुरोध और लिमिट की समस्या — गाइड में लागू आधिकारिक नियमों और उपलब्ध विकल्पों को समझाया जाएगा।' : 'Whether it is a first-time correction, a repeat request or an update-limit issue, guides explain the applicable official rules and available options.'}</p>
          </div>
          <div className="rounded-2xl border border-amber-300/70 bg-gradient-to-br from-white via-[#fffaf2] to-rose-50 p-4 shadow-[0_12px_32px_-18px_rgba(0,0,0,.55)] sm:p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-rose-100 to-amber-100 text-rose-950"><BookOpenCheck size={25}/></span>
              <div><div className="text-sm font-extrabold text-slate-900">{hi ? 'एक जगह सीखने के तीन तरीके' : 'Three ways to learn in one place'}</div><div className="mt-1 text-xs text-slate-500">{hi ? 'अपनी सुविधा के अनुसार चुनें' : 'Choose the format that suits you'}</div></div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-amber-50 p-3 text-center"><BookOpenCheck className="mx-auto text-amber-800" size={20}/><div className="mt-2 text-[11px] font-bold text-slate-800">{hi ? 'लिखित गाइड' : 'Written Guide'}</div></div>
              <div className="rounded-xl bg-sky-50 p-3 text-center"><Headphones className="mx-auto text-sky-800" size={20}/><div className="mt-2 text-[11px] font-bold text-slate-800">{hi ? 'ऑडियो' : 'Audio'}</div></div>
              <div className="rounded-xl bg-violet-50 p-3 text-center"><Video className="mx-auto text-violet-800" size={20}/><div className="mt-2 text-[11px] font-bold text-slate-800">{hi ? 'वीडियो' : 'Video'}</div></div>
            </div>
            <a href={PREMIUM_GUIDES_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#790b3b] via-[#9b1249] to-[#6f123e] px-5 py-3 text-sm font-extrabold text-white shadow-md shadow-rose-900/20 transition hover:from-[#5b082c] hover:to-[#4b1235]">{hi ? 'सभी प्रीमियम गाइड देखें' : 'Explore Premium Guides'} <ArrowRight size={16}/></a>
          </div>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {topics.map((topic) => <a key={topic.title} href={PREMIUM_GUIDES_URL} target="_blank" rel="noopener noreferrer" className={`group rounded-2xl border border-white/90 bg-gradient-to-br ${topic.tone} p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600`}>
            <div className={`flex items-center gap-3 ${topic.ink}`}><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/85 shadow-sm">{topic.icon}</span><h3 className="text-sm font-extrabold leading-5 text-slate-950">{hi ? topic.hindi : topic.title}</h3></div>
            <p className="mt-3 text-xs leading-6 text-slate-700">{hi ? topic.hiDesc : topic.desc}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-900">{hi ? 'गाइड देखें' : 'Explore guide'} <ArrowRight size={13} className="transition-transform group-hover:translate-x-1"/></span>
          </a>)}
        </div>
        <p className="mt-5 text-[11px] leading-5 text-slate-300">{hi ? 'जानकारी सीखने और मार्गदर्शन के लिए है। अंतिम पात्रता, दस्तावेज और स्वीकृति संबंधित सरकारी विभाग/UIDAI के वर्तमान नियमों पर निर्भर करते हैं।' : 'Guides are for learning and assistance. Final eligibility, documents and approval depend on current UIDAI and relevant government rules.'}</p>
      </div>
    </div>
  </section>;
};

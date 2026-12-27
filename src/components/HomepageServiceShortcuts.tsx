import React from 'react';
import { ArrowUpRight, BookOpenCheck, FileText, GraduationCap, Landmark, PlayCircle, Sparkles, Wrench } from 'lucide-react';
import cscCyberCafeImage from '../assets/images/cyber_services_center_1793209558824.jpg';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';

const PREMIUM_GUIDES_URL = typeof window !== 'undefined' && window.location.hostname.endsWith('.tanshu-online.pages.dev')
  ? 'https://release-premium-guides-media.tanshu-premium-guides.pages.dev/?mediaApiBase=https%3A%2F%2Frelease-premium-guides-media.tanshu-online.pages.dev'
  : 'https://tanshu-premium-guides.pages.dev';

type MainService = {
  id: string;
  title: string;
  hindi: string;
  subtitle: string;
  hiSubtitle: string;
  image: string;
  mediaKey: string;
  tone: string;
  accent: string;
  icon: React.ReactNode;
};

const mainServices: MainService[] = [
  {
    id: 'quick-government',
    title: 'Quick Government Services',
    hindi: 'त्वरित सरकारी सेवाएँ',
    subtitle: 'Find Aadhaar, PAN and state-wise document services.',
    hiSubtitle: 'Aadhaar, PAN और राज्यवार दस्तावेज़ सेवाएँ आसानी से खोजें।',
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&q=85',
    mediaKey: 'showcase.quick-government',
    tone: 'from-[#102b4d] via-[#173d62] to-[#10243f]',
    accent: 'text-amber-200',
    icon: <Landmark size={23} />,
  },
  {
    id: 'premium-guides',
    title: 'Learn the Right Process',
    hindi: 'Aadhaar और जरूरी दस्तावेज़ अपडेट की सही प्रक्रिया सीखें',
    subtitle: 'Tanshu Online Premium Guides · Clear, practical step-by-step guidance.',
    hiSubtitle: 'Tanshu Online Premium Guides · आसान भाषा में सही और स्टेप-बाय-स्टेप जानकारी।',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&q=85',
    mediaKey: 'showcase.premium-guides',
    tone: 'from-[#4a1029] via-[#791c3d] to-[#25152f]',
    accent: 'text-amber-200',
    icon: <BookOpenCheck size={23} />,
  },
  {
    id: 'digital-seva',
    title: 'Digital Seva Center',
    hindi: 'डिजिटल सेवा सेंटर',
    subtitle: 'Assistance for government services and document applications.',
    hiSubtitle: 'सरकारी सेवाओं और दस्तावेज़ संबंधी आवेदनों में सहायता।',
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200&q=85',
    mediaKey: 'brand.digital-seva',
    tone: 'from-[#3b1025] via-[#741d3b] to-[#25172d]',
    accent: 'text-rose-100',
    icon: <FileText size={23} />,
  },
  {
    id: 'video-learning',
    title: 'Video Learning Center',
    hindi: 'वीडियो लर्निंग सेंटर',
    subtitle: 'Learn useful digital processes through practical videos.',
    hiSubtitle: 'प्रैक्टिकल वीडियो के माध्यम से जरूरी डिजिटल प्रक्रियाएँ सीखें।',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&q=85',
    mediaKey: 'showcase.video-learning',
    tone: 'from-[#123c4b] via-[#14566a] to-[#102d42]',
    accent: 'text-cyan-100',
    icon: <PlayCircle size={23} />,
  },
  {
    id: 'academy',
    title: 'Learn and Earn Academy',
    hindi: 'सीखो और कमाओ अकादमी',
    subtitle: 'Online courses, YouTube, editing, AI and digital skills.',
    hiSubtitle: 'Online Courses, YouTube, एडिटिंग, AI और डिजिटल स्किल्स।',
    image: '/images/academy-presenters.jpg',
    mediaKey: 'academy.presenter',
    tone: 'from-[#20204c] via-[#343078] to-[#192c50]',
    accent: 'text-sky-100',
    icon: <GraduationCap size={23} />,
  },
  {
    id: 'csc-tools',
    title: 'Explore CSC Tools',
    hindi: 'CSC टूल्स देखें',
    subtitle: 'Useful digital tools for CSC operators and cyber cafes.',
    hiSubtitle: 'CSC ऑपरेटर और साइबर कैफे के लिए उपयोगी डिजिटल टूल्स।',
    image: '',
    mediaKey: 'showcase.csc-tools',
    tone: 'from-[#4a2c12] via-[#875018] to-[#302316]',
    accent: 'text-amber-100',
    icon: <Wrench size={23} />,
  },
];

export const HomepageServiceShortcuts: React.FC<{
  onOpenQuickGovernment: () => void;
  onOpenVideoLearning: () => void;
  onOpenAcademy: () => void;
}> = ({ onOpenQuickGovernment, onOpenVideoLearning, onOpenAcademy }) => {
  const { isHindi } = useLanguage();
  const { media } = useSiteMedia();

  const open = (id: string) => {
    if (id === 'quick-government') {
      onOpenQuickGovernment();
      return;
    }
    if (id === 'premium-guides') {
      window.open(PREMIUM_GUIDES_URL, '_blank', 'noopener,noreferrer');
      return;
    }
    if (id === 'digital-seva') {
      window.location.assign('/digital-seva');
      return;
    }
    if (id === 'video-learning') {
      onOpenVideoLearning();
      return;
    }
    if (id === 'academy') {
      onOpenAcademy();
      return;
    }
    if (id === 'csc-tools') {
      window.open('https://tanshu-digital-tools.pages.dev', '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section aria-labelledby="homepage-main-services" className="relative mx-auto w-full max-w-7xl overflow-hidden px-4 pb-8 pt-7 sm:px-6 sm:pb-10 lg:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-10 h-48 rounded-full bg-[radial-gradient(ellipse,rgba(216,189,114,.13),transparent_68%)]" />
      <div className="relative mb-6 flex flex-col items-center text-center">
        <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-amber-50 px-3 py-1 text-[10px] font-black uppercase tracking-[.18em] text-amber-900 shadow-sm">
          <Sparkles size={13} /> {isHindi ? 'TANSHU ONLINE · मुख्य सुविधाएँ' : 'TANSHU ONLINE · FEATURED DESTINATIONS'}
        </span>
        <h2 id="homepage-main-services" className="text-balance text-2xl font-black tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
          {isHindi ? 'आपकी जरूरत की हर मुख्य सुविधा, एक ही जगह' : 'Everything Important, All in One Place'}
        </h2>
        <p className="mt-2 max-w-2xl text-xs font-medium leading-6 text-slate-600 sm:text-sm">
          {isHindi ? 'सरकारी सेवाओं से लेकर सीखने और डिजिटल टूल्स तक — अपनी जरूरत का विकल्प चुनें।' : 'From government services to learning and digital tools — choose the destination you need.'}
        </p>
        <span aria-hidden="true" className="mt-4 h-[3px] w-24 rounded-full bg-gradient-to-r from-transparent via-amber-500 to-transparent" />
      </div>

      <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {mainServices.map((item, index) => {
          const image = media[item.mediaKey]?.imageUrl || item.image || cscCyberCafeImage;
          const isGuides = item.id === 'premium-guides';
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => open(item.id)}
              className="group relative isolate flex min-h-[218px] overflow-hidden rounded-[24px] border border-slate-200 bg-slate-950 text-left shadow-[0_12px_30px_-18px_rgba(15,23,42,.55)] transition duration-300 hover:-translate-y-1 hover:border-amber-300/80 hover:shadow-[0_22px_42px_-18px_rgba(15,23,42,.48)] focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/70 sm:min-h-[236px]"
              aria-label={isHindi ? item.hindi : item.title}
            >
              <img src={image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-35 transition duration-700 group-hover:scale-[1.06] group-hover:opacity-45" />
              <div className={`absolute inset-0 bg-gradient-to-br ${item.tone} opacity-[.94] mix-blend-multiply`} />
              <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(5,15,30,.96)_0%,rgba(5,15,30,.72)_52%,rgba(5,15,30,.24)_100%)]" />
              <div aria-hidden="true" className="absolute inset-3 rounded-[17px] border border-white/15 transition duration-300 group-hover:inset-2 group-hover:border-amber-200/45" />
              <div aria-hidden="true" className="absolute -right-12 -top-16 h-40 w-40 rounded-full border border-white/10 transition duration-500 group-hover:scale-125 group-hover:border-amber-200/30" />
              <div className="relative z-10 flex w-full flex-col items-start p-5 sm:p-6">
                <div className="mb-4 flex w-full items-center justify-between">
                  <span className={`grid h-12 w-12 place-items-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur-sm ${item.accent}`}>
                    {item.icon}
                  </span>
                  <span className="rounded-full border border-white/20 bg-black/20 px-2.5 py-1 text-[9px] font-extrabold tracking-[.16em] text-white/80">
                    0{index + 1} / 06
                  </span>
                </div>
                <strong className={`max-w-[92%] text-lg font-black leading-tight tracking-tight text-white sm:text-xl ${isGuides ? 'text-amber-100' : ''}`}>
                  {isHindi ? item.hindi : item.title}
                </strong>
                <span className="mt-2 max-w-[95%] text-xs font-semibold leading-5 text-white/80 sm:text-[13px]">
                  {isHindi ? item.hiSubtitle : item.subtitle}
                </span>
                {isGuides && <span className="mt-1 text-[10px] font-extrabold uppercase tracking-[.12em] text-amber-200">Tanshu Online Premium Guides</span>}
                <span className="mt-auto inline-flex items-center gap-2 pt-5 text-xs font-black text-amber-200 transition group-hover:gap-3">
                  {isHindi ? 'आगे बढ़ें' : 'Explore'} <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-200/65 to-transparent" />
            </button>
          );
        })}
      </div>
    </section>
  );
};

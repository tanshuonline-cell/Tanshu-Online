import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';
import { BriefcaseBusiness, Languages, ShieldCheck, PlayCircle, UsersRound, type LucideIcon } from 'lucide-react';

type HighlightItem = {
  icon: LucideIcon;
  value?: string;
  valueEn?: string;
  valueHi?: string;
  active?: boolean;
  titleEn: string;
  titleHi: string;
  detailEn: string;
  detailHi: string;
};

const highlights: HighlightItem[] = [
  {
    icon: BriefcaseBusiness,
    value: '7',
    active: true,
    titleEn: 'CSC & Cyber Cafe Tools',
    titleHi: 'CSC और साइबर कैफे टूल्स',
    detailEn: 'Useful tools for everyday digital service work',
    detailHi: 'रोज़मर्रा के डिजिटल सेवा कार्यों के उपयोगी टूल्स',
  },
  {
    icon: ShieldCheck,
    valueEn: 'Digital Seva',
    valueHi: 'डिजिटल सेवा',
    titleEn: 'Service Assistance',
    titleHi: 'सेवा सहायता',
    detailEn: 'Guidance for document and government-service requests',
    detailHi: 'दस्तावेज़ और सरकारी सेवा अनुरोधों में सहायता',
  },
  {
    icon: Languages,
    valueEn: 'हिंदी · English',
    valueHi: 'हिंदी · English',
    titleEn: 'Bilingual Experience',
    titleHi: 'दो भाषाओं में सुविधा',
    detailEn: 'Explore key website experiences in both languages',
    detailHi: 'वेबसाइट की प्रमुख सुविधाएँ दोनों भाषाओं में',
  },
  {
    icon: PlayCircle,
    valueEn: 'Written Guides',
    valueHi: 'लिखित गाइड',
    titleEn: 'Written Guides & Learning',
    titleHi: 'लिखित गाइड और सीखना',
    detailEn: 'Written guides are available; audio may be added later.',
    detailHi: 'लिखित गाइड उपलब्ध हैं; ऑडियो भविष्य में जोड़ा जा सकता है।',
  },
  {
    icon: UsersRound,
    value: '1.275K+',
    titleEn: 'Customers & Visitors',
    titleHi: 'ग्राहक और विज़िटर',
    detailEn: 'Unique people reached, including customers',
    detailHi: 'पहुँचे अलग-अलग लोगों में हमारे ग्राहक भी शामिल',
  },
];

export const HomepageHighlights: React.FC = () => {
  const { isHindi } = useLanguage();
  const { media } = useSiteMedia();

  return (
    <section aria-labelledby="tanshu-highlights-title" className="relative overflow-hidden border-b border-rose-100 bg-white py-9 sm:py-11">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-7 max-w-2xl text-center">
          <p data-visual-editor-key="homepage.heading.highlights-eyebrow" className="text-[10px] font-extrabold uppercase tracking-[.24em] text-rose-800 sm:text-xs">
            {isHindi ? (media['homepage.section-headings']?.highlightsEyebrow?.hindiTitle || 'TANSHU ONLINE की खासियत') : (media['homepage.section-headings']?.highlightsEyebrow?.title || 'THE TANSHU ONLINE DIFFERENCE')}
          </p>
          <h2 id="tanshu-highlights-title" data-visual-editor-key="homepage.heading.highlights" className="mt-2 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
            {isHindi ? (media['homepage.section-headings']?.highlights?.hindiTitle || 'एक प्लेटफॉर्म, कई डिजिटल सुविधाएँ') : (media['homepage.section-headings']?.highlights?.title || 'One Platform. Practical Digital Solutions.')}
          </h2>
          <p data-visual-editor-key="homepage.heading.highlights-description" className="mx-auto mt-2 max-w-xl text-xs leading-6 text-slate-600 sm:text-sm">
            {isHindi ? (media['homepage.section-headings']?.highlightsDescription?.hindiTitle || 'डिजिटल काम, सेवा सहायता और सीखने के लिए एक ही जगह।') : (media['homepage.section-headings']?.highlightsDescription?.title || 'A simple place to explore digital tools, service assistance and learning.')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5 lg:gap-4">
          {highlights.map((item) => {
            const Icon = item.icon;
            const value = isHindi ? (item.valueHi || item.value || item.valueEn) : (item.valueEn || item.value || item.valueHi);
            return (
              <article key={item.titleEn} className="group relative min-w-0 overflow-hidden rounded-2xl border border-rose-200/70 bg-gradient-to-br from-[#76172f] via-[#a51f45] to-[#d94b70] p-4 shadow-[0_10px_26px_rgba(127,29,55,.18)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(127,29,55,.26)] sm:p-5">
                <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-pink-200/10 blur-2xl" />
                <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white shadow-inner">
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </div>
                <p className="relative mt-4 break-words text-base font-black leading-tight tracking-tight text-white sm:text-lg">{value}{item.active && <span className="ml-1.5 text-emerald-300">Active</span>}</p>
                <h3 className="relative mt-1 text-xs font-extrabold leading-snug text-white sm:text-sm">{isHindi ? item.titleHi : item.titleEn}</h3>
                <p className="relative mt-2 text-[10px] leading-5 text-rose-50/90 sm:text-xs">{isHindi ? item.detailHi : item.detailEn}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

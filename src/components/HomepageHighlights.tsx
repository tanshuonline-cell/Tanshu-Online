import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { BriefcaseBusiness, Languages, ShieldCheck, PlayCircle, UsersRound, type LucideIcon } from 'lucide-react';

type HighlightItem = {
  icon: LucideIcon;
  value?: string;
  valueEn?: string;
  valueHi?: string;
  titleEn: string;
  titleHi: string;
  detailEn: string;
  detailHi: string;
};

const highlights: HighlightItem[] = [
  {
    icon: BriefcaseBusiness,
    value: '7',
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
    valueEn: 'Learn & Grow',
    valueHi: 'सीखें और आगे बढ़ें',
    titleEn: 'Video Learning',
    titleHi: 'वीडियो लर्निंग',
    detailEn: 'Practical video guides for digital skills',
    detailHi: 'डिजिटल कौशल के लिए उपयोगी वीडियो गाइड',
  },
  {
    icon: UsersRound,
    value: '1,275+',
    titleEn: 'Unique Visitors',
    titleHi: 'अलग-अलग विज़िटर',
    detailEn: 'Real visitors recorded on Tanshu Online',
    detailHi: 'Tanshu Online पर दर्ज वास्तविक विज़िटर',
  },
];

export const HomepageHighlights: React.FC = () => {
  const { isHindi } = useLanguage();

  return (
    <section aria-labelledby="tanshu-highlights-title" className="relative isolate overflow-hidden border-b border-rose-950/30 bg-gradient-to-br from-[#4a102b] via-[#761b43] to-[#9f315d] py-9 sm:py-11">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-28 h-72 w-72 rounded-full bg-pink-300/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 right-0 h-80 w-80 rounded-full bg-fuchsia-300/10 blur-3xl" />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-7 max-w-2xl text-center">
          <p className="text-[10px] font-extrabold uppercase tracking-[.24em] text-pink-200 sm:text-xs">
            {isHindi ? 'TANSHU ONLINE की खासियत' : 'THE TANSHU ONLINE DIFFERENCE'}
          </p>
          <h2 id="tanshu-highlights-title" className="mt-2 text-xl font-black tracking-tight text-white sm:text-2xl">
            {isHindi ? 'एक प्लेटफॉर्म, कई डिजिटल सुविधाएँ' : 'One Platform. Practical Digital Solutions.'}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-pink-100/85 sm:text-sm">
            {isHindi ? 'डिजिटल काम, सेवा सहायता और सीखने के लिए एक ही जगह।' : 'A simple place to explore digital tools, service assistance and learning.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5 lg:gap-4">
          {highlights.map((item) => {
            const Icon = item.icon;
            const value = isHindi ? (item.valueHi || item.value || item.valueEn) : (item.valueEn || item.value || item.valueHi);
            return (
              <article key={item.titleEn} className="group min-w-0 rounded-2xl border border-white/60 bg-white/[.96] p-4 shadow-[0_12px_30px_rgba(35,5,20,.18)] transition-all duration-200 hover:-translate-y-1 hover:border-pink-200 hover:bg-white hover:shadow-[0_18px_36px_rgba(35,5,20,.26)] sm:p-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-800 ring-1 ring-rose-100">
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </div>
                <p className="mt-4 break-words text-base font-black leading-tight tracking-tight text-slate-900 sm:text-lg">{value}</p>
                <h3 className="mt-1 text-xs font-extrabold leading-snug text-slate-800 sm:text-sm">{isHindi ? item.titleHi : item.titleEn}</h3>
                <p className="mt-2 text-[10px] leading-5 text-slate-500 sm:text-xs">{isHindi ? item.detailHi : item.detailEn}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

import React from 'react';
import { ShieldCheck, Cpu, Lock, CheckCircle, Users, Award, FileSpreadsheet } from 'lucide-react';
import cscImg from '../assets/images/cyber_services_center_1793209558824.jpg';
import cardImg from '../assets/images/card_print_utilities_1793209558484.jpg';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';

export const AboutSection: React.FC = () => {
  const { t, isHindi } = useLanguage();
  const { media } = useSiteMedia();
  return (
    <section id="about" className="relative isolate overflow-hidden border-b border-slate-200 bg-white py-10 sm:py-12">
      <style>{`
        .about-lab-grid::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:linear-gradient(rgba(100,116,139,.075) 1px,transparent 1px),linear-gradient(90deg,rgba(100,116,139,.075) 1px,transparent 1px);background-size:38px 38px;mask-image:linear-gradient(to bottom,transparent,black 18%,black 82%,transparent)}
      `}</style>
      <div className="about-lab-grid relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-9">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-blue-700">
            {t('about.kicker', 'ABOUT TANSHU ONLINE')}
          </p>
          <h2 className="mt-2 text-2xl font-black tracking-tight leading-tight text-slate-950 sm:text-3xl lg:text-4xl">
            {t('about.title', 'Digital Tools for India’s CSC Centres, Cyber Cafés & Every Citizen')}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-xs leading-6 text-slate-600 sm:text-sm">
            {t('about.intro', 'Every day, citizens visit CSCs and cyber cafes for digital services and document printing.')}
          </p>
        </div>

        {/* Existing story copy and admin-managed image remain intact. */}
        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-9">
          <div className="space-y-4 lg:col-span-6">
            <p className="text-sm leading-relaxed text-slate-600">
              <strong>TANSHU ONLINE</strong> {t('about.story', 'was created to simplify this work with fast browser tools.')}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl border border-slate-200 bg-white/90 p-3 shadow-sm sm:p-4">
                <span className="text-xl font-bold font-mono text-blue-700 block">18</span>
                <span className="text-xs font-semibold text-slate-800 block mt-0.5">{t('about.utilities', 'Available Utilities')}</span>
                <span className="text-[11px] text-slate-500">{t('about.release', 'Current Release')}</span>
              </div>
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
                <span className="text-xl font-bold font-mono text-emerald-700 block">Hybrid</span>
                <span className="text-xs font-semibold text-slate-800 block mt-0.5">{isHindi ? 'ब्राउज़र-आधारित प्रोसेसिंग' : 'Browser-First Processing'}</span>
                <span className="text-[11px] text-slate-500">{isHindi ? 'Digital Seva अनुरोध सुरक्षित सर्वर पर जाते हैं' : 'Digital Seva requests use secure service servers'}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-1.5 shadow-[0_18px_48px_-24px_rgba(15,23,42,.38)]">
              <img
                src={media['about.story']?.imageUrl || cscImg}
                alt="Common Service Center operator assisting rural citizen with digital paperwork"
                className="h-auto max-h-[390px] w-full rounded-[1.25rem] object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/85 to-transparent text-white text-xs">
                <span className="font-semibold text-amber-300 block">{t('about.empowerment', 'Digital Empowerment')}</span>
                <span className="text-slate-200 text-[11px]">{t('about.empowermentDesc', 'Helping local entrepreneurs deliver reliable citizen services.')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pillars Strip */}
        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">{isHindi ? 'डिवाइस पर प्राथमिक प्रोसेसिंग' : 'Device-First Processing'}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {isHindi ? 'कई फोटो और PDF टूल आपके ब्राउज़र में काम करते हैं। Digital Seva में जमा की गई जानकारी और फाइलें अनुरोध पूरा करने के लिए सुरक्षित सेवा स्टोरेज पर भेजी जाती हैं।' : 'Many photo and PDF tools run in your browser. Information and files submitted through Digital Seva are sent to service storage so the request can be handled.'}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">{t('about.sizingTitle', 'Hardware & Paper Sizing')}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t('about.sizingDesc', 'Tools support practical print sizes and help reduce paper waste.')}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">{t('about.guidanceTitle', 'Reliable Public Guidance')}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t('about.guidanceDesc', 'Step-by-step information with links to official portals.')}
            </p>
          </div>
        </div>

        {/* Independent Advisory Notice Callout */}
        <div className="rounded-2xl border border-slate-300 bg-slate-50/90 p-5 text-xs text-slate-700 shadow-sm space-y-2">
          <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-700" />
            {t('about.transparencyTitle', 'Independent Platform Transparency Declaration')}
          </h4>
          <p className="leading-relaxed">
            {t('about.disclaimer', 'TANSHU ONLINE is an independent platform and is not affiliated with any government department.')}
          </p>
          <p className="leading-relaxed text-slate-500">
            {isHindi ? 'हम सरकारी दस्तावेज़ जारी नहीं करते और सरकारी निर्णय नहीं लेते। आधिकारिक आवेदन और स्थिति संबंधित सरकारी पोर्टल पर सत्यापित करें।' : 'We do not issue government documents or make government decisions. Verify official applications and status on the relevant government portal.'}
          </p>
        </div>
      </div>
    </section>
  );
};

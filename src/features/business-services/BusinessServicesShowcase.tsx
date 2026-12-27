import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Code2, Palette, Smartphone, MonitorSmartphone, Layers3, X, MessageCircle, Sparkles, ExternalLink, Video } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteMedia } from '../../context/SiteMediaContext';
import { IndustryWebsiteDemoPage } from './IndustryWebsiteDemoPage';
import { MobileApplicationDemoPage } from './MobileApplicationDemoPage';
import { WebApplicationDemoPage } from './WebApplicationDemoPage';
import { CustomSoftwareStudioPage } from './CreativeMediaSoftwareShowcase';
import { GraphicDesignStudioPage } from './GraphicDesignStudioPage';
import { VideoEditingServices } from './GraphicDesignStudioPage';

type ServiceId = 'website' | 'mobile' | 'webapp' | 'software' | 'design';
type DemoKind = 'landing' | 'business' | 'professional' | 'ecommerce';
type Service = {
  id: ServiceId; title: string; hiTitle: string; eyebrow: string; hiEyebrow: string;
  description: string; hiDescription: string; image: string; icon: React.ReactNode;
  summary: string; hiSummary: string; features: string[]; hiFeatures: string[];
  starting: string; hiStarting: string;
};

const services: Service[] = [
  { id:'website',title:'Website Design & Development',hiTitle:'वेबसाइट डिजाइन और डेवलपमेंट',eyebrow:'YOUR BUSINESS, ONLINE',hiEyebrow:'आपका बिज़नेस, ऑनलाइन',description:'Professional, mobile-friendly websites that help customers understand your business and contact you with confidence.',hiDescription:'प्रोफेशनल और मोबाइल-फ्रेंडली वेबसाइट, जिससे ग्राहक आपके बिज़नेस को समझें और आसानी से संपर्क कर सकें।',image:'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=1200&q=85',icon:<MonitorSmartphone size={22}/>,summary:'From a focused landing page to a complete business or e-commerce website, designed around your brand and goals.',hiSummary:'एक शानदार लैंडिंग पेज से लेकर पूरी बिज़नेस या ई-कॉमर्स वेबसाइट तक — आपके ब्रांड और लक्ष्य के अनुसार।',features:['Responsive design for mobile, tablet and desktop','Business pages, services, gallery and contact details','WhatsApp enquiry and lead-generation links','SEO-ready structure and performance-conscious build','Optional product catalogue, blog or online store'],hiFeatures:['मोबाइल, टैबलेट और डेस्कटॉप के लिए responsive डिजाइन','बिज़नेस, सेवाएँ, गैलरी और संपर्क पेज','WhatsApp पूछताछ और ग्राहक संपर्क लिंक','SEO-ready संरचना और बेहतर परफॉर्मेंस','वैकल्पिक प्रोडक्ट कैटलॉग, ब्लॉग या ऑनलाइन स्टोर'],starting:'Packages from ₹1,999',hiStarting:'पैकेज ₹1,999 से'},
  { id:'mobile',title:'Mobile Application Development',hiTitle:'मोबाइल ऐप डेवलपमेंट',eyebrow:'IDEA TO APP',hiEyebrow:'आइडिया से ऐप तक',description:'Android-first mobile experiences for customer apps, service businesses, booking flows and internal teams.',hiDescription:'कस्टमर ऐप, सर्विस बिज़नेस, बुकिंग फ्लो और टीम के काम के लिए Android-first मोबाइल ऐप।',image:'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=1200&q=85',icon:<Smartphone size={22}/>,summary:'Plan and build a mobile app around the real tasks your customers or staff need to complete.',hiSummary:'आपके ग्राहक या स्टाफ जिन कामों के लिए ऐप इस्तेमाल करेंगे, उसी के अनुसार ऐप की योजना और निर्माण।',features:['Android app planning and UI/UX','Customer login and profile flows','Service catalogue, forms and notifications','API and database integration where required','Testing, release preparation and handover'],hiFeatures:['Android ऐप की योजना और UI/UX','कस्टमर लॉगिन और प्रोफाइल','सेवा सूची, फॉर्म और नोटिफिकेशन','ज़रूरत के अनुसार API और डेटाबेस इंटीग्रेशन','टेस्टिंग, रिलीज़ तैयारी और हैंडओवर'],starting:'Packages from ₹9,999',hiStarting:'पैकेज ₹9,999 से'},
  { id:'webapp',title:'Web Application Development',hiTitle:'वेब एप्लिकेशन डेवलपमेंट',eyebrow:'SMART WORKFLOWS',hiEyebrow:'स्मार्ट वर्कफ़्लो',description:'Interactive browser-based platforms, customer portals, dashboards and workflow tools built for your process.',hiDescription:'आपकी प्रक्रिया के अनुसार इंटरैक्टिव वेब प्लेटफॉर्म, कस्टमर पोर्टल, डैशबोर्ड और वर्कफ़्लो टूल।',image:'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=1200&q=85',icon:<Code2 size={22}/>,summary:'Turn manual or spreadsheet-based processes into a structured online workspace.',hiSummary:'मैनुअल या स्प्रेडशीट वाले काम को एक व्यवस्थित ऑनलाइन वर्कस्पेस में बदलें।',features:['Role-based dashboards and user accounts','Forms, records, search and status tracking','Admin panels and reporting views','Secure API and database integration','Responsive interface for teams and customers'],hiFeatures:['अलग-अलग भूमिकाओं के डैशबोर्ड और यूज़र अकाउंट','फॉर्म, रिकॉर्ड, सर्च और स्टेटस ट्रैकिंग','एडमिन पैनल और रिपोर्टिंग','सुरक्षित API और डेटाबेस इंटीग्रेशन','टीम और ग्राहकों के लिए responsive इंटरफेस'],starting:'Packages from ₹14,999',hiStarting:'पैकेज ₹14,999 से'},
  { id:'software',title:'Custom Software Development',hiTitle:'कस्टम सॉफ्टवेयर डेवलपमेंट',eyebrow:'BUILT AROUND YOUR WORK',hiEyebrow:'आपके काम के अनुसार',description:'Purpose-built software for operations, records, inventory, billing, staff workflows and business automation.',hiDescription:'ऑपरेशन, रिकॉर्ड, इन्वेंटरी, बिलिंग, स्टाफ वर्कफ़्लो और बिज़नेस ऑटोमेशन के लिए विशेष सॉफ्टवेयर।',image:'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=85',icon:<Layers3 size={22}/>,summary:'A tailored solution when off-the-shelf tools do not match how your organisation works.',hiSummary:'जब सामान्य सॉफ्टवेयर आपके संगठन के काम के तरीके से मेल न खाए, तब आपके लिए बनाया गया समाधान।',features:['Requirement mapping and workflow planning','Custom modules, roles and permissions','Data management and export tools','Integration with existing services where possible','Documentation, testing and handover'],hiFeatures:['ज़रूरतों और वर्कफ़्लो की योजना','कस्टम मॉड्यूल, रोल और परमिशन','डेटा मैनेजमेंट और एक्सपोर्ट टूल','संभव होने पर मौजूदा सेवाओं से इंटीग्रेशन','डॉक्यूमेंटेशन, टेस्टिंग और हैंडओवर'],starting:'Packages from ₹19,999',hiStarting:'पैकेज ₹19,999 से'},
  { id:'design',title:'Graphic & Creative Design',hiTitle:'ग्राफिक और क्रिएटिव डिजाइन',eyebrow:'MAKE YOUR BRAND MEMORABLE',hiEyebrow:'अपने ब्रांड को खास पहचान दें',description:'Cohesive visual identity and marketing creatives for digital campaigns, print and everyday business use.',hiDescription:'डिजिटल कैंपेन, प्रिंट और रोज़मर्रा के बिज़नेस उपयोग के लिए एक जैसी ब्रांड पहचान और क्रिएटिव डिजाइन।',image:'https://images.unsplash.com/photo-1545235617-9465d2a55698?w=1200&q=85',icon:<Palette size={22}/>,summary:'Create a consistent visual language across your logo, social posts, brochures and promotional materials.',hiSummary:'लोगो, सोशल पोस्ट, ब्रोशर और प्रमोशनल सामग्री में एक जैसी विज़ुअल पहचान तैयार करें।',features:['Logo and brand identity concepts','Social media posts and campaign sets','Posters, banners and brochures','Business cards and print-ready layouts','Consistent colours, typography and design system'],hiFeatures:['लोगो और ब्रांड पहचान के कॉन्सेप्ट','सोशल मीडिया पोस्ट और कैंपेन सेट','पोस्टर, बैनर और ब्रोशर','बिज़नेस कार्ड और प्रिंट-रेडी लेआउट','एक जैसे रंग, टाइपोग्राफी और डिजाइन सिस्टम'],starting:'Packages from ₹499',hiStarting:'पैकेज ₹499 से'}
];

const websitePackages: { name: string; price: string; demo: DemoKind }[] = [
  { name:'Simple Landing Page', price:'₹1,999–₹4,999', demo:'landing' },
  { name:'Business Website (5–10 pages)', price:'₹6,999–₹14,999', demo:'business' },
  { name:'Professional Business Website', price:'₹14,999–₹29,999', demo:'professional' },
  { name:'E-commerce Website', price:'₹19,999–₹39,999+', demo:'ecommerce' }
];

const whatsappUrl = (title: string) => 'https://wa.me/919360714846?text=' + encodeURIComponent('Hello TANSHU ONLINE, I would like to enquire about: ' + title + '. Please share the suitable package, features and quotation.');

export const BusinessServicesShowcase: React.FC = () => {
  const { isHindi } = useLanguage();
  const { media } = useSiteMedia();
  const [selectedId, setSelectedId] = useState<ServiceId | null>(null);
  const [activeDemo, setActiveDemo] = useState<ServiceId | null>(null);
  const [videoEditingDemoOpen, setVideoEditingDemoOpen] = useState(false);
  useEffect(() => { const openShortcut = (event: Event) => { const id = (event as CustomEvent<{id?: ServiceId}>).detail?.id; if (id && ['website','mobile','webapp','software','design'].includes(id)) setSelectedId(id); }; window.addEventListener('tanshu:open-business-service', openShortcut); return () => window.removeEventListener('tanshu:open-business-service', openShortcut); }, []);
  useEffect(() => { const returnHome = (event: Event) => { const section = (event as CustomEvent<{section?: string}>).detail?.section; setActiveDemo(null); setSelectedId(null); setVideoEditingDemoOpen(false); window.history.replaceState({}, '', '/'); window.requestAnimationFrame(() => { if (section) document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); else window.scrollTo({ top: 0, behavior: 'instant' }); }); }; window.addEventListener('tanshu:business-demo-home', returnHome); return () => window.removeEventListener('tanshu:business-demo-home', returnHome); }, []);
  useEffect(() => { const lockPageScroll = Boolean(selectedId || activeDemo || videoEditingDemoOpen); if (!lockPageScroll) return; const previousBodyOverflow = document.body.style.overflow; const previousHtmlOverflow = document.documentElement.style.overflow; document.body.style.overflow = 'hidden'; document.documentElement.style.overflow = 'hidden'; return () => { document.body.style.overflow = previousBodyOverflow; document.documentElement.style.overflow = previousHtmlOverflow; }; }, [selectedId, activeDemo]);
  const selected = useMemo(() => services.find((service) => service.id === selectedId) || null, [selectedId]);
  const hi = isHindi;

  return (
    <section id="business-services" className="relative mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-labelledby="business-services-title">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-extrabold tracking-[.18em] text-amber-800"><Sparkles size={13}/> {hi ? 'डिजिटल और क्रिएटिव सॉल्यूशंस' : 'DIGITAL & CREATIVE SOLUTIONS'}</span>
          <h2 id="business-services-title" className="mt-3 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{hi ? 'अपने बिज़नेस को डिजिटल पहचान दें' : 'Build Your Business for the Digital World'}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{hi ? 'वेबसाइट, मोबाइल ऐप, वेब एप्लिकेशन, कस्टम सॉफ्टवेयर और ग्राफिक डिजाइन — अपने अगले प्रोजेक्ट के लिए सही समाधान चुनें।' : 'Websites, mobile apps, web applications, custom software and creative design — explore a solution for your next project.'}</p>
        </div>
        <div className="shrink-0 text-xs font-semibold text-slate-500">{hi ? '6 प्रमुख सेवाएँ • कोटेशन आधारित' : '6 SERVICES • QUOTE-LED'}</div>
      </div>

      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-5 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-6 lg:overflow-visible">
        {services.map((service) => (
          <button key={service.id} type="button" onClick={() => setSelectedId(service.id)} className="group w-[82vw] max-w-[300px] shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 lg:w-auto lg:max-w-none">
            <div className="relative h-36 overflow-hidden bg-slate-100">
              <img src={media['showcase.' + service.id]?.imageUrl || service.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>
              <span className="absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-xl border border-white/50 bg-white/90 text-slate-900 shadow">{service.icon}</span>
              <span className="absolute bottom-3 left-3 rounded-full bg-slate-950/75 px-2.5 py-1 text-[9px] font-bold tracking-wider text-white">{hi ? service.hiEyebrow : service.eyebrow}</span>
            </div>
            <div className="p-4">
              <h3 className="min-h-[48px] text-base font-extrabold leading-6 text-slate-900">{hi ? (media['showcase.' + service.id]?.hindiTitle || service.hiTitle) : (media['showcase.' + service.id]?.title || service.title)}</h3>
              <p className="mt-2 min-h-[60px] text-xs leading-5 text-slate-600">{hi ? (media['showcase.' + service.id]?.hindiDescription || service.hiDescription) : (media['showcase.' + service.id]?.description || service.description)}</p>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-[11px] font-extrabold text-amber-800">{hi ? service.hiStarting : service.starting}</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">{hi ? 'विवरण' : 'Explore'} <ArrowRight className="tanshu-cta-arrow" size={14}/></span>
              </div>
            </div>
          </button>
        ))}
        <button type="button" onClick={() => setVideoEditingDemoOpen(true)} className="group w-[82vw] max-w-[300px] shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 lg:w-auto lg:max-w-none">
          <div className="relative h-36 overflow-hidden bg-slate-900"><img src={media['showcase.video-editing']?.imageUrl || 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1200&q=85'} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/><span className="absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-xl border border-white/50 bg-white/90 text-slate-900 shadow"><Video size={22}/></span><span className="absolute bottom-3 left-3 rounded-full bg-slate-950/75 px-2.5 py-1 text-[9px] font-bold tracking-wider text-white">{hi ? 'वीडियो को क्रिएटिव टच' : 'VIDEO • EDIT • CREATE'}</span></div>
          <div className="p-4"><h3 className="min-h-[48px] text-base font-extrabold leading-6 text-slate-900">{hi ? (media['showcase.video-editing']?.hindiTitle || 'वीडियो एडिटिंग सेवाएँ') : (media['showcase.video-editing']?.title || 'Video Editing Services')}</h3><p className="mt-2 min-h-[60px] text-xs leading-5 text-slate-600">{hi ? (media['showcase.video-editing']?.hindiDescription || 'YouTube, Reels, बिज़नेस वीडियो और ट्यूटोरियल एडिटिंग — WhatsApp पर अपनी जरूरत बताएं।') : (media['showcase.video-editing']?.description || 'Editing for YouTube, Reels, business promos and tutorials. Tell us what you need on WhatsApp.')}</p><div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3"><span className="text-[11px] font-extrabold text-amber-800">{hi ? 'कोटेशन के लिए संपर्क करें' : 'Quote on request'}</span><span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">{hi ? 'विवरण' : 'Explore'} <ArrowRight className="tanshu-cta-arrow" size={14}/></span></div></div>
        </button>
      </div>
      {videoEditingDemoOpen && <div className="fixed inset-0 z-[10050] overflow-y-auto overscroll-contain bg-[#0d1020]" role="dialog" aria-modal="true" aria-label={hi ? 'वीडियो एडिटिंग सेवाओं का डेमो' : 'Video editing services demo'}><button type="button" onClick={() => setVideoEditingDemoOpen(false)} className="fixed right-4 top-4 z-[10060] inline-flex items-center gap-2 rounded-full bg-white px-4 py-3 text-xs font-black text-slate-950 shadow-2xl transition hover:bg-amber-300"><X size={16}/> {hi ? 'डेमो बंद करें' : 'Close Demo'}</button><VideoEditingServices /></div>}

      {selected && (
        <div className="fixed inset-0 z-[10030] flex items-start justify-center overflow-y-auto overscroll-contain bg-slate-950/75 p-3 backdrop-blur-sm sm:items-center sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null); }}>
          <article className="my-0 max-h-[calc(100dvh-1.5rem)] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-3xl bg-white shadow-2xl sm:max-h-[calc(100dvh-3rem)]" role="dialog" aria-modal="true" aria-labelledby="business-service-detail-title">
            <div className="sticky top-0 z-20 h-48 shrink-0 sm:h-64">
              <img src={media['showcase.' + selected.id + '.poster']?.imageUrl || media['showcase.' + selected.id]?.imageUrl || selected.image} alt="" className="h-full w-full object-cover"/>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent"/>
              <button type="button" onClick={() => setSelectedId(null)} aria-label={hi ? 'बंद करें' : 'Close'} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-slate-900 shadow"><X size={19}/></button>
              <div className="absolute bottom-5 left-5 right-5 text-white sm:left-8 sm:bottom-7"><span className="text-[10px] font-extrabold tracking-[.2em] text-amber-200">{hi ? selected.hiEyebrow : selected.eyebrow}</span><h3 id="business-service-detail-title" className="mt-2 text-2xl font-black sm:text-3xl">{hi ? (media['showcase.' + selected.id]?.hindiTitle || selected.hiTitle) : (media['showcase.' + selected.id]?.title || selected.title)}</h3></div>
            </div>
            <div className="grid gap-7 p-5 sm:p-8 md:grid-cols-[1.15fr_.85fr]">
              <div>
                <p className="text-sm leading-7 text-slate-600">{hi ? selected.hiSummary : selected.summary}</p>
                <h4 className="mt-6 text-sm font-extrabold text-slate-900">{hi ? 'मुख्य सुविधाएँ' : 'What can be included'}</h4>
                <ul className="mt-3 space-y-2.5">{(hi ? selected.hiFeatures : selected.features).map((feature) => <li key={feature} className="flex items-start gap-2 text-sm leading-6 text-slate-700"><CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-600"/>{feature}</li>)}</ul>
                {selected.id === 'website' && <div className="mt-7"><h4 className="text-sm font-extrabold text-slate-900">{hi ? 'वेबसाइट पैकेज, कीमत और लाइव सैंपल' : 'Website packages, pricing & live samples'}</h4><p className="mt-1 text-xs leading-5 text-slate-500">{hi ? 'हर पैकेज का अलग डेमो खोलें। पेजों को एक-एक करके देखकर ग्राहक पूरा लेआउट समझ सकता है।' : 'Open a separate demo for each package and navigate through its individual pages.'}</p><div className="mt-3 space-y-2">{websitePackages.map((pkg) => <div key={pkg.demo} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3"><div className="min-w-0"><div className="text-xs font-bold text-slate-800">{pkg.name}</div><strong className="mt-1 block text-sm text-slate-950">{pkg.price}</strong></div><button type="button" onClick={() => { setActiveDemo(selected.id); }} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-2 text-[11px] font-extrabold text-white transition hover:bg-amber-600">{hi ? 'सैंपल देखें' : 'View Sample'} <ArrowRight className="tanshu-cta-arrow" size={13}/></button></div>)}</div></div>}
              </div>
              <aside className="rounded-2xl bg-slate-50 p-5">
                <span className="text-[10px] font-extrabold tracking-[.18em] text-amber-800">{hi ? 'शुरुआती बजट' : 'STARTING BUDGET'}</span>
                <p className="mt-2 text-2xl font-black text-slate-950">{hi ? selected.hiStarting : selected.starting}</p>
                <p className="mt-3 text-xs leading-6 text-slate-500">{hi ? 'यह शुरुआती अनुमान है। वास्तविक कीमत फीचर, डिजाइन, कंटेंट, इंटीग्रेशन और काम की जटिलता देखकर लिखित कोटेशन में तय होगी।' : 'Indicative starting range only. Final pricing depends on features, design, content, integrations and project complexity; we confirm it in a written quotation.'}</p>
                {selected.id === 'website' && <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-slate-700"><strong>{hi ? 'पैकेज में क्या शामिल है?' : 'What is included?'}</strong><p className="mt-1">{hi ? 'वेबसाइट पैकेज में डिजाइन, बेसिक सेटअप और पूरा प्रीव्यू शामिल है। पूरा भुगतान मिलने के बाद तैयार वेबसाइट और सहमत फाइलें/एक्सेस सौंपे जाएँगे।' : 'Website packages include design, basic setup and a complete preview. The finished website and agreed files/access are handed over after full payment.'}</p><p className="mt-1">{hi ? 'डोमेन, होस्टिंग, प्रीमियम थीम/प्लगइन, पेमेंट गेटवे शुल्क, वीडियो स्टोरेज/अपलोड सेवाएँ और अन्य थर्ड-पार्टी फीचर/सब्सक्रिप्शन अलग से ग्राहक के खर्च पर होंगे।' : 'Domain, hosting, premium themes/plugins, payment-gateway fees, video storage/upload services and other third-party features or subscriptions are separate customer costs.'}</p></div>}
                {selected.id !== 'website' && <button type="button" onClick={() => { setActiveDemo(selected.id); }} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-extrabold text-slate-900 transition hover:border-amber-400 hover:bg-amber-50"><ExternalLink size={16}/> {hi ? 'इंटरैक्टिव डेमो देखें' : 'View Interactive Demo'}</button>}
                <a href={whatsappUrl(hi ? selected.hiTitle : selected.title)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-800"><MessageCircle size={17}/> {hi ? 'WhatsApp पर पूछताछ करें' : 'Enquire on WhatsApp'} <ArrowRight className="tanshu-cta-arrow" size={15}/></a>
                <p className="mt-3 text-[10px] leading-5 text-slate-500">{hi ? 'यह केवल पूछताछ है — भुगतान या पक्की बुकिंग नहीं।' : 'Enquiry only — no payment or confirmed booking is created here.'}</p>
              </aside>
            </div>
          </article>
        </div>
      )}
      {activeDemo && <div data-business-demo-scroll className="fixed inset-0 z-[10050] overflow-y-auto overscroll-contain bg-white" role="dialog" aria-modal="true" aria-label="Interactive service demo"><button type="button" onClick={() => setActiveDemo(null)} className="fixed right-4 top-4 z-[10060] inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-3 text-xs font-black text-white shadow-2xl hover:bg-amber-600"><X size={16}/> {hi ? 'डेमो बंद करें' : 'Close Demo'}</button>{activeDemo === 'website' && <IndustryWebsiteDemoPage/>}{activeDemo === 'mobile' && <MobileApplicationDemoPage/>}{activeDemo === 'webapp' && <WebApplicationDemoPage/>}{activeDemo === 'software' && <CustomSoftwareStudioPage/>}{activeDemo === 'design' && <GraphicDesignStudioPage/>}</div>}
    </section>
  );
};

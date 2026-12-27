import React from 'react';
import { ArrowUpRight, Landmark, FileText, BookOpenCheck, PlayCircle, GraduationCap, Wrench, MonitorSmartphone, Smartphone, Code2, Palette, Video, Users, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

type DirectoryItem = {
  no: string;
  title: string;
  hindi: string;
  description: string;
  hiDescription: string;
  href: string;
  icon: React.ReactNode;
  tone: string;
  tag?: string;
  hiTag?: string;
};

const services: DirectoryItem[] = [
  { no: '01', title: 'Quick Government Services', hindi: 'त्वरित सरकारी सेवाएँ', description: 'Find Aadhaar, PAN and state-wise document services, understand the available service and move to the relevant application route.', hiDescription: 'Aadhaar, PAN और राज्यवार दस्तावेज़ सेवाएँ खोजें, उपलब्ध सेवा समझें और संबंधित आवेदन प्रक्रिया तक पहुँचें।', href: '#quick-aadhaar-pan', icon: <Landmark size={21}/>, tone: 'from-amber-50 via-orange-50 to-yellow-100', tag: 'Aadhaar • PAN • State services', hiTag: 'Aadhaar • PAN • राज्य सेवाएँ' },
  { no: '02', title: 'Digital Seva Center', hindi: 'डिजिटल सेवा सेंटर', description: 'Explore document and government-service assistance, select the relevant service and continue through its dedicated workflow.', hiDescription: 'दस्तावेज़ और सरकारी सेवा सहायता देखें, अपनी जरूरत की सेवा चुनें और उसके निर्धारित आवेदन फ्लो में आगे बढ़ें।', href: '/digital-seva', icon: <FileText size={21}/>, tone: 'from-rose-50 via-pink-50 to-orange-100', tag: 'Service assistance', hiTag: 'सेवा संबंधी सहायता' },
  { no: '03', title: 'Tanshu Online Premium Guides', hindi: 'तंसू ऑनलाइन प्रीमियम गाइड्स', description: 'Understand Aadhaar name, surname, DOB and Father Name/C/O corrections, document requirements and practical next steps through written and audio learning. Video lessons are marked Coming Soon.', hiDescription: 'Aadhaar नाम, सरनेम, DOB और Father Name/C/O सुधार, जरूरी दस्तावेज़ और अगले कदम लिखित व ऑडियो गाइड से समझें। वीडियो पाठ अभी Coming Soon हैं।', href: '#premium-guides-intro', icon: <BookOpenCheck size={21}/>, tone: 'from-[#fff0f3] via-[#ffe4e9] to-[#fce7d4]', tag: 'Guide 01 in progress • Written + Audio', hiTag: 'पहली गाइड पर काम चल रहा है • लिखित + ऑडियो' },
  { no: '04', title: 'Video Learning Center', hindi: 'वीडियो लर्निंग सेंटर', description: 'Learn practical digital processes through the available free introduction and paid learning videos. Course access follows the existing purchase and access flow.', hiDescription: 'उपलब्ध मुफ्त परिचय और पेड लर्निंग वीडियो से डिजिटल प्रक्रियाएँ सीखें। कोर्स का एक्सेस मौजूदा खरीद और एक्सेस प्रक्रिया के अनुसार मिलता है।', href: '/videos', icon: <PlayCircle size={21}/>, tone: 'from-cyan-50 via-sky-50 to-blue-100', tag: 'Practical video lessons', hiTag: 'प्रैक्टिकल वीडियो पाठ' },
  { no: '05', title: 'Learn & Earn Academy', hindi: 'सीखो और कमाओ अकादमी', description: 'Explore courses and learning paths for YouTube, video editing, AI, mobile safety and useful digital skills.', hiDescription: 'YouTube, वीडियो एडिटिंग, AI, मोबाइल सेफ्टी और उपयोगी डिजिटल स्किल्स के कोर्स व सीखने के रास्ते देखें।', href: '/academy', icon: <GraduationCap size={21}/>, tone: 'from-violet-50 via-indigo-50 to-blue-100', tag: 'Courses • Digital skills', hiTag: 'कोर्स • डिजिटल स्किल्स' },
  { no: '06', title: 'CSC & Cyber Cafe Toolkit', hindi: 'CSC और साइबर कैफे टूलकिट', description: 'Open useful tools for passport photos, PVC card layouts, photo and signature resizing, document cropping and background removal.', hiDescription: 'पासपोर्ट फोटो, PVC कार्ड लेआउट, फोटो-सिग्नेचर रिसाइज, डॉक्यूमेंट क्रॉप और बैकग्राउंड हटाने जैसे उपयोगी टूल खोलें।', href: '#csc-toolkit', icon: <Wrench size={21}/>, tone: 'from-orange-50 via-amber-50 to-yellow-100', tag: 'Online tools & studios', hiTag: 'ऑनलाइन टूल्स और स्टूडियो' },
  { no: '07', title: 'Website Design', hindi: 'वेबसाइट डिजाइन', description: 'Plan a professional business website, service website or online store with a clear customer journey.', hiDescription: 'अपने बिज़नेस के लिए प्रोफेशनल वेबसाइट, सर्विस वेबसाइट या ऑनलाइन स्टोर बनवाने की जानकारी लें।', href: '#business-services', icon: <MonitorSmartphone size={21}/>, tone: 'from-sky-50 via-blue-50 to-indigo-100', tag: 'Business websites', hiTag: 'बिज़नेस वेबसाइट' },
  { no: '08', title: 'Mobile App Development', hindi: 'मोबाइल ऐप डेवलपमेंट', description: 'Explore Android and iOS app solutions for business ideas, customer services and digital products.', hiDescription: 'बिज़नेस आइडिया, ग्राहक सेवाओं और डिजिटल प्रोडक्ट के लिए Android व iOS ऐप समाधान देखें।', href: '#business-services', icon: <Smartphone size={21}/>, tone: 'from-emerald-50 via-green-50 to-teal-100', tag: 'Android • iOS', hiTag: 'Android • iOS' },
  { no: '09', title: 'Web Application Development', hindi: 'वेब एप्लीकेशन डेवलपमेंट', description: 'Explore custom web applications such as booking systems, dashboards, CRM and workflow tools.', hiDescription: 'बुकिंग सिस्टम, डैशबोर्ड, CRM और काम को आसान बनाने वाले कस्टम वेब एप्लीकेशन देखें।', href: '#business-services', icon: <Code2 size={21}/>, tone: 'from-fuchsia-50 via-purple-50 to-violet-100', tag: 'CRM • Booking • Dashboards', hiTag: 'CRM • बुकिंग • डैशबोर्ड' },
  { no: '10', title: 'Graphic & Creative Design', hindi: 'ग्राफिक और क्रिएटिव डिजाइन', description: 'Get creative assets such as logos, posters, banners and social media designs for your brand.', hiDescription: 'अपने ब्रांड के लिए लोगो, पोस्टर, बैनर और सोशल मीडिया डिजाइन जैसे क्रिएटिव काम करवाएँ।', href: '#business-services', icon: <Palette size={21}/>, tone: 'from-pink-50 via-rose-50 to-orange-100', tag: 'Branding • Posters • Social', hiTag: 'ब्रांडिंग • पोस्टर • सोशल मीडिया' },
  { no: '11', title: 'Video Editing', hindi: 'वीडियो एडिटिंग', description: 'Explore editing for YouTube videos, short-form reels, promotional and business videos.', hiDescription: 'YouTube वीडियो, शॉर्ट रील्स, प्रमोशनल और बिज़नेस वीडियो की एडिटिंग सेवाएँ देखें।', href: '#video-editing-services', icon: <Video size={21}/>, tone: 'from-red-50 via-rose-50 to-pink-100', tag: 'YouTube • Reels • Business', hiTag: 'YouTube • Reels • बिज़नेस' },
  { no: '12', title: 'Membership & More', hindi: 'मेंबरशिप और अन्य सुविधाएँ', description: 'Discover available membership options and additional tools and services as they are introduced on the website.', hiDescription: 'वेबसाइट पर उपलब्ध मेंबरशिप विकल्पों और समय-समय पर जोड़ी जाने वाली अन्य सुविधाओं की जानकारी लें।', href: '#membership', icon: <Users size={21}/>, tone: 'from-slate-50 via-stone-50 to-amber-100', tag: 'Plans & additional features', hiTag: 'प्लान और अतिरिक्त सुविधाएँ' },
];

export const HomepageServiceDirectory: React.FC = () => {
  const { isHindi } = useLanguage();
  return (
    <section aria-labelledby="homepage-service-directory-title" className="relative mx-auto w-full max-w-7xl overflow-hidden px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-rose-200/35 blur-3xl"/>
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-8 h-72 w-72 rounded-full bg-amber-200/35 blur-3xl"/>
      <div className="relative overflow-hidden rounded-[30px] border border-amber-300/60 bg-gradient-to-br from-[#101c38] via-[#172744] to-[#260f2d] p-4 shadow-[0_22px_60px_-28px_rgba(8,16,38,.75)] sm:p-7 lg:p-9">
        <div aria-hidden="true" className="pointer-events-none absolute -right-14 -top-20 h-64 w-64 rounded-full bg-rose-500/20 blur-3xl"/>
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/50 bg-rose-950/70 px-3 py-1 text-[10px] font-extrabold tracking-[.14em] text-amber-200 shadow-sm"><Sparkles size={14}/> TANSHU ONLINE • {isHindi ? 'सेवा डायरेक्टरी' : 'SERVICE DIRECTORY'}</div>
          <div className="mt-4 max-w-4xl">
            <h2 id="homepage-service-directory-title" className="text-2xl font-black leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">{isHindi ? 'Tanshu Online पर आपको क्या-क्या मिलेगा?' : 'Discover what you can do with Tanshu Online'}</h2>
            <p className="mt-3 text-sm leading-7 text-slate-100/90 sm:text-base">{isHindi ? 'सरकारी सेवाओं और दस्तावेज़ सहायता से लेकर सीखने, ऑनलाइन टूल्स और डिजिटल बिज़नेस समाधान तक—अपनी जरूरत का सेक्शन चुनें और विस्तार से जानें।' : 'From government services and document assistance to learning, online tools and digital business solutions—choose a section and explore what it offers.'}</p>
            <p className="mt-2 text-xs leading-6 text-slate-300">{isHindi ? 'हर कार्ड में सेवा का छोटा परिचय दिया गया है, ताकि आप सही जगह पहुँच सकें और अपनी जरूरत के अनुसार आगे बढ़ सकें।' : 'Each card gives you a practical overview and a direct route to the relevant section.'}</p>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {services.map((item) => (
              <a key={item.no} href={item.href} className={`group relative isolate flex min-h-[218px] flex-col overflow-hidden rounded-2xl border border-white/90 bg-gradient-to-br ${item.tone} p-4 shadow-[0_10px_26px_-16px_rgba(0,0,0,.5)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_34px_-16px_rgba(0,0,0,.55)] focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/70 sm:p-5`}>
                <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full border border-white/60 transition duration-500 group-hover:scale-125"/>
                <div className="relative flex items-center justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-white/90 bg-white/85 text-slate-900 shadow-sm">{item.icon}</span>
                  <span className="rounded-full border border-slate-900/10 bg-white/75 px-3 py-1 text-[10px] font-black tracking-[.16em] text-slate-800">{item.no} / 12</span>
                </div>
                <h3 className="relative mt-4 text-base font-black leading-6 text-slate-950 sm:text-lg">{isHindi ? item.hindi : item.title}</h3>
                <p className="relative mt-2 text-xs leading-6 text-slate-700 sm:text-[13px]">{isHindi ? item.hiDescription : item.description}</p>
                <div className="relative mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                  <span className="rounded-full border border-slate-900/10 bg-white/65 px-2.5 py-1 text-[9px] font-bold text-slate-700">{isHindi ? item.hiTag : item.tag}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-black text-[#79133f] transition group-hover:gap-2">{isHindi ? 'Explore Now' : 'Explore Now'} <ArrowUpRight size={15}/></span>
                </div>
              </a>
            ))}
          </div>
          <p className="mt-5 text-[10px] leading-5 text-slate-300">{isHindi ? 'सेवाओं की उपलब्धता और प्रक्रिया संबंधित सेक्शन में दिखाई गई मौजूदा जानकारी के अनुसार होगी।' : 'Service availability and steps are shown in each destination using its current information.'}</p>
        </div>
      </div>
    </section>
  );
};

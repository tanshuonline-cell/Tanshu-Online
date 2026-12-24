import React from 'react';
import { ArrowLeft, BookOpen, Camera, FileCheck2, Globe2, Mail, ShieldCheck, Wrench } from 'lucide-react';

const topics = [
  {
    icon: Camera,
    title: 'Photo and document preparation',
    hindi: 'फोटो और दस्तावेज़ तैयार करना',
    body: 'Browser-based workspaces help prepare passport-style photos, resize application photos and signatures, crop document images, remove photo backgrounds and arrange print sheets. The available controls and export formats are shown inside each tool.',
    bodyHi: 'ब्राउज़र में चलने वाले वर्कस्पेस से पासपोर्ट-स्टाइल फोटो, आवेदन फोटो और सिग्नेचर का आकार, डॉक्यूमेंट क्रॉप, फोटो बैकग्राउंड और प्रिंट शीट तैयार करने में मदद मिलती है। हर टूल में उपलब्ध कंट्रोल और डाउनलोड फॉर्मेट दिखाए जाते हैं।'
  },
  {
    icon: Wrench,
    title: 'CSC and cyber cafe workflows',
    hindi: 'CSC और साइबर कैफे का काम',
    body: 'The toolkit brings together seven focused workspaces for common photo, card and document-preparation tasks. Individual tool pages explain their purpose, basic steps and practical checks before a file is printed or submitted.',
    bodyHi: 'टूलकिट में फोटो, कार्ड और डॉक्यूमेंट तैयार करने के सात अलग-अलग वर्कस्पेस हैं। हर टूल के पेज पर उसका उपयोग, शुरुआती चरण और प्रिंट या सबमिट करने से पहले जरूरी जांच बताई जाती है।'
  },
  {
    icon: Globe2,
    title: 'Digital service information',
    hindi: 'डिजिटल सेवा की जानकारी',
    body: 'The Digital Seva catalogue helps visitors identify a service, understand the information or documents commonly requested and find the relevant official portal where available. A request to TANSHU ONLINE is an assistance request; it is not an application submitted to a government department.',
    bodyHi: 'Digital Seva कैटलॉग में उपयोगकर्ता सेवा पहचान सकते हैं, आम तौर पर मांगी जाने वाली जानकारी या दस्तावेज़ समझ सकते हैं और जहां उपलब्ध हो वहां संबंधित सरकारी पोर्टल तक पहुंच सकते हैं। TANSHU ONLINE को भेजा गया अनुरोध सहायता का अनुरोध है, सरकारी विभाग में जमा आवेदन नहीं।'
  },
  {
    icon: BookOpen,
    title: 'Learning and practical guidance',
    hindi: 'सीखने और काम की गाइड',
    body: 'The learning areas contain practical video lessons and digital-skills material. Course availability, access conditions and prices are displayed with the relevant course information. Visitors should review the course details before making a purchase.',
    bodyHi: 'लर्निंग सेक्शन में व्यावहारिक वीडियो पाठ और डिजिटल स्किल से जुड़ी सामग्री दी जाती है। कोर्स की उपलब्धता, एक्सेस की शर्तें और कीमत संबंधित कोर्स के साथ दिखाई जाती हैं। खरीदने से पहले कोर्स का विवरण पढ़ें।'
  }
];

const faqs = [
  ['Is TANSHU ONLINE a government website?', 'No. TANSHU ONLINE is an independent private digital-tools and assistance platform. It is not UIDAI, a government department or an official government portal.', 'क्या TANSHU ONLINE सरकारी वेबसाइट है?', 'नहीं। TANSHU ONLINE एक स्वतंत्र निजी डिजिटल टूल्स और सहायता प्लेटफॉर्म है। यह UIDAI, सरकारी विभाग या आधिकारिक सरकारी पोर्टल नहीं है।'],
  ['Are government applications submitted automatically?', 'No. Using a tool or sending an assistance request does not itself submit an application to a government authority. Follow the official portal process and verify the final submission there.', 'क्या सरकारी आवेदन अपने-आप जमा हो जाता है?', 'नहीं। टूल इस्तेमाल करने या सहायता अनुरोध भेजने से सरकारी विभाग में आवेदन जमा नहीं होता। आधिकारिक पोर्टल की प्रक्रिया पूरी करें और अंतिम सबमिशन वहीं जांचें।'],
  ['Where are my files processed?', 'Many photo and document tools process selected files in the browser on your device. Digital Seva forms that you submit send the information and files you choose to provide to the service systems so the request can be handled. Read the notice shown with the specific feature.', 'मेरी फाइलें कहाँ प्रोसेस होती हैं?', 'कई फोटो और डॉक्यूमेंट टूल आपकी चुनी हुई फाइल को आपके डिवाइस के ब्राउज़र में प्रोसेस करते हैं। Digital Seva फॉर्म सबमिट करने पर दी गई जानकारी और फाइलें अनुरोध संभालने के लिए सेवा सिस्टम तक भेजी जाती हैं। संबंधित फीचर का नोटिस पढ़ें।'],
  ['Will a prepared photo or document be accepted by every portal?', 'Not necessarily. Each application can set its own dimensions, file-size limits, background rules and document requirements. Check the current official instructions before submitting.', 'क्या तैयार फोटो या डॉक्यूमेंट हर पोर्टल स्वीकार करेगा?', 'जरूरी नहीं। हर आवेदन के डायमेंशन, फाइल-साइज, बैकग्राउंड और दस्तावेज़ की शर्तें अलग हो सकती हैं। सबमिट करने से पहले मौजूदा आधिकारिक निर्देश जांचें।'],
  ['How can I report an error or ask for help?', 'Use the Contact page or email tanshuonline@gmail.com. Include the page or tool name and a short description. Do not send passwords, OTPs, UPI PINs or full Aadhaar/PAN numbers.', 'गलती बताने या सहायता लेने का तरीका क्या है?', 'Contact पेज या tanshuonline@gmail.com पर संपर्क करें। पेज या टूल का नाम और समस्या का संक्षिप्त विवरण दें। पासवर्ड, OTP, UPI PIN या पूरा Aadhaar/PAN नंबर न भेजें।']
];

export const AboutUsPage: React.FC = () => (
  <div className="min-h-screen bg-slate-50 text-slate-900">
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <a href="/" className="text-sm font-extrabold tracking-wide text-slate-900">TANSHU ONLINE</a>
        <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-rose-800"><ArrowLeft size={16}/> Home</a>
      </div>
    </header>
    <main className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-slate-500"><a href="/" className="hover:text-rose-800">Home</a><span className="px-2">/</span><span>About us</span></nav>
      <section className="rounded-3xl border border-rose-100 bg-gradient-to-br from-white via-rose-50 to-amber-50 p-6 shadow-sm sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-rose-800">ABOUT THE PLATFORM · हमारे बारे में</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">About TANSHU ONLINE</h1>
        <p className="mt-3 text-xl font-bold text-slate-700">TANSHU ONLINE के बारे में</p>
        <p className="mt-5 max-w-3xl text-base leading-8 text-slate-700">TANSHU ONLINE is an independent digital-tools and service-assistance platform built around practical tasks handled by cyber cafes, digital-service operators, small businesses and everyday users. The aim is to make selected browser tools, clear service information and learning resources easier to find in one place.</p>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">TANSHU ONLINE एक स्वतंत्र डिजिटल टूल्स और सेवा-सहायता प्लेटफॉर्म है। इसे साइबर कैफे, डिजिटल सेवा ऑपरेटर, छोटे व्यवसाय और सामान्य उपयोगकर्ताओं के रोजमर्रा के डिजिटल कामों को ध्यान में रखकर बनाया गया है। इसका उद्देश्य उपयोगी ब्राउज़र टूल्स, स्पष्ट सेवा जानकारी और सीखने की सामग्री को एक जगह उपलब्ध कराना है।</p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-extrabold">What visitors can do here</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">यहाँ उपलब्ध मुख्य काम और सुविधाएँ</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {topics.map(({ icon: Icon, title, hindi, body, bodyHi }) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-900"><Icon size={22}/></div>
            <h3 className="mt-4 text-lg font-extrabold">{title}</h3>
            <p className="mt-1 text-sm font-semibold text-slate-600">{hindi}</p>
            <p className="mt-3 text-sm leading-7 text-slate-700">{body}</p>
            <p className="mt-2 text-sm leading-7 text-slate-600">{bodyHi}</p>
          </article>)}
        </div>
      </section>

      <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3"><ShieldCheck className="text-emerald-700" size={24}/><h2 className="text-2xl font-extrabold">How we aim to keep information useful</h2></div>
        <p className="mt-2 text-sm font-semibold text-slate-600">जानकारी को उपयोगी और स्पष्ट रखने का तरीका</p>
        <ul className="mt-5 space-y-4 text-sm leading-7 text-slate-700">
          <li><strong>Task-focused instructions:</strong> Tool pages describe the purpose, available controls and a practical sequence instead of promising a guaranteed application result.</li>
          <li><strong>Official-source checks:</strong> Government rules, eligibility, dimensions and fees can change. Visitors are directed to verify current requirements on the relevant official portal.</li>
          <li><strong>Clear service boundaries:</strong> We distinguish independent assistance from government application submission, approval or document issuance.</li>
          <li><strong>Privacy-aware handling:</strong> We explain that local browser tools and submitted Digital Seva requests may process files differently. Visitors should share only information needed for the selected task.</li>
          <li><strong>Corrections and support:</strong> Visitors can report an incorrect instruction, a broken tool or a confusing service description through the Contact page.</li>
        </ul>
        <ul className="mt-5 space-y-3 border-t border-slate-100 pt-5 text-sm leading-7 text-slate-600">
          <li><strong>काम के अनुसार निर्देश:</strong> टूल पेज पर उसका उद्देश्य, उपलब्ध विकल्प और इस्तेमाल के चरण बताए जाते हैं। किसी सरकारी आवेदन के मंजूर होने की गारंटी नहीं दी जाती।</li>
          <li><strong>आधिकारिक जानकारी की जांच:</strong> नियम, पात्रता, फोटो साइज और फीस बदल सकते हैं। मौजूदा शर्तें संबंधित आधिकारिक पोर्टल पर जांचें।</li>
          <li><strong>सेवा की स्पष्ट सीमा:</strong> निजी सहायता को सरकारी आवेदन जमा करने, मंजूरी या दस्तावेज़ जारी करने से अलग बताया जाता है।</li>
          <li><strong>गोपनीयता का ध्यान:</strong> लोकल ब्राउज़र टूल और सबमिट किए गए Digital Seva अनुरोध फाइलों को अलग-अलग तरीके से प्रोसेस कर सकते हैं। केवल जरूरी जानकारी दें।</li>
          <li><strong>सुधार और सहायता:</strong> गलत निर्देश, बंद टूल या अस्पष्ट सेवा विवरण की सूचना Contact पेज से दी जा सकती है।</li>
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-extrabold">Frequently asked questions</h2>
        <p className="mt-2 text-sm text-slate-600">आम सवालों के जवाब</p>
        <div className="mt-4 space-y-3">{faqs.map(([q, a, qHi, aHi]) => <details key={q} className="group rounded-xl border border-slate-200 bg-white p-5">
          <summary className="cursor-pointer list-none font-bold text-slate-900">{q}<span className="mt-1 block text-sm font-semibold text-slate-600">{qHi}</span></summary>
          <p className="mt-3 text-sm leading-7 text-slate-700">{a}</p>
          <p className="mt-2 text-sm leading-7 text-slate-600">{aHi}</p>
        </details>)}</div>
      </section>

      <section className="mt-10 rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
        <div className="flex items-center gap-3"><Mail size={22} className="text-amber-300"/><h2 className="text-xl font-extrabold">Contact and platform status</h2></div>
        <p className="mt-3 text-sm leading-7 text-slate-200">TANSHU ONLINE is operated as an independent platform in Bihar, India. For support, corrections, privacy requests or service questions, use the contact details published on our Contact page.</p>
        <a href="/contact" className="mt-5 inline-flex rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 hover:bg-amber-100">Contact TANSHU ONLINE</a>
        <p className="mt-5 text-xs leading-6 text-slate-400">TANSHU ONLINE is not affiliated with any government department. Government applications, eligibility decisions and document issuance remain with the relevant authorities.</p>
      </section>
    </main>
    <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">© TANSHU ONLINE · Independent Digital Tools &amp; Assistance Platform</footer>
  </div>
);

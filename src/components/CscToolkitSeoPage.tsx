import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { CONFIRMED_TOOLS } from '../data/toolsData';
import { ToolItem } from '../types';
import { UniversalToolModal } from './tools/UniversalToolModal';
import { useSiteMedia } from '../context/SiteMediaContext';
import { getToolPreviewImage } from '../data/toolPreviewImages';

type ToolkitEntry = {
  slug: string; title: string; hindi: string; summary: string; summaryHi: string;
  description: string; descriptionHi: string; features: string[]; featuresHi: string[];
  keywords: string; launchPath?: string; toolId?: string;
};

type ToolGuide = { steps: string[]; stepsHi: string[]; tip: string; tipHi: string };
const TOOL_GUIDES: Record<string, ToolGuide> = {
  'instant-passport-photo-studio': {
    steps: ['Upload a clear, front-facing portrait.', 'Choose the photo size or application preset required by the form.', 'Adjust the crop so the face is centred and fully visible; keep edits natural.', 'Add a signature if needed, choose a 4×6 or A4 sheet, review the preview and download.'],
    stepsHi: ['सामने से ली गई साफ पोर्ट्रेट फोटो अपलोड करें।', 'फॉर्म में मांगा गया फोटो साइज या प्रीसेट चुनें।', 'क्रॉप ठीक करके चेहरा बीच में और पूरा दिखाई देना सुनिश्चित करें; फोटो में प्राकृतिक बदलाव ही करें।', 'जरूरत हो तो सिग्नेचर जोड़ें, 4×6 या A4 शीट चुनें, प्रीव्यू जांचें और डाउनलोड करें।'],
    tip: 'Photo-size and background rules differ by application. Check the latest official instructions before using the printout.',
    tipHi: 'अलग-अलग आवेदन में फोटो साइज और बैकग्राउंड की शर्तें अलग हो सकती हैं। प्रिंट इस्तेमाल करने से पहले आधिकारिक निर्देश जांचें।'
  },
  'instant-pvc-card-maker': {
    steps: ['Open the PVC card workspace and add the front and back card images.', 'Use crop and alignment controls to fit each side inside its card area.', 'Review the front/back order and choose the available print-sheet layout.', 'Check the preview at the intended print size, then use the workspace’s available print or save option.'],
    stepsHi: ['PVC कार्ड वर्कस्पेस खोलें और कार्ड की आगे तथा पीछे की इमेज जोड़ें।', 'क्रॉप और अलाइनमेंट कंट्रोल से दोनों साइड को उनके कार्ड एरिया में सही फिट करें।', 'फ्रंट-बैक का क्रम जांचें और उपलब्ध प्रिंट शीट लेआउट चुनें।', 'निर्धारित प्रिंट साइज पर प्रीव्यू जांचें, फिर उपलब्ध प्रिंट या सेव विकल्प इस्तेमाल करें।'],
    tip: 'Use only card images you are authorised to handle. Verify card dimensions and printer settings before printing.',
    tipHi: 'केवल वही कार्ड इमेज इस्तेमाल करें जिन्हें संभालने की आपको अनुमति है। प्रिंट से पहले कार्ड डायमेंशन और प्रिंटर सेटिंग जांचें।'
  },
  'whatsapp-selfie-to-passport-photo': {
    steps: ['Save the customer-provided selfie to the device and open the selfie studio.', 'Upload the image and choose the required photo size or print format.', 'Position the face within the guide, straighten the image and carefully adjust lighting or background.', 'Review the final crop and signature placement, then prepare the available print output or download.'],
    stepsHi: ['ग्राहक की दी हुई सेल्फी डिवाइस में सेव करके सेल्फी स्टूडियो खोलें।', 'फोटो अपलोड करें और जरूरी फोटो साइज या प्रिंट फॉर्मेट चुनें।', 'गाइड के अनुसार चेहरा सेट करें, फोटो सीधी करें और रोशनी या बैकग्राउंड में सावधानी से बदलाव करें।', 'अंतिम क्रॉप और सिग्नेचर की जगह जांचें, फिर उपलब्ध प्रिंट आउटपुट तैयार करें या डाउनलोड करें।'],
    tip: 'A sharp, evenly lit selfie gives a better starting point. Get the customer’s permission before using their photo.',
    tipHi: 'साफ और समान रोशनी में ली गई सेल्फी बेहतर रहती है। ग्राहक की फोटो इस्तेमाल करने से पहले उनकी अनुमति लें।'
  },
  'instant-multi-customer-photo-maker': {
    steps: ['Open the workspace and add the photos for the current customer batch.', 'Select each photo one by one and adjust its crop and framing individually.', 'Add or position signatures only where needed, then arrange the batch in the available print layout.', 'Check every customer photo and the complete sheet carefully before downloading or printing.'],
    stepsHi: ['वर्कस्पेस खोलें और मौजूदा ग्राहक बैच की फोटो जोड़ें।', 'हर फोटो को एक-एक करके चुनें और उसका क्रॉप व फ्रेम अलग से ठीक करें।', 'जहां जरूरत हो वहीं सिग्नेचर जोड़ें या सेट करें, फिर उपलब्ध प्रिंट लेआउट में फोटो व्यवस्थित करें।', 'डाउनलोड या प्रिंट से पहले हर ग्राहक की फोटो और पूरी शीट ध्यान से जांचें।'],
    tip: 'Keep each customer’s files clearly separated and remove them from shared devices after the work is complete.',
    tipHi: 'हर ग्राहक की फाइल अलग और स्पष्ट रखें। काम पूरा होने के बाद साझा डिवाइस से उनकी फाइलें हटा दें।'
  },
  'photo-signature-resizer': {
    steps: ['Choose the photo or signature section and upload the correct image.', 'Enter the exact dimensions and maximum file size (KB) specified by the application.', 'Adjust the image if needed and review the preview and output details.', 'Download the available JPG or PNG file, then confirm its dimensions and file size before form upload.'],
    stepsHi: ['फोटो या सिग्नेचर वाला सेक्शन चुनें और सही इमेज अपलोड करें।', 'आवेदन में दिए गए सटीक डायमेंशन और अधिकतम फाइल साइज (KB) भरें।', 'जरूरत के अनुसार इमेज एडजस्ट करें और प्रीव्यू व आउटपुट की जानकारी जांचें।', 'उपलब्ध JPG या PNG डाउनलोड करें और फॉर्म में अपलोड करने से पहले उसका डायमेंशन व फाइल साइज पुष्टि करें।'],
    tip: 'Do not guess the required pixels, dimensions or KB limit. Copy them from the current official application notice.',
    tipHi: 'जरूरी पिक्सल, डायमेंशन या KB लिमिट का अनुमान न लगाएं। इन्हें मौजूदा आधिकारिक आवेदन निर्देश से ही लें।'
  },
  'auto-document-cropper': {
    steps: ['Upload a clear document photo with all four edges visible.', 'Let the tool identify the document boundary and inspect the suggested crop.', 'Move the corner points to the actual paper edges and correct the orientation if required.', 'Apply the crop, review the result and choose a suitable export size before downloading PNG or PDF.'],
    stepsHi: ['डॉक्यूमेंट की साफ फोटो अपलोड करें जिसमें चारों किनारे दिखाई दें।', 'टूल को डॉक्यूमेंट की सीमा पहचानने दें और सुझाया गया क्रॉप जांचें।', 'कॉर्नर पॉइंट को कागज के असली किनारों पर सेट करें और जरूरत हो तो दिशा ठीक करें।', 'क्रॉप लागू करें, परिणाम जांचें और PNG या PDF डाउनलोड करने से पहले उपयुक्त एक्सपोर्ट साइज चुनें।'],
    tip: 'Place the document on a contrasting, flat surface and avoid shadows, glare or cut-off edges.',
    tipHi: 'बेहतर क्रॉप के लिए डॉक्यूमेंट को अलग रंग की सपाट सतह पर रखें और परछाई, चमक या कटे हुए किनारों से बचें।'
  },
  'photo-background-remover': {
    steps: ['Upload a clear portrait with the subject fully visible.', 'Run background removal and inspect the edges, especially around hair and shoulders.', 'Choose a transparent background or a suitable solid colour if available.', 'Adjust the crop if needed, review the final image and export the available format.'],
    stepsHi: ['ऐसी साफ पोर्ट्रेट फोटो अपलोड करें जिसमें व्यक्ति पूरा स्पष्ट दिखाई दे।', 'बैकग्राउंड हटाने की प्रक्रिया चलाएं और बालों व कंधों के आसपास किनारे जांचें।', 'विकल्प उपलब्ध हो तो ट्रांसपेरेंट बैकग्राउंड या उपयुक्त सॉलिड रंग चुनें।', 'जरूरत हो तो क्रॉप ठीक करें, अंतिम इमेज जांचें और उपलब्ध फॉर्मेट में एक्सपोर्ट करें।'],
    tip: 'Check the destination form or print requirement before choosing a background colour, and inspect fine edges before saving.',
    tipHi: 'बैकग्राउंड रंग चुनने से पहले संबंधित फॉर्म या प्रिंट की शर्त जांचें; सेव करने से पहले किनारों को ध्यान से देखें।'
  }
};

export const CSC_TOOLKIT_ENTRIES: ToolkitEntry[] = [
  { slug:'instant-passport-photo-studio', title:'Instant Passport Photo Studio', hindi:'इंस्टेंट पासपोर्ट फोटो स्टूडियो', summary:'Create passport-size photos with smart crop, photo adjustment, signature editing and print-ready sheets.', summaryHi:'स्मार्ट क्रॉप, फोटो एडजस्टमेंट, सिग्नेचर एडिटिंग और प्रिंट शीट के साथ पासपोर्ट साइज फोटो तैयार करें।', description:'Prepare common Indian passport and application photo sizes, adjust the crop, edit a signature and arrange photos on 4×6 or A4 print sheets.', descriptionHi:'आम पासपोर्ट और आवेदन फोटो साइज चुनें, क्रॉप ठीक करें, सिग्नेचर एडिट करें और 4×6 या A4 प्रिंट शीट तैयार करें।', features:['Passport and application photo presets','Smart crop and photo adjustments','Signature editing and placement','4×6 and A4 print-sheet layouts'], featuresHi:['पासपोर्ट और आवेदन फोटो प्रीसेट','स्मार्ट क्रॉप और फोटो एडजस्टमेंट','सिग्नेचर एडिट और प्लेसमेंट','4×6 और A4 प्रिंट शीट'], keywords:'passport photo maker, passport size photo online, 4x6 passport photo print, पासपोर्ट फोटो मेकर', launchPath:'/advanced-photo-studio-preview' },
  { slug:'instant-pvc-card-maker', title:'Instant PVC Card Maker', hindi:'इंस्टेंट PVC कार्ड मेकर', summary:'Prepare front-and-back ID card layouts with crop controls and print setup for PVC card work.', summaryHi:'PVC कार्ड के काम के लिए फ्रंट-बैक ID कार्ड लेआउट, क्रॉप कंट्रोल और प्रिंट सेटअप तैयार करें।', description:'Use the dedicated PVC card workspace to arrange front and back card sides, set the print layout and prepare a sheet for printing.', descriptionHi:'फ्रंट और बैक कार्ड साइड व्यवस्थित करें, प्रिंट लेआउट सेट करें और प्रिंटिंग के लिए शीट तैयार करें।', features:['Front and back card arrangement','Smart crop and alignment','A4 print-sheet setup','Dedicated PVC card workspace'], featuresHi:['फ्रंट और बैक कार्ड सेटिंग','स्मार्ट क्रॉप और अलाइनमेंट','A4 प्रिंट शीट सेटअप','अलग PVC कार्ड वर्कस्पेस'], keywords:'PVC card maker, PVC ID card print layout, PVC card front back, पीवीसी कार्ड मेकर', launchPath:'/csp-pvc-studio' },
  { slug:'whatsapp-selfie-to-passport-photo', title:'WhatsApp Selfie to Passport Photo', hindi:'WhatsApp सेल्फी से पासपोर्ट फोटो', summary:'Turn a customer selfie into a passport-style photo with guided crop, face alignment and print tools.', summaryHi:'गाइडेड क्रॉप, फेस अलाइनमेंट और प्रिंट टूल्स से ग्राहक की सेल्फी को पासपोर्ट स्टाइल फोटो में बदलें।', description:'Open the selfie studio to upload a photo, position the face, straighten the image, adjust the background and prepare print output.', descriptionHi:'सेल्फी स्टूडियो में फोटो अपलोड करें, चेहरा सही जगह रखें, फोटो सीधी करें, बैकग्राउंड एडजस्ट करें और प्रिंट तैयार करें।', features:['Guided selfie crop and face alignment','Straighten and photo adjustments','Background and signature tools','Photo-size and print options'], featuresHi:['गाइडेड सेल्फी क्रॉप और फेस अलाइनमेंट','फोटो सीधी करना और एडजस्टमेंट','बैकग्राउंड और सिग्नेचर टूल','फोटो साइज और प्रिंट विकल्प'], keywords:'selfie to passport photo, WhatsApp passport photo maker, mobile passport photo, सेल्फी पासपोर्ट फोटो', launchPath:'/whatsapp-selfie-passport-photo' },
  { slug:'instant-multi-customer-photo-maker', title:'Instant Multi Customer Photo Maker', hindi:'इंस्टेंट मल्टी कस्टमर फोटो मेकर', summary:'Prepare multiple customers’ photos in one workspace with batch editing and print-ready layouts.', summaryHi:'एक ही वर्कस्पेस में कई ग्राहकों की फोटो एडिट करें और बैच प्रिंट लेआउट तैयार करें।', description:'Add multiple customer photos, crop and adjust each image, place signatures where needed and prepare organized print sheets.', descriptionHi:'कई ग्राहकों की फोटो जोड़ें, हर फोटो को क्रॉप और एडजस्ट करें, जरूरत पर सिग्नेचर लगाएं और प्रिंट शीट तैयार करें।', features:['Multiple customer photo uploads','Individual crop and photo editing','Batch preparation in one workspace','Print-ready sheet layouts'], featuresHi:['कई ग्राहकों की फोटो अपलोड','अलग-अलग क्रॉप और फोटो एडिटिंग','एक वर्कस्पेस में बैच तैयारी','प्रिंट के लिए तैयार शीट लेआउट'], keywords:'multiple passport photo maker, bulk photo printing, batch passport photo, मल्टी कस्टमर फोटो मेकर', launchPath:'/instant-multi-customer-photo-maker-studio' },
  { slug:'photo-signature-resizer', title:'Photo & Signature Resizer', hindi:'फोटो और सिग्नेचर रिसाइज़र', summary:'Resize application photos and signatures to required dimensions and KB limits with preview and downloads.', summaryHi:'आवेदन के फोटो और सिग्नेचर को जरूरी साइज और KB लिमिट में रिसाइज करें, प्रीव्यू देखें और डाउनलोड करें।', description:'Choose separate photo and signature dimensions, set a target file size, preview the result and export JPG or PNG files. Always check the official form requirements before submitting.', descriptionHi:'फोटो और सिग्नेचर का अलग-अलग साइज चुनें, KB लिमिट सेट करें, प्रीव्यू देखें और JPG या PNG डाउनलोड करें। आवेदन से पहले आधिकारिक फॉर्म की शर्तें जरूर जांचें।', features:['Separate photo and signature sizing','Target KB and dimension controls','JPG and PNG output','Preview and download options'], featuresHi:['फोटो और सिग्नेचर का अलग साइज','KB और डायमेंशन कंट्रोल','JPG और PNG आउटपुट','प्रीव्यू और डाउनलोड'], keywords:'photo resize in KB, signature resizer, 20KB 50KB photo resize, फोटो साइज KB में', toolId:'photo-signature-resizer' },
  { slug:'auto-document-cropper', title:'Auto Document Cropper', hindi:'ऑटो डॉक्यूमेंट क्रॉपर', summary:'Detect document edges, crop and straighten photographed documents, then download PNG or PDF.', summaryHi:'डॉक्यूमेंट के किनारे पहचानें, फोटो को ऑटो क्रॉप और सीधा करें, फिर PNG या PDF डाउनलोड करें।', description:'Upload a document photo, detect its edges, fine-tune the crop corners and correct orientation before exporting.', descriptionHi:'डॉक्यूमेंट की फोटो अपलोड करें, किनारे पहचानें, क्रॉप कॉर्नर ठीक करें और डाउनलोड से पहले दिशा सही करें।', features:['Automatic document-edge detection','Crop and straighten controls','Manual corner fine-tuning','PNG and PDF downloads'], featuresHi:['ऑटो डॉक्यूमेंट एज डिटेक्शन','क्रॉप और स्ट्रेटन कंट्रोल','कॉर्नर मैन्युअल ठीक करें','PNG और PDF डाउनलोड'], keywords:'auto document cropper, document crop online, document scanner crop, डॉक्यूमेंट क्रॉपर', toolId:'auto-document-cropper' },
  { slug:'photo-background-remover', title:'Photo Background Remover', hindi:'फोटो बैकग्राउंड रिमूवर', summary:'Remove a photo background and export a transparent or custom-colour image.', summaryHi:'फोटो का बैकग्राउंड हटाएं और ट्रांसपेरेंट या मनपसंद रंग वाली इमेज डाउनलोड करें।', description:'Upload a portrait, process the background in the photo workspace, choose a transparent or solid-colour result and export the image.', descriptionHi:'पोर्ट्रेट फोटो अपलोड करें, बैकग्राउंड प्रोसेस करें, ट्रांसपेरेंट या सॉलिड कलर चुनें और इमेज डाउनलोड करें।', features:['Photo background removal','Transparent PNG output','Custom background colour','Crop and image export controls'], featuresHi:['फोटो बैकग्राउंड हटाना','ट्रांसपेरेंट PNG आउटपुट','मनपसंद बैकग्राउंड रंग','क्रॉप और इमेज एक्सपोर्ट कंट्रोल'], keywords:'photo background remover, remove image background, transparent PNG maker, फोटो बैकग्राउंड हटाएं', toolId:'photo-background-remover' },
];

const hub = {
  slug:'csc-cyber-cafe-toolkits', title:'CSC & Cyber Cafe Toolkits', hindi:'CSC और साइबर कैफे टूलकिट',
  summary:'Essential digital service, cyber cafe and document tools — all in one place.',
  summaryHi:'डिजिटल सेवा, साइबर कैफे और दस्तावेज़ संबंधी जरूरी टूल्स — एक ही जगह।',
};

export const CscToolkitSeoPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { media } = useSiteMedia();
  const entry = CSC_TOOLKIT_ENTRIES.find(item => item.slug === slug);
  const [activeTool, setActiveTool] = useState<ToolItem | null>(null);
  const tool = useMemo(() => entry?.toolId ? CONFIRMED_TOOLS.find(item => item.id === entry.toolId) || null : null, [entry]);
  const isHub = slug === hub.slug;
  const title = isHub ? hub.title : entry?.title || hub.title;
  const guide = entry ? TOOL_GUIDES[entry.slug] : undefined;
  const imageForEntry = (item: ToolkitEntry, poster = false) => media['csc-toolkit:' + item.slug + (poster ? '.poster' : '')]?.imageUrl || (!poster && item.toolId ? media['tool:' + item.toolId]?.imageUrl : '') || (item.toolId ? getToolPreviewImage(item.toolId, item.title, 'CSC & Cyber Cafe Toolkit') : getToolPreviewImage(item.slug, item.title, 'CSC & Cyber Cafe Toolkit'));
  const launch = () => { if (tool) setActiveTool(tool); };
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <a href="/" className="text-sm font-extrabold tracking-wide text-slate-900">TANSHU ONLINE</a>
          <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-rose-800"><ArrowLeft className="h-4 w-4"/> Home</a>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-slate-500"><a href="/" className="hover:text-rose-800">Home</a><span className="px-2">/</span><a href="/csc-cyber-cafe-toolkits" className="hover:text-rose-800">CSC &amp; Cyber Cafe Toolkits</a>{!isHub && <><span className="px-2">/</span><span>{title}</span></>}</nav>
        <section className="rounded-3xl border border-rose-100 bg-gradient-to-br from-white via-rose-50 to-amber-50 p-6 shadow-sm sm:p-10">
          <p className="mb-3 text-xs font-bold uppercase tracking-[.18em] text-rose-800">TANSHU ONLINE · CSC &amp; CYBER CAFE TOOLS</p>
          <h1 className="max-w-4xl text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">{title}</h1>
          <p className="mt-2 text-xl font-bold text-slate-700">{isHub ? hub.hindi : entry?.hindi}</p>
          <p className="mt-4 max-w-3xl text-base leading-7 text-slate-700">{isHub ? hub.summary : entry?.summary}</p>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">{isHub ? hub.summaryHi : entry?.summaryHi}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600"><span className="inline-flex items-center gap-1"><ShieldCheck className="h-4 w-4 text-emerald-700"/> Browser-based workspace</span><span>·</span><span>Hindi + English guidance</span><span>·</span><span>CSC &amp; Cyber Cafe workflow</span></div>
        </section>
        {isHub ? (
          <section className="mt-10">
            <h2 className="text-2xl font-extrabold">Explore the 7 CSC &amp; Cyber Cafe Tools</h2>
            <p className="mt-2 text-slate-600">Choose a tool to read how it works and open its actual workspace.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{CSC_TOOLKIT_ENTRIES.map(item => <a key={item.slug} href={'/'+item.slug} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:border-rose-300 hover:shadow-md"><div className="mb-4 aspect-[4/3] overflow-hidden rounded-xl bg-slate-100"><img src={imageForEntry(item)} alt={item.title+' thumbnail'} className="h-full w-full object-contain p-1" loading="lazy" /></div><h3 className="font-extrabold text-slate-900 group-hover:text-rose-800">{item.title}</h3><p className="mt-1 text-sm font-semibold text-slate-600">{item.hindi}</p><p className="mt-3 text-sm leading-6 text-slate-600">{item.summary}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-rose-800">Explore tool <ArrowUpRight className="h-4 w-4 tanshu-cta-arrow"/></span></a>)}</div>
          </section>
        ) : entry && (
          <>
            <section className="mt-9 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
                <div className="mb-6 aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-100"><img src={imageForEntry(entry, true)} alt={entry.title+' poster'} className="h-full w-full object-contain p-1" /></div>
                <h2 className="text-2xl font-extrabold">About this tool</h2><p className="mt-3 leading-7 text-slate-700">{entry.description}</p><p className="mt-2 leading-7 text-slate-600">{entry.descriptionHi}</p>
                <h2 className="mt-7 text-xl font-extrabold">Key features</h2><ul className="mt-3 grid gap-3 sm:grid-cols-2">{entry.features.map(feature => <li key={feature} className="flex gap-2 text-sm leading-6 text-slate-700"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-700"/>{feature}</li>)}</ul>
                <h3 className="mt-6 text-lg font-bold">मुख्य सुविधाएं</h3><ul className="mt-2 grid gap-2 sm:grid-cols-2">{entry.featuresHi.map(feature => <li key={feature} className="text-sm leading-6 text-slate-600">• {feature}</li>)}</ul>
              </div>
                {guide && <section className="mt-8 border-t border-slate-200 pt-6" aria-labelledby="tool-how-to">
                  <h2 id="tool-how-to" className="text-xl font-extrabold">How to use this tool</h2>
                  <p className="mt-1 text-sm text-slate-600">Step-by-step guidance</p>
                  <ol className="mt-4 space-y-3">{guide.steps.map((step, index) => <li key={step} className="flex gap-3 text-sm leading-6 text-slate-700"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-50 text-xs font-extrabold text-rose-900">{index + 1}</span><span>{step}</span></li>)}</ol>
                  <h3 className="mt-6 text-lg font-bold">इस टूल का इस्तेमाल कैसे करें</h3>
                  <ol className="mt-3 space-y-3">{guide.stepsHi.map((step, index) => <li key={step} className="flex gap-3 text-sm leading-6 text-slate-600"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-50 text-xs font-extrabold text-amber-900">{index + 1}</span><span>{step}</span></li>)}</ol>
                  <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-bold text-slate-900">Helpful tip</p><p className="mt-1 text-sm leading-6 text-slate-700">{guide.tip}</p><p className="mt-2 text-sm leading-6 text-slate-700">{guide.tipHi}</p></div>
                </section>}
              <aside className="h-fit rounded-2xl border border-rose-100 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-extrabold">Open the actual tool</h2><p className="mt-2 text-sm leading-6 text-slate-600">Use the live workspace to process your photo or document. Check the required size and specifications of the destination form before submitting.</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">वास्तविक टूल खोलकर अपनी फोटो या डॉक्यूमेंट तैयार करें। सबमिट करने से पहले संबंधित फॉर्म की शर्तें जांचें।</p>
                {entry.launchPath ? <a href={entry.launchPath} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-900 px-5 py-3 text-sm font-bold text-white hover:bg-rose-800">Open Studio <ArrowUpRight className="h-4 w-4 tanshu-cta-arrow"/></a> : <button onClick={launch} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-900 px-5 py-3 text-sm font-bold text-white hover:bg-rose-800">Open Tool <ArrowUpRight className="h-4 w-4 tanshu-cta-arrow"/></button>}
                <p className="mt-4 text-xs leading-5 text-slate-500">Your selected files are processed in the browser for these tools. Avoid uploading documents to a shared or public device.</p>
              </aside>
            </section>
            <section className="mt-8 rounded-2xl bg-slate-900 p-6 text-white"><h2 className="text-xl font-extrabold">More CSC &amp; Cyber Cafe tools</h2><p className="mt-2 text-sm text-slate-300">Explore the complete seven-tool toolkit.</p><a href="/csc-cyber-cafe-toolkits" className="mt-4 inline-flex items-center gap-2 font-bold text-amber-300 hover:text-amber-200">View all 7 tools <ArrowUpRight className="h-4 w-4 tanshu-cta-arrow"/></a></section>
          </>
        )}
      </main>
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">© TANSHU ONLINE · CSC &amp; Cyber Cafe Toolkits</footer>
      {activeTool && <UniversalToolModal tool={activeTool} onClose={() => setActiveTool(null)}/>}
    </div>
  );
};

import React from 'react';
import { ArrowUpRight, Camera, CreditCard, Image as ImageIcon, ScanLine, Crop, Smartphone, Eraser } from 'lucide-react';
import { CONFIRMED_TOOLS } from '../data/toolsData';
import { ToolItem } from '../types';
import { getToolPreviewImage } from '../data/toolPreviewImages';
import { useSiteMedia } from '../context/SiteMediaContext';

interface Props {
  onOpenTool: (tool: ToolItem) => void;
}

const ACTIVE_TOOL_IDS = [
  'photo-signature-resizer',
  'auto-document-cropper',
  'photo-background-remover',
];

const TOOL_DETAILS: Record<string, { title: string; subtitle: string; icon: React.ReactNode }> = {
  'photo-signature-resizer': { title: 'PHOTO & SIGNATURE RESIZER', subtitle: 'Set Photo Size & KB · Resize Signature · JPG / PNG · Preview & Download | फोटो का साइज व KB सेट करें · सिग्नेचर रिसाइज़ करें · प्रीव्यू व डाउनलोड', icon: <ImageIcon className="h-4 w-4" /> },
  'auto-document-cropper': { title: 'AUTO DOCUMENT CROPPER', subtitle: 'Detect Document Edges · Auto Crop & Straighten · Fine-Tune Corners · PNG / PDF Download | किनारे पहचानें · ऑटो क्रॉप व सीधा करें · कोने ठीक करें · डाउनलोड करें', icon: <Crop className="h-4 w-4" /> },
  'document-scanner-image-rectifier': { title: 'DOCUMENT SCANNER & IMAGE RECTIFIER', subtitle: 'Scan Document · Fix Perspective · B&W / Magic Color · Under-200 KB Compression | डॉक्यूमेंट स्कैन · टेढ़ापन ठीक करें · ब्लैक-व्हाइट / मैजिक कलर · 200 KB से कम कम्प्रेशन', icon: <ScanLine className="h-4 w-4" /> },
  'photo-background-remover': { title: 'PHOTO BACKGROUND REMOVER', subtitle: 'Upload Photo · One-Click AI Background Removal · Transparent / Custom Color · 300 DPI Download | फोटो अपलोड · एक क्लिक में बैकग्राउंड हटाएँ · ट्रांसपेरेंट / मनपसंद रंग · डाउनलोड', icon: <Eraser className="h-4 w-4" /> },
};

export const ReadyToUseTools: React.FC<Props> = ({ onOpenTool }) => {
  const { media } = useSiteMedia();
  const toolImage = (id:string, name?:string, category?:string) => media['tool:'+id]?.imageUrl || getToolPreviewImage(id,name,category);
  const activeTools = ACTIVE_TOOL_IDS
    .map((id) => CONFIRMED_TOOLS.find((tool) => tool.id === id))
    .filter((tool): tool is ToolItem => Boolean(tool));

  const pvcPreview = toolImage(
    'id-card-front-back-print-layout-maker',
    'PVC Card Studio',
    'ID Card & Print',
  );

  return (
    <section id="csc-toolkit" className="border-b border-slate-200 bg-white py-10 sm:py-12" aria-labelledby="ready-tools-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-rose-700">
              TANSHU ONLINE · LIVE NOW
            </p>
            <h2 id="ready-tools-title" className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              CSC &amp; CYBER CAFE TOOLKITS
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Essential digital service, cyber cafe and document tools — all in one place.
            </p>
            <a href="/csc-cyber-cafe-toolkits" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-rose-800 underline-offset-4 hover:underline">Explore all 7 CSC &amp; Cyber Cafe tools <ArrowUpRight className="h-3 w-3 tanshu-cta-arrow" /></a>
          </div>
          <span className="inline-flex w-fit items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            Available to Use
          </span>
        </div>

        <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 xl:grid-cols-4">
          <article className="group flex w-[78vw] max-w-[260px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-rose-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-rose-400 hover:shadow-xl">
            <div className="aspect-[4/3] overflow-hidden bg-slate-100">
              <img src={toolImage('advanced-passport-photo-studio', 'Instant Passport Photo Studio', 'Photo Studio')} alt="Instant Passport Photo Studio" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
            </div>
            <div className="flex flex-1 flex-col p-3.5">
              <div className="mb-2 flex items-center gap-2 text-rose-700"><Camera className="h-4 w-4" /><span className="text-[10px] font-bold uppercase tracking-wide">New Studio</span></div>
              <h3 className="mb-1 text-sm font-extrabold leading-snug text-slate-900">INSTANT PASSPORT PHOTO STUDIO</h3>
              <p className="mb-4 flex-1 text-xs leading-relaxed text-slate-600"><span className="block">Upload Photo · Smart Crop &amp; Adjust · Signature Edit · 4×6 / A4 Print Sheet</span><span className="mt-1 block text-[10px] leading-relaxed">फोटो अपलोड · स्मार्ट क्रॉप · सिग्नेचर एडिट · प्रिंट शीट</span></p>
              <a href="/advanced-photo-studio-preview" className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-800 px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-rose-900">Open Studio <ArrowUpRight className="h-3.5 w-3.5 tanshu-cta-arrow" /></a>
            </div>
          </article>
          <article className="group flex w-[78vw] max-w-[260px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50/70 via-white to-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-400 hover:shadow-xl">
            <div className="aspect-[4/3] overflow-hidden bg-slate-100"><img src={pvcPreview} alt="Instant PVC Card Maker front and back print preview" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" /></div>
            <div className="flex flex-1 flex-col p-3.5">
              <div className="mb-2 flex items-center gap-2 text-amber-700"><CreditCard className="h-4 w-4" /><span className="text-[10px] font-bold uppercase tracking-wide">New Studio</span></div>
              <h3 className="mb-1 text-sm font-extrabold leading-snug text-slate-900">INSTANT PVC CARD MAKER</h3>
              <p className="mb-4 flex-1 text-xs leading-relaxed text-slate-600"><span className="block">Smart Crop · Front &amp; Back · A4 Sheet · Print Setup</span><span className="mt-1 block text-[10px] leading-relaxed">स्मार्ट क्रॉप · फ्रंट और बैक · A4 शीट · प्रिंट सेटअप</span></p>
              <a href="/id-pvc-studio/premium-desktop-preview.html" className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-700 px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-amber-800">Open Studio <ArrowUpRight className="h-3.5 w-3.5 tanshu-cta-arrow" /></a>
            </div>
          </article>
          <article className="group flex w-[78vw] max-w-[260px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400 hover:shadow-xl">
            <div className="aspect-[4/3] overflow-hidden bg-slate-100"><img src={getToolPreviewImage('whatsapp-selfie-passport-photo', 'WhatsApp Selfie to Passport Photo', 'Photo Studio')} alt="WhatsApp Selfie to Passport Photo" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" /></div>
            <div className="flex flex-1 flex-col p-3.5">
              <div className="mb-2 flex items-center gap-2 text-emerald-700"><Smartphone className="h-4 w-4" /><span className="text-[10px] font-bold uppercase tracking-wide">New Studio</span></div>
              <h3 className="mb-1 text-sm font-extrabold leading-snug text-slate-900">WHATSAPP SELFIE TO PASSPORT PHOTO</h3>
              <p className="mb-4 flex-1 text-xs leading-relaxed text-slate-600"><span className="block">Create a passport-style photo from a selfie with guided crop and face alignment.</span><span className="mt-1 block text-[10px] leading-relaxed">सेल्फी से पासपोर्ट फोटो बनाएँ · सही क्रॉप और फेस अलाइनमेंट</span></p>
              <a href="/whatsapp-selfie-passport-photo" className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-emerald-800">Open Studio <ArrowUpRight className="h-3.5 w-3.5 tanshu-cta-arrow" /></a>
            </div>
          </article>
          <article className="group flex w-[78vw] max-w-[260px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-sky-400 hover:shadow-xl">
            <div className="aspect-[4/3] overflow-hidden bg-slate-100"><img src={getToolPreviewImage('instant-multi-customer-photo-maker', 'Instant Multi Customer Photo Maker', 'Photo Studio')} alt="Instant Multi Customer Photo Maker" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" /></div>
            <div className="flex flex-1 flex-col p-3.5">
              <div className="mb-2 flex items-center gap-2 text-sky-700"><Camera className="h-4 w-4" /><span className="text-[10px] font-bold uppercase tracking-wide">New Studio</span></div>
              <h3 className="mb-1 text-sm font-extrabold leading-snug text-slate-900">INSTANT MULTI CUSTOMER PHOTO MAKER</h3>
              <p className="mb-4 flex-1 text-xs leading-relaxed text-slate-600"><span className="block">Add Multiple Customers · Edit Photos in One Workspace · Batch Preparation · Print-Ready Layouts</span><span className="mt-1 block text-[10px] leading-relaxed">कई ग्राहक जोड़ें · एक जगह फोटो एडिट करें · बैच तैयारी · प्रिंट लेआउट</span></p>
              <a href="/instant-multi-customer-photo-maker" className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-sky-700 px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-sky-800">Open Studio <ArrowUpRight className="h-3.5 w-3.5 tanshu-cta-arrow" /></a>
            </div>
          </article>
          {activeTools.map((tool) => {
            const details = TOOL_DETAILS[tool.id];
            const preview = getToolPreviewImage(tool.id, tool.name, tool.categoryLabel);
            return (
              <article key={tool.id} className="group flex w-[78vw] max-w-[260px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-rose-300 hover:shadow-xl">
                <div className="aspect-[4/3] overflow-hidden bg-slate-100">
                  <img src={preview} alt={details?.title || tool.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <div className="mb-2 flex items-center gap-2 text-rose-700">
                    {details?.icon}
                    <span className="text-[10px] font-bold uppercase tracking-wide">Ready to use</span>
                  </div>
                  <h3 className="mb-1 text-sm font-extrabold leading-snug text-slate-900">{details?.title || tool.name}</h3>
                  <p className="mb-4 flex-1 text-xs leading-relaxed text-slate-600"><span className="block">{details?.subtitle?.split(' | ')[0] || tool.description}</span>{details?.subtitle?.includes(' | ') && <span className="mt-1 block text-[10px] leading-relaxed">{details.subtitle.split(' | ')[1]}</span>}</p>
                  <button type="button" onClick={() => onOpenTool(tool)} className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-800 px-3 py-2.5 text-xs font-bold text-white transition-colors hover:bg-rose-900">
                    Open Tool <ArrowUpRight className="h-3.5 w-3.5 tanshu-cta-arrow" />
                  </button>
                </div>
              </article>
            );
          })}


        </div>
      </div>
    </section>
  );
};

import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, ShieldCheck, Fingerprint, CreditCard, CarFront, Wheat, HeartPulse, Landmark, FileText, MoreHorizontal, PlayCircle, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';

type Group = 'all' | 'aadhaar' | 'pan' | 'driving' | 'ration' | 'state' | 'ayushman' | 'schemes' | 'more';
type Service = { id:string; group:Exclude<Group,'all'>; title:string; hindi:string; keywords:string[]; state?:string; serviceId?:string; taskKey?:string; note?:string };

const STATES = ['All States / UTs','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman & Nicobar Islands','Chandigarh','Dadra & Nagar Haveli and Daman & Diu','Delhi','Jammu & Kashmir','Ladakh','Lakshadweep','Puducherry'];

const SERVICES: Service[] = [
 {id:'aadhaar-address',group:'aadhaar',title:'Aadhaar Address Update',hindi:'आधार पता अपडेट',keywords:['address','पता'],serviceId:'aadhaar-address-doc'},
 {id:'aadhaar-co',group:'aadhaar',title:'Aadhaar Father / C/O Name (HoF route)',hindi:'आधार पिता / C/O नाम (HoF)',keywords:['father','c/o','पिता'],serviceId:'aadhaar-co'},
 {id:'aadhaar-lost',group:'aadhaar',title:'Find / Retrieve Lost Aadhaar',hindi:'खोया आधार नंबर वापस पाएं',keywords:['lost','retrieve','खोया'],serviceId:'aadhaar-lost'},
 {id:'aadhaar-download',group:'aadhaar',title:'Download e-Aadhaar',hindi:'ई-आधार डाउनलोड',keywords:['download','pdf'],serviceId:'aadhaar-download'},
 {id:'pan-name',group:'pan',title:'PAN Applicant Name Correction',hindi:'PAN आवेदक का नाम सुधार',keywords:['name','नाम'],serviceId:'pan-correction',taskKey:'name'},
 {id:'pan-father',group:'pan',title:'PAN Father Name Correction',hindi:'PAN पिता का नाम सुधार',keywords:['father','पिता'],serviceId:'pan-correction',taskKey:'father-name'},
 {id:'pan-dob',group:'pan',title:'PAN Date of Birth Correction',hindi:'PAN जन्मतिथि सुधार',keywords:['dob','birth','जन्म'],serviceId:'pan-correction',taskKey:'date-of-birth'},
 {id:'pan-mobile',group:'pan',title:'PAN Mobile Number Update',hindi:'PAN मोबाइल नंबर अपडेट',keywords:['mobile','फोन'],serviceId:'pan-correction',taskKey:'mobile'},
 {id:'pan-address',group:'pan',title:'PAN Address Correction',hindi:'PAN पता सुधार',keywords:['address','पता'],serviceId:'pan-correction',taskKey:'address'},
 {id:'pan-mother',group:'pan',title:'PAN Mother Name Correction',hindi:'PAN माता का नाम सुधार',keywords:['mother','माता'],serviceId:'pan-correction',taskKey:'mother-name'},
 {id:'dl-learner',group:'driving',title:'Learner Licence Application',hindi:'लर्नर ड्राइविंग लाइसेंस आवेदन',keywords:['llr','learner','लर्नर'],note:'Official Parivahan / State transport route must be confirmed before enabling payment.'},
 {id:'dl-new',group:'driving',title:'New Driving Licence',hindi:'नया ड्राइविंग लाइसेंस',keywords:['new dl','ड्राइविंग लाइसेंस'],note:'Official Parivahan / State transport route must be confirmed before enabling payment.'},
 {id:'dl-renew',group:'driving',title:'Driving Licence Renewal',hindi:'ड्राइविंग लाइसेंस नवीनीकरण',keywords:['renew','renewal','नवीनीकरण'],note:'Official Parivahan / State transport route must be confirmed before enabling payment.'},
 {id:'dl-duplicate',group:'driving',title:'Duplicate / Lost Driving Licence',hindi:'डुप्लीकेट / खोया ड्राइविंग लाइसेंस',keywords:['duplicate','lost','डुप्लीकेट'],note:'Official Parivahan / State transport route must be confirmed before enabling payment.'},
 {id:'dl-correction',group:'driving',title:'Driving Licence Name / Address Correction',hindi:'ड्राइविंग लाइसेंस नाम / पता सुधार',keywords:['correction','name','address','सुधार'],note:'Official Parivahan / State transport route must be confirmed before enabling payment.'},
 {id:'ration-new',group:'ration',title:'New Ration Card Application',hindi:'नया राशन कार्ड आवेदन',keywords:['new ration','नया राशन'],serviceId:'state-ration-card'},
 {id:'ration-member',group:'ration',title:'Add / Remove Family Member',hindi:'राशन कार्ड में सदस्य जोड़ें / हटाएं',keywords:['member add','member remove','सदस्य'],serviceId:'state-ration-card'},
 {id:'ration-correction',group:'ration',title:'Ration Card Correction / Head of Family Change',hindi:'राशन कार्ड सुधार / मुखिया बदलें',keywords:['correction','head of family','मुखिया'],serviceId:'state-ration-card'},
 {id:'ration-print-jh',group:'ration',title:'Jharkhand Ration Card Passbook / RC Print',hindi:'झारखंड राशन कार्ड पासबुक / RC प्रिंट',keywords:['jharkhand','passbook','rc print','झारखंड'],state:'Jharkhand',note:'Confirm current Jharkhand portal availability and service route before enabling payment.'},
 {id:'ration-print-bihar',group:'ration',title:'Bihar Ration Card Passbook / RC Print',hindi:'बिहार राशन कार्ड पासबुक / RC प्रिंट',keywords:['bihar','passbook','rc print','बिहार'],state:'Bihar',note:'Bihar Smart PDS 2.0 route must be checked; legacy RCMS/FPSMS paths are not assumed.'},
 {id:'ration-status',group:'ration',title:'Ration Card Status / Download',hindi:'राशन कार्ड स्थिति / डाउनलोड',keywords:['status','download','स्थिति'],serviceId:'state-ration-card'},
 {id:'state-caste',group:'state',title:'Caste / SC / ST / OBC Certificate',hindi:'जाति / SC / ST / OBC प्रमाण पत्र',keywords:['caste','jati','जाति'],serviceId:'state-caste-certificate'},
 {id:'state-income',group:'state',title:'Income Certificate',hindi:'आय प्रमाण पत्र',keywords:['income','aay','आय'],serviceId:'state-income-certificate'},
 {id:'state-residence',group:'state',title:'Residence / Domicile Certificate',hindi:'निवास / मूल निवास प्रमाण पत्र',keywords:['residence','domicile','niwas','निवास'],serviceId:'state-residence-certificate'},
 {id:'state-ews',group:'state',title:'EWS / Non-Creamy Layer Certificate',hindi:'EWS / नॉन-क्रीमी लेयर प्रमाण पत्र',keywords:['ews','ncl','non creamy layer'],note:'State and category-specific eligibility and official route must be verified first.'},
 {id:'state-birth',group:'state',title:'Birth / Death Certificate & Correction',hindi:'जन्म / मृत्यु प्रमाण पत्र और सुधार',keywords:['birth','death','जन्म','मृत्यु'],note:'Registrar and state-specific Civil Registration route must be verified first.'},
 {id:'ayushman-card',group:'ayushman',title:'Ayushman Bharat Card — Eligibility & Creation',hindi:'आयुष्मान भारत कार्ड — पात्रता और बनवाएं',keywords:['pmjay','ayushman','आयुष्मान'],note:'Eligibility, state scheme linkage and beneficiary verification apply; no guaranteed card issuance.'},
 {id:'ayushman-download',group:'ayushman',title:'Ayushman Card Download / Reprint',hindi:'आयुष्मान कार्ड डाउनलोड / दोबारा प्रिंट',keywords:['download','reprint','आयुष्मान डाउनलोड'],note:'Only for eligible/verified beneficiaries through the authorised route.'},
 {id:'pm-kisan',group:'schemes',title:'PM-KISAN Registration / e-KYC / Status',hindi:'PM-KISAN पंजीकरण / e-KYC / स्थिति',keywords:['farmer','kisan','पीएम किसान'],note:'Eligibility and official PM-KISAN portal checks apply.'},
 {id:'pmay',group:'schemes',title:'PM Awas Yojana — Application / Status',hindi:'प्रधानमंत्री आवास योजना — आवेदन / स्थिति',keywords:['awas','housing','आवास'],note:'Rural/Urban route and beneficiary eligibility must be confirmed.'},
 {id:'scholarship',group:'schemes',title:'Scholarship / NSP Application',hindi:'छात्रवृत्ति / NSP आवेदन',keywords:['scholarship','student','छात्रवृत्ति'],note:'Scheme, institution and state eligibility rules apply.'},
 {id:'e-shram',group:'schemes',title:'e-Shram Card / Update',hindi:'ई-श्रम कार्ड / अपडेट',keywords:['labour','worker','श्रम'],note:'Use only the authorised e-Shram route; eligibility and existing registration checks apply.'},
 {id:'epfo',group:'schemes',title:'EPFO UAN / PF Claim / Passbook / Status',hindi:'EPFO UAN / PF क्लेम / पासबुक / स्थिति',keywords:['uan','pf','epfo','provident fund'],note:'Member authentication and EPFO eligibility rules apply.'},
 {id:'voter',group:'more',title:'Voter ID — New / Correction / Shift',hindi:'वोटर ID — नया / सुधार / स्थानांतरण',keywords:['voter','epic','मतदाता'],note:'Election Commission official portal route must be confirmed before enabling payment.'},
 {id:'passport',group:'more',title:'Passport — New / Re-issue / Correction',hindi:'पासपोर्ट — नया / री-इश्यू / सुधार',keywords:['passport','पासपोर्ट'],note:'Passport Seva appointment and official fee are separate.'},
 {id:'resume',group:'more',title:'Professional Resume / Biodata Preparation',hindi:'प्रोफेशनल रिज्यूमे / बायोडाटा बनवाएं',keywords:['resume','cv','biodata','बायोडाटा'],note:'Document-preparation service; not a government-issued certificate.'},
 {id:'complex-form',group:'more',title:'Difficult Government Form Filling Assistance',hindi:'कठिन सरकारी फॉर्म भरने में सहायता',keywords:['form filling','complex form','फॉर्म भरना'],serviceId:'state-certificate-complex'}
];

const TABS: {id:Group;label:string;hindi:string;icon:React.ElementType}[] = [
 {id:'all',label:'All',hindi:'सभी',icon:FileText},{id:'aadhaar',label:'Aadhaar',hindi:'आधार',icon:Fingerprint},{id:'pan',label:'PAN',hindi:'पैन',icon:CreditCard},{id:'driving',label:'Driving Licence',hindi:'ड्राइविंग लाइसेंस',icon:CarFront},{id:'ration',label:'Ration Card',hindi:'राशन कार्ड',icon:Wheat},{id:'state',label:'State Certificates',hindi:'राज्य प्रमाणपत्र',icon:MapPin},{id:'ayushman',label:'Ayushman',hindi:'आयुष्मान',icon:HeartPulse},{id:'schemes',label:'Govt Schemes',hindi:'सरकारी योजनाएं',icon:Landmark},{id:'more',label:'More',hindi:'अन्य',icon:MoreHorizontal}
];

const VIDEO_SLOTS = [
 {id:'documents',title:'Document Checklist',hindi:'जरूरी दस्तावेज़',caption:'सरकारी सेवा के लिए कौन-कौन से कागज़ चाहिए?'},
 {id:'how-to-apply',title:'Step-by-Step Apply',hindi:'आवेदन कैसे करें',caption:'फॉर्म भरने और आवेदन करने की आसान प्रक्रिया।'},
 {id:'scheme-guide',title:'Scheme & Card Guide',hindi:'योजना और कार्ड गाइड',caption:'पात्रता, जरूरी जानकारी और आधिकारिक प्रक्रिया।'}
];

export default function ExpandedGovernmentServices({ onContinue }: {onContinue?:(url:string)=>void} = {}) {
 const {isHindi} = useLanguage();
 const {media} = useSiteMedia();
 const [activeGroup,setActiveGroup] = useState<Group>('all');
 const [search,setSearch] = useState('');
 const [state,setState] = useState('All States / UTs');
 const [selected,setSelected] = useState<Service|null>(null);
 const showcase = media['homepage.expanded-government-services'];
 const videos = showcase?.topics || [];
 const results = useMemo(()=>SERVICES.filter(s=>(activeGroup==='all'||s.group===activeGroup))
   .filter(s=>state==='All States / UTs'||!s.state||s.state===state)
   .filter(s=>{const q=search.trim().toLocaleLowerCase();return !q||[s.title,s.hindi,s.state||'',...s.keywords].some(v=>v.toLocaleLowerCase().includes(q));}),[activeGroup,search,state]);
 const selectTab=(group:Group)=>{setActiveGroup(group);setSelected(null);setSearch('');};
 const startService=(service:Service)=>{if(!service.serviceId)return;const url='/?quickService='+encodeURIComponent(service.serviceId)+(service.taskKey?'&quickTask='+encodeURIComponent(service.taskKey):'')+'&quickTaskLabel='+encodeURIComponent((isHindi?service.hindi:service.title)+(service.state?' · '+service.state:''));onContinue?.(url);};
 return <section id="expanded-government-services" className="relative isolate mx-auto w-full max-w-7xl overflow-hidden px-4 py-10 sm:px-6 lg:px-8" aria-label="Expanded Government Services">
  <div className="pointer-events-none absolute inset-0 -z-10 rounded-[32px] bg-[radial-gradient(ellipse_at_10%_10%,rgba(216,189,114,.13),transparent_40%),radial-gradient(ellipse_at_90%_90%,rgba(143,29,53,.10),transparent_42%)]"/>
  <div className="mx-auto max-w-4xl text-center">
   <span className="inline-flex items-center gap-2 rounded-full border border-[#d8bd72]/60 bg-[#0b1d38] px-4 py-1.5 text-[10px] font-black tracking-[.18em] text-[#f0d88e]"><ShieldCheck size={13}/> {isHindi?'भारत की प्रमुख सरकारी सेवाएँ':'GOVERNMENT SERVICES · INDIA'}</span>
   <h2 className="mt-4 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">{isHindi?'सरकारी सेवाएँ और योजनाएँ — एक ही जगह':'Government Services & Schemes — All in One Place'}</h2>
   <p className="mx-auto mt-3 max-w-3xl text-sm leading-6 text-slate-600">{isHindi?'आधार, PAN, ड्राइविंग लाइसेंस, राशन कार्ड, आयुष्मान और राज्यवार प्रमाणपत्र खोजें। पहले सेवा चुनें; आधिकारिक उपलब्धता और पात्रता के अनुसार आगे बढ़ें।':'Find Aadhaar, PAN, Driving Licence, Ration Card, Ayushman and state-wise certificates. Choose a service first; the next step depends on verified official availability and eligibility.'}</p>
  </div>
  <div className="mx-auto mt-8 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-3">
   {VIDEO_SLOTS.map((slot,i)=>{const item=videos.find((v:any)=>v.id===slot.id);return <article key={slot.id} className="group overflow-hidden rounded-2xl border border-[#d8bd72]/50 bg-[#0b1d38] shadow-[0_14px_34px_rgba(15,23,42,.12)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(15,23,42,.18)]">
    <div className="relative aspect-[9/16] max-h-56 overflow-hidden bg-gradient-to-br from-[#102b50] via-[#142744] to-[#421b32]">
     {item?.enabled!==false&&item?.videoUrl?<video src={item.videoUrl} controls playsInline preload="metadata" poster={item.imageUrl||undefined} className="h-full w-full object-cover"/>:item?.enabled!==false&&item?.imageUrl?<img src={item.imageUrl} alt={item.title||slot.title} className="h-full w-full object-cover"/>:<div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center text-white"><div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#f0d88e]/60 bg-white/10 text-[#f0d88e]"><PlayCircle size={30}/></div><span className="text-[10px] font-black tracking-[.2em] text-[#f0d88e]">VIDEO {i+1} · COMING SOON</span><strong className="text-lg font-extrabold">{isHindi?slot.hindi:slot.title}</strong></div>}
     <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07172f] to-transparent p-3"><p className="text-xs font-bold text-white">{isHindi?(item?.hindiTitle||slot.hindi):(item?.title||slot.title)}</p><p className="mt-1 text-[10px] text-slate-200">{slot.caption}</p></div>
    </div>
   </article>})}
  </div>
  <div className="mx-auto mt-9 max-w-6xl rounded-[26px] border border-[#d8bd72]/60 bg-gradient-to-br from-[#07172f] via-[#10284c] to-[#0b1d38] p-4 shadow-[0_24px_58px_rgba(7,23,47,.20)] sm:p-6">
   <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
    <div><p className="text-[10px] font-black tracking-[.18em] text-[#e7c978]">{isHindi?'सेवा डायरेक्टरी':'SERVICE DIRECTORY'}</p><h3 className="mt-1 text-xl font-black text-white sm:text-2xl">{isHindi?'अपनी सरकारी सेवा खोजें':'Find Your Government Service'}</h3><p className="mt-1 text-xs text-slate-300">{isHindi?'श्रेणी चुनें या सेवा का नाम लिखें।':'Choose a category or search by service name.'}</p></div>
    <div className="relative w-full lg:max-w-md"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e=>{setSearch(e.target.value);setSelected(null)}} placeholder={isHindi?'सेवा खोजें — जैसे आयुष्मान, बिहार राशन कार्ड…':'Search e.g. Ayushman, Bihar Ration Card…'} className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-100"/></div>
   </div>
   <div className="mt-5 flex flex-wrap gap-2">{TABS.map(tab=>{const Icon=tab.icon;return <button key={tab.id} type="button" onClick={()=>selectTab(tab.id)} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-bold transition ${activeGroup===tab.id?'bg-gradient-to-r from-[#d8bd72] to-[#f1dda0] text-[#10264d] shadow-md':'border border-white/20 bg-white/10 text-slate-100 hover:border-[#d8bd72]'}`}><Icon size={13}/>{isHindi?tab.hindi:tab.label}</button>})}</div>
   {(activeGroup==='state'||activeGroup==='ration')&&<div className="mt-4 flex flex-wrap items-center gap-2"><label className="text-xs font-bold text-[#f0d88e]">{isHindi?'राज्य / केंद्र शासित प्रदेश':'State / UT'}:</label><select value={state} onChange={e=>{setState(e.target.value);setSelected(null)}} className="min-h-10 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900">{STATES.map(s=><option key={s} value={s}>{s}</option>)}</select></div>}
   <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
    {results.map(service=><button key={service.id} type="button" onClick={()=>setSelected(service)} className={`flex min-h-[76px] items-start justify-between gap-3 rounded-xl border px-3 py-3 text-left transition hover:-translate-y-0.5 hover:border-[#d8bd72] hover:bg-white/10 ${selected?.id===service.id?'border-[#f0d88e] bg-white/15':'border-white/15 bg-white/[.045]'}`}><span className="min-w-0"><strong className="block text-xs font-extrabold text-white">{isHindi?service.hindi:service.title}</strong><span className="mt-1 block text-[10px] text-slate-300">{service.state||TABS.find(t=>t.id===service.group)?.label}</span></span><ArrowRight size={15} className="mt-1 shrink-0 text-[#f0d88e]"/></button>)}
    {!results.length&&<p className="col-span-full rounded-xl border border-white/15 p-6 text-center text-xs text-slate-300">{isHindi?'कोई सेवा नहीं मिली। दूसरे शब्द से खोजें।':'No service found. Try another search term.'}</p>}
   </div>
   {selected&&<div className="mt-4 rounded-2xl border border-[#d8bd72]/60 bg-[#061329]/80 p-4 sm:flex sm:items-center sm:justify-between sm:gap-5"><div><p className="text-sm font-black text-white">{isHindi?selected.hindi:selected.title}</p><p className="mt-1 text-xs leading-5 text-slate-300">{selected.note|| (selected.serviceId?(isHindi?'मौजूदा Tanshu Online सेवा-फॉर्म के माध्यम से आगे बढ़ें।':'Continue through the existing Tanshu Online service form.'):(isHindi?'इस सेवा का आधिकारिक ऑनलाइन मार्ग जाँचने के बाद ही भुगतान सक्षम होगा।':'Payment will be enabled only after the official online route is verified.'))}</p></div><div className="mt-3 shrink-0 sm:mt-0">{selected.serviceId?<button type="button" onClick={()=>startService(selected)} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-[#d8bd72] to-[#f1dda0] px-5 py-2.5 text-xs font-black text-[#10264d]">{isHindi?'आगे बढ़ें':'Continue'}<ArrowRight size={14}/></button>:<span className="inline-flex min-h-10 items-center rounded-xl border border-amber-300/50 bg-amber-300/10 px-4 py-2 text-[11px] font-bold text-amber-100">{isHindi?'आधिकारिक रूट की पुष्टि बाकी':'Official route verification pending'}</span>}</div></div>}
   <p className="mt-5 border-t border-white/15 pt-3 text-[10px] leading-5 text-slate-400">{isHindi?'महत्वपूर्ण: सरकारी पोर्टल की पात्रता, दस्तावेज़, शुल्क और उपलब्धता राज्य/सेवा के अनुसार अलग हो सकती है। किसी भी OTP, पासवर्ड या पूरा आधार नंबर यहाँ साझा न करें।':'Important: government eligibility, documents, fees and availability vary by service and state. Never share OTPs, passwords or full Aadhaar numbers here.'}</p>
  </div>
 </section>;
}

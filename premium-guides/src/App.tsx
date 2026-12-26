import { useEffect, useMemo, useRef, useState } from 'react';
import AadhaarNameGuide from './AadhaarNameGuide';
import GenericGuideDetail from './GenericGuideDetail';
import PremiumGuidesShelf from './PremiumGuidesShelf';
import {
  ArrowRight, BookOpenCheck, CheckCircle2, Clock3, FileCheck2,
  Headphones, Languages, LockKeyhole, MapPin, Menu, Mic, Search, ShieldCheck,
  Sparkles, Video, Volume2, X,
} from 'lucide-react';

type SpeechResult={transcript:string};
type SpeechEvent={results:ArrayLike<ArrayLike<SpeechResult>>};
type SpeechRecognizer={lang:string;interimResults:boolean;maxAlternatives:number;onstart:(()=>void)|null;onresult:((event:SpeechEvent)=>void)|null;onend:(()=>void)|null;onerror:((event?:unknown)=>void)|null;start:()=>void;stop:()=>void};

type Guide = {
  id: string; title: string; hindi: string; category: string; categoryHindi: string;
  description: string; descriptionHindi: string; status: 'research' | 'planned';
  topics: string[]; keywords: string[]; states: string[];
};

type GuideVideoMeta = { status?: 'coming-soon' | 'available'; thumbnail_url?: string | null; price?: number; original_price?: number; discount_percent?: number; lesson_count?: number };
const guideApiEnv = (import.meta as any).env || {};
const guideHost = typeof window !== 'undefined' ? window.location.hostname : '';
const guideOrigin = typeof window !== 'undefined' ? window.location.origin : '';
const guideApiBase = guideHost === 'tanshu-online.pages.dev' || guideHost.endsWith('.tanshu-online.pages.dev') || guideHost === 'tanshuonline.com' || guideHost === 'www.tanshuonline.com' ? guideOrigin : (guideApiEnv.VITE_PREMIUM_GUIDES_API_BASE || guideOrigin);

const ALL_STATES = 'सभी राज्य';
const guides: Guide[] = [
  { id:'aadhaar-dob', title:'Aadhaar date of birth correction', hindi:'आधार कार्ड में जन्मतिथि सुधार', category:'Aadhaar', categoryHindi:'आधार सेवाएँ', description:'First update, repeat update, proof mismatch and exceptional cases.', descriptionHindi:'पहली बार सुधार, दोबारा अपडेट, प्रमाण में अंतर और विशेष मामलों की प्रक्रिया।', status:'research', topics:['पहली बार और दोबारा अपडेट में अंतर','जन्म प्रमाण-पत्र और दूसरे मान्य प्रमाण','रिक्वेस्ट रिजेक्ट या लिमिट पूरी होने पर अगले कदम'], keywords:['aadhaar dob','date of birth','janam tithi','जन्म तारीख','जन्मतिथि','dob correction','आधार डेट ऑफ बर्थ'], states:['All India'] },
  { id:'aadhaar-name', title:'Aadhaar name and surname correction', hindi:'आधार में नाम और सरनेम सुधार', category:'Aadhaar', categoryHindi:'आधार सेवाएँ', description:'Spelling, surname, supporting proof and name mismatch.', descriptionHindi:'नाम की स्पेलिंग, सरनेम, सहायक प्रमाण और अलग-अलग दस्तावेजों में नाम का अंतर।', status:'research', topics:['नाम/सरनेम के लिए प्रमाण','दस्तावेजों में अलग स्पेलिंग','अपडेट स्टेटस और रिजेक्शन'], keywords:['aadhaar name','surname','name correction','नाम सुधार','सरनेम','उपनाम','स्पेलिंग'], states:['All India'] },
  { id:'aadhaar-address', title:'Aadhaar address and mobile update', hindi:'आधार में पता और मोबाइल नंबर अपडेट', category:'Aadhaar', categoryHindi:'आधार सेवाएँ', description:'Address proof, Head of Family route and mobile update options.', descriptionHindi:'पते का प्रमाण, Head of Family विकल्प और मोबाइल नंबर अपडेट के सही रास्ते।', status:'planned', topics:['पता बदलने के विकल्प','HoF आधारित पता अपडेट','मोबाइल नंबर बदलने की प्रक्रिया'], keywords:['aadhaar address','mobile number','पता बदलना','मोबाइल लिंक','मोबाइल नंबर अपडेट'], states:['All India'] },
  { id:'aadhaar-linking', title:'Aadhaar seeding and authentication issues', hindi:'आधार लिंकिंग और e-KYC की समस्या', category:'Aadhaar', categoryHindi:'आधार सेवाएँ', description:'Understand bank, ration, pension and scheme authentication issues.', descriptionHindi:'बैंक, राशन, पेंशन और योजनाओं में आधार सीडिंग या e-KYC की समस्या समझें।', status:'planned', topics:['बैंक में DBT seeding जाँच','e-KYC असफल होने के कारण','सही विभाग में शिकायत'], keywords:['aadhaar link','ekyc','e-kyc','dbt','आधार लिंक','सीडिंग','बैंक लिंक'], states:['All India'] },
  { id:'birth-delayed', title:'Delayed birth registration', hindi:'पुराना जन्म प्रमाण-पत्र कैसे बनवाएँ', category:'Certificates', categoryHindi:'प्रमाण-पत्र', description:'Late registration route depends on the delay period and local Registrar.', descriptionHindi:'देरी की अवधि और स्थानीय Registrar के अनुसार जन्म पंजीकरण की प्रक्रिया।', status:'planned', topics:['21 दिन के भीतर और बाद के नियम','एक वर्ष से अधिक देरी','स्थानीय Registrar और सक्षम अधिकारी'], keywords:['birth certificate','delayed birth','old birth certificate','जन्म प्रमाण पत्र','पुराना जन्म','लेट रजिस्ट्रेशन'], states:['All India','Bihar','Uttar Pradesh','Jharkhand','Odisha'] },
  { id:'birth-correction', title:'Birth certificate name or date correction', hindi:'जन्म प्रमाण-पत्र में नाम या तारीख सुधार', category:'Certificates', categoryHindi:'प्रमाण-पत्र', description:'Correction requests, supporting records and Registrar process.', descriptionHindi:'नाम, माता-पिता के नाम या जन्मतिथि में सुधार के प्रमाण और Registrar की प्रक्रिया।', status:'planned', topics:['कौन-सा रिकॉर्ड सहायक होगा','Registrar को आवेदन','गलत रिकॉर्ड और अपील'], keywords:['birth correction','birth date','name in birth certificate','जन्म प्रमाण पत्र सुधार','नाम सुधार'], states:['All India'] },
  { id:'pan-correction', title:'PAN name and date of birth correction', hindi:'पैन कार्ड में नाम और जन्मतिथि सुधार', category:'PAN', categoryHindi:'पैन सेवाएँ', description:'Choose the correct correction channel and resolve proof mismatch.', descriptionHindi:'सही Correction माध्यम चुनें और सहायक दस्तावेजों का अंतर दूर करें।', status:'planned', topics:['Protean/UTIITSL का सही रास्ता','Aadhaar और PAN में अंतर','Acknowledgement और status'], keywords:['pan correction','pan card name','pan dob','पैन कार्ड सुधार','पैन नाम','पैन जन्मतिथि'], states:['All India'] },
  { id:'voter-correction', title:'Voter ID details correction (Form 8)', hindi:'वोटर आईडी में विवरण सुधार', category:'Voter ID', categoryHindi:'वोटर सेवाएँ', description:'Correct name, age, relation details or address through the applicable process.', descriptionHindi:'नाम, उम्र, रिश्तेदार का नाम या पते में सुधार की प्रक्रिया।', status:'planned', topics:['Form 8 कब इस्तेमाल करें','सही दस्तावेज अपलोड','आवेदन और BLO status'], keywords:['voter id','epic','form 8','voter correction','वोटर कार्ड','वोटर आईडी','मतदाता पहचान पत्र'], states:['All India'] },
  { id:'passport-correction', title:'Passport name and date of birth change', hindi:'पासपोर्ट में नाम और जन्मतिथि बदलाव', category:'Passport', categoryHindi:'पासपोर्ट सेवाएँ', description:'Re-issue requirements depend on the change and applicant circumstances.', descriptionHindi:'नाम या जन्मतिथि बदलाव में Re-issue और दस्तावेज केस के अनुसार अलग हो सकते हैं।', status:'planned', topics:['Re-issue कब जरूरी है','DOB/name proof checklist','PSK/POPSK appointment'], keywords:['passport correction','passport name change','passport dob','पासपोर्ट सुधार','पासपोर्ट नाम','पासपोर्ट जन्मतिथि'], states:['All India'] },
  { id:'ration-new', title:'New ration card and eligibility', hindi:'नया राशन कार्ड: पात्रता और आवेदन', category:'Ration', categoryHindi:'राशन कार्ड', description:'Eligibility, household details and state-specific application routes.', descriptionHindi:'पात्रता, परिवार की जानकारी और राज्य के अनुसार आवेदन का रास्ता।', status:'planned', topics:['राज्य की पात्रता जाँचें','परिवार और निवास प्रमाण','आवेदन ट्रैक और शिकायत'], keywords:['new ration card','ration card apply','नया राशन कार्ड','राशन कार्ड बनवाना','खाद्य सुरक्षा'], states:['All India','Bihar','Uttar Pradesh','Jharkhand','Odisha','Madhya Pradesh','Rajasthan'] },
  { id:'ration-member', title:'Add or remove a family member in ration card', hindi:'राशन कार्ड में परिवार का नाम जोड़ना या हटाना', category:'Ration', categoryHindi:'राशन कार्ड', description:'Member addition, deletion, marriage, birth and family split cases.', descriptionHindi:'नया सदस्य जोड़ना, नाम हटाना, शादी, जन्म और परिवार अलग होने के मामले।', status:'planned', topics:['जन्म/विवाह के बाद नाम जोड़ना','दूसरे कार्ड से नाम हटाना','राज्य पोर्टल और दस्तावेज'], keywords:['ration member add','name add ration','राशन कार्ड नाम जोड़ना','सदस्य जोड़ना','नाम हटाना','परिवार सदस्य'], states:['All India','Bihar','Uttar Pradesh','Jharkhand','Odisha'] },
  { id:'ration-ekyc', title:'Ration e-KYC and ration not received', hindi:'राशन e-KYC और राशन नहीं मिलने की समस्या', category:'Ration', categoryHindi:'राशन कार्ड', description:'Check e-KYC, entitlement, FPS records and grievance routes.', descriptionHindi:'e-KYC, पात्रता, उचित मूल्य दुकान रिकॉर्ड और शिकायत के तरीके।', status:'planned', topics:['e-KYC स्थिति जाँचें','राशन वितरण रिकॉर्ड','शिकायत और हेल्पलाइन'], keywords:['ration ekyc','ration not received','राशन नहीं मिला','राशन बंद','e-kyc राशन','अनाज नहीं मिला'], states:['All India'] },
  { id:'pension-oldage', title:'Old age pension application and status', hindi:'वृद्धावस्था पेंशन: आवेदन और स्टेटस', category:'Pension', categoryHindi:'पेंशन', description:'Age and eligibility rules, documents, verification and payment tracking.', descriptionHindi:'आयु व पात्रता, दस्तावेज, सत्यापन और भुगतान की स्थिति।', status:'planned', topics:['राज्य की पात्रता और आयु सीमा','आवेदन और सत्यापन','पेंशन भुगतान लंबित हो तो'], keywords:['old age pension','vridha pension','वृद्धा पेंशन','बुजुर्ग पेंशन','पेंशन आवेदन'], states:['All India','Bihar','Uttar Pradesh','Jharkhand','Odisha','Madhya Pradesh','Rajasthan'] },
  { id:'pension-widow', title:'Widow pension application and payment issue', hindi:'विधवा पेंशन: आवेदन और भुगतान समस्या', category:'Pension', categoryHindi:'पेंशन', description:'Eligibility, required records, verification and stopped payments.', descriptionHindi:'पात्रता, जरूरी रिकॉर्ड, सत्यापन और रुकी हुई पेंशन की जाँच।', status:'planned', topics:['पात्रता और जरूरी प्रमाण','आवेदन की स्थिति','भुगतान बंद होने पर शिकायत'], keywords:['widow pension','विधवा पेंशन','पति मृत्यु पेंशन','पेंशन नहीं आई'], states:['All India'] },
  { id:'pension-disability', title:'Disability pension and certificate process', hindi:'दिव्यांग पेंशन और प्रमाण-पत्र प्रक्रिया', category:'Pension', categoryHindi:'पेंशन', description:'Disability certificate, UDID and state pension application overview.', descriptionHindi:'दिव्यांगता प्रमाण-पत्र, UDID और राज्य पेंशन आवेदन की जानकारी।', status:'planned', topics:['UDID/प्रमाण-पत्र की भूमिका','पात्रता और आवेदन','सत्यापन और भुगतान'], keywords:['disability pension','divyang pension','udid','दिव्यांग पेंशन','विकलांग पेंशन'], states:['All India'] },
  { id:'pm-kisan', title:'PM-KISAN registration and installment issues', hindi:'PM-KISAN: रजिस्ट्रेशन और किस्त की समस्या', category:'Schemes', categoryHindi:'सरकारी योजनाएँ', description:'Farmer registration, e-KYC, land seeding and payment status.', descriptionHindi:'किसान पंजीकरण, e-KYC, भूमि सीडिंग और किस्त की स्थिति।', status:'planned', topics:['पात्रता और अपात्रता','e-KYC और भूमि रिकॉर्ड','किस्त न आने पर जाँच'], keywords:['pm kisan','kisan samman nidhi','किसान सम्मान निधि','पीएम किसान','किस्त नहीं आई'], states:['All India'] },
  { id:'ayushman', title:'Ayushman Bharat card and beneficiary check', hindi:'आयुष्मान कार्ड: पात्रता और कार्ड समस्या', category:'Schemes', categoryHindi:'सरकारी योजनाएँ', description:'Beneficiary search, e-KYC and where to seek help if not listed.', descriptionHindi:'लाभार्थी खोज, e-KYC और सूची में नाम न होने पर सही मदद।', status:'planned', topics:['लाभार्थी पात्रता जाँच','कार्ड बनाने की प्रक्रिया','अस्पताल/हेल्पलाइन सहायता'], keywords:['ayushman card','pmjay','आयुष्मान कार्ड','गोल्डन कार्ड','नाम नहीं है'], states:['All India'] },
  { id:'awas', title:'PM Awas Yojana application and beneficiary status', hindi:'प्रधानमंत्री आवास योजना: आवेदन और सूची', category:'Schemes', categoryHindi:'सरकारी योजनाएँ', description:'Scheme type, eligibility, survey/list status and grievance options.', descriptionHindi:'योजना का प्रकार, पात्रता, सर्वे/लिस्ट की स्थिति और शिकायत के विकल्प।', status:'planned', topics:['ग्रामीण/शहरी योजना का अंतर','पात्रता और सूची जाँच','गलत स्थिति पर शिकायत'], keywords:['pm awas','pmay','आवास योजना','प्रधानमंत्री आवास','घर योजना'], states:['All India'] },
  { id:'girl-schemes', title:'State girl child and women benefit schemes', hindi:'कन्या और महिला सहायता योजनाएँ', category:'Schemes', categoryHindi:'सरकारी योजनाएँ', description:'State-specific schemes, eligibility windows and application documents.', descriptionHindi:'राज्य की कन्या/महिला योजनाएँ, पात्रता, समय-सीमा और दस्तावेज।', status:'planned', topics:['योजना राज्य के अनुसार चुनें','आयु/शिक्षा/परिवार पात्रता','आवेदन और भुगतान स्थिति'], keywords:['kanya yojana','girl child scheme','महिला योजना','कन्या उत्थान','लाडली','सुकन्या'], states:['Bihar','Uttar Pradesh','Jharkhand','Odisha','Madhya Pradesh','Rajasthan'] },
  { id:'scholarship', title:'Scholarship form defect and payment delay', hindi:'छात्रवृत्ति फॉर्म में Defect और भुगतान अटकना', category:'Education', categoryHindi:'शिक्षा और छात्रवृत्ति', description:'Student profile, institute verification, correction windows and status.', descriptionHindi:'स्टूडेंट प्रोफाइल, संस्थान सत्यापन, सुधार की समय-सीमा और स्टेटस।', status:'planned', topics:['NSP/राज्य पोर्टल चुनें','Defective आवेदन सुधारें','संस्थान/विभाग से संपर्क'], keywords:['scholarship','nsp','छात्रवृत्ति','स्कॉलरशिप','defective form','पैसा नहीं आया'], states:['All India'] },
  { id:'caste-certificate', title:'Caste certificate application and rejection', hindi:'जाति प्रमाण-पत्र: आवेदन और रिजेक्शन', category:'Certificates', categoryHindi:'प्रमाण-पत्र', description:'State rules, family records, local verification and rejection response.', descriptionHindi:'राज्य के नियम, पारिवारिक रिकॉर्ड, स्थानीय सत्यापन और रिजेक्शन का जवाब।', status:'planned', topics:['राज्य का सही आवेदन पोर्टल','वंश/परिवार के प्रमाण','आपत्ति या रिजेक्शन पर जवाब'], keywords:['caste certificate','जाति प्रमाण पत्र','जाति सर्टिफिकेट','sc st obc certificate'], states:['All India','Bihar','Uttar Pradesh','Jharkhand','Odisha'] },
  { id:'income-certificate', title:'Income certificate application and correction', hindi:'आय प्रमाण-पत्र बनवाना और सुधार', category:'Certificates', categoryHindi:'प्रमाण-पत्र', description:'Income proof, self-declaration rules and verification requirements.', descriptionHindi:'आय का प्रमाण, स्व-घोषणा के नियम और सत्यापन की जरूरत।', status:'planned', topics:['आय की गणना और प्रमाण','ऑनलाइन आवेदन','आपत्ति/रिजेक्शन का समाधान'], keywords:['income certificate','आय प्रमाण पत्र','आय सर्टिफिकेट','income proof'], states:['All India'] },
  { id:'residence-certificate', title:'Residence and domicile certificate', hindi:'निवास प्रमाण-पत्र और मूल निवास', category:'Certificates', categoryHindi:'प्रमाण-पत्र', description:'Understand residence, domicile and local certificate differences.', descriptionHindi:'निवास, मूल निवास और स्थानीय प्रमाण-पत्र का अंतर समझें।', status:'planned', topics:['कौन-सा प्रमाण-पत्र चाहिए','पता और निवास के प्रमाण','राज्य पोर्टल और सत्यापन'], keywords:['residence certificate','domicile','निवास प्रमाण पत्र','मूल निवास','स्थानीय निवासी'], states:['All India'] },
  { id:'land-mutation', title:'Land mutation (Dakhil-Kharij) application stuck', hindi:'जमीन दाखिल-खारिज / म्यूटेशन अटक गया', category:'Land', categoryHindi:'जमीन और राजस्व', description:'Mutation status, objections, required records and appeal routes.', descriptionHindi:'म्यूटेशन स्टेटस, आपत्ति, जरूरी रिकॉर्ड और अपील की प्रक्रिया।', status:'planned', topics:['आवेदन और केस नंबर जाँचें','आपत्ति/नोटिस का जवाब','अंचल/तहसील स्तर पर अगला कदम'], keywords:['mutation','dakhil kharij','दाखिल खारिज','म्यूटेशन','नामांतरण','जमीन नाम'], states:['Bihar','Uttar Pradesh','Jharkhand','Odisha','Madhya Pradesh','Rajasthan'] },
  { id:'land-record', title:'Land record, Khata-Khesra and Jamabandi correction', hindi:'खाता-खेसरा, जमाबंदी और भूमि रिकॉर्ड सुधार', category:'Land', categoryHindi:'जमीन और राजस्व', description:'Find the correct record portal and correction/grievance route by state.', descriptionHindi:'राज्य के अनुसार सही भूमि रिकॉर्ड पोर्टल और सुधार/शिकायत का रास्ता।', status:'planned', topics:['ऑनलाइन रिकॉर्ड खोजें','रिकॉर्ड में गलती पहचानें','सुधार आवेदन और सुनवाई'], keywords:['jamabandi','khata khesra','khatauni','land record','जमाबंदी','खतियान','खतौनी','खाता खेसरा'], states:['Bihar','Uttar Pradesh','Jharkhand','Odisha','Madhya Pradesh','Rajasthan'] },
  { id:'dl', title:'Driving licence learner and correction services', hindi:'लर्निंग और ड्राइविंग लाइसेंस: आवेदन व सुधार', category:'Transport', categoryHindi:'वाहन और परिवहन', description:'Learner licence, driving test, correction and application status.', descriptionHindi:'लर्नर लाइसेंस, ड्राइविंग टेस्ट, सुधार और आवेदन की स्थिति।', status:'planned', topics:['Sarathi portal पर आवेदन','टेस्ट स्लॉट और दस्तावेज','आवेदन लंबित हो तो'], keywords:['driving licence','learner licence','dl correction','ड्राइविंग लाइसेंस','लर्निंग लाइसेंस','डीएल'], states:['All India'] },
  { id:'rc', title:'Vehicle RC name transfer and duplicate RC', hindi:'वाहन RC ट्रांसफर, नाम सुधार और डुप्लीकेट', category:'Transport', categoryHindi:'वाहन और परिवहन', description:'Ownership transfer, duplicate RC and state transport requirements.', descriptionHindi:'वाहन स्वामित्व ट्रांसफर, डुप्लीकेट RC और राज्य परिवहन नियम।', status:'planned', topics:['ऑनलाइन आवेदन और फीस','बीमा/PUC और दस्तावेज','RTO में लंबित आवेदन'], keywords:['vehicle rc','rc transfer','duplicate rc','आरसी ट्रांसफर','गाड़ी नाम ट्रांसफर','डुप्लीकेट आरसी'], states:['All India'] },
  { id:'electricity', title:'Electricity connection, bill correction and subsidy', hindi:'बिजली कनेक्शन, बिल सुधार और सब्सिडी', category:'Utilities', categoryHindi:'नागरिक सुविधाएँ', description:'Apply with the local DISCOM and raise a traceable complaint.', descriptionHindi:'स्थानीय बिजली वितरण कंपनी में आवेदन और शिकायत दर्ज करने का तरीका।', status:'planned', topics:['DISCOM और सेवा क्षेत्र पहचानें','बिल/मीटर शिकायत','शिकायत नंबर और अपील'], keywords:['electricity bill','bijli bill','new connection','बिजली बिल','मीटर खराब','बिजली कनेक्शन'], states:['All India'] },
  { id:'online-form', title:'Online form upload, OTP and payment failures', hindi:'ऑनलाइन फॉर्म: OTP, फोटो, PDF और पेमेंट समस्या', category:'Digital Help', categoryHindi:'ऑनलाइन फॉर्म मदद', description:'Fix common portal errors without submitting duplicate applications.', descriptionHindi:'डुप्लीकेट आवेदन किए बिना OTP, फोटो/PDF अपलोड और पेमेंट की सामान्य समस्याएँ सुलझाएँ।', status:'planned', topics:['फोटो/PDF साइज और फॉर्मेट','OTP और लॉगिन समस्या','पेमेंट कटे पर रसीद/आवेदन न बने'], keywords:['otp not received','pdf upload','photo size','payment failed','फॉर्म नहीं भर रहा','ओटीपी नहीं आ रहा','पेमेंट कट गया','फोटो अपलोड'], states:['All India'] },
  { id:'application-pending', title:'Government application pending or rejected', hindi:'सरकारी आवेदन Pending या Reject हो गया', category:'Complaints', categoryHindi:'शिकायत और अपील', description:'Read the status correctly, respond to objections and use formal grievance routes.', descriptionHindi:'स्टेटस समझें, आपत्ति का जवाब दें और सही विभागीय शिकायत/अपील करें।', status:'planned', topics:['Pending और Rejected का अंतर','आपत्ति/कमी कैसे पूरी करें','शिकायत, अपील और रसीद सुरक्षित रखें'], keywords:['application pending','rejected','form reject','आवेदन लंबित','फॉर्म रिजेक्ट','रिजेक्शन','ऑनलाइन आवेदन अटका'], states:['All India'] },
  { id:'grievance', title:'Where and how to file a government grievance', hindi:'सरकारी शिकायत कहाँ और कैसे करें', category:'Complaints', categoryHindi:'शिकायत और अपील', description:'Find the responsible department, grievance channel and escalation process.', descriptionHindi:'संबंधित विभाग, शिकायत पोर्टल और आगे शिकायत बढ़ाने की प्रक्रिया।', status:'planned', topics:['पहले विभाग पहचानें','शिकायत नंबर और प्रमाण','समय पर जवाब न मिले तो अगला स्तर'], keywords:['complaint','grievance','cpgrams','शिकायत','जन शिकायत','हेल्पलाइन','अधिकारी से संपर्क'], states:['All India'] },
];

const categoryOptions = [
  ['सभी गाइड','सभी गाइड','All guides'],['Aadhaar','आधार','Aadhaar'],['Certificates','प्रमाण-पत्र','Certificates'],['PAN','पैन','PAN'],['Voter ID','वोटर ID','Voter ID'],['Passport','पासपोर्ट','Passport'],['Ration','राशन कार्ड','Ration'],['Pension','पेंशन','Pension'],['Schemes','सरकारी योजनाएँ','Government schemes'],['Land','जमीन','Land'],['Transport','वाहन','Transport'],['Education','शिक्षा','Education'],['Complaints','शिकायत','Complaints'],['Utilities','नागरिक सुविधाएँ','Utilities'],['Digital Help','ऑनलाइन फॉर्म','Online forms'],
] as const;
const stateOptions = [ALL_STATES,'बिहार','उत्तर प्रदेश','झारखंड','ओडिशा','मध्य प्रदेश','राजस्थान','अन्य राज्य'];
const stateMap: Record<string,string> = {'बिहार':'Bihar','उत्तर प्रदेश':'Uttar Pradesh','झारखंड':'Jharkhand','ओडिशा':'Odisha','मध्य प्रदेश':'Madhya Pradesh','राजस्थान':'Rajasthan','अन्य राज्य':'Other'};
const stateEnglish: Record<string,string> = {'सभी राज्य':'All states','बिहार':'Bihar','उत्तर प्रदेश':'Uttar Pradesh','झारखंड':'Jharkhand','ओडिशा':'Odisha','मध्य प्रदेश':'Madhya Pradesh','राजस्थान':'Rajasthan','अन्य राज्य':'Other states'};

const searchAliases: Record<string,string[]> = {
  'आधार':['aadhaar','aadhar'], 'आधारकार्ड':['aadhaar','aadhar'], 'नेम':['name'], 'नाम':['name'], 'करेक्शन':['correction','update','सुधार'], 'सुधार':['correction','update'], 'डीओबी':['dob','date','birth'], 'डॉब':['dob','date','birth'], 'जन्मतिथि':['dob','date','birth'], 'जन्मदिनांक':['dob','date','birth'], 'चेंज':['change','update','सुधार'], 'अपडेट':['update','change'], 'पता':['address'], 'मोबाइल':['mobile'], 'प्रमाणपत्र':['certificate','proof'], 'प्रमाण':['certificate','proof'], 'पत्र':['certificate'], 'जाति':['caste'], 'कास्ट':['caste'], 'बिहार':['bihar'], 'झारखंड':['jharkhand'], 'उत्तरप्रदेश':['uttar pradesh','up'], 'यूपी':['uttar pradesh','up'], 'ओडिशा':['odisha'], 'मध्यप्रदेश':['madhya pradesh'], 'राजस्थान':['rajasthan'], 'पैन':['pan'], 'वोटर':['voter'], 'राशन':['ration'], 'पेंशन':['pension'], 'जमीन':['land'], 'शिकायत':['complaint','grievance'], 'ओटीपी':['otp'], 'खाता':['khata'], 'खेसरा':['khesra'], 'कार्ड':['card','aadhaar','ration'], 'change':['change','update','correction'], 'correction':['correction','सुधार'],
};
function normalizeSearchText(value:string):string {
  return value.toLocaleLowerCase('hi-IN').normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g,'')
    .replace(/[़]/g,'')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu,' ')
    .trim();
}
function expandSearchTerm(term:string):string[] {
  const clean=normalizeSearchText(term).replace(/\s+/g,'');
  return [clean,...(searchAliases[clean]??[])].map(normalizeSearchText).filter(Boolean);
}
function editDistanceWithin(a:string,b:string,limit:number):boolean {
  const left=Array.from(a),right=Array.from(b);
  if(Math.abs(left.length-right.length)>limit)return false;
  let previous=Array.from({length:right.length+1},(_,i)=>i);
  for(let i=1;i<=left.length;i++){
    const current=[i];let rowMin=i;
    for(let j=1;j<=right.length;j++){
      const cost=left[i-1]===right[j-1]?0:1;
      const value=Math.min(current[j-1]+1,previous[j]+1,previous[j-1]+cost);
      current[j]=value;rowMin=Math.min(rowMin,value);
    }
    if(rowMin>limit)return false;
    previous=current;
  }
  return previous[right.length]<=limit;
}
function searchTokenMatches(queryToken:string,candidate:string):boolean {
  if(!queryToken||!candidate)return false;
  if(candidate===queryToken||candidate.includes(queryToken)||queryToken.startsWith(candidate))return true;
  const length=Array.from(queryToken).length;
  const limit=length>=8?2:length>=4?1:0;
  return limit>0&&editDistanceWithin(queryToken,candidate,limit);
}


function App() {
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('सभी गाइड');
  const [state,setState]=useState(ALL_STATES);
  const [mobileMenu,setMobileMenu]=useState(false);
  const [language,setLanguage]=useState<'hi'|'en'>('hi');
  const [videoCatalog,setVideoCatalog]=useState<Record<string,GuideVideoMeta>>({});
  const [videoOfferGuideId,setVideoOfferGuideId]=useState<string|null>(null);
  const videoOfferGuide=videoOfferGuideId?guides.find(item=>item.id===videoOfferGuideId)||null:null;
  const videoOfferMeta=videoOfferGuide?videoCatalog[videoOfferGuide.id]:undefined;
  const videoOfferPrice=typeof videoOfferMeta?.price==='number'&&videoOfferMeta.price>0?videoOfferMeta.price:null;
  const videoOfferGst=videoOfferPrice===null?null:Math.round(videoOfferPrice*0.18*100)/100;
  const videoOfferTotal=videoOfferPrice===null?null:Math.round((videoOfferPrice+Number(videoOfferGst))*100)/100;
  // Keep the directory page fixed while the purchase-details dialog is open.
  useEffect(()=>{
    if(!videoOfferGuideId)return;
    const scrollY=window.scrollY;
    const body=document.body;
    const html=document.documentElement;
    const previous={
      bodyPosition:body.style.position,
      bodyTop:body.style.top,
      bodyLeft:body.style.left,
      bodyRight:body.style.right,
      bodyWidth:body.style.width,
      bodyOverflow:body.style.overflow,
      htmlOverflow:html.style.overflow,
    };
    body.style.position='fixed';
    body.style.top=`-${scrollY}px`;
    body.style.left='0';
    body.style.right='0';
    body.style.width='100%';
    body.style.overflow='hidden';
    html.style.overflow='hidden';
    return()=>{
      body.style.position=previous.bodyPosition;
      body.style.top=previous.bodyTop;
      body.style.left=previous.bodyLeft;
      body.style.right=previous.bodyRight;
      body.style.width=previous.bodyWidth;
      body.style.overflow=previous.bodyOverflow;
      html.style.overflow=previous.htmlOverflow;
      window.scrollTo(0,scrollY);
    };
  },[videoOfferGuideId]);
  useEffect(()=>{let live=true;fetch(guideApiBase+'/api/premium-guides',{cache:'no-store'}).then(r=>r.json()).then(data=>{if(!live||!data.success||!Array.isArray(data.guides))return;const next:Record<string,GuideVideoMeta>={};for(const item of data.guides){const match=guides.find(g=>g.id===String(item.id)||g.id===String(item.slug)||g.title.trim().toLowerCase()===String(item.title||'').trim().toLowerCase());if(match&&item.video)next[match.id]=item.video;}setVideoCatalog(next);}).catch(()=>{});return()=>{live=false;};},[]);
  const [selectedGuide,setSelectedGuide]=useState<string|null>(() => {const match=window.location.hash.match(/^#guide\/([a-z0-9-]+)$/);return match&&guides.some(g=>g.id===match[1])?match[1]:null;});
  useEffect(()=>{
    const syncGuideRoute=()=>{const match=window.location.hash.match(/^#guide\/([a-z0-9-]+)$/);setSelectedGuide(match&&guides.some(g=>g.id===match[1])?match[1]:null);};
    window.addEventListener('hashchange',syncGuideRoute);
    window.addEventListener('popstate',syncGuideRoute);
    return ()=>{
      window.removeEventListener('hashchange',syncGuideRoute);
      window.removeEventListener('popstate',syncGuideRoute);
    };
  },[]);
  const [listening,setListening]=useState(false);
  const [voiceStatus,setVoiceStatus]=useState<'idle'|'listening'|'processing'>('idle');
  const recognitionRef=useRef<SpeechRecognizer|null>(null);
  const filtered=useMemo(()=>{
    const normalizedQuery=normalizeSearchText(query);
    const stopWords=new Set(['में','का','की','के','से','और','को','पर','है','हैं','the','and','for','in','on','of','to']);
    const terms=normalizedQuery.split(/\s+/).filter(term=>term.length>1&&!stopWords.has(term));
    const selectedState=stateMap[state];
    return guides.filter(g=>{
      const cat=category==='सभी गाइड'||g.category===category;
      const namedStates=['Bihar','Uttar Pradesh','Jharkhand','Odisha','Madhya Pradesh','Rajasthan'];
      const st=state===ALL_STATES ? true : state==='अन्य राज्य' ? g.states.includes('All India')||g.states.some(s=>!namedStates.includes(s)) : g.states.includes('All India')||g.states.includes(selectedState ?? '');
      const core=normalizeSearchText([g.title,g.hindi,g.category,g.categoryHindi,...g.keywords,...g.states].join(' '));
      const coreTokens=core.split(/\s+/).filter(Boolean);
      const hay=normalizeSearchText([core,g.description,g.descriptionHindi,...g.topics].join(' '));
      const hayTokens=hay.split(/\s+/).filter(Boolean);
      const matchesTerm=(term:string,tokens:string[],fullText:string)=>{
        const aliases=expandSearchTerm(term);
        return aliases.some(alias=>fullText.includes(alias))||aliases.some(alias=>tokens.some(candidate=>searchTokenMatches(alias,candidate)));
      };
      const searchMatch=terms.length===0||(
        terms.every(term=>matchesTerm(term,coreTokens,core))||
        (terms.length===1&&matchesTerm(terms[0],hayTokens,hay))
      );
      return cat&&st&&searchMatch;
    });
  },[query,category,state]);
  useEffect(()=>{
    const nodes=Array.from(document.querySelectorAll<HTMLElement>('.home-reveal'));
    if(!('IntersectionObserver' in window)){nodes.forEach(node=>node.classList.add('is-visible'));return;}
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}});
    },{threshold:0.01,rootMargin:'0px 0px -24px 0px'});
    nodes.forEach(node=>observer.observe(node));
    return()=>observer.disconnect();
  },[filtered.length,category,state,language]);
  const copy=language==='hi'?{
    eyebrow:'TANSHU ONLINE  /  KNOWLEDGE THAT MOVES YOU FORWARD',headline:<>सरकारी काम की<br/><em>परेशानी का सही रास्ता।</em></>,
    intro:'अपनी समस्या लिखें, विषय चुनें और सही सरकारी प्रक्रिया समझने की शुरुआत करें।',
    search:'अपनी समस्या लिखें — जैसे पेंशन नहीं आई, राशन कार्ड नाम जोड़ना...',explore:'गाइड खोजें',
    trust:'समस्या से समाधान तक — आधिकारिक स्रोतों के आधार पर।',featured:'पहली विशेष गाइड',featuredTitle:'आधार में जन्मतिथि सुधार',
    featuredDesc:'हर केस एक जैसा नहीं होता। पहली बार अपडेट, पहले से अपडेट और विशेष मामलों में प्रक्रिया अलग हो सकती है।',
    included:'हर गाइड में क्या मिलेगा',all:'समस्या के अनुसार गाइड',allDesc:'जिस काम में अटक रहे हैं, उसी से शुरुआत करें।',
    research:'आधिकारिक स्रोतों की जाँच जारी',planned:'विस्तृत गाइड तैयारी में',details:'इस गाइड में',coming:'जल्द उपलब्ध',
    noResults:'इस खोज में अभी गाइड नहीं मिली। दूसरा शब्द या राज्य चुनकर देखें।',
    disclaimer:'यह स्वतंत्र जानकारी और शैक्षिक मार्गदर्शन सेवा है। यह किसी सरकारी विभाग से संबद्ध नहीं है और किसी आवेदन की स्वीकृति की गारंटी नहीं देती। अंतिम निर्णय संबंधित सरकारी प्राधिकरण का होता है।',
    stateLabel:'राज्य चुनें',categoryLabel:'विषय चुनें',result:'मिलती-जुलती गाइड',voice:'बोलकर खोजें',voiceOn:'सुन रहा हूँ…',allState:'सभी राज्य',
  }:{
    eyebrow:'TANSHU ONLINE  /  KNOWLEDGE THAT MOVES YOU FORWARD',headline:<>Government service<br/><em>problems, made clearer.</em></>,
    intro:'Describe your issue, choose a topic and find the right official process to get started.',
    search:'Describe your issue — pension not received, ration card name...',explore:'Find guides',
    trust:'From problem to next step — guided by official sources.',featured:'Featured guide',featuredTitle:'Aadhaar date of birth correction',
    featuredDesc:'Not every case follows the same route. First updates, repeat updates and exceptional cases may have different rules.',
    included:'What every guide is designed to include',all:'Guides by problem',allDesc:'Start with the exact issue you need to solve.',
    research:'Official-source research in progress',planned:'Detailed guide in preparation',details:'Inside this guide',coming:'Coming soon',
    noResults:'No guide matches yet. Try another phrase or state.',
    disclaimer:'Independent educational information service. Not affiliated with any government department and does not guarantee application approval. Final decisions rest with the relevant authority.',
    stateLabel:'Choose state',categoryLabel:'Choose topic',result:'Matching guides',voice:'Search by voice',voiceOn:'Listening…',allState:'All states',
  };
  const scrollToGuides=()=>document.getElementById('guides')?.scrollIntoView({behavior:'smooth'});
  const startVoiceSearch=()=>{
    if(listening){recognitionRef.current?.stop();setVoiceStatus('processing');return;}
    type SpeechWindow={webkitSpeechRecognition?:new()=>SpeechRecognizer;SpeechRecognition?:new()=>SpeechRecognizer};
    const SpeechApi=window as unknown as SpeechWindow;
    const Recognition=SpeechApi.SpeechRecognition||SpeechApi.webkitSpeechRecognition;
    if(!Recognition){window.alert(language==='hi'?'इस ब्राउज़र में Voice Search उपलब्ध नहीं है। आप लिखकर खोज सकते हैं।':'Voice search is not supported in this browser. You can type your search.');return;}
    const recognition=new Recognition();recognitionRef.current=recognition;
    recognition.lang=language==='hi'?'hi-IN':'en-IN';recognition.interimResults=true;recognition.maxAlternatives=1;
    recognition.onstart=()=>{setListening(true);setVoiceStatus('listening');};
    recognition.onresult=(event)=>{const transcript=Array.from(event.results).map(result=>result[0]?.transcript??'').join(' ').trim();if(transcript)setQuery(transcript);};
    recognition.onend=()=>{setListening(false);setVoiceStatus('idle');recognitionRef.current=null;scrollToGuides();};
    recognition.onerror=()=>{setListening(false);setVoiceStatus('idle');recognitionRef.current=null;};
    setListening(true);setVoiceStatus('listening');
    try{recognition.start();}catch{setListening(false);setVoiceStatus('idle');recognitionRef.current=null;}
  };
  if(selectedGuide==='aadhaar-name') return <AadhaarNameGuide language={language} onLanguageChange={()=>setLanguage(language==='hi'?'en':'hi')} onClose={()=>{window.location.hash='';setSelectedGuide(null);}} />;
  if(selectedGuide){const guide=guides.find(g=>g.id===selectedGuide);if(guide)return <GenericGuideDetail guide={guide} language={language} onLanguageChange={()=>setLanguage(language==='hi'?'en':'hi')} onClose={()=>{window.location.hash='';setSelectedGuide(null);}} />;}
  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" aria-label="Tanshu Online Premium Guides home"><span className="brand-mark">T<span>.</span></span><span className="brand-copy"><strong>TANSHU <b>ONLINE</b></strong><small>PREMIUM GUIDES</small></span></a>
      <nav className={mobileMenu?'nav-links open':'nav-links'}><a href="#guides" onClick={()=>setMobileMenu(false)}>{language==='hi'?'समस्या खोजें':'Find a problem'}</a><a href="#how-it-works" onClick={()=>setMobileMenu(false)}>{language==='hi'?'कैसे मदद मिलेगी':'How it works'}</a><a href="#trust" onClick={()=>setMobileMenu(false)}>{language==='hi'?'हमारा तरीका':'Our approach'}</a></nav>
      <div className="header-actions"><button className="language-button" onClick={()=>setLanguage(language==='hi'?'en':'hi')}><Languages size={16}/>{language==='hi'?'हिंदी':'English'}</button><button className="menu-button" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Toggle menu">{mobileMenu?<X size={21}/>:<Menu size={21}/>}</button></div>
    </header>
    <main>
      <section className="hero"><div className="hero-grid"/><div className="hero-content">
        <div className="eyebrow"><span className="eyebrow-dot"/>{copy.eyebrow}</div><h1>{copy.headline}</h1><p className="hero-intro">{copy.intro}</p>
        <div className="hero-search"><Search size={20}/><input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')scrollToGuides();}} placeholder={copy.search} aria-label="Search your government service problem"/><button onClick={startVoiceSearch} className={listening?'voice-search is-listening':'voice-search'} aria-pressed={listening} aria-label={listening?(language==='hi'?'सुनना बंद करें':'Stop listening'):copy.voice} title={listening?copy.voiceOn:copy.voice}><Mic size={17}/></button>{voiceStatus!=='idle'&&<span className="voice-status" aria-live="polite">{voiceStatus==='listening'?(language==='hi'?'सुन रहा हूँ…':'Listening…'):(language==='hi'?'आवाज़ पूरी कर रहा हूँ…':'Finishing…')}</span>}<button onClick={scrollToGuides}>{copy.explore}<ArrowRight size={17}/></button></div>
        <div className="hero-proof"><ShieldCheck size={17}/><span>{copy.trust}</span></div>
      </div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="document-card"><div className="doc-top"><span className="doc-seal"><ShieldCheck size={22}/></span><span className="doc-lines"><i/><i/><i/></span><span className="doc-check"><CheckCircle2 size={23}/></span></div><div className="doc-title-line"/><div className="doc-sub-line"/><div className="doc-fields"><span/><span/><span/><span/></div><div className="doc-stamp"><FileCheck2 size={25}/><b>VERIFIED<br/>SOURCES</b></div></div><div className="floating-note note-top"><Sparkles size={15}/> Clear steps</div><div className="floating-note note-bottom"><BookOpenCheck size={16}/> Hindi + English</div></div><div className="hero-bottom"><span>01 / DESCRIBE THE ISSUE</span><span>02 / CHECK THE PROCESS</span><span>03 / TAKE THE NEXT STEP</span></div></section>
      <section className="trust-strip home-reveal" id="trust"><div><ShieldCheck/><span><b>{language==='hi'?'आधिकारिक स्रोत':'Official sources'}</b><small>{language==='hi'?'नियम और पोर्टल से पुष्टि':'Rules and portals checked'}</small></span></div><div><FileCheck2/><span><b>{language==='hi'?'दस्तावेज़ चेकलिस्ट':'Document checklists'}</b><small>{language==='hi'?'क्या लगेगा, साफ-साफ':'Know what you need'}</small></span></div><div><Volume2/><span><b>{language==='hi'?'सुनकर भी सीखें':'Listen as you learn'}</b><small>{language==='hi'?'डिवाइस की आवाज़ सुविधा':'Device-native voice support'}</small></span></div><div><LockKeyhole/><span><b>{language==='hi'?'खरीद के बाद एक्सेस':'Access after purchase'}</b><small>{language==='hi'?'अपनी गाइड फिर खोलें':'Reopen your guide later'}</small></span></div></section>
      <section className="featured-section home-reveal"><div className="section-kicker">{copy.featured}</div><div className="featured-card"><div className="featured-copy"><span className="featured-tag"><span/>{language==='hi'?'पहली गाइड पर काम चल रहा है':'First guide in research'}</span><h2>{copy.featuredTitle}</h2><p>{copy.featuredDesc}</p><div className="featured-points"><span><CheckCircle2/>{language==='hi'?'किस स्थिति में कौन-सा नियम':'Rules by situation'}</span><span><CheckCircle2/>{language==='hi'?'दस्तावेज़ और विकल्प':'Documents and alternatives'}</span><span><CheckCircle2/>{language==='hi'?'रिजेक्शन के बाद अगले कदम':'Next steps after rejection'}</span></div><button className="text-link" onClick={scrollToGuides}>{language==='hi'?'गाइड की रूपरेखा देखें':'View guide outline'}<ArrowRight size={17}/></button></div><div className="featured-visual"><div className="feature-orb"/><div className="feature-paper"><div className="paper-emblem">T.</div><div className="paper-rule"/><div className="paper-rule short"/><div className="paper-table"><i/><i/><i/><i/></div><div className="paper-footer"><ShieldCheck size={17}/> OFFICIAL SOURCE CHECKLIST</div></div><div className="feature-caption"><Clock3 size={15}/>{language==='hi'?'हर केस की अलग जाँच':'Case-by-case guidance'}</div></div></div></section>
      <section className="included-section home-reveal" id="how-it-works"><div className="section-heading"><div><div className="section-kicker">BUILT FOR REAL-WORLD PROBLEMS</div><h2>{copy.included}</h2></div><p>{language==='hi'?'सिर्फ “यहाँ क्लिक करें” नहीं — समस्या से समाधान तक पूरी समझ।':'More than “click here” — a complete explanation from problem to next step.'}</p></div><div className="included-grid">{[
        ['01',language==='hi'?'समस्या और कारण':'Problem & causes',language==='hi'?'गलती कहाँ है और किस नियम से जुड़ी है।':'Understand what went wrong and which rule applies.'],
        ['02',language==='hi'?'दस्तावेज़ और विकल्प':'Documents & alternatives',language==='hi'?'क्या जरूरी है और वैध विकल्प क्या हैं।':'What is required and which lawful alternatives may exist.'],
        ['03',language==='hi'?'फॉर्म और आवेदन':'Forms & application',language==='hi'?'फॉर्म भरने की लाइन-दर-लाइन समझ।':'Form guidance and the correct official portal.'],
        ['04',language==='hi'?'रिजेक्शन और समाधान':'Rejection & next steps',language==='hi'?'रिजेक्शन के बाद सही अगला कदम।':'Understand rejection reasons and next steps.'],
        ['05',language==='hi'?'वीडियो और सुनने की सुविधा':'Video & listen mode',language==='hi'?'पढ़ें, वीडियो देखें या सुनें।':'Read, watch or listen with device voice.'],
        ['06',language==='hi'?'अपडेट और आधिकारिक लिंक':'Updates & official links',language==='hi'?'तारीख सहित स्रोत और फॉर्म।':'Dated sources, forms and change history.'],
      ].map(([n,t,d])=><article className="included-item home-reveal" key={n}><span>{n}</span><div><h3>{t}</h3><p>{d}</p></div></article>)}</div></section>
      <section className="guides-section home-reveal" id="guides"><div className="section-heading guides-heading"><div><div className="section-kicker">FIND YOUR NEXT STEP</div><h2>{copy.all}</h2><p>{copy.allDesc}</p></div><div className="guide-count">{filtered.length.toString().padStart(2,'0')}<small>{language==='hi'?'गाइड':'GUIDES'}</small></div></div>
        <div className="problem-filters"><label><MapPin size={15}/>{copy.stateLabel}<select value={state} onChange={e=>setState(e.target.value)}>{stateOptions.map(s=><option key={s} value={s}>{language==='hi'?(s===ALL_STATES?copy.allState:s):(stateEnglish[s]??s)}</option>)}</select></label><label><Search size={15}/>{copy.categoryLabel}<select value={category} onChange={e=>setCategory(e.target.value)}>{categoryOptions.map(([v,hi,en])=><option key={v} value={v}>{language==='hi'?hi:en}</option>)}</select></label></div>
        <div className="category-row">{categoryOptions.map(([v,hi,en])=><button key={v} className={category===v?'category-chip active home-reveal':'category-chip home-reveal'} onClick={()=>setCategory(v)}>{language==='hi'?hi:en}</button>)}</div>
        <div className="results-caption"><span>{copy.result}: <b>{filtered.length}</b></span><span className="active-filter-summary">{state!==ALL_STATES&&<b>{language==='hi'?state:(stateEnglish[state]??state)}</b>}{category!=='सभी गाइड'&&<b>{categoryOptions.find(([v])=>v===category)?.[language==='hi'?1:2]??category}</b>}{query.trim()&&<b>“{query.trim()}”</b>}</span></div>
        <div className="guide-grid">{filtered.map(g=>{const video=videoCatalog[g.id];const thumbnail=typeof video?.thumbnail_url==='string'&&video.thumbnail_url.startsWith('https://')?video.thumbnail_url:null;const videoReady=!!video&&video.status!=='coming-soon'&&(video.lesson_count===undefined||video.lesson_count>0);return <article className="guide-card home-reveal" key={g.id}><div className="guide-card-media">{thumbnail?<img src={thumbnail} alt={language==='hi'?g.hindi:g.title} loading="lazy"/>:<div className="guide-cover-placeholder"><span className="guide-cover-badge">{language==='hi'?'जल्द उपलब्ध':'COMING SOON'}</span><Video size={34}/><strong>{language==='hi'?g.hindi:g.title}</strong><small>TANSHU ONLINE · PREMIUM GUIDES</small></div>}</div><div className="guide-card-content"><div className="guide-card-top"><span className="guide-number">{String(guides.indexOf(g)+1).padStart(2,'0')}</span><span className={g.status==='research'?'status-pill researching':'status-pill'}>{g.status==='research'?copy.research:copy.planned}</span></div><div className="guide-category">{language==='hi'?g.categoryHindi:g.category}</div><h3>{language==='hi'?g.hindi:g.title}</h3><p>{language==='hi'?g.descriptionHindi:g.description}</p><div className="guide-card-price">{videoReady&&typeof video?.price==='number'?(language==='hi'?'वीडियो कीमत: ':'Video price: ')+'₹'+video.price:(language==='hi'?'वीडियो की कीमत जल्द घोषित होगी':'Video price to be announced')}</div><div className="guide-card-actions"><button className="guide-buy-button" onClick={()=>setVideoOfferGuideId(g.id)}><LockKeyhole size={15}/>{language==='hi'?'Buy Now · वीडियो':'Buy Now · Video'}</button><button className="guide-read-button" onClick={()=>{window.location.hash='guide/'+g.id;setSelectedGuide(g.id);}}><BookOpenCheck size={16}/>{language==='hi'?'गाइड पढ़ें':'Read guide'}</button></div><div className="guide-card-bottom"><span><BookOpenCheck size={15}/> Hindi + English</span><span className="coming-label">{copy.coming}</span></div></div></article>})}{filtered.length===0&&<div className="empty-state">{copy.noResults}</div>}</div>
      </section>
      <PremiumGuidesShelf language={language} />
      <section className="closing-cta home-reveal"><div className="cta-icon"><Headphones size={25}/></div><div><div className="section-kicker">LESS GUESSWORK. MORE CLARITY.</div><h2>{language==='hi'?'सही जानकारी से शुरुआत कीजिए।':'Start with the right information.'}</h2><p>{language==='hi'?'हर गाइड का उद्देश्य है — आपको अगला सही कदम समझाना।':'Every guide helps you understand the next right step.'}</p></div><button onClick={scrollToGuides}>{language==='hi'?'गाइड खोजें':'Find a guide'}<ArrowRight size={17}/></button></section>

      {videoOfferGuide&&<div className="pg-video-offer-backdrop" role="presentation" onClick={event=>{if(event.target===event.currentTarget)setVideoOfferGuideId(null);}}>
        <section className="pg-video-offer-modal" role="dialog" aria-modal="true" aria-labelledby="pg-video-offer-title">
          <header className="pg-video-offer-header"><div><span>TANSHU ONLINE · PREMIUM GUIDES</span><h2 id="pg-video-offer-title">{language==='hi'?'कोर्स की जानकारी और खरीदारी':'Course Details & Purchase'}</h2></div><button type="button" aria-label="Close" onClick={()=>setVideoOfferGuideId(null)}><X size={21}/></button></header>
          <div className="pg-video-offer-body">
            <div className="pg-video-offer-course"><span className="pg-video-offer-lock"><LockKeyhole size={22}/></span><div><small>{language==='hi'?'चुनी गई गाइड':'SELECTED GUIDE'}</small><h3>{language==='hi'?videoOfferGuide.hindi:videoOfferGuide.title}</h3><span className="pg-video-offer-status">{language==='hi'?'वीडियो जल्द उपलब्ध होगा':'VIDEO COMING SOON'}</span></div></div>
            <div className="pg-video-offer-pricing">
              <div><span>{language==='hi'?'कोर्स की कीमत':'Course Price'}</span><strong>{videoOfferPrice===null?(language==='hi'?'जल्द घोषित होगी':'To be announced'):'₹'+videoOfferPrice.toLocaleString('en-IN')}</strong></div>
              {typeof videoOfferMeta?.original_price==='number'&&videoOfferMeta.original_price>0&&<div><span>{language==='hi'?'पुरानी कीमत':'Original Price'}</span><strong className="pg-video-offer-old">₹{videoOfferMeta.original_price.toLocaleString('en-IN')}</strong></div>}
              {typeof videoOfferMeta?.discount_percent==='number'&&videoOfferMeta.discount_percent>0&&<div><span>{language==='hi'?'छूट':'Discount'}</span><strong className="pg-video-offer-discount">{videoOfferMeta.discount_percent}% OFF</strong></div>}
              <div><span>GST (18%)</span><strong>{videoOfferGst===null?(language==='hi'?'कीमत तय होने पर':'After price announcement'):'₹'+videoOfferGst.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></div>
              <div className="pg-video-offer-total"><span>{language==='hi'?'कुल भुगतान':'Total Payable'}</span><strong>{videoOfferTotal===null?(language==='hi'?'जल्द घोषित होगा':'To be announced'):'₹'+videoOfferTotal.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></div>
            </div>
            <div className="pg-video-offer-facts">
              <div><Languages/><span><small>{language==='hi'?'कोर्स की भाषा':'Course Language'}</small><b>हिंदी + English</b></span></div>
              <div><Clock3/><span><small>{language==='hi'?'कोर्स की वैधता':'Course Validity'}</small><b>365 Days · 1 Year</b></span></div>
              <div><BookOpenCheck/><span><small>{language==='hi'?'एक्सेस में शामिल':'Access Includes'}</small><b>{language==='hi'?'सभी उपलब्ध कोर्स पार्ट':'All available course parts'}</b></span></div>
              <div><ShieldCheck/><span><small>{language==='hi'?'भुगतान का प्रकार':'Payment Type'}</small><b>{language==='hi'?'एकमुश्त भुगतान':'One-time Payment'}</b></span></div>
            </div>
            <div className="pg-video-offer-benefits">
              <p><CheckCircle2/>{language==='hi'?'खरीदे गए कोर्स के सभी प्रकाशित पार्ट का 365 दिनों तक एक्सेस':'Access to all published parts of the purchased course for 365 days'}</p>
              <p><CheckCircle2/>{language==='hi'?'वैधता के दौरान इसी कोर्स में जोड़े गए नए पार्ट भी शामिल':'Future parts added to this course during the validity period are included'}</p>
              <p><CheckCircle2/>{language==='hi'?'कोई मासिक सब्सक्रिप्शन नहीं':'No monthly subscription'}</p>
            </div>
            <div className="pg-video-offer-coming"><LockKeyhole size={18}/><span>{language==='hi'?'अभी कोई प्रकाशित Paid Video Lesson उपलब्ध नहीं है। वीडियो प्रकाशित और सक्रिय होने तक खरीदारी बंद रहेगी।':'No published paid video lesson is available yet. Checkout stays disabled until the video is published and activated.'}</span></div>
            <div className="pg-video-offer-next"><span>{language==='hi'?'अगला चरण':'NEXT STEP'}</span><b>{language==='hi'?'मोबाइल नंबर → Continue to Pay → Cashfree':'Mobile Number → Continue to Pay → Cashfree'}</b><small>{language==='hi'?'वीडियो उपलब्ध होने और अधिकृत रूप से सक्रिय होने के बाद':'Available only after the video is published and explicitly activated'}</small></div>
            <button className="pg-video-offer-pay" type="button" disabled><LockKeyhole size={17}/>{language==='hi'?'Pay Now · जल्द उपलब्ध':'Pay Now · Coming Soon'}</button>
          </div>
        </section>
      </div>}
    </main>
    <footer className="footer"><div className="footer-brand"><span className="brand-mark">T<span>.</span></span><span><b>TANSHU ONLINE</b><small>PREMIUM GUIDES</small></span></div><p>{copy.disclaimer}</p><div className="footer-bottom"><span>© {new Date().getFullYear()} Tanshu Online Premium Guides</span><span>Independent information • Official sources first</span></div></footer>
  </div>;
}
export default App;

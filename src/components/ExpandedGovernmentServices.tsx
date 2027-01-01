import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Search, ShieldCheck, Fingerprint, CreditCard, CarFront, Wheat, HeartPulse, Landmark, FileText, MoreHorizontal, PlayCircle, MapPin, ExternalLink, ChevronDown, X, CheckCircle2, Info, BookOpen, FileCheck2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';

type Group = 'all' | 'aadhaar' | 'pan' | 'driving' | 'ration' | 'state' | 'ayushman' | 'schemes' | 'more';
type Service = {
 id:string; group:Exclude<Group,'all'>; title:string; hindi:string; keywords:string[];
 state?:string; serviceId?:string; taskKey?:string; officialUrl?:string; note?:string;
 pending?:boolean; action?:'official'|'center';
};

const STATES = ['All States / UTs','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman & Nicobar Islands','Chandigarh','Dadra & Nagar Haveli and Daman & Diu','Delhi','Jammu & Kashmir','Ladakh','Lakshadweep','Puducherry'];

const SERVICES: Service[] = [
 {id:'aadhaar-address',group:'aadhaar',title:'Aadhaar Address Update (Document Based)',hindi:'आधार पता अपडेट (दस्तावेज़ के माध्यम से)',keywords:['address','पता'],serviceId:'aadhaar-address-doc',officialUrl:'https://myaadhaar.uidai.gov.in/',note:'UIDAI-accepted Proof of Address and registered-mobile authentication may be required.'},
 {id:'aadhaar-co',group:'aadhaar',title:'Aadhaar Father / C/O Name (HoF Based)',hindi:'आधार में पिता / C/O नाम (HoF के माध्यम से)',keywords:['father','c/o','care of','पिता'],serviceId:'aadhaar-address-doc',taskKey:'hof-address-update',officialUrl:'https://myaadhaar.uidai.gov.in/',note:'C/O is added through an eligible Head of Family address update; HoF consent and UIDAI rules apply. No separate manual C/O field.'},
 {id:'aadhaar-lost',group:'aadhaar',title:'Find / Retrieve Lost Aadhaar',hindi:'खोया हुआ आधार नंबर वापस पाएं',keywords:['lost','retrieve','खोया'],officialUrl:'https://myaadhaar.uidai.gov.in/',note:'The customer completes OTP/authentication directly on UIDAI.'},
 {id:'aadhaar-mobile',group:'aadhaar',title:'Aadhaar Mobile Number Update',hindi:'आधार मोबाइल नंबर अपडेट',keywords:['mobile','phone','मोबाइल'],officialUrl:'https://myaadhaar.uidai.gov.in/',note:'Mobile number update requires an Aadhaar Seva Kendra / enrolment centre visit; it is not an online-only update.'},
 {id:'aadhaar-biometric',group:'aadhaar',title:'Aadhaar Photo / Fingerprint / Iris Update',hindi:'आधार फोटो / फिंगरप्रिंट / आइरिस अपडेट',keywords:['photo','biometric','fingerprint','iris','फोटो','बायोमेट्रिक'],officialUrl:'https://myaadhaar.uidai.gov.in/',note:'Photo and biometric updates require in-person capture at an authorised Aadhaar centre.'},
 {id:'aadhaar-download',group:'aadhaar',title:'Download e-Aadhaar',hindi:'ई-आधार डाउनलोड',keywords:['download','pdf'],serviceId:'aadhaar-download',officialUrl:'https://myaadhaar.uidai.gov.in/',note:'Registered mobile OTP may be required; never share OTP with an operator.'},
 {id:'pan-name',group:'pan',title:'PAN Applicant Name Correction',hindi:'PAN आवेदक का नाम सुधार',keywords:['name','नाम'],serviceId:'pan-correction',taskKey:'name'},
 {id:'pan-father',group:'pan',title:'PAN Father Name Correction',hindi:'PAN पिता का नाम सुधार',keywords:['father','पिता'],serviceId:'pan-correction',taskKey:'father-name'},
 {id:'pan-dob',group:'pan',title:'PAN Date of Birth Correction',hindi:'PAN जन्मतिथि सुधार',keywords:['dob','birth','जन्म'],serviceId:'pan-correction',taskKey:'date-of-birth'},
 {id:'pan-mobile',group:'pan',title:'PAN Mobile Number Update',hindi:'PAN मोबाइल नंबर अपडेट',keywords:['mobile','फोन'],serviceId:'pan-correction',taskKey:'mobile'},
 {id:'pan-email',group:'pan',title:'PAN Email ID Update',hindi:'PAN ईमेल आईडी अपडेट',keywords:['email','ईमेल'],serviceId:'pan-correction',taskKey:'email'},
 {id:'pan-address',group:'pan',title:'PAN Address Correction',hindi:'PAN पता सुधार',keywords:['address','पता'],serviceId:'pan-correction',taskKey:'address'},
 {id:'pan-mother',group:'pan',title:'PAN Mother Name Correction',hindi:'PAN माता का नाम सुधार',keywords:['mother','माता'],serviceId:'pan-correction',taskKey:'mother-name'},
 {id:'pan-photo',group:'pan',title:'PAN Photo / Signature Update',hindi:'PAN फोटो / हस्ताक्षर अपडेट',keywords:['photo','signature','फोटो','सिग्नेचर'],serviceId:'pan-photo-signature'},
 {id:'dl-learner',group:'driving',title:'Learner Licence Application',hindi:'लर्नर ड्राइविंग लाइसेंस आवेदन',keywords:['llr','learner','लर्नर'],officialUrl:'https://sarathi.parivahan.gov.in/',note:'Choose your State/UT in Sarathi. Learner test and RTO visit may be required.'},
 {id:'dl-new',group:'driving',title:'New Driving Licence',hindi:'नया ड्राइविंग लाइसेंस',keywords:['new dl','ड्राइविंग लाइसेंस'],officialUrl:'https://sarathi.parivahan.gov.in/',note:'A valid Learner Licence and driving test are generally required; check the state-specific process.'},
 {id:'dl-renew',group:'driving',title:'Driving Licence Renewal',hindi:'ड्राइविंग लाइसेंस नवीनीकरण',keywords:['renew','renewal','नवीनीकरण'],officialUrl:'https://sarathi.parivahan.gov.in/',note:'Renewal rules, fees and in-person steps depend on the State/RTO and licence status.'},
 {id:'dl-duplicate',group:'driving',title:'Duplicate / Lost Driving Licence',hindi:'डुप्लीकेट / खोया ड्राइविंग लाइसेंस',keywords:['duplicate','lost','डुप्लीकेट'],officialUrl:'https://sarathi.parivahan.gov.in/',note:'Choose the issuing State/UT and check the available duplicate service.'},
 {id:'dl-correction',group:'driving',title:'Driving Licence Name / Address Correction',hindi:'ड्राइविंग लाइसेंस नाम / पता सुधार',keywords:['correction','name','address','सुधार'],officialUrl:'https://sarathi.parivahan.gov.in/',note:'Available services and document verification vary by State/RTO.'},
 {id:'ration-apply-bihar',group:'ration',title:'Bihar — Apply for a New Ration Card',hindi:'बिहार — नया राशन कार्ड आवेदन करें',keywords:['bihar','new ration card apply','apply ration card','नया राशन कार्ड आवेदन','बिहार'],state:'Bihar',officialUrl:'https://ar.smartpds.nic.in/login',note:'Apply through the Bihar Government Smart PDS 2.0 Citizen Login. The official Bihar district portal lists new ration-card applications on Smart PDS 2.0. Complete Aadhaar OTP authentication only on the official government website.'},
 {id:'ration-new-bihar',group:'ration',title:'Bihar — Add / Remove Family Member or Split Ration Card',hindi:'बिहार — राशन कार्ड में सदस्य जोड़ें / हटाएं या परिवार विभाजन',keywords:['bihar','member add','member remove','family split','बिहार सदस्य जोड़ें','नाम हटाएं'],state:'Bihar',officialUrl:'https://ar.smartpds.nic.in/login',note:'Use Bihar Government Smart PDS 2.0 for member addition/removal and family/card split services. Legacy RCMS/FPSMS paths are not used.'},
 {id:'ration-print-bihar',group:'ration',title:'Bihar — Ration Card Passbook / RC Print',hindi:'बिहार — राशन कार्ड पासबुक / RC प्रिंट',keywords:['bihar','passbook','rc print','बिहार'],state:'Bihar',officialUrl:'https://epos.bihar.gov.in/',note:'Open the official Bihar ePOS / PDS portal and confirm the currently available print/download option. Do not assume the retired RCMS path.'},
 {id:'ration-jharkhand',group:'ration',title:'Jharkhand — Ration Card / Aahar / RC Print',hindi:'झारखंड — राशन कार्ड / आहार / RC प्रिंट',keywords:['jharkhand','aahar','ration','passbook','rc print','झारखंड'],state:'Jharkhand',officialUrl:'https://aahar.jharkhand.gov.in/',note:'Jharkhand Food Department links Aahar and PDS portals. Confirm the exact card/print service shown after opening.'},
 {id:'ration-wb',group:'ration',title:'West Bengal — Ration Card Application / Update',hindi:'पश्चिम बंगाल — राशन कार्ड आवेदन / अपडेट',keywords:['west bengal','wb ration','ration card','पश्चिम बंगाल'],state:'West Bengal',serviceId:'state-ration-card',officialUrl:'https://food.wb.gov.in/food/PDS/index.html',note:'Tanshu assistance flow is currently configured for West Bengal; final eligibility and service availability are checked in the official portal.'},
 {id:'ration-rajasthan',group:'ration',title:'Rajasthan — Ration Card Application / Update',hindi:'राजस्थान — राशन कार्ड आवेदन / अपडेट',keywords:['rajasthan','ration card','राजस्थान'],state:'Rajasthan',serviceId:'state-ration-card',officialUrl:'https://www.food.rajasthan.gov.in/',note:'Tanshu assistance flow is currently configured for Rajasthan; final eligibility and service availability are checked in the official portal.'},
 {id:'ration-onorc',group:'ration',title:'One Nation One Ration Card (ONORC) / Portability',hindi:'वन नेशन वन राशन कार्ड (ONORC) / पोर्टेबिलिटी',keywords:['onorc','portability','mera ration','वन नेशन'],officialUrl:'https://www.nfsa.gov.in/',note:'Portability depends on an active ration card, Aadhaar seeding and participating FPS/state systems. Check current instructions on the official NFSA portal.'},
 {id:'ration-state-portal',group:'ration',title:'Other State/UT — Ration Card Portal Directory',hindi:'अन्य राज्य/केंद्र शासित प्रदेश — राशन कार्ड पोर्टल सूची',keywords:['state ration portal','ration card state portal','अन्य राज्य राशन'],officialUrl:'https://www.nfsa.gov.in/portal/State_Food_Portals',note:'Choose the State/UT from the Government of India NFSA directory. New/update/print services differ by State/UT.'},
 {id:'state-bihar-caste',group:'state',title:'Bihar — Caste Certificate (RTPS)',hindi:'बिहार — जाति प्रमाण पत्र (RTPS)',keywords:['bihar caste','जाति','बिहार'],state:'Bihar',serviceId:'certificate-caste',officialUrl:'https://serviceonline.bihar.gov.in/',note:'Bihar ServicePlus offers Circle/Block, Sub-Division and District level routes; higher-level applications may require the prior certificate.'},
 {id:'state-bihar-income',group:'state',title:'Bihar — Income Certificate (RTPS)',hindi:'बिहार — आय प्रमाण पत्र (RTPS)',keywords:['bihar income','आय','बिहार'],state:'Bihar',serviceId:'certificate-income',officialUrl:'https://serviceonline.bihar.gov.in/'},
 {id:'state-bihar-residence',group:'state',title:'Bihar — Residence Certificate (RTPS)',hindi:'बिहार — निवास प्रमाण पत्र (RTPS)',keywords:['bihar residence','domicile','निवास','बिहार'],state:'Bihar',serviceId:'certificate-residence',officialUrl:'https://serviceonline.bihar.gov.in/'},
 {id:'state-up-caste',group:'state',title:'Uttar Pradesh — Caste Certificate',hindi:'उत्तर प्रदेश — जाति प्रमाण पत्र',keywords:['up caste','uttar pradesh caste','यूपी जाति'],state:'Uttar Pradesh',serviceId:'state-caste-certificate',officialUrl:'https://edistrict.up.gov.in/edistrictup/'},
 {id:'state-up-income',group:'state',title:'Uttar Pradesh — Income Certificate',hindi:'उत्तर प्रदेश — आय प्रमाण पत्र',keywords:['up income','यूपी आय'],state:'Uttar Pradesh',serviceId:'state-income-certificate',officialUrl:'https://edistrict.up.gov.in/edistrictup/'},
 {id:'state-up-residence',group:'state',title:'Uttar Pradesh — Residence / Domicile Certificate',hindi:'उत्तर प्रदेश — निवास / मूल निवास प्रमाण पत्र',keywords:['up residence','up domicile','यूपी निवास'],state:'Uttar Pradesh',serviceId:'state-residence-certificate',officialUrl:'https://edistrict.up.gov.in/edistrictup/'},
 {id:'state-cg-caste',group:'state',title:'Chhattisgarh — Caste Certificate',hindi:'छत्तीसगढ़ — जाति प्रमाण पत्र',keywords:['chhattisgarh caste','cg caste','छत्तीसगढ़ जाति'],state:'Chhattisgarh',serviceId:'state-caste-certificate',officialUrl:'https://edistrict.cgstate.gov.in/'},
 {id:'state-cg-income',group:'state',title:'Chhattisgarh — Income Certificate',hindi:'छत्तीसगढ़ — आय प्रमाण पत्र',keywords:['chhattisgarh income','cg income','छत्तीसगढ़ आय'],state:'Chhattisgarh',serviceId:'state-income-certificate',officialUrl:'https://edistrict.cgstate.gov.in/'},
 {id:'state-cg-residence',group:'state',title:'Chhattisgarh — Residence Certificate',hindi:'छत्तीसगढ़ — निवास प्रमाण पत्र',keywords:['chhattisgarh residence','cg domicile','छत्तीसगढ़ निवास'],state:'Chhattisgarh',serviceId:'state-residence-certificate',officialUrl:'https://edistrict.cgstate.gov.in/'},
 {id:'state-jh-caste',group:'state',title:'Jharkhand — Caste Certificate',hindi:'झारखंड — जाति प्रमाण पत्र',keywords:['jharkhand caste','jharsewa caste','झारखंड जाति'],state:'Jharkhand',serviceId:'state-caste-certificate',officialUrl:'https://jharsewa.jharkhand.gov.in/'},
 {id:'state-jh-income',group:'state',title:'Jharkhand — Income Certificate',hindi:'झारखंड — आय प्रमाण पत्र',keywords:['jharkhand income','jharsewa income','झारखंड आय'],state:'Jharkhand',serviceId:'state-income-certificate',officialUrl:'https://jharsewa.jharkhand.gov.in/'},
 {id:'state-jh-residence',group:'state',title:'Jharkhand — Local Resident Certificate',hindi:'झारखंड — स्थानीय निवासी प्रमाण पत्र',keywords:['jharkhand residence','local resident','झारखंड निवास'],state:'Jharkhand',serviceId:'state-residence-certificate',officialUrl:'https://jharsewa.jharkhand.gov.in/'},
 {id:'state-od-caste',group:'state',title:'Odisha — Caste / Community Certificate',hindi:'ओडिशा — जाति / समुदाय प्रमाण पत्र',keywords:['odisha caste','sc st certificate','ओडिशा जाति'],state:'Odisha',serviceId:'state-caste-certificate',officialUrl:'https://edistrict.odisha.gov.in/'},
 {id:'state-od-income',group:'state',title:'Odisha — Income Certificate',hindi:'ओडिशा — आय प्रमाण पत्र',keywords:['odisha income','ओडिशा आय'],state:'Odisha',serviceId:'state-income-certificate',officialUrl:'https://edistrict.odisha.gov.in/'},
 {id:'state-od-residence',group:'state',title:'Odisha — Resident Certificate',hindi:'ओडिशा — निवास प्रमाण पत्र',keywords:['odisha residence','ओडिशा निवास'],state:'Odisha',serviceId:'state-residence-certificate',officialUrl:'https://edistrict.odisha.gov.in/'},
 {id:'state-tn-caste',group:'state',title:'Tamil Nadu — Community Certificate',hindi:'तमिलनाडु — समुदाय / जाति प्रमाण पत्र',keywords:['tamil nadu community','tn caste','तमिलनाडु जाति'],state:'Tamil Nadu',serviceId:'state-caste-certificate',officialUrl:'https://www.tnesevai.tn.gov.in/Citizen/'},
 {id:'state-tn-income',group:'state',title:'Tamil Nadu — Income Certificate',hindi:'तमिलनाडु — आय प्रमाण पत्र',keywords:['tamil nadu income','tn income','तमिलनाडु आय'],state:'Tamil Nadu',serviceId:'state-income-certificate',officialUrl:'https://www.tnesevai.tn.gov.in/Citizen/'},
 {id:'state-tn-residence',group:'state',title:'Tamil Nadu — Nativity / Residence Certificate',hindi:'तमिलनाडु — मूल निवास / निवास प्रमाण पत्र',keywords:['tamil nadu nativity','tn residence','तमिलनाडु निवास'],state:'Tamil Nadu',serviceId:'state-residence-certificate',officialUrl:'https://www.tnesevai.tn.gov.in/Citizen/'},
 {id:'state-ap-caste',group:'state',title:'Andhra Pradesh — Integrated Community / Nativity Certificate',hindi:'आंध्र प्रदेश — एकीकृत जाति / मूल निवास प्रमाण पत्र',keywords:['andhra community','ap caste','nativity','आंध्र प्रदेश जाति'],state:'Andhra Pradesh',serviceId:'state-caste-certificate',officialUrl:'https://vswsonline.ap.gov.in/#/home'},
 {id:'state-ap-income',group:'state',title:'Andhra Pradesh — Income Certificate',hindi:'आंध्र प्रदेश — आय प्रमाण पत्र',keywords:['andhra income','ap income','आंध्र प्रदेश आय'],state:'Andhra Pradesh',serviceId:'state-income-certificate',officialUrl:'https://vswsonline.ap.gov.in/#/home'},
 {id:'state-ap-residence',group:'state',title:'Andhra Pradesh — Nativity / Residence Certificate',hindi:'आंध्र प्रदेश — मूल निवास / निवास प्रमाण पत्र',keywords:['andhra residence','ap nativity','आंध्र प्रदेश निवास'],state:'Andhra Pradesh',serviceId:'state-residence-certificate',officialUrl:'https://vswsonline.ap.gov.in/#/home'},
 {id:'ayushman-eligibility',group:'ayushman',title:'Ayushman Bharat Card — Eligibility & Beneficiary Search',hindi:'आयुष्मान भारत कार्ड — पात्रता और लाभार्थी खोज',keywords:['pmjay','ayushman','eligibility','आयुष्मान'],officialUrl:'https://beneficiary.nha.gov.in/',note:'Only eligible beneficiaries can create/download a card. Aadhaar e-KYC is completed by the beneficiary on the authorised portal.'},
 {id:'ayushman-create',group:'ayushman',title:'Ayushman Card Creation / e-KYC',hindi:'आयुष्मान कार्ड बनवाएं / e-KYC',keywords:['create','ekyc','आयुष्मान बनवाएं'],officialUrl:'https://beneficiary.nha.gov.in/',note:'Card creation is free on the official NHA channel. Eligibility and state scheme rules apply.'},
 {id:'ayushman-download',group:'ayushman',title:'Ayushman Card Download / Reprint',hindi:'आयुष्मान कार्ड डाउनलोड / दोबारा प्रिंट',keywords:['download','reprint','आयुष्मान डाउनलोड'],officialUrl:'https://beneficiary.nha.gov.in/',note:'Use the authorised beneficiary login and complete verification directly.'},
 {id:'pm-kisan',group:'schemes',title:'PM-KISAN Registration / e-KYC / Status',hindi:'PM-KISAN पंजीकरण / e-KYC / स्थिति',keywords:['farmer','kisan','पीएम किसान'],officialUrl:'https://pmkisan.gov.in/',note:'e-KYC is mandatory for registered farmers; eligibility and land-record verification rules apply.'},
 {id:'pmayg',group:'schemes',title:'PM Awas Yojana — Gramin (Rural)',hindi:'प्रधानमंत्री आवास योजना — ग्रामीण',keywords:['pmayg','rural housing','ग्रामीण आवास'],officialUrl:'https://pmayg.nic.in/',note:'Rural scheme eligibility and beneficiary verification apply.'},
 {id:'pmayu',group:'schemes',title:'PM Awas Yojana — Urban 2.0',hindi:'प्रधानमंत्री आवास योजना — शहरी 2.0',keywords:['pmayu','urban housing','शहरी आवास'],officialUrl:'https://pmaymis.gov.in/PMAYMIS2_2024/PmayDefault.aspx',note:'Urban scheme eligibility and ULB/state verification apply.'},
 {id:'scholarship',group:'schemes',title:'National Scholarship Portal (NSP)',hindi:'राष्ट्रीय छात्रवृत्ति पोर्टल (NSP)',keywords:['scholarship','student','छात्रवृत्ति'],officialUrl:'https://scholarships.gov.in/Students',note:'OTR, student eligibility, institute verification and scheme deadlines apply.'},
 {id:'e-shram',group:'schemes',title:'e-Shram Card Registration / Update',hindi:'ई-श्रम कार्ड पंजीकरण / अपडेट',keywords:['labour','worker','श्रम'],officialUrl:'https://register.eshram.gov.in/#/user/self',note:'For eligible unorganised workers. Registration is free; customer completes their own authentication.'},
 {id:'abha',group:'schemes',title:'ABHA Health Account / Card',hindi:'ABHA हेल्थ अकाउंट / कार्ड',keywords:['abha','health id','आभा','हेल्थ आईडी'],officialUrl:'https://abha.abdm.gov.in/',note:'ABHA is a digital health account, not Ayushman PM-JAY eligibility or an Ayushman treatment-benefit card. Create/manage it through the official ABDM portal.'},
 {id:'epfo',group:'schemes',title:'EPFO UAN / PF Passbook / Claim Status',hindi:'EPFO UAN / PF पासबुक / क्लेम स्थिति',keywords:['uan','pf','epfo','provident fund'],officialUrl:'https://passbook.epfindia.gov.in/MemberPassBook/login',note:'EPFO credentials and member authentication are entered only by the member on the official portal.'},
 {id:'social-pension',group:'schemes',title:'PM Samajik Sahayata Yojana — Old Age / Widow / Disability Pension',hindi:'प्रधानमंत्री सामाजिक सहायता योजना — वृद्धावस्था / विधवा / दिव्यांग पेंशन',keywords:['old age pension','widow pension','disability pension','nsap','वृद्धावस्था पेंशन','विधवा पेंशन'],officialUrl:'https://nsap.nic.in/',note:'NSAP was renamed PM Samajik Sahayata Yojana in October 2026; its old-age, widow, disability and family-benefit sub-schemes also have new names. Eligibility and application channels are implemented State/UT-wise; verify the current local route before applying.'},
 {id:'voter',group:'more',title:'Voter ID — New / Correction / Shift / e-EPIC',hindi:'वोटर ID — नया / सुधार / स्थानांतरण / e-EPIC',keywords:['voter','epic','मतदाता'],officialUrl:'https://voters.eci.gov.in/',note:'Use Form 6 for new registration, Form 8 for correction/shift/replacement, and Form 7 for deletion.'},
 {id:'passport',group:'more',title:'Passport — Fresh / Re-issue / Correction',hindi:'पासपोर्ट — नया / री-इश्यू / सुधार',keywords:['passport','पासपोर्ट'],officialUrl:'https://www.passportindia.gov.in/psp/Apply',note:'Official fee and PSK/POPSK appointment are separate; applicant must attend the appointment.'},
 {id:'birth-death',group:'more',title:'Birth / Death Certificate — Civil Registration',hindi:'जन्म / मृत्यु प्रमाण पत्र — सिविल रजिस्ट्रेशन',keywords:['birth','death','janam','mrityu','जन्म','मृत्यु'],officialUrl:'https://dc.crsorgi.gov.in/crs/home',note:'The central CRS portal is enabled for selected States/UTs; elsewhere apply through the local Registrar/municipal or state portal. Registration and correction routes differ.'},
 {id:'digilocker',group:'more',title:'DigiLocker — Issued Government Documents',hindi:'डिजिलॉकर — सरकारी जारी दस्तावेज़',keywords:['digilocker','documents','issued documents','डिजिलॉकर'],officialUrl:'https://www.digilocker.gov.in/',note:'Sign in directly on DigiLocker. Issued documents are fetched from the source issuer; an uploaded scan is not the same as an issuer-verified document.'},
 {id:'resume',group:'more',title:'Professional Resume / CV / Biodata Preparation',hindi:'प्रोफेशनल रिज्यूमे / CV / बायोडाटा बनवाएं',keywords:['resume','cv','biodata','बायोडाटा'],action:'center',note:'Digital document-preparation assistance. Fee and deliverables are confirmed before payment; no invented qualifications or experience.'},
 {id:'complex-form',group:'more',title:'Difficult Government Form / High-effort Certificate Assistance',hindi:'कठिन सरकारी फॉर्म / अधिक मेहनत वाले प्रमाणपत्र में सहायता',keywords:['form filling','complex form','sdo','dm','फॉर्म भरना'],serviceId:'state-certificate-complex',note:'State, district, exact form and official route must be verified before any payment.'}
];

const VERIFIED_CERT_STATES = ['Bihar','Uttar Pradesh','Chhattisgarh','Jharkhand','Odisha','Tamil Nadu','Andhra Pradesh'];
const VERIFIED_RATION_STATES = ['Bihar','Jharkhand','West Bengal','Rajasthan'];
const STATE_SERVICE_PORTALS:Record<string,string> = {
 'Andhra Pradesh':'https://vswsonline.ap.gov.in/',
 'Arunachal Pradesh':'https://eservice.arunachal.gov.in/',
 'Assam':'https://sewasetu.assam.gov.in/',
 'Bihar':'https://serviceonline.bihar.gov.in/',
 'Chhattisgarh':'https://edistrict.cgstate.gov.in/',
 'Goa':'https://goaonline.gov.in/',
 'Gujarat':'https://digitalgujarat.gov.in/',
 'Haryana':'https://saralharyana.gov.in/',
 'Himachal Pradesh':'https://edistrict.hp.gov.in/',
 'Jharkhand':'https://jharsewa.jharkhand.gov.in/',
 'Karnataka':'https://sevasindhu.karnataka.gov.in/',
 'Kerala':'https://services.kerala.gov.in/',
 'Madhya Pradesh':'https://services.mp.gov.in/',
 'Maharashtra':'https://aaplesarkar.mahaonline.gov.in/',
 'Manipur':'https://uspmanipur.mn.gov.in/',
 'Meghalaya':'https://meghalayaone.gov.in/',
 'Mizoram':'https://web.umang.gov.in/landing/services',
 'Nagaland':'https://edistrict.nagaland.gov.in/',
 'Odisha':'https://odishaone.gov.in/',
 'Punjab':'https://connect.punjab.gov.in/',
 'Rajasthan':'https://emitra.rajasthan.gov.in/',
 'Sikkim':'https://sso.sikkim.gov.in/',
 'Tamil Nadu':'https://tnesevai.tn.gov.in/',
 'Telangana':'https://ts.meeseva.telangana.gov.in/',
 'Tripura':'https://edistrict.tripura.gov.in/',
 'Uttar Pradesh':'https://edistrict.up.gov.in/',
 'Uttarakhand':'https://eservices.uk.gov.in/',
 'West Bengal':'https://edistrict.wb.gov.in/',
 'Andaman & Nicobar Islands':'https://anieseva.andaman.gov.in/',
 'Chandigarh':'https://eservices.chd.gov.in/',
 'Dadra & Nagar Haveli and Daman & Diu':'https://swp.dddgov.in/',
 'Delhi':'https://edistrict.delhi.gov.in/',
 'Jammu & Kashmir':'https://eunnat.jk.gov.in/',
 'Ladakh':'https://esewa.ladakh.gov.in/',
 'Lakshadweep':'https://web.umang.gov.in/landing/services',
 'Puducherry':'https://edistrict.py.gov.in/'
};

const TABS: {id:Group;label:string;hindi:string;icon:React.ElementType}[] = [
 {id:'all',label:'All',hindi:'सभी',icon:FileText},{id:'aadhaar',label:'Aadhaar',hindi:'आधार',icon:Fingerprint},{id:'pan',label:'PAN',hindi:'पैन',icon:CreditCard},{id:'driving',label:'Driving Licence',hindi:'ड्राइविंग लाइसेंस',icon:CarFront},{id:'ration',label:'Ration Card',hindi:'राशन कार्ड',icon:Wheat},{id:'state',label:'State Certificates',hindi:'राज्य प्रमाणपत्र',icon:MapPin},{id:'ayushman',label:'Ayushman',hindi:'आयुष्मान',icon:HeartPulse},{id:'schemes',label:'Govt Schemes',hindi:'सरकारी योजनाएं',icon:Landmark},{id:'more',label:'More',hindi:'अन्य',icon:MoreHorizontal}
];

function getGovernmentVideoEmbed(value:string):string|null {
 try {
  const url=new URL(value);
  if(url.protocol!=='https:') return null;
  if(['youtube.com','www.youtube.com','m.youtube.com'].includes(url.hostname)){
   const parts=url.pathname.split('/').filter(Boolean);
   const id=url.searchParams.get('v')||((parts[0]==='embed'||parts[0]==='shorts')?parts[1]:'');
   return id?'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id):null;
  }
  if(url.hostname==='youtu.be'){
   const id=url.pathname.split('/').filter(Boolean)[0];
   return id?'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id):null;
  }
  if(url.hostname==='drive.google.com'){
   const segments=url.pathname.split('/').filter(Boolean);
   const id=segments[0]==='file'&&segments[1]==='d'?segments[2]:'';
   return id?'https://drive.google.com/file/d/'+encodeURIComponent(id)+'/preview':null;
  }
 } catch { return null; }
 return null;
}

const VIDEO_SLOTS = [
 {id:'documents',title:'Document Checklist',hindi:'जरूरी दस्तावेज़',captionEn:'Which documents are needed for this government service?',captionHi:'सरकारी सेवा के लिए कौन-कौन से कागज़ चाहिए?'},
 {id:'how-to-apply',title:'Step-by-Step Apply',hindi:'आवेदन कैसे करें',captionEn:'A simple walkthrough of the application process.',captionHi:'फॉर्म भरने और आवेदन करने की आसान प्रक्रिया।'},
 {id:'scheme-guide',title:'Scheme & Card Guide',hindi:'योजना और कार्ड गाइड',captionEn:'Eligibility, key information and the official process.',captionHi:'पात्रता, जरूरी जानकारी और आधिकारिक प्रक्रिया।'}
];

function pendingStateServices(group:'state'|'ration', state:string):Service[] {
 if(state==='All States / UTs') return [];
 if(group==='state' && !VERIFIED_CERT_STATES.includes(state)) {
  const officialUrl=STATE_SERVICE_PORTALS[state]||'https://web.umang.gov.in/landing/services';
  const note=state+' के सरकारी unified service portal (NeSDA सूची, Nov 2025) पर जिले/श्रेणी के अनुसार Caste, Income और Residence services की उपलब्धता जाँचें। Tanshu का matching form और fee अभी verify नहीं है, इसलिए भुगतान बंद है।';
  return [
   {id:'pending-'+state+'-caste',group:'state',state,title:state+' — Caste / Community Certificate',hindi:state+' — जाति / समुदाय प्रमाण पत्र',keywords:['caste','community','जाति'],officialUrl,pending:true,note},
   {id:'pending-'+state+'-income',group:'state',state,title:state+' — Income Certificate',hindi:state+' — आय प्रमाण पत्र',keywords:['income','आय'],officialUrl,pending:true,note},
   {id:'pending-'+state+'-residence',group:'state',state,title:state+' — Residence / Domicile Certificate',hindi:state+' — निवास / मूल निवास प्रमाण पत्र',keywords:['residence','domicile','निवास'],officialUrl,pending:true,note}
  ];
 }
 if(group==='ration' && !VERIFIED_RATION_STATES.includes(state)) return [
  {id:'pending-'+state+'-ration',group:'ration',state,title:state+' — Ration Card Services',hindi:state+' — राशन कार्ड सेवाएँ',keywords:['ration','राशन','passbook','print'],officialUrl:'https://www.nfsa.gov.in/portal/State_Food_Portals',pending:true,note:'NFSA की सरकारी State/UT Food Portal सूची से अपना राज्य चुनें। Tanshu payment route की पुष्टि बाकी है।'}
 ];
 return [];
}

export const GOVERNMENT_GUIDE_CATALOG: Service[] = [
 ...SERVICES,
 ...STATES.filter(state=>state!=='All States / UTs').flatMap(state=>[
  ...pendingStateServices('state',state),
  ...pendingStateServices('ration',state)
 ])
];

export default function ExpandedGovernmentServices({ onContinue, onRestore }: {onContinue?:(url:string)=>void; onRestore?:()=>void} = {}) {
 const {isHindi} = useLanguage();
 const {media} = useSiteMedia();
 const [activeGroup,setActiveGroup] = useState<Group>('all');
 const [search,setSearch] = useState('');
 const [state,setState] = useState('All States / UTs');
 const [selected,setSelected] = useState<Service|null>(null);
 const [showResults,setShowResults] = useState(false);
 const [copyStatus,setCopyStatus] = useState('');
 const [searchPlaceholder,setSearchPlaceholder] = useState('');
 useEffect(()=>{if(isHindi){setSearchPlaceholder('आधार सेवा खोजें');return;}const phrases=['Search Aadhaar','Search PAN','Search Ayushman','Search Ration Card'];let phrase=0,index=0,deleting=false;let timer:ReturnType<typeof setTimeout>;const tick=()=>{const current=phrases[phrase];if(!deleting){index=Math.min(index+1,current.length);setSearchPlaceholder(current.slice(0,index));if(index===current.length){deleting=true;timer=setTimeout(tick,1900);return;}}else{index=Math.max(0,index-1);setSearchPlaceholder(current.slice(0,index));if(index===0){deleting=false;phrase=(phrase+1)%phrases.length;}}timer=setTimeout(tick,deleting?68:118);};timer=setTimeout(tick,650);return()=>clearTimeout(timer);},[isHindi]);
 const [activeGuide,setActiveGuide] = useState<string|null>(null);
 const [activeGuideMode,setActiveGuideMode] = useState<'about'|'full'>('about');
 const [guideIsHindi,setGuideIsHindi] = useState(isHindi);
 const [guideModalClosing,setGuideModalClosing] = useState(false);
 const [guideModalEntered,setGuideModalEntered] = useState(false);
 const guideModalCloseTimer = useRef<ReturnType<typeof setTimeout>|null>(null);
 const openGuide=(id:string,mode:'about'|'full')=>{if(guideModalCloseTimer.current)clearTimeout(guideModalCloseTimer.current);setGuideModalClosing(false);setGuideModalEntered(false);setGuideIsHindi(isHindi);setActiveGuideMode(mode);setActiveGuide(id);};
 const closeGuide=()=>{if(!activeGuide||guideModalClosing)return;setGuideModalClosing(true);guideModalCloseTimer.current=setTimeout(()=>{setActiveGuide(null);setGuideModalClosing(false);guideModalCloseTimer.current=null;},260);};
 const [visibleGuideCount,setVisibleGuideCount] = useState(12);
 const guideNextBatchRef = useRef<HTMLElement>(null);
 useEffect(()=>{if(visibleGuideCount>12)guideNextBatchRef.current?.scrollIntoView({behavior:'smooth',block:'start'});},[visibleGuideCount]);
 useEffect(()=>{
  const cards=Array.from(document.querySelectorAll<HTMLElement>('[data-government-guide-reveal]'));
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){cards.forEach(card=>card.classList.add('is-visible'));return;}
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:0.12,rootMargin:'0px 0px -6% 0px'});
  cards.forEach(card=>observer.observe(card));
  return()=>observer.disconnect();
 },[visibleGuideCount]);
 useEffect(()=>{if(!activeGuide)return;const previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';const closeOnEscape=(event:KeyboardEvent)=>{if(event.key==='Escape')closeGuide()};document.addEventListener('keydown',closeOnEscape);return()=>{document.body.style.overflow=previousOverflow;document.removeEventListener('keydown',closeOnEscape)}},[activeGuide,guideModalClosing]);
 useEffect(()=>{if(!activeGuide)return;const frame=requestAnimationFrame(()=>setGuideModalEntered(true));return()=>cancelAnimationFrame(frame);},[activeGuide]);
 useEffect(()=>()=>{if(guideModalCloseTimer.current)clearTimeout(guideModalCloseTimer.current);},[]);
 const searchAreaRef = useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const targets=Array.from(document.querySelectorAll<HTMLElement>('[data-government-reveal]'));
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){targets.forEach(el=>el.classList.add('is-visible'));return;}
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:0,rootMargin:'0px'});
  targets.forEach(el=>observer.observe(el));
  return()=>observer.disconnect();
 },[]);
 const showcase = media['homepage.expanded-government-services'];
 const videos = showcase?.topics || [];
 const results = useMemo(()=>{
  const base=SERVICES.filter(s=>activeGroup==='all'||s.group===activeGroup);
  const stateFiltered=(activeGroup==='state'||activeGroup==='ration')
   ? (state==='All States / UTs'?base:base.filter(s=>s.state===state))
   : base;
  const pending=(activeGroup==='state'||activeGroup==='ration')?pendingStateServices(activeGroup,state):[];
  return [...stateFiltered,...pending].filter(s=>{
   const q=search.trim().toLocaleLowerCase();
   return !q||[s.title,s.hindi,s.state||'',...s.keywords].some(v=>v.toLocaleLowerCase().includes(q));
  });
 },[activeGroup,search,state]);
 const selectTab=(group:Group)=>{setActiveGroup(group);setSelected(null);setSearch('');setState('All States / UTs');setShowResults(true);};
 useEffect(()=>{if(!showResults)return;const close=(event:MouseEvent)=>{if(event.target instanceof Node&&!searchAreaRef.current?.contains(event.target))setShowResults(false)};const key=(event:KeyboardEvent)=>{if(event.key==='Escape')setShowResults(false)};document.addEventListener('click',close);document.addEventListener('keydown',key);return()=>{document.removeEventListener('click',close);document.removeEventListener('keydown',key)}},[showResults]);
 const continueToTanshu=(url:string)=>{
  if(!activeGuide){onContinue?.(url);return;}
  if(guideModalCloseTimer.current)clearTimeout(guideModalCloseTimer.current);
  setGuideModalClosing(true);
  guideModalCloseTimer.current=setTimeout(()=>{
   setActiveGuide(null);
   setGuideModalClosing(false);
   guideModalCloseTimer.current=null;
   onContinue?.(url);
  },260);
 };
 const startService=(service:Service)=>{
  if(service.action==='center'){continueToTanshu('/digital-seva');return;}
  if(!service.serviceId||service.pending)return;
  const url='/?quickService='+encodeURIComponent(service.serviceId)+(service.taskKey?'&quickTask='+encodeURIComponent(service.taskKey):'')+'&quickTaskLabel='+encodeURIComponent((isHindi?service.hindi:service.title)+(service.state?' · '+service.state:''));
  continueToTanshu(url);
 };
 const backdrop=media['quick-government.background'];
 const visibleGuides=GOVERNMENT_GUIDE_CATALOG.slice(0,visibleGuideCount);
 const quickEntryUrl=typeof window!=='undefined'?`${window.location.origin}/#quick-aadhaar-pan`:'https://tanshu-online.pages.dev/#quick-aadhaar-pan';
 const qrImageUrl=`https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=8&data=${encodeURIComponent(quickEntryUrl)}`;
 const checklist=(service:Service)=> service.group==='aadhaar'?['Aadhaar details and registered mobile access (never share OTP or full Aadhaar number with an operator)','UIDAI-accepted supporting document for the selected update, if required','For mobile/photo/biometric updates, visit an authorised Aadhaar centre']:service.group==='pan'?['Existing PAN card or PAN allotment details','Aadhaar and supporting proof for the selected correction, where applicable','Recent photo/signature only when the selected PAN form requires it']:service.group==='driving'?['Existing Learner Licence / Driving Licence details, as applicable','Age and address proof accepted by the selected State/RTO','Medical certificate, photograph or test documents only where the official route asks']:service.group==='ration'?['Aadhaar and identity details of eligible family members, as required by the State','Current address/residence and existing ration-card details, if any','Income/category and family details or supporting proof required by the State portal']:service.group==='state'?['Applicant identity proof accepted by the selected State portal','State-specific self-declaration / affidavit and residence proof, where required','Caste / income / land / family / previous-level certificate evidence as applicable']:service.group==='ayushman'?['Beneficiary/family details for official eligibility search','Aadhaar or other identity document accepted for beneficiary verification','Complete e-KYC personally on the authorised NHA portal']:service.group==='schemes'?['Identity and mobile details required by the official scheme','Scheme-specific eligibility proof (income, land, category, work or student records as applicable)','Bank or other supporting details only on the official portal']:['Identity and contact details required by the relevant authority','Original supporting records for the selected application','State / department-specific documents shown on the official portal'];
 const guideDescriptionHindi=(service:Service)=>service.group==='aadhaar'?'इस आधार सेवा की पात्रता, जरूरी पहचान/पते के प्रमाण और UIDAI की मौजूदा प्रक्रिया समझें। OTP केवल UIDAI के आधिकारिक पोर्टल पर स्वयं दर्ज करें।':service.group==='pan'?'PAN में चुने गए सुधार के लिए सही प्रमाण तैयार रखें और आवेदन से पहले सभी विवरण जाँचें।':service.group==='driving'?'लाइसेंस सेवा की पात्रता, राज्य/RTO के नियम और जरूरी दस्तावेज़ पहले जाँचें। कुछ चरणों के लिए टेस्ट या RTO जाना पड़ सकता है।':service.group==='ration'?'राशन कार्ड सेवा के लिए राज्य के नियम, परिवार का विवरण और जरूरी पहचान/निवास प्रमाण जाँचें।':service.group==='state'?'राज्य और जिले के अनुसार प्रमाणपत्र की पात्रता, स्व-घोषणा और सहायक दस्तावेज़ अलग हो सकते हैं।':service.group==='ayushman'?'पहले आधिकारिक पोर्टल पर लाभार्थी की पात्रता जाँचें। e-KYC केवल अधिकृत सरकारी पोर्टल पर स्वयं पूरी करें।':service.group==='schemes'?'योजना की पात्रता, जरूरी प्रमाण और आवेदन की वर्तमान स्थिति आधिकारिक पोर्टल पर जाँचें।':'इस सेवा की पात्रता, जरूरी दस्तावेज़ और आवेदन की आधिकारिक प्रक्रिया पढ़ें। आवेदन से पहले संबंधित विभाग के निर्देश जाँचें।';
 const checklistHindi=(service:Service)=>service.group==='aadhaar'?['आधार से जुड़ी जानकारी और आधार में रजिस्टर्ड मोबाइल की सुविधा रखें। OTP या पूरा आधार नंबर किसी ऑपरेटर को न बताएं।','चुने गए अपडेट के लिए UIDAI द्वारा स्वीकार किया गया सहायक दस्तावेज़ तैयार रखें।','मोबाइल नंबर, फोटो या बायोमेट्रिक अपडेट के लिए अधिकृत आधार केंद्र जाना पड़ सकता है।']:service.group==='pan'?['मौजूदा PAN कार्ड या PAN आवंटन की जानकारी।','आधार और चुने गए सुधार से संबंधित सहायक प्रमाण, जहाँ लागू हो।','फोटो या हस्ताक्षर केवल तभी दें जब चुने गए PAN फॉर्म में माँगा गया हो।']:service.group==='driving'?['जहाँ लागू हो, मौजूदा Learner Licence / Driving Licence की जानकारी।','चुने गए राज्य/RTO द्वारा स्वीकार आयु और पते का प्रमाण।','मेडिकल प्रमाणपत्र, फोटो या टेस्ट दस्तावेज़ केवल आधिकारिक पोर्टल के निर्देश पर।']:service.group==='ration'?['राज्य के नियमों के अनुसार परिवार के पात्र सदस्यों का आधार और पहचान विवरण।','वर्तमान पता/निवास प्रमाण और यदि हो तो मौजूदा राशन कार्ड की जानकारी।','राज्य के पोर्टल द्वारा माँगा गया आय/श्रेणी और परिवार संबंधी प्रमाण।']:service.group==='state'?['राज्य के आधिकारिक पोर्टल द्वारा स्वीकार आवेदक का पहचान प्रमाण।','जहाँ आवश्यक हो, राज्य-विशेष स्व-घोषणा/शपथपत्र और निवास प्रमाण।','लागू होने पर जाति/आय/भूमि/परिवार या पिछले स्तर के प्रमाणपत्र।']:service.group==='ayushman'?['आधिकारिक पात्रता जाँच के लिए लाभार्थी/परिवार का विवरण।','लाभार्थी सत्यापन के लिए आधार या अन्य स्वीकृत पहचान दस्तावेज़।','e-KYC केवल अधिकृत NHA पोर्टल पर स्वयं पूरी करें।']:service.group==='schemes'?['आधिकारिक योजना के लिए आवश्यक पहचान और मोबाइल विवरण।','योजना के अनुसार पात्रता प्रमाण, जैसे आय, भूमि, श्रेणी, काम या छात्र रिकॉर्ड।','बैंक या अन्य सहायक जानकारी केवल आधिकारिक पोर्टल पर दें।']:['संबंधित विभाग द्वारा माँगी गई पहचान और संपर्क जानकारी।','चुने गए आवेदन से जुड़े मूल सहायक रिकॉर्ड।','आधिकारिक पोर्टल पर बताए गए राज्य/विभाग-विशेष दस्तावेज़।'];
 return <section id="quick-aadhaar-pan" className="government-services-section relative isolate mx-auto w-full max-w-7xl overflow-visible px-4 py-5 sm:px-6 lg:px-8" aria-label="Expanded Government Services">
  <style>{String.raw`
   @keyframes gov-connect-flow { 0%{background-position:0% 50%;opacity:.35} 50%{opacity:.8} 100%{background-position:200% 50%;opacity:.35} }
   @keyframes government-arrow-drift { 0%,100%{transform:translateX(0)} 50%{transform:translateX(4px)} }
    @keyframes government-restore-rotate { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
    @keyframes government-finder-heading-flow { 0%,8%{opacity:0;transform:translate3d(-10px,0,0);filter:blur(3px)} 18%,42%{opacity:1;transform:translate3d(0,0,0);filter:blur(0)} 54%,60%{opacity:0;transform:translate3d(-7px,0,0);filter:blur(2px)} 61%{opacity:0;transform:translate3d(8px,0,0);filter:blur(3px)} 72%,94%{opacity:1;transform:translate3d(0,0,0);filter:blur(0)} 100%{opacity:0;transform:translate3d(7px,0,0);filter:blur(2px)} }
    .government-restore-spin{display:inline-flex;transform-origin:center;animation:government-restore-rotate 3.4s linear infinite}
   @keyframes government-icon-draw{0%,8%{stroke-dashoffset:100;opacity:.35}32%,58%{stroke-dashoffset:0;opacity:1}76%,100%{stroke-dashoffset:-100;opacity:.45}}
   @keyframes government-more-dot{0%,8%{opacity:0;transform:scale(.25)}22%,58%{opacity:1;transform:scale(1)}76%,100%{opacity:0;transform:scale(.25)}}
   @keyframes government-car-glide{0%,28%,100%{transform:translateX(0) rotate(0)}42%{transform:translateX(1px) rotate(-5deg)}55%{transform:translateX(-1px) rotate(3deg)}68%{transform:translateX(0) rotate(0)}}
   @keyframes government-location-pulse{0%,100%{filter:drop-shadow(0 0 0 rgba(52,211,153,0));transform:translateY(0) scale(1)}38%{filter:drop-shadow(0 0 5px rgba(52,211,153,.75));transform:translateY(-1px) scale(1.08)}62%{filter:drop-shadow(0 0 2px rgba(52,211,153,.35));transform:translateY(0) scale(1)}}
   @keyframes government-heart-beat{0%,22%,42%,100%{transform:scale(1)}30%{transform:scale(1.18)}50%{transform:scale(1.1)}}
   .government-category-icon{display:inline-flex;align-items:center;justify-content:center;transform-origin:center}
   .government-category-icon svg path,.government-category-icon svg line,.government-category-icon svg polyline,.government-category-icon svg polygon,.government-category-icon svg rect,.government-category-icon svg circle{stroke-dasharray:100;stroke-dashoffset:100;animation:government-icon-draw 6.2s cubic-bezier(.55,.05,.25,1) infinite}
   .government-category-icon-all svg path,.government-category-icon-all svg line,.government-category-icon-all svg polyline,.government-category-icon-all svg rect{animation-delay:.08s}
   .government-category-icon-aadhaar svg path,.government-category-icon-aadhaar svg circle{animation-delay:.18s}
   .government-category-icon-pan svg path,.government-category-icon-pan svg rect,.government-category-icon-pan svg line{animation-delay:.28s}
   .government-category-icon-driving{animation:government-car-glide 6.2s ease-in-out infinite}
   .government-category-icon-driving svg path,.government-category-icon-driving svg line,.government-category-icon-driving svg circle{animation-delay:.38s}
   .government-category-icon-ration svg path,.government-category-icon-ration svg line{animation-delay:.48s}
   .government-category-icon-state{animation:government-location-pulse 6.2s ease-in-out infinite}
   .government-category-icon-state svg path,.government-category-icon-state svg circle{animation-delay:.58s}
   .government-category-icon-ayushman{animation:government-heart-beat 6.2s ease-in-out infinite}
   .government-category-icon-ayushman svg path,.government-category-icon-ayushman svg polyline{animation-delay:.68s}
   .government-category-icon-schemes svg path,.government-category-icon-schemes svg line,.government-category-icon-schemes svg rect{animation-delay:.78s}
   .government-category-icon-more svg circle{stroke-dasharray:none;stroke-dashoffset:0;transform-box:fill-box;transform-origin:center;animation:government-more-dot 3.2s cubic-bezier(.2,.75,.25,1) infinite}
   .government-category-icon-more svg circle:nth-of-type(1){animation-delay:0s}
   .government-category-icon-more svg circle:nth-of-type(2){animation-delay:.2s}
   .government-category-icon-more svg circle:nth-of-type(3){animation-delay:.4s}
   @media(prefers-reduced-motion:reduce){.government-category-icon,.government-category-icon svg path,.government-category-icon svg line,.government-category-icon svg polyline,.government-category-icon svg polygon,.government-category-icon svg rect,.government-category-icon svg circle{animation:none!important;stroke-dasharray:none;stroke-dashoffset:0;opacity:1;filter:none;transform:none}}
    .government-finder-heading-motion{display:inline-block;will-change:opacity,transform,filter;animation:government-finder-heading-flow 14s ease-in-out infinite}
   .government-arrow-motion{animation:government-arrow-drift 2.1s ease-in-out infinite}
   .government-services-section svg.lucide-arrow-right,.government-guide-backdrop svg.lucide-arrow-right{animation:government-arrow-drift 2.1s ease-in-out infinite}
   @keyframes government-apply-file-draw{0%,8%{stroke-dashoffset:100;opacity:.45}34%,76%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:1}}
   @keyframes government-apply-check-draw{0%,30%{stroke-dashoffset:100;opacity:.35}58%,76%,100%{stroke-dashoffset:0;opacity:1}}
   .government-apply-icon{display:inline-flex;align-items:center;justify-content:center}
   .government-apply-icon svg path{stroke-dasharray:100;stroke-dashoffset:100;animation:government-apply-file-draw 5.8s cubic-bezier(.55,.05,.25,1) infinite}
   .government-apply-icon svg path:last-of-type{animation-name:government-apply-check-draw}
   .government-apply-cta{position:relative;isolation:isolate;overflow:hidden}
   .government-apply-cta:after{content:'';position:absolute;z-index:0;top:-25%;bottom:-25%;left:-55%;width:38%;transform:skewX(-20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.24),transparent);animation:government-cta-shine 4.8s ease-in-out infinite;pointer-events:none}
   .government-apply-cta>*{position:relative;z-index:1}
   .government-readable-text{color:#e8edf7;text-shadow:0 1px 2px rgba(0,0,0,.58);transition:color 180ms ease,text-shadow 180ms ease}
    .government-readable-text:hover{color:#fff;text-shadow:0 0 10px rgba(216,189,114,.28),0 1px 2px rgba(0,0,0,.7)}
    .government-services-section ::selection,.government-guide-backdrop ::selection{background:#f0d88e;color:#10264d}
    @keyframes government-cta-shine{0%,58%{left:-55%;opacity:0}68%{opacity:1}100%{left:125%;opacity:0}}
   .government-guide-backdrop{opacity:0;transition:opacity 260ms cubic-bezier(.2,.75,.25,1)}
   .government-guide-backdrop.is-open{opacity:1}
   .government-guide-dialog{opacity:0;transform:translate3d(0,18px,0) scale(.975);transition:opacity 280ms cubic-bezier(.2,.75,.25,1),transform 320ms cubic-bezier(.2,.75,.25,1)}
   .government-guide-dialog.is-open{opacity:1;transform:translate3d(0,0,0) scale(1)}
   .government-guide-dialog-content{overscroll-behavior:contain;-webkit-overflow-scrolling:touch;scroll-behavior:smooth}
   @media(prefers-reduced-motion:reduce){.government-arrow-motion,.government-restore-spin,.government-finder-heading-motion{animation:none!important;filter:none;opacity:1;transform:none}.government-apply-icon svg path{animation:none!important;stroke-dasharray:none;stroke-dashoffset:0;opacity:1}.government-apply-cta:after{animation:none}.government-guide-backdrop,.government-guide-dialog{transition:none}}
   .government-reveal{opacity:0;transform:translate3d(0,24px,0);transition:opacity 900ms cubic-bezier(.2,.75,.25,1),transform 900ms cubic-bezier(.2,.75,.25,1)}
   .government-reveal.is-visible{opacity:1;transform:translate3d(0,0,0)}
   .government-guide-reveal{opacity:0;transform:translate3d(0,22px,0);transition:opacity 850ms cubic-bezier(.2,.75,.25,1),transform 850ms cubic-bezier(.2,.75,.25,1)}
   .government-guide-reveal.is-visible{opacity:1;transform:translate3d(0,0,0)}
   .government-video-track{position:relative;isolation:isolate}
   .government-video-track:before{content:'';position:absolute;z-index:-1;left:8%;right:8%;top:50%;height:2px;background:linear-gradient(90deg,transparent,#d8bd72,#fff0b8,#9d3155,#d8bd72,transparent);background-size:200% 100%;animation:gov-connect-flow 9s ease-in-out infinite}
   .government-premium-art{position:absolute;z-index:0;inset:0 0 auto;height:570px;pointer-events:none;overflow:hidden;border-radius:28px;background:radial-gradient(ellipse at 12% 20%,rgba(183,133,35,.19),transparent 34%),radial-gradient(ellipse at 88% 24%,rgba(157,49,85,.24),transparent 36%),radial-gradient(ellipse at 52% 78%,rgba(119,42,76,.13),transparent 42%),repeating-linear-gradient(132deg,transparent 0 34px,rgba(216,189,114,.055) 35px,transparent 37px 74px),repeating-linear-gradient(42deg,transparent 0 58px,rgba(191,71,104,.045) 59px,transparent 61px 112px);mask-image:linear-gradient(to bottom,#000 0%,#000 68%,transparent 100%)}
   .government-premium-art:after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 18%,rgba(216,189,114,.08) 18.2%,transparent 18.6% 72%,rgba(157,49,85,.09) 72.2%,transparent 72.7%);opacity:.9}
   @media(prefers-reduced-motion:reduce){.government-reveal,.government-guide-reveal{opacity:1;transform:none;transition:none}.government-video-track:before{animation:none}}
  `}</style>
  <div className="relative isolate overflow-visible rounded-[28px] border border-[#d8bd72]/80 bg-[radial-gradient(ellipse_at_12%_0%,rgba(49,91,151,.55),transparent_42%),radial-gradient(ellipse_at_100%_100%,rgba(143,29,53,.34),transparent_38%),linear-gradient(135deg,#07172f_0%,#10284c_52%,#091a34_100%)] p-4 shadow-[0_26px_65px_-24px_rgba(5,17,38,.72)] ring-1 ring-[#f5e6b7]/40 sm:p-6">{backdrop?.imageUrl&&<div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]"><img src={backdrop.imageUrl} alt="" className="h-full w-full object-cover" style={{opacity:0.48}}/><div className="absolute inset-0 bg-gradient-to-r from-[#07172f]/55 via-[#10284c]/35 to-[#091a34]/50"/></div>}<div aria-hidden="true" className="government-premium-art"/>
  <div data-government-reveal className="government-reveal relative z-10 mx-auto max-w-4xl text-center">
   <span className="inline-flex items-center gap-2 rounded-full border border-[#d8bd72]/60 bg-[#0b1d38] px-4 py-1.5 text-[10px] font-black tracking-[.18em] text-[#f0d88e]"><ShieldCheck size={13}/> {isHindi?'भारत की प्रमुख सरकारी सेवाएँ':'GOVERNMENT SERVICES · INDIA'}</span>
   <h2 data-visual-editor-key="homepage.heading.government-services" className="mt-4 text-2xl font-black tracking-tight text-white sm:text-3xl">{isHindi?(media['homepage.section-headings']?.governmentServices?.hindiTitle||'सरकारी सेवाएँ और योजनाएँ — एक ही जगह'):(media['homepage.section-headings']?.governmentServices?.title||'Government Services & Schemes — All in One Place')}</h2>
   <p className="mx-auto mt-3 max-w-3xl text-sm leading-6 text-[#c6d3e7]">{isHindi?'आधार, PAN, ड्राइविंग लाइसेंस, राशन कार्ड, आयुष्मान और राज्यवार प्रमाणपत्र खोजें। पहले सेवा चुनें; सरकारी पात्रता और सत्यापित प्रक्रिया के अनुसार आगे बढ़ें।':'Find Aadhaar, PAN, Driving Licence, Ration Card, Ayushman and state-wise certificates. Choose a service first; continue through a verified official route and eligibility check.'}</p>
  </div>
  <div data-government-reveal className="government-reveal government-video-track relative z-10 mx-auto mt-8 grid max-w-5xl grid-cols-1 items-center gap-4 sm:grid-cols-3">
   {VIDEO_SLOTS.map((slot,i)=>{const item=videos.find((v:any)=>v.id===slot.id);return <article key={slot.id} className="group mx-auto w-full max-w-[220px] overflow-hidden rounded-2xl border border-[#d8bd72]/50 bg-[#0b1d38] shadow-[0_14px_34px_rgba(15,23,42,.12)] transition duration-500 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(15,23,42,.18)]">
    <div className="relative aspect-[9/16] w-full overflow-hidden bg-gradient-to-br from-[#102b50] via-[#142744] to-[#421b32]">
     {item?.enabled!==false&&item?.videoUrl&&/\\.(mp4|webm)(\\?|$)/i.test(item.videoUrl)?<video src={item.videoUrl} controls playsInline preload="metadata" poster={item.imageUrl||undefined} className="h-full w-full object-cover"/>:item?.enabled!==false&&item?.videoUrl&&getGovernmentVideoEmbed(item.videoUrl)?<iframe src={getGovernmentVideoEmbed(item.videoUrl)||undefined} title={item.title||slot.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy" className="h-full w-full border-0"/>:item?.enabled!==false&&item?.imageUrl?<img src={item.imageUrl} alt={item.title||slot.title} className="h-full w-full object-cover"/>:<div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-5 text-center text-white"><div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#f0d88e]/60 bg-white/10 text-[#f0d88e]"><PlayCircle size={30}/></div><span className="text-[10px] font-black tracking-[.2em] text-[#f0d88e]">VIDEO {i+1} · COMING SOON</span><strong className="text-lg font-extrabold">{isHindi?slot.hindi:slot.title}</strong></div>}
     <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07172f] to-transparent p-3"><p className="text-xs font-bold text-white">{isHindi?(item?.hindiTitle||slot.hindi):(item?.title||slot.title)}</p><p className="mt-1 text-[10px] text-slate-200">{isHindi?slot.captionHi:slot.captionEn}</p></div>
    </div>
   </article>})}
  </div>
  <div data-government-reveal className="government-reveal relative z-40 mx-auto mt-9 max-w-6xl rounded-[22px] border border-[#d8bd72]/55 bg-[#07172f]/80 p-4 shadow-[0_18px_44px_rgba(0,0,0,.24)] backdrop-blur-sm sm:p-6">
   {media['quick-government.find-service.background']?.imageUrl&&<div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px]"><img src={media['quick-government.find-service.background'].imageUrl} alt="" className="h-full w-full object-cover" style={{opacity:(media['quick-government.find-service.background'].imageOpacity??18)/100,transform:'scale('+(media['quick-government.find-service.background'].imageScale??100)/100+')'}}/><div className="absolute inset-0 bg-gradient-to-r from-[#07172f]/65 via-[#10284c]/48 to-[#091a34]/65"/></div>}
   <span id="expanded-government-services" className="sr-only" />
   <div className="relative z-40">
    <div className="government-panel-kicker relative z-30 mb-1 flex flex-wrap items-center justify-between gap-3 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#e7c978]"><div className="flex flex-wrap items-center gap-x-3 gap-y-1"><span className="government-quick-badge rounded-full border border-[#d9a45b]/70 bg-gradient-to-r from-[#7f1934] via-[#9e233e] to-[#74172f] px-2.5 py-1 text-[9px] text-white">{isHindi?'त्वरित सरकारी सेवा':'QUICK GOVERNMENT SERVICES'}</span><span>{isHindi?'सुरक्षित सेवाएँ':'SECURE SERVICES'}</span></div><div className="flex flex-wrap items-center gap-2 normal-case tracking-normal">{(activeGroup==='state'||activeGroup==='ration')&&<div className="flex items-center gap-2"><label htmlFor="government-state-filter" className="text-[11px] font-bold text-[#f0d88e]">{isHindi?'राज्य / UT':'State / UT'}:</label><select id="government-state-filter" value={state} onChange={e=>{setState(e.target.value);setSearch('');setSelected(null);setShowResults(true)}} className="min-h-9 max-w-[190px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900">{STATES.map(s=><option key={s} value={s}>{s}</option>)}</select></div>}<a href="/digital-seva?restore=1" onClick={e=>{if(!onRestore)return;e.preventDefault();onRestore()}} className="inline-flex items-center gap-2 rounded-xl border border-[#e1c777] bg-gradient-to-r from-[#8f1d35] via-[#a92742] to-[#c34a60] px-3 py-2 text-[11px] font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 hover:brightness-110"><span aria-hidden="true" className="government-restore-spin">↻</span>{isHindi?'Restore / Resume Form':'Restore / Resume Form'}</a></div></div>
    <h3 data-visual-editor-key="homepage.heading.find-service" className="mt-2 text-xl font-black text-white sm:text-2xl"><span className="government-finder-heading-motion">{isHindi?(media['homepage.section-headings']?.findService?.hindiTitle||'अपनी सरकारी सेवा खोजें'):(media['homepage.section-headings']?.findService?.title||'Find Your Government Service')}</span></h3>
    <p className="mt-1 text-xs text-[#c6d3e7]">{isHindi?'श्रेणी चुनें या सेवा का नाम लिखें।':'Choose a category or search by service name.'}</p>
    <div className="relative z-40 -mt-1 flex flex-nowrap gap-2 overflow-x-auto overflow-y-hidden pt-2 pb-3" role="group" aria-label="Government service categories">{TABS.map(tab=>{const Icon=tab.icon;const activeColors:Record<Group,string>={all:'bg-gradient-to-r from-[#d8bd72] to-[#f1dda0] text-[#10264d] shadow-md',aadhaar:'bg-gradient-to-r from-[#16877e] to-[#0d625e] text-white shadow-md',pan:'bg-gradient-to-r from-[#8f1d35] via-[#b52b45] to-[#d05a6e] text-white shadow-md',driving:'bg-gradient-to-r from-[#245a9b] to-[#397cc0] text-white shadow-md',ration:'bg-gradient-to-r from-[#a66a16] to-[#d2a84c] text-white shadow-md',state:'bg-gradient-to-r from-[#5b4a9b] to-[#8270c7] text-white shadow-md',ayushman:'bg-gradient-to-r from-[#b58a24] to-[#e4c65f] text-[#172b4b] shadow-md',schemes:'bg-gradient-to-r from-[#28764f] to-[#42a477] text-white shadow-md',more:'bg-gradient-to-r from-[#475569] to-[#64748b] text-white shadow-md'};const idleColors:Record<Group,string>={all:'border-[#d8bd72]/65 bg-[#d8bd72]/[.13] text-[#f5df9d]',aadhaar:'border-teal-300/55 bg-teal-400/[.13] text-[#a7f3e8]',pan:'border-rose-300/55 bg-rose-400/[.13] text-[#fecdd3]',driving:'border-sky-300/55 bg-sky-400/[.13] text-[#bfdbfe]',ration:'border-amber-300/55 bg-amber-400/[.13] text-[#fde68a]',state:'border-violet-300/55 bg-violet-400/[.13] text-[#ddd6fe]',ayushman:'border-yellow-200/60 bg-yellow-300/[.13] text-[#fef08a]',schemes:'border-emerald-300/55 bg-emerald-400/[.13] text-[#a7f3d0]',more:'border-slate-300/55 bg-slate-300/[.13] text-[#e2e8f0]'};return <button key={tab.id} type="button" onClick={()=>selectTab(tab.id)} className={['government-category government-category-'+tab.id,'relative z-10 inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-extrabold transition duration-300 focus-visible:z-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80',activeGroup===tab.id?activeColors[tab.id]:idleColors[tab.id]].join(' ')}><span className={["government-category-icon","government-category-icon-"+tab.id].join(" ")} aria-hidden="true"><Icon size={14} strokeWidth={2.2}/></span><span className="government-category-label">{isHindi?tab.hindi:tab.label}</span></button>})}</div>
    <div ref={searchAreaRef} className="relative z-[90] mt-3 w-full max-w-xl">
     <div className="relative"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input value={search} onFocus={()=>setShowResults(true)} onChange={e=>{setSearch(e.target.value);setSelected(null);setShowResults(true)}} placeholder={searchPlaceholder || (isHindi?'सेवा खोजें':'Search Aadhaar')} className="h-11 w-full rounded-xl border border-[#cbd7ea] bg-white/95 pl-10 pr-4 text-sm text-[#183153] shadow-[inset_0_1px_3px_rgba(16,38,77,.06)] outline-none transition focus:border-[#9b2941] focus:ring-4 focus:ring-[#f8e5e9]"/></div>
     <div className={['absolute left-0 right-0 top-[calc(100%+8px)] z-[70] w-full overflow-x-hidden overflow-y-auto overscroll-y-contain touch-pan-y rounded-xl border border-slate-200 bg-white p-2 shadow-2xl origin-top transition-[max-height,opacity,transform,visibility] duration-300 ease-[cubic-bezier(.2,.75,.25,1)]',showResults?'visible opacity-100 translate-y-0':'invisible pointer-events-none opacity-0 -translate-y-1 border-transparent p-0 shadow-none'].join(' ')} style={{maxHeight:showResults?'min(65vh, 22rem)':0,overflowY:showResults?'auto':'hidden',overscrollBehaviorY:'contain',WebkitOverflowScrolling:'touch',touchAction:'pan-y'}} role="listbox" aria-label={isHindi?'सेवा सुझाव':'Service suggestions'} aria-hidden={!showResults}>
      {results.length?results.map(service=><button key={service.id} type="button" tabIndex={showResults?0:-1} onClick={()=>{setShowResults(false);setSearch(isHindi?service.hindi:service.title);setSelected(service)}} className={["flex w-full items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition focus:outline-none",selected?.id===service.id?"bg-amber-100 ring-1 ring-inset ring-amber-300":"hover:bg-amber-50 focus:bg-amber-50"].join(" ")}><span className="min-w-0"><strong className="block text-sm font-bold text-slate-800">{isHindi?service.hindi:service.title}</strong><span className="mt-0.5 block text-[10px] text-slate-500">{service.state||TABS.find(t=>t.id===service.group)?.label}{service.pending?' · '+(isHindi?'पुष्टि बाकी':'Verification pending'):''}</span></span><ArrowRight size={15} className="mt-1 shrink-0 text-amber-700"/></button>):<p className="px-3 py-4 text-center text-xs text-slate-500">{isHindi?'कोई मिलती-जुलती सेवा नहीं मिली।':'No matching service found.'}</p>}
     </div>
    </div>

    {selected&&<div tabIndex={-1} aria-live="polite" className="relative z-10 mt-4 rounded-2xl border border-[#d8bd72]/60 bg-[#061329]/90 p-4"><p className="text-sm font-black text-white">{isHindi?selected.hindi:selected.title}</p><p className="government-readable-text mt-2 text-xs leading-6">{selected.note|| (selected.serviceId?(isHindi?'मौजूदा Tanshu Online सेवा-फॉर्म के माध्यम से आगे बढ़ें।':'Continue through the existing Tanshu Online service form.'):(isHindi?'आधिकारिक पोर्टल पर पात्रता और उपलब्धता जाँचें।':'Check eligibility and availability on the official portal.'))}</p><p className="mt-3 text-[11px] font-extrabold text-[#f0d88e]">{isHindi?'आवेदन से पहले जरूरी दस्तावेज़':'Documents to prepare before applying'}</p><ul className="government-readable-text mt-2 list-disc space-y-1 pl-5 text-[11px] leading-5">{checklist(selected).map((item,i)=><li key={i}>{item}</li>)}</ul><p className="mt-3 text-[11px] font-extrabold text-[#f0d88e]">{isHindi?'Tanshu Online से आवेदन कैसे करें':'How to apply with Tanshu Online'}</p><p className="government-readable-text mt-1 text-[11px] leading-6">{isHindi?'पहले दस्तावेज़ तैयार करें, फिर नीचे Continue चुनें। मौजूदा Tanshu फॉर्म में जरूरी जानकारी भरें, निर्देशानुसार दस्तावेज़ दें और भुगतान से पहले विवरण जाँचें। जहाँ Tanshu भुगतान सक्षम नहीं है, वहाँ आधिकारिक सरकारी पोर्टल का उपयोग करें।':'Prepare the checklist first, then choose Continue where enabled. Complete the existing Tanshu form, provide the requested documents and review the details before payment. Where Tanshu payment is not enabled, use the official government portal.'}</p><div className="mt-4 flex flex-wrap gap-2">{selected.serviceId&&!selected.pending&&<button type="button" onClick={()=>startService(selected)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#ead18a] bg-gradient-to-r from-[#d8bd72] via-[#f1dda0] to-[#b98a35] px-6 py-3 text-xs font-black text-[#10264d] shadow-lg transition hover:-translate-y-0.5 hover:brightness-105">{isHindi?'आगे बढ़ें':'Continue'}<ArrowRight size={15}/></button>}{selected.action==='center'&&<button type="button" onClick={()=>startService(selected)} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-emerald-300/40 bg-gradient-to-r from-[#155e75] via-[#0f766e] to-[#047857] px-5 py-2.5 text-xs font-black text-white shadow-[0_8px_22px_rgba(5,150,105,.2)] transition hover:-translate-y-0.5 hover:brightness-110">{isHindi?'सेवा केंद्र खोलें':'Open Service Center'}<ArrowRight size={14}/></button>}</div></div>}
   </div>
   <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4"><div className="flex flex-wrap items-center gap-2">{selected?.officialUrl&&(!selected?.serviceId||selected.pending)?<a href={selected.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-emerald-300/70 bg-white px-5 py-3 text-xs font-extrabold text-emerald-800 shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-50">{isHindi?'सरकारी पोर्टल खोलें':'Open Official Portal'}<ExternalLink size={14}/></a>:null}</div><div className="flex items-center gap-2 rounded-2xl border border-[#e4cf91] bg-gradient-to-br from-white to-[#f5f7fc] p-2.5 shadow-[0_10px_28px_rgba(2,12,30,.22)]"><img src={qrImageUrl} alt="TANSHU ONLINE quick government service QR code" width="64" height="64" loading="lazy" referrerPolicy="no-referrer" className="h-16 w-16 rounded-md"/><div className="max-w-[130px]"><strong className="block text-[10px] leading-4 font-extrabold text-[#10264d]">{isHindi?'ग्राहक के लिए QR':'Customer QR'}</strong><a href={qrImageUrl} target="_blank" rel="noreferrer" className="mt-1 block text-[10px] font-extrabold text-[#8f1d35] underline">{isHindi?'QR खोलें / सेव करें':'Open / save QR'}</a><button type="button" onClick={()=>{void navigator.clipboard.writeText(quickEntryUrl).then(()=>setCopyStatus(isHindi?'लिंक कॉपी हुआ':'Link copied')).catch(()=>setCopyStatus(isHindi?'कॉपी नहीं हुआ':'Copy unavailable'))}} className="mt-1 text-[10px] font-bold text-[#334766] underline">{copyStatus||(isHindi?'लिंक कॉपी करें':'Copy link')}</button></div></div></div>

   <p className="government-important-note mt-5 border-t border-white/15 pt-3 text-[10px] leading-5 text-slate-200">{isHindi?'महत्वपूर्ण: सरकारी पोर्टल की पात्रता, दस्तावेज़, शुल्क और उपलब्धता राज्य/सेवा के अनुसार अलग हो सकती है। OTP, पासवर्ड, UPI PIN या पूरा आधार नंबर यहाँ साझा न करें।':'Important: government eligibility, documents, fees and availability vary by service and State/UT. Never share OTPs, passwords, UPI PINs or full Aadhaar numbers here.'}</p>
  </div>
 </div>

   <section id="government-services-guide" className="relative left-1/2 z-20 mt-10 w-screen max-w-none -translate-x-1/2 overflow-hidden border-y border-[#b98b42]/70 bg-[#090b12] px-4 py-7 shadow-[0_22px_60px_rgba(0,0,0,.48)] sm:mt-12 sm:px-6 sm:py-9 lg:px-10" style={{backgroundImage:'radial-gradient(ellipse at 8% 12%,rgba(157,36,54,.25),transparent 34%),radial-gradient(ellipse at 92% 88%,rgba(196,145,42,.18),transparent 38%),repeating-linear-gradient(0deg,transparent 0 35px,rgba(214,177,92,.055) 36px,transparent 37px 72px),repeating-linear-gradient(90deg,transparent 0 35px,rgba(174,54,68,.05) 36px,transparent 37px 72px),linear-gradient(135deg,#090b12 0%,#151019 52%,#090d13 100%)'}} aria-label="Government Services Guide">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-70" style={{backgroundImage:'linear-gradient(135deg,transparent 0 18%,rgba(196,145,42,.12) 18.15%,transparent 18.5% 76%,rgba(157,36,54,.14) 76.2%,transparent 76.6%),linear-gradient(45deg,transparent 0 48%,rgba(255,255,255,.035) 48.1%,transparent 48.4%)'}}/>
    <div className="relative z-10 mx-auto max-w-4xl text-center">
     <span className="inline-flex rounded-full border border-[#d8bd72]/50 bg-[#d8bd72]/10 px-3 py-1 text-[9px] font-black tracking-[.16em] text-[#f0d88e]">{isHindi?'TANSHU ONLINE · सरकारी सेवा गाइड':'TANSHU ONLINE · GOVERNMENT SERVICE GUIDES'}</span>
     <h2 data-visual-editor-key="homepage.heading.government-services-guide" className="mt-3 text-2xl font-black text-white sm:text-3xl">{isHindi?(media['homepage.section-headings']?.governmentServicesGuide?.hindiTitle||'सरकारी सेवा गाइड'):(media['homepage.section-headings']?.governmentServicesGuide?.title||'Government Services Guide')}</h2>
     <p className="mx-auto mt-2 max-w-3xl text-xs leading-6 text-slate-300">{isHindi?'हर सेवा के बारे में जानें—जरूरी दस्तावेज़, आवेदन की तैयारी और Tanshu Online से आवेदन करने के चरण।':'Understand each service before applying: required documents, preparation and the steps to request assistance through Tanshu Online.'}</p>
    </div>
    <div className="relative z-10 mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
     {visibleGuides.map((service,index)=>{
      const content=(media['homepage.government-services-guides']?.items||[]).find((item:any)=>item.id===service.id);
      const poster=media['government-guide:'+service.id]?.imageUrl;
      return <article ref={index===visibleGuideCount-12?guideNextBatchRef:undefined} key={service.id} data-government-guide-reveal className="government-guide-reveal group min-w-0 overflow-hidden rounded-2xl border border-[#b98b42]/35 bg-[#0c0d13]/95 shadow-[0_14px_36px_rgba(0,0,0,.42)] transition duration-500 ease-[cubic-bezier(.2,.75,.25,1)] hover:-translate-y-1 hover:border-[#d8bd72]/80">
       <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-[#182a45] via-[#31203b] to-[#4b2630]">
        {poster?<img src={poster} alt={content?.title||service.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"/>:<div className="flex h-full flex-col items-center justify-center gap-2 p-3 text-center text-[#e8d49a]"><FileText size={24}/><span className="text-[10px] font-bold">{content?.title||service.title}</span><span className="text-[8px] text-slate-300">{isHindi?(content?.hindiTitle||service.hindi):(content?.title||service.title)}</span></div>}
        <span className="absolute bottom-2 left-2 rounded-full border border-white/30 bg-slate-950/80 px-2 py-1 text-[8px] font-bold text-white">{service.state||TABS.find(t=>t.id===service.group)?.label||'Government Service'}</span>
       </div>
       <div className="p-3">
        <h3 className="line-clamp-2 min-h-10 text-xs font-extrabold leading-5 text-white">{isHindi?(content?.hindiTitle||service.hindi):(content?.title||service.title)}</h3>
        <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-5 text-slate-300"><CheckCircle2 size={12} className="mt-1 shrink-0 text-amber-300"/><span className="line-clamp-2">{isHindi?(content?.hindiDescription||service.note||'जरूरी जानकारी, दस्तावेज़ और आवेदन के अगले चरण जानें।'):(content?.description||service.note||'Quick overview of documents, eligibility and the next application steps.')}</span></p>
        <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
         <button type="button" onClick={()=>openGuide(service.id,'about')} className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-cyan-300/45 bg-cyan-400/10 px-1.5 py-2 text-[9px] font-bold text-cyan-100 transition duration-300 hover:border-cyan-200 hover:bg-cyan-300/20 sm:gap-1.5 sm:px-2 sm:text-[10px]"><Info size={13} className="shrink-0"/><span>{isHindi?'About':'About'}</span></button>
         <button type="button" onClick={()=>openGuide(service.id,'full')} className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-rose-300/40 bg-gradient-to-r from-[#8f1745] to-[#bd3457] px-1.5 py-2 text-[9px] font-black text-white shadow-sm transition duration-300 hover:from-[#a51b50] hover:to-[#d13d63] sm:gap-1.5 sm:px-2 sm:text-[10px]"><BookOpen size={13} className="shrink-0"/><span>{isHindi?'Read Guide':'Read Guide'}</span></button>
         {(service.serviceId&&!service.pending)||service.action==='center'?<button type="button" onClick={()=>startService(service)} className="government-apply-cta inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border border-[#f0d88e] bg-gradient-to-r from-[#d8bd72] via-[#f1dda0] to-[#b98a35] px-1.5 py-2 text-[9px] font-black text-[#10264d] shadow-[0_6px_18px_rgba(216,189,114,.22)] transition duration-300 hover:-translate-y-0.5 hover:brightness-110 sm:gap-1.5 sm:px-2 sm:text-[10px]"><span className="government-apply-icon shrink-0"><FileCheck2 size={13}/></span><span>{isHindi?'Apply Now':'Apply Now'}</span></button>:<button type="button" disabled title={isHindi?'इस सेवा के लिए Tanshu Online आवेदन मार्ग की पुष्टि बाकी है':'Tanshu Online application mapping is not verified for this service'} className="inline-flex min-h-10 cursor-not-allowed items-center justify-center gap-1 rounded-lg border border-slate-500/40 bg-slate-700/40 px-1.5 py-2 text-[9px] font-bold text-slate-400 opacity-80 sm:gap-1.5 sm:px-2 sm:text-[10px]"><FileCheck2 size={13} className="shrink-0"/><span>{isHindi?'Apply Now':'Apply Now'}</span></button>}
        </div>
       </div>
      </article>;
     })}
    </div>
{visibleGuideCount<GOVERNMENT_GUIDE_CATALOG.length&&<div className="mt-6 flex flex-col items-center gap-2">
      <p className="text-[10px] text-slate-400">{isHindi?'दिखाई गई सेवाएँ: ':'Showing '}{visibleGuideCount} / {GOVERNMENT_GUIDE_CATALOG.length}</p>
      <button type="button" onClick={()=>setVisibleGuideCount(count=>Math.min(count+12,GOVERNMENT_GUIDE_CATALOG.length))} className="inline-flex items-center gap-2 rounded-full border border-[#d8bd72]/70 bg-gradient-to-r from-[#d8bd72] to-[#f1dda0] px-6 py-3 text-xs font-black text-[#10264d] shadow-lg transition duration-500 hover:-translate-y-0.5 hover:shadow-xl">{isHindi?'और सेवाएँ देखें':'More Government Services'} <ChevronDown size={16}/></button>
     </div>}
     {visibleGuideCount>12&&<div className="mt-3 flex justify-center"><button type="button" onClick={()=>{setVisibleGuideCount(12);document.getElementById('government-services-guide')?.scrollIntoView({behavior:'smooth',block:'start'});}} className="rounded-lg border border-white/20 px-4 py-2 text-[10px] font-bold text-slate-200 hover:border-[#d8bd72]">{isHindi?'कम दिखाएँ':'Show Less'}</button></div>}
     {activeGuide&&(()=>{
       const service=GOVERNMENT_GUIDE_CATALOG.find(item=>item.id===activeGuide);
       if(!service)return null;
       const documentGuideLinks = service.id==='aadhaar-address' ? [{id:'address-update',labelEn:'Document Help · Address',labelHi:'दस्तावेज़ सहायता · पता'}] : service.id==='aadhaar-co' ? [{id:'father-name-update',labelEn:'Father Name Documents',labelHi:'पिता के नाम के दस्तावेज़'},{id:'co-update',labelEn:'C/O & HoF Documents',labelHi:'C/O और HoF दस्तावेज़'}] : [];
       const content=(media['homepage.government-services-guides']?.items||[]).find((item:any)=>item.id===service.id);
       const documents=Array.isArray((content as any)?.[guideIsHindi?'hindiDocuments':'documents'])&&(content as any)[guideIsHindi?'hindiDocuments':'documents'].length?(content as any)[guideIsHindi?'hindiDocuments':'documents']:(guideIsHindi?checklistHindi(service):checklist(service));
       const steps=Array.isArray((content as any)?.[guideIsHindi?'hindiSteps':'steps'])&&(content as any)[guideIsHindi?'hindiSteps':'steps'].length?(content as any)[guideIsHindi?'hindiSteps':'steps']:(guideIsHindi?[
        'सही सेवा चुनें और पात्रता, राज्य/जिला नियम तथा जरूरी दस्तावेज़ जाँचें।',
        'Tanshu Online से आगे तभी बढ़ें जब इस सेवा का भुगतान/आवेदन मार्ग सत्यापित और सक्रिय हो।',
        'मौजूदा Tanshu ग्राहक फॉर्म में जरूरी जानकारी भरें, दिखाई गई शर्तें स्वीकार करें और विवरण जाँचें।',
        'भुगतान केवल मौजूदा सुरक्षित checkout से करें और तभी करें जब चुनी गई सेवा सक्रिय हो।',
        'माँगे गए दस्तावेज़ अपलोड करें और मौजूदा आवेदन/रसीद निर्देशों का पालन करें।'
       ]:[
        'Select the exact service and check eligibility, State / district rules and the required documents.',
        'Choose Continue with Tanshu Online only when this service has a verified Tanshu service mapping.',
        'Complete the existing Tanshu customer form, accept the displayed terms and review the service details.',
        'Complete payment only through the existing checkout when the selected service is enabled.',
        'Upload the requested documents and follow the existing application / receipt instructions.'
       ]);
       return createPortal(<div className={["government-guide-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-[#020817]/85 p-3 backdrop-blur-md sm:p-6",guideModalClosing?"":guideModalEntered?"is-open":""].join(" ")} onMouseDown={event=>{if(event.target===event.currentTarget)closeGuide();}}>
        <section role="dialog" aria-modal="true" aria-labelledby="government-guide-modal-title" className={["government-guide-dialog government-guide-dialog-content relative max-h-[88dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#d8bd72]/70 bg-gradient-to-br from-[#0a1a32] via-[#101e37] to-[#281426] p-4 shadow-[0_28px_90px_rgba(0,0,0,.65)] sm:p-6",guideModalClosing?"":"is-open"].join(" ")}>
         <div className="sticky top-0 z-10 -mx-4 -mt-4 mb-4 flex items-start justify-between gap-3 border-b border-white/15 bg-[#0a1a32]/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:-mt-6 sm:px-6">
          <div className="min-w-0"><p className="text-[9px] font-black tracking-[.14em] text-[#f0d88e]">{activeGuideMode==='about'?(guideIsHindi?'सेवा के बारे में':'ABOUT THIS SERVICE'):(guideIsHindi?'पूरी सेवा गाइड':'FULL SERVICE GUIDE')}</p><h3 id="government-guide-modal-title" className="mt-1 max-w-full whitespace-normal break-words text-base font-black leading-snug text-white sm:text-lg [overflow-wrap:anywhere]">{guideIsHindi?(content?.hindiTitle||service.hindi):(content?.title||service.title)}</h3></div>
          <div className="flex shrink-0 items-center gap-2">
           <div role="group" aria-label="Guide language" className="inline-flex rounded-full border border-white/20 bg-white/5 p-1">
            <button type="button" aria-pressed={guideIsHindi} onClick={()=>setGuideIsHindi(true)} className={['rounded-full px-2.5 py-1.5 text-[10px] font-extrabold transition',guideIsHindi?'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md':'text-slate-300 hover:bg-white/10'].join(' ')}>हिंदी</button>
            <button type="button" aria-pressed={!guideIsHindi} onClick={()=>setGuideIsHindi(false)} className={['rounded-full px-2.5 py-1.5 text-[10px] font-extrabold transition',!guideIsHindi?'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md':'text-slate-300 hover:bg-white/10'].join(' ')}>English</button>
           </div>
           <button type="button" autoFocus onClick={closeGuide} aria-label={guideIsHindi?'बंद करें':'Close guide'} className="shrink-0 rounded-full border border-white/25 p-2 text-white hover:border-[#f0d88e]"><X size={18}/></button>
          </div>
         </div>
         <p className="government-readable-text mt-3 whitespace-pre-line break-words text-xs leading-7 [overflow-wrap:anywhere]">{guideIsHindi?(content?.hindiDescription||guideDescriptionHindi(service)):(content?.description||service.note||'Confirm eligibility and local rules before applying.')}</p>
         {activeGuideMode==='full'&&<>
          <h4 className="mt-5 text-xs font-extrabold text-[#f0d88e]">{guideIsHindi?'जरूरी दस्तावेज़':'Required documents'}</h4>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[11px] leading-5 text-slate-200">{documents.map((item:string,index:number)=><li key={index}>{item}</li>)}</ul>
          <h4 className="mt-5 text-xs font-extrabold text-[#f0d88e]">{guideIsHindi?'Tanshu Online से आवेदन करने के चरण':'How to apply through Tanshu Online'}</h4>
          <ol className="government-readable-text mt-2 list-decimal space-y-1 pl-5 text-[11px] leading-5">{steps.map((item:string,index:number)=><li key={index}>{item}</li>)}</ol>
         </>}
         {service.note&&!guideIsHindi&&<p className="government-readable-text mt-4 text-[10px] leading-6">{service.note}</p>}
         <div className="mt-5 flex flex-wrap gap-2">
          {documentGuideLinks.map(link=><a key={link.id} href={'/document-library?topic='+link.id} className="inline-flex items-center gap-2 rounded-xl border border-amber-200/70 bg-gradient-to-r from-amber-100 to-yellow-200 px-4 py-2.5 text-xs font-black text-[#3b2a0b] shadow-md transition hover:-translate-y-0.5 hover:brightness-105">{guideIsHindi?link.labelHi:link.labelEn} <ArrowRight size={14}/></a>)}
          {activeGuideMode==='about'&&<button type="button" onClick={()=>setActiveGuideMode('full')} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#d8bd72] to-[#f1dda0] px-4 py-2.5 text-xs font-black text-[#10264d]">{guideIsHindi?'पूरी गाइड पढ़ें':'Read Full Guide'} <ArrowRight size={14} className="government-arrow-motion"/></button>}
          {service.serviceId&&!service.pending&&<button type="button" onClick={()=>startService(service)} className="government-apply-cta inline-flex items-center gap-2 rounded-xl border border-cyan-200/70 bg-gradient-to-r from-[#123c58] via-[#08717a] to-[#087b58] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_10px_30px_rgba(6,182,212,.24),inset_0_1px_0_rgba(255,255,255,.18)] ring-1 ring-emerald-200/20 transition hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_14px_34px_rgba(6,182,212,.34)]">{guideIsHindi?'Tanshu Online से आवेदन करें':'Apply Through Tanshu Online'} <ArrowRight size={14}/></button>}
          {service.officialUrl&&<a href={service.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/70 bg-white px-4 py-2.5 text-xs font-extrabold text-emerald-800 shadow-[0_6px_18px_rgba(16,185,129,.12)] transition hover:-translate-y-0.5 hover:bg-emerald-50">{guideIsHindi?'सरकारी पोर्टल देखें':'View Official Portal'} <ExternalLink size={14}/></a>}
          {(!service.serviceId||service.pending)&&<span className="self-center text-[10px] text-amber-200">{guideIsHindi?'Tanshu आवेदन सुविधा की पुष्टि बाकी है; गलत भुगतान नहीं खुलेगा।':'Tanshu application mapping is not verified yet; payment remains unavailable.'}</span>}
         </div>
        </section>
       </div>,document.body);
     })()}
   </section>

 </section>;
}

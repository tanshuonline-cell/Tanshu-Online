// Server-only Premium Guide content. Do not import this module from browser code.
export type Bi = [string, string];
export type CaseInfo = { title: Bi; intro: Bi; home: Bi[]; centre: Bi[]; verify: Bi[]; docs: Bi[]; sample: [string,string,string]; note: Bi };


export type BirthRegion = { name: string; kind: 'State' | 'UT'; portal: string; portalLabel: string; note: string; forms?: string; formsLabel?: string; extraForms?: { url: string; label: string }[] };
export const centralCrs = 'https://dc.crsorgi.gov.in/crs/ReportEvent/ReportBirth';
export const birthRegistrationDirectory: BirthRegion[] = [
  {name:'Andhra Pradesh',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Andhra Pradesh',note:'Central CRS की सूची में Andhra Pradesh शामिल है। जन्म-स्थान के Registrar से विलंबित पंजीकरण/NABC की स्थानीय प्रक्रिया की पुष्टि करें।'},
  {name:'Arunachal Pradesh',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Arunachal Pradesh',note:'Central CRS उपलब्ध है; जिले/स्थानीय Registrar से दस्तावेज़ और विलंबित पंजीकरण की पुष्टि करें।'},
  {name:'Assam',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Assam',note:'Central CRS उपलब्ध है; जन्म-स्थान के Registrar/जिला Registrar से स्थानीय आवश्यकताएँ पूछें।'},
  {name:'Bihar',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Bihar',note:'Central CRS पर Bihar के लिए ऑनलाइन जन्म/मृत्यु पंजीकरण उपलब्ध है। पुराने रिकॉर्ड की खोज, NABC और विलंबित पंजीकरण के लिए जन्म-स्थान के Registrar/RTPS कार्यालय से लागू प्रक्रिया और वर्तमान checklist की पुष्टि करें।',forms:'https://serviceonline.bihar.gov.in/viewServiceApplicationForm.do?backButtonUrl=&serviceId=11570001&state=10&tempId=4038&templStatus=243',formsLabel:'Bihar ServicePlus – Birth Registration / Delayed Registration application',extraForms:[{url:'https://des.bihar.gov.in/old/CRS/forms/Forms%20in%20English.pdf#page=18',label:'Bihar Form No. 10 – Non-Availability Certificate (NABC)'},{url:'https://des.bihar.gov.in/old/CRS/forms/Forms%20in%20English.pdf#page=1',label:'Bihar Form No. 1 – Birth Report'}]},
  {name:'Chhattisgarh',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Chhattisgarh',note:'Central CRS उपलब्ध है; जिले के Registrar से स्थानीय दस्तावेज़ और delayed registration route की पुष्टि करें।'},
  {name:'Goa',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Goa',note:'Central CRS उपलब्ध है; जन्म-स्थान के स्थानीय Registrar से आगे की प्रक्रिया की पुष्टि करें।'},
  {name:'Gujarat',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Gujarat',note:'Central CRS उपलब्ध है; जन्म-स्थान के Registrar/स्थानीय निकाय से NABC और delayed registration की प्रक्रिया पूछें।'},
  {name:'Haryana',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Haryana',note:'Central CRS उपलब्ध है; जिला/स्थानीय Registrar से लागू State Rules और दस्तावेज़ों की पुष्टि करें।'},
  {name:'Himachal Pradesh',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Himachal Pradesh',note:'Central CRS उपलब्ध है; संबंधित स्थानीय Registrar से आवश्यक दस्तावेज़ों की पुष्टि करें।'},
  {name:'Jharkhand',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Jharkhand',note:'Central CRS उपलब्ध है; जन्म-स्थान के Registrar से NABC/विलंबित पंजीकरण का स्थानीय रास्ता पूछें।'},
  {name:'Karnataka',kind:'State',portal:'https://ejanma.karnataka.gov.in/',portalLabel:'Karnataka e-JanMa – Chief Registrar of Births and Deaths',note:'e-JanMa Karnataka का आधिकारिक civil-registration portal है। ग्रामीण/शहरी क्षेत्र और जन्म के वर्ष के अनुसार संबंधित Registrar/Nadakacheri/स्थानीय निकाय से संपर्क करें।'},
  {name:'Kerala',kind:'State',portal:'https://lsgd.kerala.gov.in/en/birth-registration/',portalLabel:'Kerala LSGD – Birth Registration',note:'Kerala LSGD के निर्देशों के अनुसार संबंधित स्थानीय निकाय/Registrar से प्रक्रिया और उपलब्ध ऑनलाइन सेवा की पुष्टि करें।'},
  {name:'Madhya Pradesh',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Madhya Pradesh',note:'Central CRS उपलब्ध है; स्थानीय Registrar से पुराने रिकॉर्ड की खोज, NABC और delayed registration की प्रक्रिया की पुष्टि करें।'},
  {name:'Maharashtra',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Maharashtra',note:'Central CRS उपलब्ध है; जन्म-स्थान के स्थानीय Registrar/नगर निकाय से लागू प्रक्रिया की पुष्टि करें।'},
  {name:'Manipur',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Manipur',note:'Central CRS उपलब्ध है; संबंधित जिला/स्थानीय Registrar से दस्तावेज़ और प्रक्रिया की पुष्टि करें।'},
  {name:'Meghalaya',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Meghalaya',note:'Central CRS उपलब्ध है; संबंधित Registrar से स्थानीय नियमों और आवश्यक दस्तावेज़ों की पुष्टि करें।'},
  {name:'Mizoram',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Mizoram',note:'Central CRS उपलब्ध है; जन्म-स्थान के Registrar से आगे की प्रक्रिया की पुष्टि करें।'},
  {name:'Nagaland',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Nagaland',note:'Central CRS उपलब्ध है। राज्य ने 1 जून 2026 से ऑनलाइन पंजीकरण प्रणाली अपनाने की सूचना दी है; अपने जिले के Registrar से पुराने/विलंबित मामलों की प्रक्रिया पूछें।'},
  {name:'Odisha',kind:'State',portal:'https://www.birthdeath.odisha.gov.in/',portalLabel:'Odisha Birth & Death Registration Portal',note:'Odisha का आधिकारिक पोर्टल New Registration, citizen services और प्रमाणपत्र सेवाएँ देता है। NABC/विलंबित पंजीकरण के लिए स्थानीय Registrar की निर्देशित प्रक्रिया देखें।'},
  {name:'Punjab',kind:'State',portal:'https://digi.punjab.gov.in/',portalLabel:'Punjab DiGi – Government services',forms:'https://punjab.gov.in/forms/',formsLabel:'Punjab official Health Department forms – birth, delayed registration and NABC',extraForms:[{url:'https://punjab.gov.in/wp-content/uploads/2025/05/Delayed-registration-of-Birth-Late-Entry-v-3.0.pdf',label:'Punjab – Delayed Registration (Late Entry) of Birth form'}],note:'Punjab का DiGi Punjab सरकारी सेवा पोर्टल है। राज्य की आधिकारिक forms directory में Birth Registration, Delayed Registration (Late Entry) of Birth और Birth/Non-Availability Certificate की सेवाएँ सूचीबद्ध हैं। आवेदन से पहले चुने गए ग्रामीण/शहरी क्षेत्र और जन्म-स्थान के Registrar से वर्तमान checklist और लागू form की पुष्टि करें। पुराने PDF में छपी fee/timeline को वर्तमान दर न मानें; लागू शुल्क और नियम Registrar से जाँचें।'},
  {name:'Rajasthan',kind:'State',portal:'https://pehchan.rajasthan.gov.in/',portalLabel:'Rajasthan Pehchan – Civil Registration System',note:'Pehchan Rajasthan का एकीकृत civil-registration portal है। नागरिक आवेदन, पुराने रिकॉर्ड और delayed registration के लिए पोर्टल/स्थानीय Registrar के निर्देश देखें।'},
  {name:'Sikkim',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Sikkim',note:'Central CRS उपलब्ध है; जन्म-स्थान के Registrar से राज्य/स्थानीय आवश्यकताओं की पुष्टि करें।'},
  {name:'Tamil Nadu',kind:'State',portal:'https://www.crstn.org/',portalLabel:'Tamil Nadu Civil Registration System',note:'Tamil Nadu का आधिकारिक CRS portal उपयोग करें; स्थानीय Registrar से NABC और delayed registration की वर्तमान प्रक्रिया की पुष्टि करें।'},
  {name:'Telangana',kind:'State',portal:'https://ubd.telangana.gov.in/',portalLabel:'Telangana Unified Birth & Death Registration (UBD)',note:'Telangana UBD प्रणाली के साथ शहरी स्थानीय निकाय/MeeSeva मार्ग भी लागू हो सकता है। जन्म-स्थान के jurisdiction के अनुसार सेवा चुनें; GHMC और अन्य नगर/ग्रामीण क्षेत्र के रास्ते अलग हो सकते हैं।'},
  {name:'Tripura',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Tripura',note:'Central CRS उपलब्ध है; स्थानीय Registrar से आवश्यक दस्तावेज़ों की पुष्टि करें।'},
  {name:'Uttar Pradesh',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Uttar Pradesh',note:'Central CRS उपलब्ध है; जन्म-स्थान के नगर निकाय/ग्राम पंचायत Registrar और जिला Registrar से NABC/विलंबित पंजीकरण की स्थानीय checklist लें।'},
  {name:'Uttarakhand',kind:'State',portal:centralCrs,portalLabel:'Central CRS – Uttarakhand',note:'Central CRS उपलब्ध है; स्थानीय Registrar से राज्य/जिला प्रक्रिया की पुष्टि करें।'},
  {name:'West Bengal',kind:'State',portal:'https://janma-mrityutathya.wb.gov.in/',portalLabel:'West Bengal Janma-Mrityu Tathya',note:'यह राज्य पोर्टल New Registration, Delayed Birth Registration, correction और Forms उपलब्ध कराता है। लागू फॉर्म और स्थानीय Registrar की checklist पोर्टल पर देखें।'},
  {name:'Andaman and Nicobar Islands',kind:'UT',portal:centralCrs,portalLabel:'Central CRS – Andaman and Nicobar Islands',note:'Central CRS उपलब्ध है; संबंधित island/local Registrar से प्रक्रिया की पुष्टि करें।'},
  {name:'Chandigarh',kind:'UT',portal:centralCrs,portalLabel:'Central CRS – Chandigarh',note:'Central CRS उपलब्ध है; जन्म-स्थान के Registrar/नगर प्रशासन से दस्तावेज़ों की पुष्टि करें।'},
  {name:'Dadra and Nagar Haveli and Daman and Diu',kind:'UT',portal:centralCrs,portalLabel:'Central CRS – Dadra and Nagar Haveli and Daman and Diu',note:'Central CRS उपलब्ध है; संबंधित क्षेत्र के स्थानीय Registrar से प्रक्रिया की पुष्टि करें।'},
  {name:'Delhi (NCT)',kind:'UT',portal:'https://revenue.delhi.gov.in/revenue/issue-orders-delayed-registration-birthdeath',portalLabel:'Delhi Revenue – Delayed Birth/Death Registration guidance',note:'Delhi में jurisdiction के अनुसार MCD, NDMC या Delhi Cantonment Board पंजीकरण/प्रमाणपत्र संभालते हैं। विलंबित पंजीकरण के लिए Delhi Revenue/SDM की प्रक्रिया देखें; केवल Delhi Cantonment के लिए Central CRS सूची लागू है।'},
  {name:'Jammu and Kashmir',kind:'UT',portal:centralCrs,portalLabel:'Central CRS – Jammu and Kashmir',note:'Central CRS उपलब्ध है; जन्म-स्थान के स्थानीय Registrar और जिला प्रशासन से आवश्यकताओं की पुष्टि करें।'},
  {name:'Ladakh',kind:'UT',portal:centralCrs,portalLabel:'Central CRS – Ladakh',note:'Central CRS उपलब्ध है; संबंधित क्षेत्र के Registrar/जिला प्रशासन से प्रक्रिया की पुष्टि करें।'},
  {name:'Lakshadweep',kind:'UT',portal:centralCrs,portalLabel:'Central CRS – Lakshadweep',note:'Central CRS उपलब्ध है; संबंधित island के Registrar से आवश्यक दस्तावेज़ों की पुष्टि करें।'},
  {name:'Puducherry',kind:'UT',portal:centralCrs,portalLabel:'Central CRS – Puducherry',note:'Central CRS उपलब्ध है; संबंधित Commune Panchayat/Municipality Registrar से स्थानीय प्रक्रिया की पुष्टि करें।'}
];

export const officialLinks = [
  { label: 'UIDAI – Aadhaar enrolment and update FAQs', url: 'https://uidai.gov.in/hi/enrolment-and-update' },
  { label: 'UIDAI – DOB update SOP dated 24 Dec 2025 + corrigendum dated 28 Sep 2026 (PDF)', url: 'https://backend.uidai.gov.in/get/files/media/document/2026-09/SOP_for_DOB_update.pdf' },
  { label: 'UIDAI – List of acceptable documents (List IV for updates)', url: 'https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf' },
  { label: 'UIDAI – Aadhaar update process', url: 'https://uidai.gov.in/en/updating-data-on-aadhaar' },
  { label: 'Book a free UIDAI appointment', url: 'https://bookappointment.uidai.gov.in/' },
  { label: 'Find an Aadhaar centre – Bhuvan locator', url: 'https://bhuvan-app3.nrsc.gov.in/aadhaar/' },
  { label: 'myAadhaar – official portal and status services', url: 'https://myaadhaar.uidai.gov.in/' },
  { label: 'UIDAI – Aadhaar Seva Kendra and current charges', url: 'https://www.uidai.gov.in/en/aadhaar-seva-kendra' },
  { label: 'UIDAI – Contact and grievance support', url: 'https://uidai.gov.in/en/contact-support.html' },
];

export const caseGuidance: CaseInfo[] = [
  {
    title:['पहली बार: DOB Declared / Approximate है','First update: DOB is Declared / Approximate'],
    intro:['अगर enrolment के समय आपने DOB बिना प्रमाण बताई थी (Declared), या केवल उम्र बताई गई थी और सिस्टम ने साल निकाला था (Approximate), तो पहली बार सही DOB को प्रमाण के आधार पर Verified कराने का रास्ता अलग है।','If DOB was entered without documentary proof (Declared), or only age was provided and the system calculated a year (Approximate), the first evidence-backed update follows this route.'],
    home:[['पहले पता करें कि Aadhaar में DOB “Declared”, “Approximate” या “Verified” है। अपडेट के समय enrolment client में UIDAI यह स्थिति दिखा सकता है।','First identify whether Aadhaar records the DOB as Declared, Approximate or Verified. UIDAI may display this status in the enrolment client during the update.'],['यदि DOB Declared/Approximate है, तो 18 वर्ष या उससे अधिक आयु के निवासी List IV में दिए गए स्वीकार्य PDB दस्तावेज़ों में से कोई दे सकते हैं।','If DOB is Declared/Approximate, a resident aged 18 or above may use an acceptable Proof of Date of Birth (PDB) document from List IV.'],['भारत के 18 वर्ष से कम आयु के निवासी के लिए Birth Certificate अनिवार्य है। NRI नाबालिग के लिए UIDAI सूची Birth Certificate या Indian Passport की अनुमति देती है; अपने केस की पुष्टि करें।','For an Indian resident below 18, a Birth Certificate is mandatory. For an NRI minor, UIDAI’s list allows a Birth Certificate or Indian Passport; confirm the exact case.'],['यदि enrolment में Birth Certificate PDB या PoR के रूप में पहले दिया था, तो रिकॉर्ड को Verified माना जा सकता है; फिर corrected certificate वाला नियम लागू होगा।','If a Birth Certificate was already submitted at enrolment as PDB or PoR, UIDAI may treat the record as Verified; the corrected-certificate route then applies.']],
    centre:[['मूल स्वीकार्य PDB दस्तावेज़ लेकर Aadhaar Enrolment/Update Centre जाएँ। DOB ऑनलाइन myAadhaar से अपडेट नहीं होती।','Visit an Aadhaar Enrolment/Update Centre with the original acceptable PDB document. DOB cannot currently be updated online through myAadhaar.'],['ऑपरेटर से DOB status और पहले जमा किए गए दस्तावेज़ की स्थिति जाँचने को कहें।','Ask the operator to check the DOB status and whether a document was previously submitted.'],['सबमिट करने से पहले दिन, महीना और साल स्क्रीन पर ध्यान से जाँचें।','Carefully verify the day, month and year on screen before submission.']],
    verify:[['रसीद और URN सुरक्षित रखें। UIDAI दस्तावेज़ और रिकॉर्ड की जाँच के बाद निर्णय करेगा।','Keep the acknowledgement and URN. UIDAI decides after checking the document and record.'],['यदि अनुरोध रिजेक्ट हो, तो rejection reason पढ़ें; केवल दूसरी बार नया आवेदन न डालें।','If rejected, read the rejection reason; do not simply file another request.']],
    docs:[['18+ निवासी: UIDAI List IV में PDB के रूप में टिक किए गए वर्तमान और सत्यापन योग्य दस्तावेज़।','Resident aged 18+: current, verifiable documents ticked as PDB in UIDAI List IV.'],['18 वर्ष से कम निवासी: Birth Certificate। NRI नाबालिग: Birth Certificate या Indian Passport, जैसा UIDAI सूची में लागू है।','Resident below 18: Birth Certificate. NRI minor: Birth Certificate or Indian Passport, as permitted in UIDAI’s list.'],['पुरानी enrolment/update slip या उपलब्ध PDB की कॉपी, ताकि पहले जमा दस्तावेज़ की स्थिति जाँची जा सके।','Earlier enrolment/update slip or a copy of the PDB, if available, so the earlier document can be checked.']],
    sample:['Aadhaar: केवल जन्म-वर्ष / पुरानी गलत तारीख','Correct date on accepted PDB','पहली बार प्रमाण के आधार पर सुधार'],
    note:['केवल साल दिखने का अर्थ यह हो सकता है कि DOB Verified नहीं है; लेकिन पहले जमा Birth Certificate का रिकॉर्ड हो तो अलग नियम लागू हो सकता है।','A year-only display may indicate an unverified DOB, but an earlier Birth Certificate submission can change the applicable route.']
  },
  {
    title:['पहली बार: पहले Birth Certificate दिया था','First update: Birth Certificate was already submitted'],
    intro:['यदि Aadhaar में DOB Verified है और enrolment/update के समय Birth Certificate दिया गया था, तो सामान्यतः DOB बदलने की जरूरत नहीं मानी जाती। Birth Certificate में ही वास्तविक गलती सुधरी हो, तभी विशेष शर्तों के साथ अनुरोध हो सकता है।','If DOB is Verified and a Birth Certificate was submitted at enrolment/update, UIDAI normally expects no further change. A request may be considered only where the Birth Certificate itself has been corrected, subject to strict conditions.'],
    home:[['जन्म प्रमाण-पत्र को जारी करने वाले उसी Registrar से पहले सही कराएँ।','First get the Birth Certificate corrected by the same Registrar who issued it.'],['सुधारा हुआ Birth Certificate पुराने प्रमाण-पत्र के उसी Birth Registration Number (BRN) के साथ होना चाहिए।','The corrected Birth Certificate must carry the same Birth Registration Number (BRN) as the earlier certificate.'],['UIDAI SOP के Annexure I (वयस्क) या Annexure IA (बच्चे) का affidavit भी लागू है।','The affidavit in Annexure I (adult) or Annexure IA (child) of the UIDAI SOP also applies.']],
    centre:[['सुधारा हुआ मूल Birth Certificate और लागू affidavit लेकर अधिकृत केंद्र जाएँ।','Visit an authorised centre with the corrected original Birth Certificate and the applicable affidavit.'],['Registrar और BRN पुराने प्रमाण-पत्र से मिलवाएँ; अलग BRN या अलग Registrar वाला प्रमाण इस route में स्वीकार्य नहीं है।','Match the Registrar and BRN with the earlier certificate; a different BRN or Registrar is not acceptable under this route.'],['DOB स्क्रीन पर देखकर ही अनुरोध सबमिट कराएँ और URN लें।','Check the DOB on screen before submission and collect the URN.']],
    verify:[['UIDAI पहले से जमा Birth Certificate और नए corrected certificate का मिलान कर सकता है।','UIDAI may compare the previously submitted Birth Certificate with the corrected certificate.'],['अलग BRN, अलग Registrar या कोई दूसरा दस्तावेज़ देने पर अनुरोध reject हो सकता है।','A different BRN, different Registrar or another document may lead to rejection.']],
    docs:[['उसी Registrar द्वारा जारी corrected Birth Certificate, same BRN के साथ।','Corrected Birth Certificate issued by the same Registrar, with the same BRN.'],['Annexure I (adult) या Annexure IA (child) affidavit: कम-से-कम ₹10 के non-judicial stamp paper पर, निर्धारित Magistrate/Notary attestation के अनुसार; इसमें आगे DOB update न कराने का undertaking भी है।','Annexure I (adult) or Annexure IA (child) affidavit: on non-judicial stamp paper of at least ₹10, attested as prescribed before a Magistrate/Notary; it includes an undertaking not to seek another DOB update.'],['पहले जमा Birth Certificate की उपलब्ध प्रति/रसीद।','Available copy/acknowledgement of the earlier Birth Certificate submission.']],
    sample:['पहले दिया: Birth Certificate BRN 12345','अब: Corrected Birth Certificate BRN 12345','उसी Registrar से जारी होना जरूरी'],
    note:['पहले Birth Certificate दिया था तो नया BRN बनवाकर या दूसरे Registrar से नया प्रमाण लेकर इस नियम को bypass नहीं किया जा सकता।','If a Birth Certificate was submitted earlier, a new BRN or a certificate from another Registrar cannot be used to bypass this rule.']
  },
  {
    title:['पहली बार: Verified DOB, लेकिन पहले का प्रमाण Birth Certificate नहीं','First update: Verified DOB based on a non-birth-certificate proof'],
    intro:['यदि UIDAI रिकॉर्ड में DOB Verified है और पहले Marksheet, Passport या अन्य स्वीकार्य PDB दिया गया था, तो वयस्कों के कुछ exceptional मामलों में उसी दस्तावेज़ का corrected version या Birth Certificate दिया जा सकता है।','If DOB is Verified based on a marksheet, passport or another acceptable PDB, adults may in exceptional cases submit a corrected version of that same document or a Birth Certificate.'],
    home:[['यह route 18 वर्ष या उससे अधिक आयु के भारतीय निवासियों के लिए है; SOP का यह विशेष नियम 18 वर्ष से कम बच्चों पर लागू नहीं है।','This route applies to Indian residents aged 18 or above; this specific SOP provision does not apply to children below 18.'],['Corrected version उसी issuing authority, उसी document description, उसी year और बाकी उसी details वाला होना चाहिए—केवल DOB सुधरी हो।','The corrected version must be from the same issuing authority, same document description, same year and otherwise the same details—only the DOB is corrected.'],['यदि पुराना दस्तावेज़ UIDAI की वर्तमान List IV में PDB के रूप में मान्य नहीं है, तो इस exceptional route में Birth Certificate ही स्वीकार्य होगा।','If the earlier document is no longer an accepted PDB in the current UIDAI List IV, only a Birth Certificate is admissible under this exceptional route.']],
    centre:[['पहले issuing authority से पुराने document का corrected version बनवाएँ या सक्षम Registrar से Birth Certificate प्राप्त करें।','First obtain a corrected version from the same issuing authority or a Birth Certificate from the competent Registrar.'],['Annexure I affidavit और मूल दस्तावेज़ लेकर Aadhaar centre जाएँ।','Visit the Aadhaar centre with the original document and Annexure I affidavit.'],['केंद्र पर साफ बताएं कि यह पहले से Verified DOB का exceptional correction है।','Clearly state that this is an exceptional correction of an already Verified DOB.']],
    verify:[['UIDAI पुराने PDB record और corrected document की तुलना करेगा।','UIDAI compares the earlier PDB record with the corrected document.'],['अलग परीक्षा-वर्ष की नई marksheet “same document का corrected version” नहीं मानी जाती।','A new marksheet from a different examination year is not considered a corrected version of the same document.']],
    docs:[['उसी authority से जारी same-year/same-description corrected PDB; या Birth Certificate।','Corrected PDB from the same authority, same year and same description; or a Birth Certificate.'],['Annexure I affidavit (कम-से-कम ₹10 के non-judicial stamp paper पर; prescribed attestation के अनुसार)।','Annexure I affidavit (on non-judicial stamp paper of at least ₹10, with the prescribed attestation).'],['पुराने दस्तावेज़ की प्रति/नंबर और उपलब्ध enrolment/update acknowledgement।','Copy/number of the earlier document and any enrolment/update acknowledgement.']],
    sample:['पहले: Marksheet 2010','सुधारा: उसी Board की वही 2010 Marksheet','नई 2012 परीक्षा की Marksheet अलग document है'],
    note:['यदि Aadhaar में DOB Verified दिखती है लेकिन UIDAI database में PDB document मौजूद नहीं है, SOP उस स्थिति को Declared/Approximate route की तरह देखता है।','If Aadhaar shows Verified but no PDB document exists in UIDAI’s database, the SOP treats that situation like the Declared/Approximate route.']
  },
  {
    title:['ऑपरेटर की गलती / Data Entry Error','Operator error / Data-entry mistake'],
    intro:['यह सामान्य DOB बदलने का केस नहीं है। यदि Aadhaar में तारीख उस दस्तावेज़ से अलग दर्ज हो गई जो आपने पहले जमा किया था, और अब उसी पुराने दस्तावेज़ वाली सही तारीख चाहिए, तो इसे operator error माना जा सकता है।','This is not an ordinary request to change DOB. If Aadhaar shows a different date from the PDB document you previously submitted, and you want the same date as that earlier document, UIDAI may treat it as operator error.'],
    home:[['पहले जमा किए गए PDB पर लिखी DOB और Aadhaar में दर्ज DOB की तुलना करें।','Compare the DOB on the PDB you previously submitted with the DOB recorded in Aadhaar.'],['मांगी गई DOB बिल्कुल उसी पुराने दस्तावेज़ वाली होनी चाहिए; नई/अलग तारीख मांगने पर यह operator-error route नहीं होगा।','The requested DOB must exactly match the earlier document; asking for a new/different date is not the operator-error route.'],['पुराना दस्तावेज़ अभी मान्य है तो वही दें। उपलब्ध नहीं है या अब मान्य PDB नहीं है, तो Annexure II (adult) या Annexure IIA (child) self-declaration लागू हो सकती है।','If the earlier document is still valid, submit it. If unavailable or no longer an accepted PDB, Annexure II (adult) or Annexure IIA (child) self-declaration may apply.']],
    centre:[['पुराना PDB, enrolment/update acknowledgement और Aadhaar लेकर केंद्र जाएँ।','Visit the centre with the earlier PDB, enrolment/update acknowledgement and Aadhaar.'],['यदि पुराना प्रमाण उपलब्ध नहीं है/अब मान्य नहीं है, तो Annexure II या IIA के अनुसार self-declaration की जरूरत UIDAI से confirm करें।','If the earlier proof is unavailable/no longer valid, confirm with UIDAI whether the Annexure II or IIA self-declaration is required.'],['केंद्र को पहले जमा PDB record से operator error verify करना होगा।','The centre/UIDAI must verify the operator error against the previously submitted PDB record.']],
    verify:[['UIDAI enrolment/update के समय जमा PDB की जाँच करेगा।','UIDAI checks the PDB submitted at enrolment/update.'],['गलत/फर्जी पुराने दस्तावेज़ को operator error बताकर इस्तेमाल न करें; गलत प्रमाण मिलने पर Aadhaar deactivation का जोखिम है।','Do not label a false/forged earlier document as operator error; false proof can put Aadhaar at risk of deactivation.']],
    docs:[['पहले जमा किया गया वही valid PDB document, यदि उपलब्ध और वर्तमान में मान्य है।','The same PDB document submitted earlier, if available and still valid.'],['पुराना URN/EID/enrolment acknowledgement, यदि उपलब्ध हो।','Earlier URN/EID/enrolment acknowledgement, if available.'],['Annexure II (adult) या Annexure IIA (child) self-declaration, केवल लागू स्थिति में।','Annexure II (adult) or Annexure IIA (child) self-declaration, only where applicable.']],
    sample:['पुराना PDB: 14-08-2002','Aadhaar में गलती: 14-08-2003','सुधार: पुराने PDB वाली 14-08-2002'],
    note:['Operator-error declaration, नया DOB प्रमाणपत्र या सामान्य affidavit का विकल्प नहीं है; UIDAI पुराने enrolment/update record से गलती जाँचेगा।','An operator-error declaration is not a substitute for a new DOB proof or a general affidavit; UIDAI checks the earlier enrolment/update record.']
  },
  {
    title:['दूसरी बार: पहले PDB के रूप में Birth Certificate नहीं दिया था','Second update: the earlier PDB was not a Birth Certificate'],
    intro:['पहले DOB update के बाद दूसरा बदलाव सामान्य सुविधा नहीं है। UIDAI SOP इसे exceptional subsequent update मानता है। यदि पिछला PDB Birth Certificate नहीं था, तो अगली बार Birth Certificate और Annexure I/IA affidavit की शर्त है।','A second change after the first DOB update is not an ordinary facility. UIDAI treats it as an exceptional subsequent update. If the earlier PDB was not a Birth Certificate, the next request requires a Birth Certificate and an Annexure I/IA affidavit.'],
    home:[['पहले enrolment या पिछले DOB update में कौन-सा PDB दिया था, यह पता करें।','Identify which PDB was submitted at enrolment or the previous DOB update.'],['यदि पिछला PDB Birth Certificate नहीं था (जैसे marksheet/passport), तो subsequent update के लिए Birth Certificate देना होगा।','If the earlier PDB was not a Birth Certificate (for example, a marksheet/passport), a Birth Certificate is required for the subsequent update.'],['Annexure I (adult) या Annexure IA (child) affidavit भी साथ लगेगा। यह exceptional route है, approval guaranteed नहीं।','Annexure I (adult) or Annexure IA (child) affidavit is also required. This is an exceptional route, not a guaranteed approval.']],
    centre:[['Birth Certificate और applicable affidavit लेकर Aadhaar centre जाएँ।','Visit an Aadhaar centre with the Birth Certificate and applicable affidavit.'],['पहले update की URN/रसीद और पुराना PDB record साथ रखें।','Carry the previous update URN/acknowledgement and earlier PDB record.'],['सबमिट करने से पहले DOB और दस्तावेज़ का विवरण मिलाएँ; रसीद लें।','Match the DOB and document details before submission; collect the receipt.']],
    verify:[['UIDAI पहले जमा PDB की category और नई Birth Certificate की genuineness जाँचेगा।','UIDAI checks the category of the earlier PDB and genuineness of the new Birth Certificate.'],['Affidavit में update history बतानी और आगे कोई DOB update न कराने का undertaking देना होता है।','The affidavit records update history and includes an undertaking not to seek another DOB update.']],
    docs:[['Birth Certificate, जो Registration of Births and Deaths Act, 1969 के अंतर्गत अधिकृत Registrar द्वारा जारी हो।','Birth Certificate issued by an authorised Registrar under the Registration of Births and Deaths Act, 1969.'],['Annexure I (adult) या Annexure IA (child) affidavit।','Annexure I (adult) or Annexure IA (child) affidavit.'],['पहले update की acknowledgement/URN और पुराने PDB का विवरण।','Previous update acknowledgement/URN and details of the earlier PDB.']],
    sample:['पहले PDB: Marksheet / Passport','अब: Birth Certificate + affidavit','Subsequent exceptional request'],
    note:['यह नियम भारतीय निवासियों और NRIs पर, उम्र की परवाह किए बिना लागू है। Operator-error वाला अलग केस अलग से देखा जाता है।','This rule applies to Indian residents and NRIs irrespective of age. The separate operator-error case is assessed separately.']
  },
  {
    title:['दूसरी बार: पहले Birth Certificate दिया था','Second update: the earlier PDB was a Birth Certificate'],
    intro:['यदि enrolment या पिछले DOB update में Birth Certificate ही दिया था, तो subsequent request में उसी पुराने BRN और उसी Registrar द्वारा जारी corrected Birth Certificate तथा Annexure I/IA affidavit चाहिए।','If a Birth Certificate was submitted at enrolment or the previous DOB update, a subsequent request requires a corrected Birth Certificate with the same BRN, issued by the same Registrar, plus an Annexure I/IA affidavit.'],
    home:[['पुराने Birth Certificate का BRN और जारी करने वाले Registrar की जानकारी निकालें।','Find the BRN and issuing Registrar details of the earlier Birth Certificate.'],['उसी Registrar से उसी BRN पर Birth Certificate ठीक कराएँ।','Get the Birth Certificate corrected by the same Registrar under the same BRN.'],['Annexure I/IA affidavit में पहले update की संख्या (never/once/more than once) बतानी होती है।','The Annexure I/IA affidavit records the update history (never/once/more than once).']],
    centre:[['Corrected Birth Certificate, same BRN, same Registrar और affidavit लेकर केंद्र जाएँ।','Visit the centre with the corrected Birth Certificate, same BRN, same Registrar and affidavit.'],['यदि नया BRN या दूसरा Registrar है, तो इसे इस route में स्वीकार्य मानकर आवेदन न करें।','Do not assume a new BRN or a different Registrar will be accepted under this route.'],['पहले update की URN/रसीद साथ रखें और केंद्र से सही exception route की पुष्टि करें।','Carry the earlier update URN/receipt and confirm the correct exception route with the centre.']],
    verify:[['UIDAI पुराने और corrected certificate के BRN तथा Registrar का मिलान करेगा।','UIDAI checks the BRN and Registrar against the earlier certificate.'],['अलग certificate/Registrar देने पर request reject हो सकती है।','A different certificate/Registrar may lead to rejection.']],
    docs:[['उसी Registrar का corrected Birth Certificate, same BRN के साथ।','Corrected Birth Certificate from the same Registrar, with the same BRN.'],['Annexure I (adult) या Annexure IA (child) affidavit।','Annexure I (adult) or Annexure IA (child) affidavit.'],['पुराने certificate और previous update की acknowledgement, यदि उपलब्ध हो।','Earlier certificate and previous update acknowledgement, if available.']],
    sample:['पहले: Birth Certificate BRN 45678','अब: Corrected certificate BRN 45678','Same Registrar required'],
    note:['यह route सभी आयु वर्ग के भारतीय निवासियों और NRIs पर लागू है।','This route applies to Indian residents and NRIs of every age group.']
  },
  {
    title:['तीसरी या उससे अधिक बार: Limit Crossed','Third or further request: limit crossed'],
    intro:['UIDAI की सामान्य नीति में DOB एक बार अपडेट होती है। लेकिन SOP में “subsequent update” का exceptional process दिया है। तीसरी बार के लिए अलग automatic entitlement या आसान नया quota नहीं है—पहली update के बाद की हर subsequent request पर वही सख्त नियम लागू होते हैं।','UIDAI’s normal policy allows one DOB update. The SOP provides an exceptional process for subsequent updates. There is no separate automatic entitlement or fresh quota for a third update; the same strict rules apply to every request after the first update.'],
    home:[['पहले किए गए सभी DOB updates की संख्या और पुराने URN/EID की जानकारी इकट्ठा करें।','Gather the number of earlier DOB updates and any previous URN/EID details.'],['पहले PDB Birth Certificate था तो same BRN/same Registrar का corrected Birth Certificate + Annexure I/IA; अन्य PDB था तो Birth Certificate + Annexure I/IA की शर्त लागू होगी।','If the earlier PDB was a Birth Certificate, use a corrected certificate with the same BRN/Registrar plus Annexure I/IA; if it was another PDB, the Birth Certificate plus Annexure I/IA rule applies.'],['Annexure I/IA में “never / once / more than once” history बताई जाती है और आगे DOB update न कराने का undertaking होता है।','Annexure I/IA records “never / once / more than once” and includes an undertaking not to seek another DOB update.'],['यह Regional Office/UIDAI scrutiny वाला exceptional मामला है; कोई एजेंट approval या limit bypass की guarantee नहीं दे सकता।','This is an exceptional case subject to UIDAI scrutiny; no agent can guarantee approval or bypass the limit.']],
    centre:[['बिना सलाह बार-बार नया request न डालें। पहले UIDAI के आधिकारिक ऑनलाइन contact/grievance विकल्प पर पुराने update history के साथ सही route पूछें।','Do not keep filing requests without guidance. First use UIDAI’s official online contact/grievance options to ask about the correct route using your update history.'],['UIDAI के निर्देश के अनुसार centre पर applicable PDB और Annexure I/IA affidavit के साथ request दें।','As instructed by UIDAI, submit the request at a centre with the applicable PDB and Annexure I/IA affidavit.'],['URN सुरक्षित रखें और UIDAI के आधिकारिक ऑनलाइन contact/grievance विकल्प में exception handling के बारे में लिखित मार्गदर्शन माँगें।','Keep the URN and request written guidance about exception handling through UIDAI’s official online contact/grievance options.']],
    verify:[['तीसरी बार के लिए SOP कोई अलग automatic approval नहीं देता; UIDAI पुराने records, evidence और affidavit देखकर निर्णय करता है।','The SOP does not give automatic approval for a third request; UIDAI decides after reviewing earlier records, evidence and affidavit.'],['Affidavit में आगे कोई DOB update न कराने की undertaking महत्वपूर्ण है।','The undertaking not to seek any further DOB update is important.']],
    docs:[['पहले जमा किए गए PDB का इतिहास और पुराने URN/EID/acknowledgements।','History of earlier PDB submissions and previous URN/EID/acknowledgements.'],['पहले PDB के प्रकार के अनुसार Birth Certificate या same BRN/same Registrar corrected Birth Certificate।','Birth Certificate or corrected Birth Certificate with the same BRN/Registrar, depending on the earlier PDB.'],['Annexure I (adult) या Annexure IA (child) affidavit।','Annexure I (adult) or Annexure IA (child) affidavit.']],
    sample:['पहली update: पहले हो चुकी','दूसरी / तीसरी / आगे की request','हर subsequent request = exceptional route'],
    note:['“तीसरी बार” कोई नया सामान्य मौका नहीं है। UIDAI SOP का subsequent-update rule पहली update के बाद आने वाली दूसरी, तीसरी और आगे की requests पर लागू होता है।','A “third time” is not a new ordinary chance. The SOP’s subsequent-update rule applies to second, third and later requests after the first update.']
  },
  {
    title:['बच्चों का DOB Update: 0–5 और 5–18 वर्ष','Children: DOB update at ages 0–5 and 5–18'],
    intro:['बच्चों के DOB मामलों में केवल उम्र नहीं, बल्कि Aadhaar enrolment के समय बच्चे की वास्तविक उम्र भी देखी जाती है। भारत के 18 वर्ष से कम आयु के resident के लिए Birth Certificate मुख्य अनिवार्य प्रमाण है।','For children, UIDAI considers not only the current age but also the child’s actual age at enrolment. For an Indian resident below 18, a Birth Certificate is the required DOB proof.'],
    home:[['0–5 वर्ष में enrolment: Birth Certificate अनिवार्य था। यदि आज DOB बदलने से यह लगे कि enrolment के दिन बच्चा वास्तव में 5 वर्ष से अधिक था और biometrics नहीं दिए गए, तो UIDAI इसे संभावित fraud मान सकता है।','Enrolment at age 0–5: a Birth Certificate was mandatory. If a later DOB change implies the child was actually over 5 at enrolment but biometrics were not given, UIDAI may treat it as suspected fraud.'],['5–18 वर्ष में enrolment: यदि मांगी गई DOB से enrolment के समय बच्चा वास्तव में 18 वर्ष से अधिक निकले, तो request reject हो सकती है और Aadhaar deactivate हो सकता है।','Enrolment at age 5–18: if the requested DOB implies the person was actually over 18 at enrolment, the request may be rejected and Aadhaar may be deactivated.'],['बच्चे के affidavit पर parent/legal guardian हस्ताक्षर करता है। Subsequent update में Annexure IA; operator error में Annexure IIA लागू हो सकता है।','A parent/legal guardian signs the child’s affidavit. Annexure IA applies to subsequent updates; Annexure IIA may apply to operator error.']],
    centre:[['Parent/legal guardian और बच्चे के मूल दस्तावेज़ लेकर अधिकृत केंद्र जाएँ।','The parent/legal guardian should visit an authorised centre with the child’s original documents.'],['बच्चे की सही DOB वाला Birth Certificate दें; पहले update हुआ है तो पुराने PDB और URN भी साथ रखें।','Provide the Birth Certificate showing the child’s correct DOB; if an earlier update occurred, carry the old PDB and URN too.'],['अगर enrolment-age mismatch का मामला है, तो पहले UIDAI के आधिकारिक ऑनलाइन contact/grievance विकल्प से Regional Office के निर्देश माँगें।','If there is an enrolment-age mismatch, first request Regional Office instructions through UIDAI’s official online contact/grievance options.']],
    verify:[['UIDAI enrolment के समय की उम्र और मांगी गई DOB की गणना जाँचेगा।','UIDAI checks the age at enrolment against the requested DOB.'],['ऐसे मामलों में request reject, Aadhaar deactivation/omission और परिस्थितियों के अनुसार legal action संभव है।','In such cases, rejection, Aadhaar deactivation/omission and, depending on the circumstances, legal action are possible.']],
    docs:[['Resident minor: Birth Certificate issued under the Registration of Births and Deaths Act, 1969 and applicable rules.','Resident minor: Birth Certificate issued under the Registration of Births and Deaths Act, 1969 and applicable rules.'],['NRI below 18: UIDAI List IV के अनुसार Birth Certificate या Indian Passport, जैसा लागू हो।','NRI below 18: Birth Certificate or Indian Passport as permitted by UIDAI List IV.'],['Parent/legal guardian की पहचान और बच्चे का Aadhaar; पुराना URN/EID और previous PDB, यदि उपलब्ध हो।','Parent/legal guardian identification and the child’s Aadhaar; earlier URN/EID and PDB, if available.']],
    sample:['Enrolment के समय उम्र जाँचें','0–5 / 5–18 category','DOB बदलने से उम्र पीछे/आगे गलत न हो'],
    note:['SOP में Case 3 और Case 4 विशेष रूप से enrolment के समय उम्र गलत दिखाने वाले मामलों के लिए हैं; इन्हें सामान्य child DOB correction न समझें।','SOP Cases 3 and 4 specifically address cases where the requested DOB changes the person’s age at enrolment; do not confuse them with an ordinary child DOB correction.']
  },
  {
    title:['गलत / फर्जी दस्तावेज़ और Aadhaar Deactivation','False documents and Aadhaar deactivation'],
    intro:['यदि पहले गलत DOB के लिए false/fraudulently obtained दस्तावेज़ दिया गया था, तो UIDAI केवल सामान्य correction नहीं करता। SOP के अनुसार Aadhaar deactivate हो सकता है; genuine, online-verifiable proof और अलग affidavit के साथ Regional Office प्रक्रिया लागू होती है।','If false/fraudulently obtained documents were used earlier to record an incorrect DOB, UIDAI does not treat this as an ordinary correction. Aadhaar may be deactivated; a Regional Office process with genuine online-verifiable proof and a separate affidavit applies.'],
    home:[['गलत या फर्जी दस्तावेज़ छिपाने की कोशिश न करें। UIDAI SOP ऐसे मामले में एक अंतिम अवसर का प्रावधान बताता है, लेकिन Aadhaar deactivate हो सकता है।','Do not try to conceal false documents. UIDAI’s SOP describes one last opportunity in such cases, but Aadhaar may be deactivated.'],['सही DOB का genuine और online-verifiable Birth Certificate तैयार रखें।','Prepare a genuine, online-verifiable Birth Certificate showing the correct DOB.'],['Deactivation/re-activation के लिए Annexure III (adult) या Annexure IIIA (child) का affidavit अलग है; यह Annexure I/IA वाला सामान्य subsequent update affidavit नहीं है।','For deactivation/reactivation, Annexure III (adult) or Annexure IIIA (child) is a separate affidavit; it is not the ordinary subsequent-update affidavit in Annexure I/IA.']],
    centre:[['UIDAI के पत्र/SMS या आधिकारिक ऑनलाइन contact/grievance उत्तर में मिले निर्देश लेकर संबंधित Regional Office की प्रक्रिया अपनाएँ।','Follow the concerned Regional Office process based on UIDAI’s letter/SMS or instructions received through its official online contact/grievance channel.'],['SOP के अनुसार full biometric update (face, iris and fingerprints), online-verifiable Birth Certificate और कम-से-कम ₹10 के non-judicial stamp paper पर Annexure III/IIIA affidavit की जरूरत हो सकती है। जहाँ Registrar online-verifiable certificate जारी नहीं करता, वहाँ UIDAI/Regional Office का निर्देश लें।','The SOP may require a full biometric update (face, iris and fingerprints), an online-verifiable Birth Certificate and Annexure III/IIIA affidavit on non-judicial stamp paper of at least ₹10. If the Registrar does not issue an online-verifiable certificate, follow UIDAI/Regional Office instructions.'],['कुछ मामलों में State Portal verification और designated centre/Regional Office की अतिरिक्त प्रक्रिया लागू होती है।','Some cases also require State Portal verification and additional Regional Office/designated-centre steps.']],
    verify:[['UIDAI के पास fraud/false proof का मामला आने पर Aadhaar deactivate हो सकता है; परिस्थितियों के अनुसार FIR या कानूनी कार्रवाई भी संभव है।','When false/fraudulent proof comes to light, Aadhaar may be deactivated; an FIR or legal action may also follow depending on the circumstances.'],['फर्जी दस्तावेज़, गलत affidavit या एजेंट के “fix” पर भरोसा न करें।','Do not rely on forged documents, false affidavits or an agent’s promised “fix”.']],
    docs:[['Genuine, online-verifiable Birth Certificate।','Genuine, online-verifiable Birth Certificate.'],['Annexure III (adult) या Annexure IIIA (child) affidavit।','Annexure III (adult) or Annexure IIIA (child) affidavit.'],['UIDAI/Regional Office द्वारा मांगे गए full biometric update और अतिरिक्त सत्यापन।','Full biometric update and any additional verification required by UIDAI/Regional Office.']],
    sample:['पहले गलत/फर्जी PDB','UIDAI द्वारा deactivation संभव','Regional Office supervised reactivation'],
    note:['यह सामान्य DOB update नहीं है। Aadhaar deactivation और legal consequences का जोखिम होने के कारण सीधे UIDAI/Regional Office के निर्देश लें।','This is not a normal DOB update. Because Aadhaar deactivation and legal consequences are possible, follow UIDAI/Regional Office instructions directly.']
  },
  {
    title:['शादी के बाद नाम बदला, DOB प्रमाण पुराने नाम में है','Name changed after marriage; DOB proof is in former name'],
    intro:['शादी के बाद नाम बदलने वाली महिला के DOB proof पर UIDAI SOP में विशेष सुविधा दी गई है। शादी से पहले जारी DOB दस्तावेज़ स्वीकार हो सकता है, यदि नाम बदलने का उचित प्रमाण साथ हो।','UIDAI’s DOB SOP has a specific provision for a woman whose name changed after marriage. A pre-marriage DOB document may be accepted when accompanied by evidence of the name change.'],
    home:[['शादी से पहले जारी Birth Certificate/अन्य acceptable PDB में DOB सही होनी चाहिए।','The pre-marriage Birth Certificate/other acceptable PDB must show the correct DOB.'],['नाम बदलने का प्रमाण दें—पुराने नाम वाला Aadhaar या ऐसा Marriage Certificate जिसमें दोनों नाम हों।','Provide evidence of the name change—Aadhaar in the former name or a Marriage Certificate showing both names.'],['यह विशेष प्रावधान DOB proof को नाम के अंतर के कारण reject होने से बचाने के लिए है; इससे DOB update limit reset नहीं होती।','This provision addresses the name mismatch on the DOB proof; it does not reset the DOB update limit.']],
    centre:[['Pre-marriage DOB proof और name-change evidence दोनों मूल रूप में लेकर केंद्र जाएँ।','Visit the centre with both the pre-marriage DOB proof and name-change evidence in original.'],['यदि पहले DOB update हो चुकी है, तो subsequent update के strict rules भी साथ लागू होंगे।','If DOB has already been updated once, the strict subsequent-update rules still apply.']],
    verify:[['UIDAI पुराने और वर्तमान नाम का संबंध तथा DOB proof की स्वीकार्यता जाँचेगा।','UIDAI checks the link between the former/current names and the acceptability of the DOB proof.']],
    docs:[['शादी से पहले जारी UIDAI List IV का acceptable PDB।','Acceptable PDB from UIDAI List IV issued before marriage.'],['पुराने नाम वाला Aadhaar या दोनों नाम दर्शाने वाला Marriage Certificate।','Aadhaar in the former name or a Marriage Certificate showing both names.'],['पहले DOB update हुई हो तो applicable Annexure I/IA और subsequent-update proof।','If DOB was previously updated, the applicable Annexure I/IA and subsequent-update proof.']],
    sample:['पुराना PDB: PRIYA KUMARI','वर्तमान Aadhaar: PRIYA SHARMA','Marriage/name link साथ दें'],
    note:['यह नाम के अंतर को जोड़ने वाला नियम है; यह अपने-आप में दूसरा/तीसरा DOB update मंजूर कराने का आधार नहीं है।','This rule bridges the name mismatch; it does not by itself qualify someone for a second/third DOB update.']
  },
  {
    title:['विदेशी निवासी: केवल Operator Error वाला DOB सुधार','Resident foreigner: DOB correction only for operator error'],
    intro:['UIDAI SOP के अनुसार resident foreigners के लिए PDB दस्तावेज़ ही PoI भी होता है। इसलिए DOB update सामान्यतः तभी हो सकता है जब Aadhaar में operator error से वही तारीख गलत दर्ज हुई हो जो enrolment में दिए गए दस्तावेज़ पर सही थी।','Under UIDAI’s SOP, the PDB document is also the PoI for resident foreigners. DOB correction is generally entertained only where an operator error caused Aadhaar to differ from the same date shown on the document submitted at enrolment.'],
    home:[['Aadhaar में दर्ज DOB और enrolment के समय दिए गए PoI-cum-PDB की तुलना करें।','Compare the Aadhaar DOB with the PoI-cum-PDB submitted at enrolment.'],['अनुरोध उसी तारीख के लिए होना चाहिए जो पहले जमा किए गए दस्तावेज़ पर है।','The request must be for the same date shown on the previously submitted document.'],['अन्य grounds पर resident foreigner की DOB update request SOP के अनुसार entertain नहीं होगी।','The SOP says a resident foreigner’s DOB update request will not be entertained on other grounds.']],
    centre:[['पुराना PoI-cum-PDB और उपलब्ध enrolment acknowledgement लेकर UIDAI centre जाएँ; जरूरत हो तो आधिकारिक ऑनलाइन contact/grievance विकल्प से लिखित निर्देश लें।','Take the earlier PoI-cum-PDB and enrolment acknowledgement to a UIDAI centre; if needed, request written instructions through UIDAI’s official online contact/grievance options.'],['Annexure II self-declaration और पुराने record की जाँच लागू हो सकती है।','Annexure II self-declaration and verification of the earlier record may apply.']],
    verify:[['UIDAI पहले जमा दस्तावेज़ के आधार पर operator error verify करेगा।','UIDAI verifies the operator error against the document submitted earlier.']],
    docs:[['Enrolment के समय जमा किया गया वही PoI-cum-PDB।','The same PoI-cum-PDB submitted at enrolment.'],['Annexure II self-declaration, यदि लागू हो।','Annexure II self-declaration, if applicable.'],['Enrolment acknowledgement/EID, यदि उपलब्ध हो।','Enrolment acknowledgement/EID, if available.']],
    sample:['पहले दिया PDB/PoI','Aadhaar entry में typing error','केवल उसी पुरानी DOB को match करें'],
    note:['यह foreign resident category है; इसे Indian resident या NRI के नियमों के साथ न मिलाएँ।','This is the resident-foreigner category; do not mix it with the rules for Indian residents or NRIs.']
  },
  {
    title:['मेरे पास Birth Certificate नहीं है — Aadhaar और Marksheet है','No Birth Certificate — I have Aadhaar and a marksheet'],
    intro:['यह विकल्प खासकर 18 वर्ष या उससे अधिक उम्र के व्यक्ति के लिए है जिसके पास केवल Aadhaar और मान्यता प्राप्त Board/University की marksheet या certificate है। पहले यह देखें कि Aadhaar में DOB Declared/Approximate है या Verified, और पहले enrolment में कौन-सा PDB दिया गया था। केवल स्कूल की साधारण पर्ची/स्कूल-लेटर को UIDAI की मान्य Board marksheet न मानें।','This route is mainly for an adult aged 18 or above who has Aadhaar and a marksheet/certificate from a recognised Board or University. First check whether Aadhaar DOB is Declared/Approximate or Verified, and what PDB was submitted earlier. An ordinary school note/letter is not automatically a recognised Board marksheet under UIDAI List IV.'],
    home:[['यदि उम्र 18+ है और Aadhaar DOB Declared/Approximate है तथा यह पहला update है, तो recognised Board of Education/University की marksheet/certificate List IV में PDB के रूप में स्वीकार्य है। इस स्थिति में Birth Certificate हर वयस्क के लिए अनिवार्य नहीं है।','If aged 18+ and Aadhaar DOB is Declared/Approximate and this is the first update, a marksheet/certificate issued by a recognised Board of Education/University is listed as PDB in List IV. A Birth Certificate is not mandatory for every adult in this situation.'],['मार्कशीट पर आपका नाम और पूरी DOB होनी चाहिए; issuing Board/University पहचानने योग्य हो और दस्तावेज़ मूल/ऑनलाइन सत्यापन योग्य हो। केवल school-issued internal report card, coaching certificate या handwritten letter को eligible न मानें।','The marksheet must show your name and full DOB, identify the issuing Board/University and be original/verifiable. Do not assume an internal school report card, coaching certificate or handwritten letter is eligible.'],['यदि Aadhaar DOB Verified है और पहले यही marksheet PDB के रूप में दी गई थी, तो सामान्य बदलाव नहीं; exceptional correction में उसी Board/authority की उसी qualification, उसी exam-year और उसी विवरण वाली corrected marksheet चाहिए, या SOP के अनुसार Birth Certificate + Annexure I affidavit। अलग वर्ष में दोबारा परीक्षा देकर मिली नई marksheet “same corrected document” नहीं है।','If Aadhaar DOB is Verified and this marksheet was previously submitted as PDB, a routine change is not allowed. For an exceptional correction, UIDAI requires the corrected version of the same qualification, same exam year and same details from the same Board/authority, or a Birth Certificate plus Annexure I affidavit under the SOP. A new marksheet from a different exam year is not the same corrected document.'],['यदि पहले जमा marksheet के मुकाबले Aadhaar में तारीख ऑपरेटर ने गलत टाइप की थी और आप वही पुरानी marksheet वाली तारीख चाहते हैं, तो यह operator-error case हो सकता है—यहाँ Annexure II self-declaration (adult) लागू हो सकती है; Annexure I affidavit नहीं।','If the operator typed a DOB different from the marksheet submitted earlier and you want exactly the DOB on that earlier marksheet, it may be operator error; Annexure II self-declaration (adult), not Annexure I affidavit, may apply.']],
    centre:[['पहले अधिकृत Aadhaar centre पर जाकर Aadhaar DOB status और पहले जमा PDB की स्थिति पूछें। साथ में Aadhaar, original recognised Board marksheet/certificate और पुरानी enrolment/update slip (यदि उपलब्ध हो) रखें। जरूरत पर UIDAI के आधिकारिक ऑनलाइन contact/grievance विकल्प से लिखित मार्गदर्शन माँगें।','First visit an authorised Aadhaar centre to check the Aadhaar DOB status and earlier PDB record. Carry Aadhaar, the original recognised Board marksheet/certificate and any old enrolment/update slip. If needed, request written guidance through UIDAI’s official online contact/grievance options.'],['यदि Declared/Approximate और first update है, तो operator से List IV के PDB document के रूप में marksheet स्वीकार्यता जाँचने को कहें। Submit से पहले स्क्रीन पर दिन-महीना-साल मिलाएँ और URN लें।','If Declared/Approximate and this is the first update, ask the operator to check the marksheet as a List IV PDB. Verify day-month-year on screen before submission and collect the URN.'],['यदि Verified और पहले marksheet दी गई थी, तो Board से उसी original record का corrected version जारी कराने की प्रक्रिया पूछें। यदि Board DOB नहीं सुधारता और Birth Certificate कभी बना ही नहीं, तो affidavit अकेले इसका विकल्प नहीं है; UIDAI से लिखित/स्पष्ट case-specific निर्देश लें।','If Verified and a marksheet was submitted earlier, ask the Board how to issue a corrected version of that same original record. If the Board will not correct DOB and no Birth Certificate ever existed, an affidavit alone is not a substitute; obtain clear case-specific instructions from UIDAI.'],['यदि जन्म कभी register नहीं हुआ, तो Aadhaar update से पहले जन्म-स्थान के स्थानीय Births & Deaths Registrar से delayed birth registration की eligibility पूछें। पहले 21 दिनों के भीतर सामान्य सूचना दी जाती है; 21–30 दिन में late fee, 30 दिन से एक वर्ष तक prescribed authority की लिखित अनुमति/fee और नियमों के अनुसार affidavit लग सकता है। 1–2 वर्ष के विलंब पर 1 अक्टूबर 2026 से DM/SDM/DM द्वारा अधिकृत Executive Magistrate का आदेश; 2 वर्ष से अधिक पर क्षेत्राधिकार वाले First Class Judicial Magistrate का आदेश आवश्यक है।','If the birth was never registered, first ask the local Registrar of Births & Deaths at the place of birth about delayed registration. Normal reporting is within 21 days; 21–30 days attracts a late fee; 30 days to one year may require written permission of the prescribed authority, fee and an affidavit under the applicable rules. For delay of 1–2 years, from 1 October 2026 an order by the DM/SDM/DM-authorised Executive Magistrate is required; beyond 2 years, an order by the jurisdictional First Class Judicial Magistrate is required.']],
    verify:[['UIDAI केवल affidavit देखकर DOB नहीं बदलता; Aadhaar update के लिए लागू PDB और SOP का सही route जरूरी है। Annexure I/II अलग-अलग काम के हैं—केवल अपने तथ्य से मेल खाने वाला ही भरें।','UIDAI does not change DOB merely on an affidavit; the applicable PDB and correct SOP route are required. Annexure I and II serve different purposes—use only the one matching the facts.'],['Step 1: जन्म जहाँ हुआ था, उसी क्षेत्र के Registrar (नगर निकाय/पंचायत/अधिकृत registration unit) से जन्म-वर्ष और स्थान के रिकॉर्ड की खोज कराएँ। Entry न मिलने पर उस jurisdiction में उपलब्ध NABC के लिए आवेदन करें। Step 2: Registrar से उसी राज्य/UT का निर्धारित birth-report form और वर्तमान नियमों के अनुसार supporting evidence की लिखित checklist लें। Step 3: Registrar बताएगा कि इस देरी की श्रेणी में किस अधिकारी का आदेश, late fee और informant का affidavit/declaration चाहिए। यह Birth Registration वाला affidavit है—UIDAI Annexure I/II नहीं। Step 4: Registrar के रजिस्टर में entry होने और certificate जारी होने के बाद ही उसे Aadhaar PDB के रूप में उपयोग करें।','Step 1: Ask the Registrar (municipal body/panchayat/authorised registration unit) for the birth-year and place record search in the area where the birth occurred. If no entry is found, apply for the NABC available in that jurisdiction. Step 2: Obtain the prescribed birth-report form and the current State/UT checklist of supporting evidence in writing from the Registrar. Step 3: The Registrar will specify which authority order, late fee and informant affidavit/declaration apply to that delay category. This is a Birth Registration affidavit—not UIDAI Annexure I/II. Step 4: Use the Birth Certificate as Aadhaar PDB only after the Registrar enters the birth in the register and issues the certificate.'],['यदि चुने गए राज्य/UT के पोर्टल पर form/download न मिले या local office अतिरिक्त निर्देश माँगे, तो Tanshu Online WhatsApp सहायता से official link/form की पहचान में मदद माँग सकते हैं; approval या सरकारी निर्णय की गारंटी नहीं।','If the selected State/UT portal does not expose the form/download or the local office asks for additional instructions, you may ask Tanshu Online WhatsApp support to help locate the official link/form; no approval or government decision is guaranteed.']],
    docs:[['18+ first update + Declared/Approximate: recognised Board/University की original marksheet/certificate जिसमें नाम और DOB हो; UIDAI List IV में PDB tick है।','Adult first update + Declared/Approximate: original recognised Board/University marksheet/certificate showing name and DOB; UIDAI List IV marks it as PDB.'],['Aadhaar और पुरानी enrolment/update acknowledgement, यदि उपलब्ध हो; operator-error claim में पहले जमा PDB का record निर्णायक है।','Aadhaar and earlier enrolment/update acknowledgement, if available; for an operator-error claim, the earlier submitted PDB record is decisive.'],['Verified DOB पहले marksheet से बनी थी: 18+ में exceptional correction के लिए उसी Board की उसी exam-year वाली corrected marksheet दें; इस same-document route में SOP अलग से Annexure I affidavit नहीं कहता। यदि corrected Birth Certificate के रास्ते जा रहे हैं, तो Annexure I (adult) affidavit साथ लगेगा।','If Verified DOB was based on a marksheet: for an exceptional adult correction, submit the corrected marksheet for the same qualification/exam year from the same Board; the SOP does not separately prescribe Annexure I for this same-document route. If using a corrected Birth Certificate instead, Annexure I (adult) affidavit accompanies it.'],['यदि जन्म पंजीकृत नहीं था: Registrar द्वारा जारी NABC, delayed registration के लिए उस राज्य/UT का निर्धारित birth-report form और स्थानीय Registrar/सक्षम आदेशाधिकारी द्वारा बताई गई supporting evidence; अंतिम सूची कार्यालय से लिखित रूप में लें।','If birth was never registered: NABC issued by the Registrar, the State/UT-prescribed birth-report form for delayed registration and supporting evidence specified by the local Registrar/competent authority; obtain the final checklist from the office in writing.']],
    sample:['Aadhaar: DOB Declared / Approximate','Recognised Board marksheet: full DOB','वयस्क का पहला update — Birth Certificate के बिना संभव हो सकता है'],
    note:['महत्वपूर्ण: 18 वर्ष से कम भारतीय निवासी के DOB update में UIDAI SOP Birth Certificate को अनिवार्य बताता है; केवल marksheet + Aadhaar या affidavit से यह शर्त पूरी नहीं होती। 18+ Verified DOB में भी marksheet तभी पर्याप्त होगी जब SOP का सही exceptional/first-update route लागू हो। NABC, affidavit या Aadhaar स्वयं जन्म का नया पंजीकरण नहीं हैं।','Important: for an Indian resident below 18, UIDAI SOP makes the Birth Certificate mandatory for DOB update; Aadhaar + marksheet or an affidavit alone does not satisfy this. For an adult with Verified DOB, a marksheet works only if the correct first-update/exceptional route under the SOP applies. NABC, affidavit and Aadhaar do not themselves register a birth.']
  }
];

export const mediaPrefixes = ['first-declared','first-birth-certificate','first-other-proof','operator-error','second-other-proof','second-birth-certificate','third-plus','children','fraud-reactivation','post-marriage','foreign-resident','no-birth-certificate-marksheet'];
export const mediaPlan = mediaPrefixes.map(prefix => [
  { key:`aadhaar-dob-${prefix}-proof`, title:['सही DOB वाला मूल प्रमाण','Original proof showing the correct DOB'], kind:['दस्तावेज़ का काल्पनिक नमूना','Fictional document sample'], brief:['नाम, DOB, issuing authority और PDB category कहाँ देखें।','Where to check the name, DOB, issuing authority and PDB category.'], placement:['दस्तावेज़ जाँच वाले भाग में','Beside the document checklist'] },
  { key:`aadhaar-dob-${prefix}-affidavit`, title:['लागू UIDAI Annexure का डेमो','Applicable UIDAI annexure demo'], kind:['काल्पनिक शपथ-पत्र / self-declaration','Fictional affidavit / self-declaration'], brief:['Annexure I/IA, II/IIA या III/IIIA में कौन-सी स्थिति लागू है।','Which situation uses Annexure I/IA, II/IIA or III/IIIA.'], placement:['चुने हुए केस के दस्तावेज़ भाग में','In the selected-case documents'] },
  { key:`aadhaar-dob-${prefix}-ack`, title:['पुरानी और नई रसीद का नमूना','Earlier and current acknowledgement sample'], kind:['काल्पनिक URN/EID रसीद','Fictional URN/EID acknowledgement'], brief:['पहले update की संख्या और URN कहाँ से पहचानें; असली नंबर नहीं।','How to identify previous update count and URN; no real number.'], placement:['Update history और status निर्देश के पास','Beside update-history and status guidance'] },
  { key:`aadhaar-dob-${prefix}-status`, title:['UIDAI जाँच / स्टेटस का तरीका','UIDAI review / status walkthrough'], kind:['आधिकारिक पोर्टल का डेमो','Official portal walkthrough'], brief:['कहाँ status देखें और rejection/exception में किससे संपर्क करें।','Where to check status and whom to contact for rejection/exception.'], placement:['जाँच और अगले कदम वाले भाग में','Beside review and next steps'] },
]);
export const caseOfficialLinks = [
  { label:['UIDAI DOB SOP और संशोधित Annexures PDF','UIDAI DOB SOP and amended annexures PDF'], url:'https://backend.uidai.gov.in/get/files/media/document/2026-09/SOP_for_DOB_update.pdf' },
  { label:['UIDAI की List IV – स्वीकार्य दस्तावेज़','UIDAI List IV – acceptable documents'], url:'https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf' },
  { label:['UIDAI DOB update FAQ','UIDAI DOB update FAQ'], url:'https://uidai.gov.in/hi/enrolment-and-update' },

] as const;

export const routeTitles: Bi[] = [['तैयारी','Preparation'],['केंद्र पर अनुरोध','At the centre'],['जाँच और अगला कदम','Review and next step']];

export const staticCopy: [string,string][] = [
  [
    "आधार कार्ड में जन्मतिथि सुधार – पूरा गाइड",
    "Aadhaar date of birth correction – complete guide"
  ],
  [
    "पहली बार DOB अपडेट, दोबारा सुधार, तीसरी बार/लिमिट क्रॉस, बच्चों, ऑपरेटर की गलती और विशेष मामलों के लिए सही दस्तावेज़ और UIDAI की प्रक्रिया समझें।",
    "Understand the correct documents and UIDAI process for first-time DOB updates, repeat corrections, third-time/limit-crossed cases, children, operator errors and exceptional situations."
  ],
  [
    "2026 के नवीनतम UIDAI SOP और Corrigendum के अनुसार",
    "Updated against the latest 2026 UIDAI SOP and corrigendum"
  ],
  [
    "हिंदी + English",
    "Hindi + English"
  ],
  [
    "विस्तृत लिखित गाइड",
    "Detailed written guide"
  ],
  [
    "आधार DOB सुधार वीडियो कवर",
    "Aadhaar DOB correction video cover"
  ],
  [
    "वीडियो जल्द उपलब्ध",
    "COMING SOON"
  ],
  [
    "वीडियो सीखें",
    "VIDEO LEARNING"
  ],
  [
    "जन्मतिथि सुधार — वीडियो गाइड",
    "Date of birth correction — video guide"
  ],
  [
    "इस विषय का वीडियो आगे चलकर तैयार और प्रकाशित किया जाएगा। अभी केवल लिखित गाइड और डिवाइस की आवाज़ से ऑडियो उपलब्ध है। वीडियो खरीदना और चलाना बंद रहेगा।",
    "The video for this topic will be prepared and published later. For now, only the written guide and device read-aloud are available. Video purchase and playback remain disabled."
  ],
  [
    "अभी कोई वीडियो भुगतान या प्लेबैक उपलब्ध नहीं",
    "No video payment or playback is available yet"
  ],
  [
    "सबसे पहले यह जरूरी बात समझें",
    "Important — read this first"
  ],
  [
    "UIDAI की सामान्य नीति में DOB केवल एक बार अपडेट होती है। दूसरी या आगे की request केवल SOP के exceptional subsequent-update process में विचार की जा सकती है। यह कोई automatic approval या नया quota नहीं है। गलत/फर्जी दस्तावेज़ देने पर Aadhaar deactivate हो सकता है।",
    "UIDAI’s normal policy allows one DOB update. A second or later request may be considered only through the SOP’s exceptional subsequent-update process. This is not automatic approval or a fresh quota. False/forged documents can lead to Aadhaar deactivation."
  ],
  [
    "जन्म का राज्य / केंद्रशासित प्रदेश चुनें",
    "Select the State / Union Territory of birth"
  ],
  [
    "यह विकल्प सभी पाठकों के लिए खुला है। जन्म जहाँ वास्तव में हुआ था वही स्थान चुनें—वर्तमान पता नहीं। इससे संबंधित सरकारी पोर्टल और स्थानीय Registrar की दिशा मिलेगी।",
    "This finder is available to every reader. Select where the birth actually occurred, not your current address. It will show the relevant official portal and local Registrar guidance."
  ],
  [
    "केंद्रशासित प्रदेश",
    "Union Territory"
  ],
  [
    "राज्य",
    "State"
  ],
  [
    "यदि जन्म का रिकॉर्ड नहीं मिल रहा है",
    "If no birth record can be found"
  ],
  [
    "जन्म-स्थान के Registrar से संबंधित वर्ष और क्षेत्र में register search कराएँ। रिकॉर्ड न मिले तो उसी कार्यालय से NABC का आवेदन, शुल्क और प्रमाण लिखित रूप में पूछें। NABC केवल रिकॉर्ड न मिलने का प्रमाण है—Birth Certificate नहीं। Birth Report और NABC अलग फॉर्म/प्रक्रियाएँ हैं।",
    "Ask the Registrar for a search of the relevant year and locality. If no entry is found, obtain written instructions from that office for the NABC application, fee and evidence. An NABC only confirms that no record was found; it is not a Birth Certificate. Birth Report and NABC are separate forms/processes."
  ],
  [
    "विलंबित पंजीकरण और स्थानीय नियम",
    "Delayed registration and local rules"
  ],
  [
    "केंद्र के RBD Act की Section 13 के अनुसार: 30 दिन से अधिक और 1 वर्ष तक—District Registrar/अन्य निर्धारित authority की लिखित अनुमति, निर्धारित शुल्क और self-attested दस्तावेज़; 1 वर्ष से अधिक और 2 वर्ष तक—जन्म-स्थान पर अधिकार रखने वाले DM/SDM या DM द्वारा अधिकृत Executive Magistrate का आदेश; 2 वर्ष से अधिक—क्षेत्राधिकार वाले First Class Judicial Magistrate का आदेश। हर श्रेणी में State/UT के notified rules, स्थानीय जाँच, प्रमाण और शुल्क लागू होते हैं; आवेदन से पहले जन्म-स्थान के Registrar से वर्तमान checklist लें।",
    "Under Section 13 of the central RBD Act: more than 30 days up to 1 year requires written permission from the District Registrar/other prescribed authority, the prescribed fee and self-attested documents; more than 1 year up to 2 years requires an order from the DM/SDM or a DM-authorised Executive Magistrate having jurisdiction over the place of birth; beyond 2 years requires an order from the jurisdictional Judicial Magistrate First Class. Notified State/UT rules, local verification, evidence and fees still apply in every category; obtain the current checklist from the Registrar for the place of birth before applying."
  ],
  [
    "Central CRS पोर्टल केवल अपनी आधिकारिक सूची में दिए गए राज्यों/क्षेत्रों में ऑनलाइन event registration के लिए खुला है। अन्य क्षेत्रों में ऊपर दिखाया गया राज्य/स्थानीय पोर्टल या जन्म-स्थान का Registrar ही सही शुरुआती रास्ता है। पोर्टल पर लिंक होना NABC या विलंबित आवेदन की ऑनलाइन उपलब्धता की गारंटी नहीं है।",
    "The Central CRS portal is open for online event registration only in the States/areas named on its official coverage list. For other areas, use the State/local portal shown above or start with the Registrar for the place of birth. A portal link does not guarantee that NABC or delayed registration can be completed online."
  ],
  [
    "लिखित गाइड को सुनें",
    "Listen to the written guide"
  ],
  [
    "1. पहले अपनी सही स्थिति चुनें",
    "1. Choose the situation that matches your case"
  ],
  [
    "नीचे हर स्थिति का अलग रास्ता दिया है। जिस विकल्प से आपका मामला मिलता है, उसे चुनें—दस्तावेज़, प्रक्रिया और सावधानियाँ उसी के अनुसार दिखेंगी।",
    "Each situation has a separate route below. Select the option that matches your case to see the relevant documents, process and cautions."
  ],
  [
    "अब आगे क्या होगा?",
    "What happens next?"
  ],
  [
    "आपके चुने हुए केस के लिए नीचे तैयारी, केंद्र पर प्रक्रिया और UIDAI की जाँच के चरण दिए गए हैं।",
    "The steps below explain preparation, the centre visit and UIDAI review for the selected case."
  ],
  [
    "आपका चुना हुआ केस",
    "YOUR SELECTED CASE"
  ],
  [
    "इस हिस्से को सुनें",
    "Listen to this part"
  ],
  [
    "इस हिस्से को सुनें",
    "Listen to this part"
  ],
  [
    "इस केस में जरूरी/शर्त वाले दस्तावेज़",
    "Documents required/conditional for this case"
  ],
  [
    "इस स्थिति में लागू UIDAI घोषणा / शपथ-पत्र फॉर्म",
    "UIDAI declaration / affidavit forms for this situation"
  ],
  [
    "ये UIDAI SOP के आधिकारिक Annexures हैं। उम्र और केस के अनुसार केवल लागू फॉर्म चुनें; सभी फॉर्म भरना जरूरी नहीं है। PDF सीधे संबंधित पेज पर खुलेगी और वहीं से डाउनलोड की जा सकती है।",
    "These are official annexures in UIDAI’s SOP. Choose only the form applicable to the person’s age and case; you do not need every form. The PDF opens at the relevant page and can be downloaded there."
  ],
  [
    "Annexure I – वयस्क (PDF पेज 10)",
    "Annexure I – Adult (PDF page 10)"
  ],
  [
    "Annexure IA – बच्चा (PDF पेज 11)",
    "Annexure IA – Child (PDF page 11)"
  ],
  [
    "DOB correction के लिए Annexure I / IA affidavit का सही फॉर्म और डाउनलोड",
    "correct Annexure I / IA DOB affidavit form and download"
  ],
  [
    "ऑपरेटर की गलती के लिए UIDAI Self-Declaration",
    "UIDAI self-declaration for operator error"
  ],
  [
    "Annexure II वयस्क और Annexure IIA बच्चे के लिए है। यह केवल तब लागू हो सकता है जब Aadhaar में दर्ज DOB पहले जमा सही प्रमाण से अलग हो और मांगी गई DOB उसी पुराने प्रमाण वाली हो।",
    "Annexure II is for adults and Annexure IIA for children. This may apply only when Aadhaar DOB differs from the correct proof submitted earlier and the requested DOB matches that earlier proof."
  ],
  [
    "Annexure II – वयस्क (PDF पेज 12)",
    "Annexure II – Adult (PDF page 12)"
  ],
  [
    "Annexure IIA – बच्चा (PDF पेज 13)",
    "Annexure IIA – Child (PDF page 13)"
  ],
  [
    "operator error के लिए Annexure II / IIA self-declaration PDF",
    "Annexure II / IIA operator-error self-declaration PDF"
  ],
  [
    "गलत / फर्जी दस्तावेज़ वाले मामले का UIDAI Annexure",
    "UIDAI annexure for false / invalid document cases"
  ],
  [
    "यह गंभीर exceptional मामला है। Annexure III वयस्क और Annexure IIIA बच्चे के लिए है; इसे केवल लागू UIDAI प्रक्रिया में ही इस्तेमाल करें।",
    "This is a serious exceptional case. Annexure III is for adults and Annexure IIIA for children; use them only under the applicable UIDAI process."
  ],
  [
    "Annexure III – वयस्क (PDF पेज 14)",
    "Annexure III – Adult (PDF page 14)"
  ],
  [
    "Annexure IIIA – बच्चा (PDF पेज 15)",
    "Annexure IIIA – Child (PDF page 15)"
  ],
  [
    "गलत दस्तावेज़ वाले DOB केस के Annexure III / IIIA",
    "Annexure III / IIIA for false-document DOB case"
  ],
  [
    "जन्म-स्थान की राज्य/UT जानकारी ऊपर चुनें",
    "Select the state/UT of birth above"
  ],
  [
    "इस केस में जन्म का रिकॉर्ड खोजने, NABC और delayed registration के लिए ऊपर दिए गए राज्य/UT finder का उपयोग करें। जन्म का वास्तविक स्थान चुनें, वर्तमान रहने का पता नहीं।",
    "For record search, NABC and delayed registration in this case, use the State/UT finder above. Choose the actual place of birth, not your current residence."
  ],
  [
    "2. DOB प्रमाण को कैसे समझें?",
    "2. Understand the DOB evidence"
  ],
  [
    "यह काल्पनिक उदाहरण केवल यह समझाने के लिए है कि Aadhaar में दर्ज तारीख और सही प्रमाण में क्या अंतर हो सकता है। यह किसी वास्तविक व्यक्ति का रिकॉर्ड नहीं है।",
    "This fictional example only illustrates the difference between the DOB recorded in Aadhaar and the correct evidence. It is not a real person’s record."
  ],
  [
    "DOB दस्तावेज़-जैसा डेमो",
    "DOB DOCUMENT-STYLE DEMO"
  ],
  [
    "काल्पनिक नमूना",
    "FICTIONAL SAMPLE"
  ],
  [
    "Aadhaar में दर्ज",
    "RECORDED IN AADHAAR"
  ],
  [
    "सही PDB प्रमाण",
    "CORRECT PDB EVIDENCE"
  ],
  [
    "दस्तावेज़ / DOCUMENT",
    "DOCUMENT"
  ],
  [
    "यह UIDAI का असली Aadhaar, Birth Certificate, affidavit या सरकारी फॉर्म नहीं है। कोई वास्तविक Aadhaar नंबर या निजी जानकारी नहीं दिखाई गई है।",
    "This is not an actual UIDAI Aadhaar, Birth Certificate, affidavit or government form. No real Aadhaar number or personal information is shown."
  ],
  [
    "इस केस में कौन-सी फोटो/स्क्रीनशॉट दिखेगा?",
    "Which photos/screenshots belong to this case?"
  ],
  [
    "हर DOB स्थिति के लिए मीडिया का तय नक्शा है। अभी केवल काल्पनिक डेमो स्लॉट हैं; बाद में Media Studio से असली गाइड-डेमो इन्हीं स्थिर कुंजियों पर जोड़े जा सकते हैं।",
    "Each DOB situation has a defined media map. Only illustrative demo slots appear now; later, real guide visuals can be connected through Media Studio using these stable keys."
  ],
  [
    "मीडिया प्लान",
    "MEDIA PLAN"
  ],
  [
    "डेमो स्लॉट",
    "DEMO SLOT"
  ],
  [
    "दिखाने की जगह: ",
    "Placement: "
  ],
  [
    "इस DOB केस के लिए सीधे सरकारी स्रोत",
    "Official sources for this DOB case"
  ],
  [
    "लिंक नई टैब में खुलेंगे। जानकारी देखकर इसी गाइड पर लौटें—आपका चुना हुआ केस बना रहेगा।",
    "Links open in a new tab. Return to this guide after checking the official information; your selected case will remain."
  ],
  [
    "DOB फॉर्म कैसे समझें — काल्पनिक स्क्रीन डेमो",
    "Understand the DOB form — illustrative screen demo"
  ],
  [
    "असली सरकारी फॉर्म नहीं",
    "NOT AN OFFICIAL FORM"
  ],
  [
    "Aadhaar में दर्ज DOB",
    "DOB CURRENTLY IN AADHAAR"
  ],
  [
    "पहले जमा / सही PDB",
    "EARLIER / CORRECT PDB"
  ],
  [
    "मांगी गई सही DOB / अगला रास्ता",
    "REQUESTED DOB / NEXT ROUTE"
  ],
  [
    "सबमिट करने से पहले क्या जाँचें?",
    "CHECK BEFORE SUBMISSION"
  ],
  [
    "दिन + महीना + साल + PDB + पुरानी update history",
    "Day + month + year + PDB + earlier update history"
  ],
  [
    "यह केवल समझाने का डेमो है। असली request अधिकृत Aadhaar centre के software में ऑपरेटर दर्ज करता है। किसी निजी Aadhaar नंबर, OTP या biometric को इस गाइड में दर्ज न करें।",
    "This is an illustrative teaching demo only. The operator enters the real request in authorised Aadhaar-centre software. Never enter a real Aadhaar number, OTP or biometric in this guide."
  ],
  [
    "हर DOB केस में वही Annexure लागू नहीं होता—पहले चुनी हुई स्थिति और UIDAI SOP मिलाएँ।",
    "Different DOB situations use different annexures—match the selected case to the UIDAI SOP first."
  ],
  [
    "3. Declared, Approximate और Verified DOB का मतलब",
    "3. What Declared, Approximate and Verified DOB mean"
  ],
  [
    "DOB का प्रमाण enrolment/update में दिया गया था और रिकॉर्ड में सत्यापित flag है।",
    "Documentary proof was provided at enrolment/update and the record carries a verified flag."
  ],
  [
    "व्यक्ति ने DOB बताई, लेकिन उस समय कोई दस्तावेज़ी प्रमाण नहीं दिया।",
    "The person stated a DOB but did not provide documentary proof at that time."
  ],
  [
    "केवल उम्र बताई/अनुमानित हुई; सिस्टम ने जन्म-वर्ष calculate किया।",
    "Only an age was stated/estimated; the system calculated the year of birth."
  ],
  [
    "यदि DOB Verified दिखती है, लेकिन UIDAI database में PDB document मौजूद नहीं है, तो 24.12.2025 SOP के अनुसार उस स्थिति को Declared/Approximate वाले route की तरह संभाला जा सकता है।",
    "If DOB appears Verified but no PDB document exists in UIDAI’s database, the 24 December 2025 SOP says the case may be handled like the Declared/Approximate route."
  ],
  [
    "4. 2026 के UIDAI नियम: सबसे महत्वपूर्ण अंतर",
    "4. Key UIDAI rules for 2026"
  ],
  [
    "एक सामान्य DOB update",
    "One normal DOB update"
  ],
  [
    "सामान्य नीति में DOB एक बार अपडेट होती है। दूसरी/आगे की request exceptional process में जाती है।",
    "The normal policy allows one DOB update. A second/later request goes through the exceptional process."
  ],
  [
    "पहले Birth Certificate दिया था",
    "Birth Certificate submitted earlier"
  ],
  [
    "Corrected Birth Certificate में वही BRN और वही Registrar होना चाहिए; Annexure I/IA affidavit लागू होता है।",
    "The corrected Birth Certificate must have the same BRN and same Registrar; Annexure I/IA affidavit applies."
  ],
  [
    "पहले दूसरा PDB दिया था",
    "Another PDB submitted earlier"
  ],
  [
    "पहली verified correction में adult 18+ के लिए corrected same document या Birth Certificate + affidavit की शर्त लागू हो सकती है। Subsequent update में Birth Certificate + affidavit चाहिए।",
    "For a first verified correction in adults 18+, a corrected version of the same document or Birth Certificate plus affidavit may apply. A subsequent update requires Birth Certificate plus affidavit."
  ],
  [
    "ऑपरेटर की गलती अलग है",
    "Operator error is different"
  ],
  [
    "पहले जमा सही PDB से Aadhaar entry अलग हो तो Annexure II/IIA self-declaration वाला रास्ता लागू हो सकता है।",
    "If the Aadhaar entry differs from the correct PDB previously submitted, the Annexure II/IIA self-declaration route may apply."
  ],
  [
    "UIDAI की consolidated DOB SOP और संशोधित Annexures PDF खोलें",
    "Open UIDAI’s consolidated DOB SOP and amended annexures PDF"
  ],
  [
    "28 सितम्बर 2026 के Corrigendum ने Annexure I, IA, II, IIA, III और IIIA के कुछ declaration fields बदले। इसने पहले के प्रमाण की पूरी requirement या subsequent update की मूल शर्त खत्म नहीं की।",
    "The 28 September 2026 corrigendum amended certain declaration fields in Annexures I, IA, II, IIA, III and IIIA. It did not remove the evidence requirement or the core subsequent-update conditions."
  ],
  [
    "5. कौन-कौन से DOB प्रमाण मान्य हो सकते हैं?",
    "5. Which DOB documents may be accepted?"
  ],
  [
    "UIDAI List IV में PDB के रूप में अलग-अलग दस्तावेज़ दिए गए हैं। हर दस्तावेज़ हर उम्र/हर स्थिति में स्वीकार नहीं होता—विशेषकर बच्चों और subsequent update में SOP की अतिरिक्त शर्तें लागू होती हैं।",
    "UIDAI List IV includes several documents as PDB. Not every document is accepted for every age/situation—especially for children and subsequent updates, where the SOP adds further conditions."
  ],
  [
    "Birth Certificate",
    "Birth Certificate"
  ],
  [
    "अधिकृत Registrar द्वारा जारी; कई विशेष/बच्चों/subsequent मामलों में यही जरूरी प्रमाण है।",
    "Issued by an authorised Registrar; mandatory in several special, child and subsequent-update cases."
  ],
  [
    "Passport",
    "Passport"
  ],
  [
    "UIDAI List IV में PDB के रूप में स्वीकार्य; age/case और पहले जमा proof के अनुसार शर्तें अलग होंगी।",
    "Accepted as PDB in UIDAI List IV; conditions depend on age, case and previously submitted proof."
  ],
  [
    "Board / University Marksheet",
    "Board / University marksheet"
  ],
  [
    "मान्यता प्राप्त Board/University की marksheet/certificate में PDB column की स्वीकार्यता जाँचें।",
    "Check PDB eligibility for a marksheet/certificate issued by a recognised Board/University."
  ],
  [
    "Service / Pension Photo ID",
    "Service / Pension photo ID"
  ],
  [
    "कुछ सरकारी Service Photo ID और Pensioner Photo ID/PPO PDB के रूप में सूचीबद्ध हैं।",
    "Certain government Service Photo IDs and Pensioner Photo IDs/PPOs are listed as PDB."
  ],
  [
    "PAN card, voter ID, driving licence, ration card या कोई भी सामान्य पहचान-पत्र अपने-आप DOB proof नहीं बन जाता। UIDAI की PDF में PDB वाले column में ✓ होना और document का valid/online-verifiable होना जरूरी है।",
    "A PAN card, voter ID, driving licence, ration card or any ordinary ID is not automatically DOB proof. The UIDAI PDF must show a tick in the PDB column, and the document must be valid/verifiable."
  ],
  [
    "सरकारी शब्दों का आसान मतलब",
    "Government terms, in simple words"
  ],
  [
    "Proof of Date of Birth — जन्मतिथि का प्रमाण।",
    "Proof of Date of Birth."
  ],
  [
    "Birth Registration Number — जन्म पंजीकरण का वही मूल नंबर।",
    "Birth Registration Number — the original birth-registration reference."
  ],
  [
    "अपडेट/Enrolment की रसीद पर दिया reference number।",
    "Reference number printed on the update/enrolment acknowledgement."
  ],
  [
    "शपथ-पत्र; UIDAI के तय Annexure और अपने केस के अनुसार।",
    "A sworn statement using the UIDAI annexure relevant to the case."
  ],
  [
    "सामान्य सीमा से आगे UIDAI की विशेष जाँच वाली प्रक्रिया।",
    "A special UIDAI review process beyond the normal update limit."
  ],
  [
    "जन्म-मृत्यु का पंजीकरण करने वाला सक्षम सरकारी अधिकारी/कार्यालय।",
    "The competent government officer/office responsible for birth registration."
  ],
  [
    "6. Aadhaar Centre पर सामान्य प्रक्रिया",
    "6. General process at an Aadhaar Centre"
  ],
  [
    "सही केंद्र खोजें",
    "Find an authorised centre"
  ],
  [
    "DOB update के लिए Aadhaar Enrolment/Update Centre या Aadhaar Seva Kendra जाएँ।",
    "Visit an Aadhaar Enrolment/Update Centre or Aadhaar Seva Kendra for a DOB update."
  ],
  [
    "नजदीकी Aadhaar Centre खोजें",
    "Find a nearby Aadhaar Centre"
  ],
  [
    "पहले सही केस और PDB तय करें",
    "Identify the correct case and PDB first"
  ],
  [
    "पुरानी DOB, update history, पहले जमा PDB और सही DOB वाले मूल प्रमाण को मिलाएँ।",
    "Compare the existing DOB, update history, previously submitted PDB and original proof showing the correct DOB."
  ],
  [
    "Affidavit / self-declaration केवल लागू होने पर",
    "Use affidavit/self-declaration only where required"
  ],
  [
    "Annexure I/IA, II/IIA या III/IIIA अलग-अलग स्थितियों के लिए हैं। एक affidavit को हर केस में इस्तेमाल न करें।",
    "Annexures I/IA, II/IIA and III/IIIA apply to different situations. Do not use one affidavit for every case."
  ],
  [
    "DOB स्क्रीन पर जाँचें और request जमा करें",
    "Verify the DOB on screen and submit"
  ],
  [
    "दिन/महीना/साल, नाम और दस्तावेज़ के विवरण को सबमिट से पहले जाँचें।",
    "Check day/month/year, name and document details before submission."
  ],
  [
    "रसीद/URN लें",
    "Collect the acknowledgement/URN"
  ],
  [
    "रसीद सुरक्षित रखें; बाद में यही status, rejection और exception follow-up में काम आएगी।",
    "Keep the receipt safe; it is needed for status, rejection and exception follow-up."
  ],
  [
    "myAadhaar पर उपलब्ध status service देखें",
    "Check available status services on myAadhaar"
  ],
  [
    "Appointment और centre links",
    "Appointment and centre links"
  ],
  [
    "मुफ्त UIDAI appointment बुक करें",
    "Book a free UIDAI appointment"
  ],
  [
    "Centre Locator खोलें",
    "Open Centre Locator"
  ],
  [
    "7. DOB कितनी बार बदल सकती है?",
    "7. How many times can DOB be updated?"
  ],
  [
    "पहली बार",
    "First time"
  ],
  [
    "सामान्य update route, आपके DOB status और पहले जमा प्रमाण के अनुसार।",
    "Normal update route, based on DOB status and earlier proof."
  ],
  [
    "दूसरी बार",
    "Second time"
  ],
  [
    "केवल exceptional subsequent-update process; Birth Certificate और Annexure I/IA की शर्त लागू।",
    "Only through exceptional subsequent-update process; Birth Certificate and Annexure I/IA conditions apply."
  ],
  [
    "तीसरी या आगे",
    "Third or later"
  ],
  [
    "कोई नया सामान्य quota नहीं। वही strict subsequent-update rules, UIDAI scrutiny और आगे update न कराने का undertaking।",
    "No fresh ordinary quota. The same strict subsequent-update rules, UIDAI scrutiny and undertaking not to update again."
  ],
  [
    "UIDAI की FAQ कहती है कि DOB सामान्यतः केवल एक बार अपडेट हो सकती है और आगे बदलाव exceptional circumstances में UIDAI के निर्देशों के अनुसार होगा। इसलिए “तीन बार पक्का बदल सकते हैं” या “limit cross होने पर सिर्फ affidavit से हो जाएगा” कहना गलत है।",
    "UIDAI’s FAQ says DOB can normally be updated only once; any further change is for exceptional circumstances and must follow UIDAI’s instructions. It is incorrect to claim that three updates are guaranteed or that an affidavit alone bypasses the limit."
  ],
  [
    "UIDAI का DOB update FAQ पढ़ें",
    "Read UIDAI’s DOB update FAQ"
  ],
  [
    "8. कितना शुल्क और कितना समय?",
    "8. Fee and processing time"
  ],
  [
    "UIDAI की प्रकाशित Aadhaar Seva Kendra शुल्क सूची में अलग से Demographic Update (जिसमें DOB शामिल है) का शुल्क ₹75 है। यदि demographic update उसी समय biometric update के साथ किया जाता है, तो UIDAI की सूची में demographic update निःशुल्क बताया गया है। भुगतान से पहले केंद्र पर प्रदर्शित वर्तमान शुल्क और रसीद देखें।",
    "UIDAI’s published Aadhaar Seva Kendra fee list shows ₹75 for a separate Demographic Update (which includes DOB). If the demographic update is done together with a biometric update, UIDAI lists the demographic update as free. Check the current displayed fee and receipt before paying."
  ],
  [
    "अपवाद/Regional Office scrutiny, दस्तावेज़ सत्यापन या State Portal जाँच में समय अलग-अलग लग सकता है। किसी निश्चित दिन में update होने की guarantee न मानें।",
    "Exception/Regional Office scrutiny, document verification or State Portal checks can take different amounts of time. Do not assume a guaranteed completion date."
  ],
  [
    "UIDAI की current fee list देखें",
    "Check UIDAI’s current fee list"
  ],
  [
    "9. आवेदन Reject हो जाए तो क्या करें?",
    "9. What to do if the request is rejected"
  ],
  [
    "URN और rejection reason लिख लें; बार-बार नया request न डालें।",
    "Note the URN and rejection reason; do not keep filing new requests."
  ],
  [
    "जाँचें कि पहले कौन-सा PDB दिया गया था—Birth Certificate या दूसरा document।",
    "Check which PDB was submitted earlier—a Birth Certificate or another document."
  ],
  [
    "Operator error है तो उसी पहले जमा PDB और enrolment/update record से प्रमाणित करें।",
    "For operator error, substantiate it using the earlier PDB and enrolment/update record."
  ],
  [
    "Subsequent update है तो सही Birth Certificate/BRN/Registrar और Annexure I/IA की शर्त मिलाएँ।",
    "For a subsequent update, check the correct Birth Certificate/BRN/Registrar and Annexure I/IA requirements."
  ],
  [
    "UIDAI के आधिकारिक ऑनलाइन grievance/contact विकल्प पर अपने URN के साथ लिखित मार्गदर्शन लें।",
    "Use UIDAI’s official online grievance/contact options and include your URN."
  ],
  [
    "10. Update के बाद क्या जाँचें?",
    "10. What to check after the update"
  ],
  [
    "e-Aadhaar डाउनलोड करके दिन, महीना और साल जाँचें।",
    "Download e-Aadhaar and verify the day, month and year."
  ],
  [
    "DOB Verified status और spelling/format जाँचें; गलती दिखे तो पुरानी receipt और कारण सहित UIDAI से पूछें।",
    "Check the Verified status and date format; if there is an error, contact UIDAI with the earlier receipt and explanation."
  ],
  [
    "Birth Certificate, PAN, Passport, school records या bank records अपने-आप update नहीं होते; हर विभाग का अलग process है।",
    "Birth Certificate, PAN, Passport, school records and bank records do not update automatically; each authority has its own process."
  ],
  [
    "Aadhaar number update के बाद भी वही रहता है।",
    "The Aadhaar number remains the same after an update."
  ],
  [
    "11. आधिकारिक लिंक और मदद",
    "11. Official links and support"
  ],
  [
    "अपना पूरा Aadhaar नंबर, OTP, biometric या unredacted दस्तावेज़ WhatsApp/chat में साझा न करें। Tanshu Online स्वतंत्र शैक्षिक मार्गदर्शन देता है; अंतिम निर्णय UIDAI का है।",
    "Do not share your full Aadhaar number, OTP, biometrics or unredacted documents in WhatsApp/chat. Tanshu Online provides independent educational guidance; UIDAI makes the final decision."
  ],
  [
    "स्रोत और संपादकीय नोट",
    "Sources and editorial note"
  ],
  [
    "यह गाइड UIDAI के 24 दिसंबर 2025 DOB SOP, 28 सितंबर 2026 के Annexure Corrigendum, UIDAI List IV (acceptable documents), UIDAI FAQ और Aadhaar Seva Kendra fee page से मिलाकर तैयार की गई है। 2026 Corrigendum ने कुछ declaration fields बदले; मूल DOB proof और subsequent-update conditions बने हुए हैं। अंतिम स्रोत जाँच: 28 दिसंबर 2026। नियम/दस्तावेज़/शुल्क बदल सकते हैं—आवेदन से पहले UIDAI की live PDF और आधिकारिक ऑनलाइन संपर्क/शिकायत विकल्प पर उपलब्ध नवीनतम निर्देश देखें।",
    "This guide is based on UIDAI’s DOB SOP dated 24 December 2025, the 28 September 2026 Annexure Corrigendum, UIDAI List IV (acceptable documents), UIDAI FAQs and the Aadhaar Seva Kendra fee page. The 2026 corrigendum changed certain declaration fields; the core DOB proof and subsequent-update conditions remain. Last source review: 28 December 2026. Rules, documents and fees may change—recheck UIDAI’s live PDFs and the latest instructions on UIDAI’s official online contact/grievance channels before applying."
  ],
  [
    "यह स्वतंत्र शैक्षिक मार्गदर्शन है, सरकारी सेवा/एजेंसी नहीं। आवेदन की स्वीकृति की गारंटी नहीं दी जाती।",
    "Independent educational guidance, not a government service or agency. No application approval is guaranteed."
  ],
  [
    "यह स्वतंत्र जानकारी और शैक्षिक मार्गदर्शन सेवा है। यह किसी सरकारी विभाग से संबद्ध नहीं है और किसी आवेदन की स्वीकृति की गारंटी नहीं देती। अंतिम निर्णय UIDAI का होता है।",
    "Independent information and educational guidance. Not affiliated with any government department and does not guarantee application approval. Final decisions rest with UIDAI."
  ],
  [
    "अभी पढ़ रहे हैं",
    "READING NOW"
  ]
];

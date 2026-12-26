import { useEffect, useState } from 'react';
import { ArrowLeft, ExternalLink, ShieldCheck, Home, Building2, Fingerprint, FileCheck2, Check, MessageCircle, Volume2 } from 'lucide-react';

type Props = { language: 'hi' | 'en'; onLanguageChange: () => void; onClose: () => void };

const officialLinks = [
  { label: 'UIDAI – Name update and FAQs', url: 'https://uidai.gov.in/hi/enrolment-and-update' },
  { label: 'UIDAI – Official circulars / SOP', url: 'https://uidai.gov.in/en/circulars' },
  { label: 'UIDAI – Acceptable supporting documents (PDF)', url: 'https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf' },
  { label: 'Book a free UIDAI appointment (opens in a new tab)', url: 'https://bookappointment.uidai.gov.in/' },
  { label: 'Find an Aadhaar centre (Bhuvan locator)', url: 'https://bhuvan-app3.nrsc.gov.in/aadhaar/' },
  { label: 'myAadhaar – official portal and status services', url: 'https://myaadhaar.uidai.gov.in/' },
  { label: 'UIDAI – Aadhaar Seva Kendra and charges', url: 'https://www.uidai.gov.in/en/aadhaar-seva-kendra' },
];


const caseGuidance = [
{ title:['छोटी स्पेलिंग गलती','Minor spelling error'], intro:['नाम वही है, केवल छोटी वर्तनी गलती है। पहले जाँचें कि गलती Aadhaar में है या मूल दस्तावेज़ में।','The identity is unchanged; first check whether the error is in Aadhaar or the original document.'], home:[['पहले Aadhaar और मूल पहचान दस्तावेज़ में नाम अक्षर-दर-अक्षर मिलाएँ।','Compare the Aadhaar name and original identity document letter by letter.'],['यदि मूल दस्तावेज़ में नाम सही है लेकिन Aadhaar में गलत है, तो उसी सही नाम/फोटो वाले UIDAI-स्वीकृत PoI के साथ केंद्र पर सुधार माँगें।','If the original document is correct but Aadhaar is wrong, request correction at the centre using the UIDAI-accepted PoI showing the correct name and photo.'],['यदि मूल दस्तावेज़ में ही नाम गलत है, तो पहले उसे जारी करने वाले विभाग/संस्था से ठीक कराएँ; गलत स्रोत दस्तावेज़ के आधार पर Aadhaar में सही नाम दर्ज कराने की कोशिश न करें।','If the source document itself is wrong, first correct it with the issuing authority; do not try to correct Aadhaar using an incorrect source document.'],['पुरानी अपडेट रसीद हो तो साथ रखें; यह पहले किए गए अनुरोध को समझने में मदद कर सकती है।','Carry an earlier update acknowledgement if available; it may help identify a previous request.']], centre:[['अधिकृत केंद्र पर मूल PoI दिखाकर सुधार का अनुरोध करें।','Request correction at an authorised centre with the original PoI.'],['अंग्रेज़ी और स्थानीय भाषा में नाम ध्यान से जाँचें।','Carefully check the name in English and the local language.'],['रसीद/URN लें और सुरक्षित रखें।','Collect and keep the acknowledgement/URN.']], verify:[['UIDAI दस्तावेज़ और अनुरोध की जाँच करेगा; जमा करने से अपडेट की गारंटी नहीं।','UIDAI verifies the document and request; submission does not guarantee an update.'],['रसीद के नंबर से आधिकारिक पोर्टल पर स्टेटस देखें।','Track status on official channels using the receipt number.'],['ऑपरेटर/लिप्यंतरण गलती हो तो 1947 पर सुधार/रीप्रोसेस पूछें।','For operator/transliteration errors, ask 1947 about correction or reprocessing.']], docs:[['सही नाम और फोटो वाला मान्य PoI।','Accepted PoI showing correct name and photograph.'],['मूल दस्तावेज़ और उपलब्ध पुरानी रसीद/अनुरोध संख्या।','Original document and any previous acknowledgement/request number.']], sample:['RAHUL KUMAR','RAHUL KUMAR','RAHUL KUMAR'], note:['छोटी वर्तनी गलती और UIDAI/ऑपरेटर की डेटा-एंट्री गलती अलग हैं।','A minor spelling variation and a UIDAI/operator data-entry error are different cases.'] },
{ title:['सरनेम जोड़ना/हटाना','Add or remove surname'], intro:['सरनेम जोड़ना, हटाना या नाम का क्रम बदलना अलग स्थितियाँ हैं। वयस्क और नाबालिग के नियम भी अलग हो सकते हैं।','Adding/removing a surname or changing name order are distinct cases. Adult and minor rules may differ.'], home:[['पहले तय करें कि सरनेम जोड़ना, हटाना या नाम का क्रम बदलना है।','Decide whether you are adding/removing a surname or changing name order.'],['ऐसा UIDAI-स्वीकृत PoI चुनें जिसमें वांछित पूरा नाम और फोटो हो।','Choose a UIDAI-accepted PoI showing the requested full name and photograph.'],['18 वर्ष से कम उम्र में संशोधित नाम वाले Birth Certificate और HoF शर्तें जाँचें।','For a person under 18, check the revised-name Birth Certificate and HoF conditions.']], centre:[['मूल PoI लेकर अधिकृत आधार केंद्र जाएँ।','Visit an authorised Aadhaar centre with the original PoI.'],['दस्तावेज़ में दर्ज क्रम के अनुसार पूरा नाम बताएं।','Provide the full name in the same order as the document.'],['अंग्रेज़ी और स्थानीय भाषा में नाम जाँचकर ही सबमिट कराएँ।','Check the name in English and the local language before submission.'],['रसीद/URN लें।','Collect the acknowledgement/URN.']], verify:[['UIDAI दस्तावेज़ की पात्रता और दर्ज नाम का मिलान करेगा।','UIDAI checks document eligibility and the name entered.'],['रसीद के नंबर से स्टेटस देखें।','Track status using the receipt number.'],['नाबालिग के कुछ HoF-based अपडेट में संशोधित नाम वाला Birth Certificate लागू होता है।','A revised-name Birth Certificate applies to certain HoF-based minor updates.']], docs:[['वयस्क: मांगा गया नाम और फोटो दिखाने वाला UIDAI-स्वीकृत PoI।','Adult: UIDAI-accepted PoI showing requested name and photograph.'],['नाबालिग: UIDAI शर्तों के अनुसार संशोधित नाम वाला Birth Certificate; HoF पात्रता जाँचें।','Minor: revised-name Birth Certificate under UIDAI conditions; check HoF eligibility.'],['मूल दस्तावेज़ और उपलब्ध पुरानी अपडेट रसीद।','Original documents and any previous update acknowledgement.']], sample:['RAHUL KUMAR','RAHUL KUMAR SHARMA','RAHUL KUMAR SHARMA'], note:['UIDAI की सूची में कुछ नाबालिग HoF-based नाम अपडेट के लिए संशोधित नाम वाला Birth Certificate निर्धारित है।','UIDAI specifies a revised-name Birth Certificate for certain HoF-based minor name updates.'] },
{ title:['शादी के बाद नाम बदलना','Name change after marriage'], intro:['शादी के बाद सरनेम बदलना और पूरे नाम में बड़ा बदलाव एक ही प्रक्रिया नहीं हैं। अपने केस पर लागू UIDAI SOP की शर्तें जाँचें।','A post-marriage surname change and a major full-name change are not the same process. Check the UIDAI SOP conditions for your case.'], home:[['Aadhaar में पुराने नाम और नए नाम वाले दस्तावेज़ों की तुलना करें।','Compare the old Aadhaar name with documents showing the new name.'],['UIDAI की नवीनतम Name Update SOP में विवाह/तलाक वाले केस का निर्धारित affidavit/annexure और PoI नियम पढ़ें।','Check the latest UIDAI Name Update SOP for the prescribed marriage/divorce affidavit/annexure and PoI rules.'],['विवाह/तलाक का प्रमाण और पहचान दस्तावेज़ मूल रूप में रखें।','Keep marriage/divorce evidence and identity documents in original form.']], centre:[['अधिकृत केंद्र पर विवाह के बाद नाम/सरनेम अपडेट का अनुरोध करें।','Request a post-marriage name/surname update at an authorised centre.'],['लागू UIDAI SOP के अनुसार निर्धारित affidavit/annexure और PoI दें।','Submit the prescribed affidavit/annexure and PoI under the applicable UIDAI SOP.'],['नए नाम की अंग्रेज़ी और स्थानीय भाषा में जाँच करें।','Check the new name in English and the local language.'],['रसीद/URN सुरक्षित रखें।','Keep the acknowledgement/URN safe.']], verify:[['UIDAI प्रस्तुत प्रमाण और लागू SOP के अनुसार अनुरोध जाँचेगा।','UIDAI reviews the request against submitted evidence and applicable SOP.'],['रसीद से स्टेटस ट्रैक करें; आवेदन देने से मंजूरी तय नहीं होती।','Track status using the receipt; submission does not guarantee approval.'],['अस्वीकृति पर कारण पढ़कर UIDAI 1947 से अगला कदम पूछें।','If rejected, read the reason and ask UIDAI 1947 for the next step.']], docs:[['विवाह/तलाक से संबंधित प्रमाण, जैसा आपके केस में लागू हो।','Marriage/divorce evidence, as applicable.'],['लागू UIDAI SOP में निर्धारित affidavit/annexure।','Affidavit/annexure prescribed by the applicable UIDAI SOP.'],['UIDAI सूची के अनुसार मान्य PoI और पुराने नाम का प्रमाण, जहाँ लागू हो।','UIDAI-accepted PoI and proof of former name, where required.']], sample:['PRIYA KUMARI','PRIYA KUMARI SHARMA','PRIYA KUMARI SHARMA'], note:['केवल Marriage Certificate को हर केस में पर्याप्त न मानें। लागू UIDAI SOP/Annexure की शर्त पहले जाँचें।','Do not assume a Marriage Certificate alone is sufficient. Check the applicable UIDAI SOP/annexure first.'] },
{ title:['पहला नाम या पूरा नाम बदलना','First-name or full-name change'], intro:['पहला नाम या पूरा नाम बदलना छोटी स्पेलिंग गलती से अलग प्रक्रिया है और इसमें विशेष प्रमाण की जरूरत होती है।','Changing the first or full name is different from a minor spelling correction and requires specific evidence.'], home:[['राज्य या केंद्र सरकार के आधिकारिक Gazette में प्रकाशित नाम परिवर्तन अधिसूचना तैयार करें।','Prepare the name-change notification published in the official State or Union Gazette.'],['Aadhaar में दर्ज पुराने नाम वाला फोटोयुक्त PoI रखें।','Keep a photo-bearing PoI showing the old name recorded in Aadhaar.'],['Gazette में दिए पते और Aadhaar के पते की UIDAI FAQ के अनुसार जाँच करें।','Check the Gazette address against Aadhaar as stated in UIDAI FAQ.']], centre:[['अधिकृत Aadhaar Seva Kendra पर पहले/पूरे नाम में बदलाव का अनुरोध करें।','Request a first/full-name change at an authorised Aadhaar Seva Kendra.'],['Gazette notification और पुराने नाम वाला PoI प्रस्तुत करें।','Present the Gazette notification and old-name PoI.'],['नए नाम की वर्तनी और क्रम सबमिट करने से पहले जाँचें।','Check spelling and order before submission.'],['रसीद/URN सुरक्षित रखें।','Keep the acknowledgement/URN safe.']], verify:[['UIDAI Gazette और पुराने नाम के प्रमाण सहित दस्तावेज़ जाँचेगा।','UIDAI verifies the Gazette and old-name supporting evidence.'],['रसीद के नंबर से स्टेटस देखें।','Track status using the receipt number.'],['अपडेट सीमा या अस्वीकृति पर UIDAI की exception प्रक्रिया पूछें।','If the update limit or rejection applies, ask about UIDAI’s exception process.']], docs:[['राज्य/केंद्र सरकार की Gazette notification।','State/Union Government Gazette notification.'],['Aadhaar में दर्ज पुराने नाम वाला फोटोयुक्त PoI।','Photo-bearing PoI showing the old name recorded in Aadhaar.'],['Gazette और Aadhaar पते की UIDAI FAQ शर्त जाँचें।','Check the UIDAI FAQ condition on Gazette and Aadhaar address.']], sample:['AMIT KUMAR','ARJUN KUMAR','ARJUN KUMAR'], note:['UIDAI FAQ पहले/पूरे नाम के बदलाव के लिए Gazette notification और पुराने नाम वाला PoI बताता है। पते की शर्त भी जाँचें।','UIDAI FAQ specifies a Gazette notification and old-name PoI for first/full-name changes. Check the address condition too.'] }
] as const;

const caseExamples = [
  [
    { old: 'ANIL KUMAR', next: 'ANEEL KUMAR', detail: 'काल्पनिक उदाहरण: Aadhaar में ANIL, दस्तावेज़ में ANEEL — सही दस्तावेज़ के अनुसार ANEEL दर्ज होगा' },
    { old: 'PRIYA KUMRI', next: 'PRIYA KUMARI', detail: 'अंतिम अक्षर की वर्तनी' },
    { old: 'RAHUL KUMR', next: 'RAHUL KUMAR', detail: 'नाम में एक अक्षर कम' },
  ],
  [
    { old: 'NEHA KUMARI', next: 'NEHA SHARMA', detail: 'सरनेम बदलने का उदाहरण' },
    { old: 'ROHIT KUMAR', next: 'ROHIT KUMAR SINGH', detail: 'सरनेम जोड़ने का उदाहरण' },
    { old: 'AMAN SINGH', next: 'AMAN', detail: 'सरनेम हटाने का उदाहरण' },
  ],
  [
    { old: 'PRIYA KUMARI', next: 'PRIYA SHARMA', detail: 'शादी के बाद सरनेम बदलने का उदाहरण' },
    { old: 'ANJALI VERMA', next: 'ANJALI SINGH', detail: 'नया पारिवारिक सरनेम' },
    { old: 'POOJA KUMARI', next: 'POOJA DEVI', detail: 'विवाह के बाद नाम में बदलाव' },
  ],
  [
    { old: 'AMIT KUMAR', next: 'ARJUN KUMAR', detail: 'पहला नाम बदलने का उदाहरण' },
    { old: 'RAJESH PRASAD', next: 'VIKAS KUMAR', detail: 'पूरा नाम बदलने का उदाहरण' },
    { old: 'SUNITA DEVI', next: 'SNEHA KUMARI', detail: 'पहचान में बड़ा नाम परिवर्तन' },
  ],
] as const;


// Media plan for the future Media Studio connection.
// Keep these stable keys when the admin upload workflow is added.
const mediaPlan = [
  [
    { key: 'aadhaar-name-spelling-poi', title: ['सही नाम वाला पहचान दस्तावेज़','Accepted identity proof with correct name'], kind: ['दस्तावेज़ का काल्पनिक नमूना','Fictional document sample'], brief: ['नाम और फोटो कहाँ देखें; PoI कॉलम में ✓ कैसे जाँचें।','Where to check the name and photo; how to verify the PoI tick.'], placement: ['दस्तावेज़ जाँच वाले भाग में','Beside document checklist'] },
    { key: 'aadhaar-name-spelling-form', title: ['नाम सुधार अनुरोध का फॉर्म डेमो','Name-correction request form demo'], kind: ['फॉर्म स्क्रीनशॉट / डेमो','Form screenshot / demo'], brief: ['मौजूदा नाम, सही नाम और अंग्रेज़ी/स्थानीय भाषा की जाँच।','Current name, corrected name and English/local-language review.'], placement: ['आधार केंद्र प्रक्रिया से पहले','Before centre process'] },
    { key: 'aadhaar-name-spelling-ack', title: ['अपडेट रसीद और URN का नमूना','Update acknowledgement and URN sample'], kind: ['रसीद का काल्पनिक नमूना','Fictional acknowledgement sample'], brief: ['रसीद पर अनुरोध संख्या कहाँ होती है; असली नंबर छिपा/काल्पनिक रहेगा।','Where the request number appears; use a fictional/redacted number.'], placement: ['स्टेटस ट्रैकिंग निर्देश के पास','Beside status-tracking instructions'] },
    { key: 'aadhaar-name-spelling-status', title: ['स्टेटस देखने का तरीका','How to check request status'], kind: ['आधिकारिक पोर्टल का स्क्रीनशॉट','Official portal screenshot'], brief: ['किस लिंक पर जाना है और रसीद का नंबर कहाँ भरना है।','Which official link to open and where to enter the receipt number.'], placement: ['सत्यापन और स्टेटस कार्ड में','Inside verification and status card'] },
  ],
  [
    { key: 'aadhaar-surname-before-after', title: ['सरनेम जोड़ने/हटाने के उदाहरण','Surname add/remove examples'], kind: ['पहले और बाद का दृश्य डेमो','Before/after visual demo'], brief: ['पुराना नाम और प्रस्तावित पूरा नाम अलग-अलग रंग में।','Old name and requested full name highlighted separately.'], placement: ['चुने हुए केस के उदाहरण में','In selected-case examples'] },
    { key: 'aadhaar-surname-poi', title: ['वांछित पूरे नाम वाला PoI','PoI showing the requested full name'], kind: ['दस्तावेज़ का काल्पनिक नमूना','Fictional document sample'], brief: ['नाम का क्रम और फोटो; UIDAI की सूची में PoI ✓।','Name order and photo; PoI tick in UIDAI list.'], placement: ['दस्तावेज़ जाँच वाले भाग में','Beside document checklist'] },
    { key: 'aadhaar-surname-form', title: ['सरनेम अपडेट फॉर्म डेमो','Surname update form demo'], kind: ['फॉर्म स्क्रीनशॉट / डेमो','Form screenshot / demo'], brief: ['सरनेम जोड़ने और हटाने के लिए अलग-अलग भरे हुए उदाहरण।','Separate filled examples for adding and removing a surname.'], placement: ['आधार केंद्र प्रक्रिया से पहले','Before centre process'] },
    { key: 'aadhaar-surname-ack', title: ['रसीद और स्टेटस ट्रैकिंग','Acknowledgement and status tracking'], kind: ['काल्पनिक रसीद + पोर्टल डेमो','Fictional receipt + portal demo'], brief: ['URN कहाँ मिलेगा और आधिकारिक पोर्टल पर कैसे जाँचेंगे।','Where to find the URN and how to check it officially.'], placement: ['सत्यापन और स्टेटस कार्ड में','Inside verification and status card'] },
  ],
  [
    { key: 'aadhaar-marriage-name-flow', title: ['शादी के बाद नाम बदलने का क्रम','Post-marriage name-change flow'], kind: ['दस्तावेज़ क्रम का इन्फोग्राफिक','Document-sequence infographic'], brief: ['पुराना नाम, विवाह-संबंधी प्रमाण, लागू शपथ-पत्र/Annexure और प्रस्तावित नाम का संबंध।','How former name, marriage evidence, applicable affidavit/annexure and requested name relate.'], placement: ['चुने हुए केस के रास्ते में','In selected-case route'] },
    { key: 'aadhaar-marriage-affidavit', title: ['लागू शपथ-पत्र/Annexure का नमूना','Applicable affidavit/annexure sample'], kind: ['केवल समझाने वाला काल्पनिक नमूना','Illustrative fictional sample only'], brief: ['कौन-सी जगह किस प्रकार की जानकारी माँग सकती है; इसे सरकारी असली फॉर्म न दिखाएँ।','Explain typical information fields; never present it as an official form.'], placement: ['दस्तावेज़ सूची के पास','Beside document list'] },
    { key: 'aadhaar-marriage-poi', title: ['पुराने और नए नाम का प्रमाण','Evidence for former and requested name'], kind: ['दस्तावेज़ तुलना डेमो','Document comparison demo'], brief: ['कौन-सा दस्तावेज़ किस नाम को साबित करता है।','Which document supports which name.'], placement: ['नाम उदाहरण वाले भाग में','In name examples'] },
    { key: 'aadhaar-marriage-status', title: ['आवेदन रसीद और स्टेटस','Acknowledgement and status'], kind: ['काल्पनिक रसीद + आधिकारिक लिंक','Fictional receipt + official link'], brief: ['URN/SRN और UIDAI से मदद लेने का रास्ता।','URN/SRN and how to seek UIDAI help.'], placement: ['सत्यापन और स्टेटस कार्ड में','Inside verification and status card'] },
  ],
  [
    { key: 'aadhaar-fullname-gazette', title: ['Gazette Notification का नमूना','Gazette Notification sample'], kind: ['काल्पनिक राजपत्र अंश','Fictional Gazette excerpt'], brief: ['प्रकाशन, नाम परिवर्तन और पहचान विवरण कहाँ देखें; असली व्यक्ति की जानकारी नहीं।','Where to identify publication and name-change details; no real person data.'], placement: ['चुने हुए केस के दस्तावेज़ भाग में','In selected-case documents'] },
    { key: 'aadhaar-fullname-old-poi', title: ['Aadhaar में दर्ज पुराने नाम वाला PoI','Old-name PoI matching Aadhaar'], kind: ['दस्तावेज़ का काल्पनिक नमूना','Fictional document sample'], brief: ['पुराने नाम और फोटो का मिलान कैसे करें।','How to compare the former name and photograph.'], placement: ['दस्तावेज़ जाँच वाले भाग में','Beside document checklist'] },
    { key: 'aadhaar-fullname-form', title: ['पहला/पूरा नाम बदलने का फॉर्म डेमो','First/full-name change form demo'], kind: ['फॉर्म स्क्रीनशॉट / डेमो','Form screenshot / demo'], brief: ['Gazette के अनुसार नाम का क्रम और वर्तनी भरने का दृश्य उदाहरण।','Visual example of entering the name order and spelling as in Gazette.'], placement: ['आधार केंद्र प्रक्रिया से पहले','Before centre process'] },
    { key: 'aadhaar-fullname-status', title: ['रसीद, स्टेटस और अपवाद प्रक्रिया','Acknowledgement, status and exception route'], kind: ['काल्पनिक रसीद + UIDAI help links','Fictional receipt + UIDAI help links'], brief: ['दो अपडेट की सीमा/अस्वीकृति पर सही सहायता लिंक।','Correct help route for update limit or rejection.'], placement: ['रिजेक्शन और मदद वाले भाग में','In rejection and help section'] },
  ],
] as const;

const caseOfficialLinks = [
  [
    { label: ['UIDAI स्वीकार्य दस्तावेज़ सूची (PoI कॉलम)','UIDAI acceptable document list (PoI column)'], url: 'https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf' },
    { label: ['नाम अपडेट FAQ','Name update FAQs'], url: 'https://uidai.gov.in/hi/enrolment-and-update' },
  ],
  [
    { label: ['UIDAI दस्तावेज़ सूची और PoI कॉलम','UIDAI document list and PoI column'], url: 'https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf' },
    { label: ['UIDAI नाम अपडेट FAQ','UIDAI name update FAQs'], url: 'https://uidai.gov.in/hi/enrolment-and-update' },
  ],
  [
    { label: ['UIDAI Name Update SOP / आधिकारिक सर्कुलर','UIDAI Name Update SOP / official circulars'], url: 'https://uidai.gov.in/en/circulars' },
    { label: ['UIDAI स्वीकार्य दस्तावेज़ सूची','UIDAI acceptable document list'], url: 'https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf' },
  ],
  [
    { label: ['पहले/पूरे नाम बदलाव पर UIDAI FAQ','UIDAI FAQ for first/full-name change'], url: 'https://uidai.gov.in/hi/enrolment-and-update' },
    { label: ['UIDAI स्वीकार्य दस्तावेज़ सूची','UIDAI acceptable document list'], url: 'https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf' },
  ],
] as const;


const WHATSAPP_NUMBER = '919360714846';
function WhatsAppHelp({ hi, topic, download = false }: { hi: boolean; topic: string; download?: boolean }) {
  const message = hi
    ? `नमस्ते Tanshu Online, मुझे Aadhaar Name Correction गाइड में "${topic}" के लिए मदद चाहिए। कृपया संबंधित लिंक/PDF भेजें या डाउनलोड करने में सहायता करें।`
    : `Hello Tanshu Online, I need help with "${topic}" in the Aadhaar Name Correction guide. Please share the relevant link/PDF or help me download it.`;
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  const actionLabel = hi ? `WhatsApp पर ${topic} की मदद लें` : `Get WhatsApp help for ${topic}`;
  return <div className="guide-whatsapp-help">
    <a className="guide-whatsapp-icon-link" href={href} target="_blank" rel="noreferrer" aria-label={actionLabel} title={actionLabel}>
      <MessageCircle size={18} strokeWidth={2.4} aria-hidden="true" />
    </a>
    <span className="guide-whatsapp-caption">{hi ? `WhatsApp पर ${topic} की मदद लें` : `Get help with ${topic} on WhatsApp`}</span>
    {download && <div className="guide-whatsapp-download">
      <b>{hi ? 'PDF डाउनलोड करने का तरीका:' : 'How to download the PDF:'}</b>
      <ol>
        <li>{hi ? 'ऊपर दिया UIDAI PDF लिंक खोलें; PDF नई टैब में खुलेगी।' : 'Open the UIDAI PDF link above; it opens in a new tab.'}</li>
        <li>{hi ? 'PDF में ऊपर Download (⬇) आइकन दबाएँ या मोबाइल में ⋮ मेन्यू से Download चुनें।' : 'Select the Download (⬇) icon, or choose Download from the ⋮ menu on mobile.'}</li>
        <li>{hi ? 'फाइल अपने Downloads फ़ोल्डर में देखें। डाउनलोड न हो तो WhatsApp आइकन दबाकर संदेश भेजें।' : 'Find the file in your Downloads folder. If it does not download, use the WhatsApp icon and send the prepared message.'}</li>
      </ol>
    </div>}
    <small className="guide-whatsapp-note">{hi ? 'संदेश तैयार होगा; हमें तभी मिलेगा जब आप WhatsApp में Send दबाएँगे।' : 'The message is prepared; we receive it only after you press Send in WhatsApp.'}</small>
  </div>;
}

export default function AadhaarNameGuide({ language, onLanguageChange, onClose }: Props) {
  const hi = language === 'hi';
  const [speechState, setSpeechState] = useState<'idle'|'speaking'|'paused'>('idle');
  const [speechNotice, setSpeechNotice] = useState('');
  const speakText = (rawText: string) => {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      setSpeechNotice(hi ? 'इस ब्राउज़र में आवाज़ से पढ़ने की सुविधा उपलब्ध नहीं है।' : 'Read-aloud is not supported in this browser.');
      return;
    }
    const text = rawText.replace(/\s+/g, ' ').trim();
    if (!text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = hi ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.9;
    const voices = window.speechSynthesis.getVoices();
    const languageVoices = voices.filter(voice => voice.lang.toLowerCase().startsWith(hi ? 'hi' : 'en'));
    const femaleVoice = languageVoices.find(voice => /female|woman|girl|kalpana|heera|priya|swara|google हिन्दी|google hindi/i.test(voice.name));
    const preferredVoice = femaleVoice || languageVoices.find(voice => voice.lang.toLowerCase() === (hi ? 'hi-in' : 'en-in')) || languageVoices[0];
    if (hi && !languageVoices.length) {
      setSpeechNotice('आपके ब्राउज़र/डिवाइस में हिंदी आवाज़ उपलब्ध नहीं है। हिंदी भाषा की आवाज़ इंस्टॉल/सक्षम करके फिर कोशिश करें।');
      return;
    }
    if (preferredVoice) utterance.voice = preferredVoice;
    setSpeechNotice(femaleVoice ? (hi ? 'महिला हिंदी आवाज़ चुनी गई है।' : 'Female voice selected where available.') : (hi ? 'हिंदी आवाज़ उपलब्ध है; महिला आवाज़ की पहचान इस डिवाइस पर नहीं हो सकी।' : 'A device voice is selected; a female voice could not be identified on this device.'));
    utterance.onstart = () => setSpeechState('speaking');
    utterance.onend = () => setSpeechState('idle');
    utterance.onerror = () => { setSpeechState('idle'); setSpeechNotice(hi ? 'आवाज़ शुरू नहीं हो सकी। ब्राउज़र की भाषा/आवाज़ सेटिंग जाँचें।' : 'Audio could not start. Check your browser voice settings.'); };
    window.speechSynthesis.speak(utterance);
  };
  const stopReading = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeechState('idle');
  };
  const startReading = () => {
    const root = document.querySelector('.reader-body');
    if (!root) return;
    const content = root.cloneNode(true) as HTMLElement;
    content.querySelectorAll('.inline-speak-button').forEach(node => node.remove());
    speakText(content.textContent || '');
  };
  const toggleReading = () => {
    if (!('speechSynthesis' in window)) { startReading(); return; }
    if (speechState === 'speaking' && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setSpeechState('paused');
    } else if (speechState === 'paused' && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setSpeechState('speaking');
    } else {
      startReading();
    }
  };
  useEffect(() => () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }, [language]);
  const [selectedCase, setSelectedCase] = useState(0);
  useEffect(() => {
    const root = document.querySelector('.guide-reader');
    if (!root) return;
    const targets = root.querySelectorAll('.reader-hero h1, .reader-hero > p, .reader-body h2, .reader-body h3, .reader-body > aside p, .reader-body section > p, .reader-body section li, .reader-notice p, .selected-route-panel p, .reader-source-note p');
    const cleanups: Array<() => void> = [];
    targets.forEach((target) => {
      if (target.querySelector('.inline-speak-button')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'inline-speak-button';
      button.setAttribute('aria-label', hi ? 'यह हिस्सा सुनें' : 'Listen to this part');
      button.title = hi ? 'यह हिस्सा सुनें' : 'Listen to this part';
      button.textContent = hi ? '🔊 सुनें' : '🔊 Listen';
      const handler = (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
        const content = target.cloneNode(true) as HTMLElement;
        content.querySelectorAll('.inline-speak-button').forEach(node => node.remove());
        speakText(content.textContent || '');
      };
      button.addEventListener('click', handler);
      target.appendChild(button);
      cleanups.push(() => { button.removeEventListener('click', handler); button.remove(); });
    });
    return () => cleanups.forEach(cleanup => cleanup());
  }, [language, selectedCase]);

  useEffect(() => {
    const root = document.querySelector('.guide-reader');
    if (!root) return;
    const items = root.querySelectorAll('.reader-body section, .reader-notice, .reader-case-grid article, .reader-visual-card, .reader-steps li');
    items.forEach((item) => item.classList.add('guide-reveal'));
    if (!('IntersectionObserver' in window)) { items.forEach((item) => item.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
  return <div className="guide-reader-overlay" role="dialog" aria-modal="true" aria-labelledby="aadhaar-name-guide-title">
    <div className="guide-reader">
      <div className="guide-reader-top">
        <a className="reader-brand" href="#" onClick={(event)=>{event.preventDefault();onClose();}} aria-label="Tanshu Online Premium Guides home"><span className="reader-brand-mark">T<span>.</span></span><span><b>TANSHU ONLINE</b><small>PREMIUM GUIDES</small></span></a>
        <nav className="reader-nav-links" aria-label={hi?'मुख्य नेविगेशन':'Main navigation'}>
          <a href="#guides" onClick={onClose}>{hi?'समस्या खोजें':'Find a problem'}</a>
          <a href="#how-it-works" onClick={onClose}>{hi?'कैसे मदद मिलेगी':'How it works'}</a>
          <a href="#trust" onClick={onClose}>{hi?'हमारा तरीका':'Our approach'}</a>
          <a href="#guides" onClick={onClose} className="reader-back">{hi?'सभी गाइड पर लौटें':'Back to all guides'}</a>
        </nav>
        <div className="reader-top-actions"><button className="reader-language-button" onClick={()=>{stopReading();onLanguageChange();}}><span>文</span>{hi?'हिंदी':'English'}</button></div>
      </div>
      <div className="reader-audio-bar" role="group" aria-label={hi?'गाइड सुनने के विकल्प':'Guide audio controls'}>
        <span><Volume2 size={17}/>{hi?'गाइड सुनें':'Listen to this guide'}</span>
        <button onClick={toggleReading} className="reader-audio-primary">{speechState==='speaking'?(hi?'रोकें':'Pause'):speechState==='paused'?(hi?'जारी रखें':'Resume'):(hi?'सुनना शुरू करें':'Start listening')}</button>
        {speechState!=='idle'&&<button onClick={stopReading} className="reader-audio-stop">{hi?'बंद करें':'Stop'}</button>}
        <small>{hi?'आपके डिवाइस/ब्राउज़र की आवाज़ का उपयोग होगा; कोई ऑडियो अपलोड नहीं होता।':'Uses your device/browser voice; no audio is uploaded.'}</small>
        {speechNotice && <small className="reader-speech-notice" role="status">{speechNotice}</small>}
      </div>
      <header className="reader-hero"><div className="reader-kicker"><ShieldCheck size={16}/> {hi?'UIDAI के आधिकारिक स्रोतों पर आधारित':'Based on official UIDAI sources'}</div><h1 id="aadhaar-name-guide-title">{hi?'आधार कार्ड में नाम और सरनेम सुधार':'Aadhaar name and surname correction'}</h1><p>{hi?'नाम की स्पेलिंग, सरनेम, शादी के बाद नाम बदलना, पूरे नाम में बदलाव और आवेदन रिजेक्ट होने पर सही अगला कदम।':'A practical guide to spelling corrections, surname changes, post-marriage name changes, full-name changes and what to do after rejection.'}</p><div className="reader-meta"><span>{hi?'लागू क्षेत्र: पूरे भारत में':'Coverage: All India'}</span><span>{hi?'अंतिम स्रोत जाँच: 26 दिसंबर 2026':'Source review: 26 December 2026'}</span></div></header>
      <div className="reader-body">
        <aside className="reader-notice"><b>{hi?'सबसे जरूरी बात':'Important first'}</b><p>{hi?'आधार में नाम का सामान्य सुधार ऑनलाइन myAadhaar से नहीं होता। UIDAI के अनुसार नाम/सरनेम में बदलाव के लिए अधिकृत Aadhaar Enrolment/Update Centre जाना होता है। केवल पता और दस्तावेज़ अपडेट जैसी कुछ सेवाएँ ऑनलाइन उपलब्ध हैं।':'A normal Aadhaar name correction cannot be completed online through myAadhaar. UIDAI directs residents to an authorised Aadhaar Enrolment/Update Centre for name or surname changes. Some other services, such as address and document update, have online routes.'}</p></aside>

        <section><h2>{hi?'1. पहले अपनी समस्या पहचानें':'1. Identify your case first'}</h2><div className="reader-case-grid">
          <button type="button" className={selectedCase===0?'reader-choice selected':'reader-choice'} aria-pressed={selectedCase===0} onClick={()=>setSelectedCase(0)}><span className="choice-check"><Check size={15}/></span><span className="choice-title"><b>{hi?'छोटी स्पेलिंग गलती':'Minor spelling error'}</b></span><p>{hi?'नाम वही है, लेकिन अक्षर/वर्तनी गलत है। सही नाम दिखाने वाला मान्य PoI दस्तावेज़ तैयार रखें।':'The intended name is unchanged but its spelling is wrong. Prepare an accepted Proof of Identity (PoI) document showing the correct name.'}</p></button>
          <button type="button" className={selectedCase===1?'reader-choice selected':'reader-choice'} aria-pressed={selectedCase===1} onClick={()=>setSelectedCase(1)}><span className="choice-check"><Check size={15}/></span><span className="choice-title"><b>{hi?'सरनेम जोड़ना/हटाना':'Add or remove surname'}</b></span><p>{hi?'सरनेम जोड़ने या हटाने के लिए ऐसा स्वीकार्य दस्तावेज़ चुनें जिसमें वांछित नाम दर्ज हो। नाबालिग के कुछ HoF-based minor updates के लिए अलग नियम हैं।':'Use an accepted document that carries the requested name. Specific HoF-based minor name updates for children have separate conditions.'}</p></button>
          <button type="button" className={selectedCase===2?'reader-choice selected':'reader-choice'} aria-pressed={selectedCase===2} onClick={()=>setSelectedCase(2)}><span className="choice-check"><Check size={15}/></span><span className="choice-title"><b>{hi?'शादी के बाद नाम बदलना':'Name change after marriage'}</b></span><p>{hi?'शादी/तलाक के बाद सरनेम बदलने के लिए UIDAI की लागू Name Update SOP में दिए गए विशेष दस्तावेज़ और शपथ-पत्र की शर्त जाँचें। केवल Marriage Certificate को हर केस में पर्याप्त न मानें।':'Check the specific documents and affidavit requirements in UIDAI’s applicable Name Update SOP for a post-marriage/divorce surname change. Do not assume a Marriage Certificate alone is sufficient.'}</p></button>
          <button type="button" className={selectedCase===3?'reader-choice selected':'reader-choice'} aria-pressed={selectedCase===3} onClick={()=>setSelectedCase(3)}><span className="choice-check"><Check size={15}/></span><span className="choice-title"><b>{hi?'पहला नाम या पूरा नाम बदलना':'First-name or full-name change'}</b></span><p>{hi?'UIDAI की स्वीकार्य दस्तावेज़ सूची में Gazette notification को इस श्रेणी के लिए PoI के रूप में सूचीबद्ध किया गया है। UIDAI FAQ Gazette notification, Aadhaar में दर्ज पुराने नाम वाला PoI और Gazette में Aadhaar से मेल खाता पता बताता है।':'UIDAI lists a Gazette notification as PoI for a first-name or full-name change. Its FAQ also says to provide the Gazette copy and an old PoI carrying the name currently in Aadhaar.'}</p></button>
        </div></section>

        <section className="reader-visual-card"><h2>{hi?'अब आगे क्या होगा?':'What happens next?'}</h2><p className="reader-section-intro">{hi?'आपने जो समस्या ऊपर चुनी है, उसी के अनुसार नीचे उसका रास्ता और जानकारी दिखाई जा रही है। नाम का अपडेट अधिकृत आधार केंद्र पर होता है; घर से आप तैयारी कर सकते हैं।':'The guidance below follows the problem you selected above. The name update itself is completed at an authorised Aadhaar centre; you can prepare from home.'}</p><div className="reader-route-grid">{(['home','centre','verify'] as const).map((stage,index)=>{const icons=[<Home size={20}/>,<Building2 size={20}/>,<Fingerprint size={20}/>];const titles=hi?['1. घर बैठे तैयारी','2. आधार केंद्र पर','3. सत्यापन और स्टेटस']:['1. Prepare at home','2. At the Aadhaar centre','3. Verification and status'];const labels=hi?['तैयारी का चरण','मुख्य अपडेट चरण','जाँच और ट्रैकिंग']:['Preparation','Main update step','Verification and tracking'];return <article className="route-info-card" key={stage}><span className={'route-icon '+stage}>{icons[index]}</span><b>{titles[index]}</b><ul className="route-bullet-list">{caseGuidance[selectedCase][stage].map((point,pointIndex)=><li key={pointIndex}>{point[hi?0:1]}</li>)}</ul><small>{labels[index]}</small></article>})}</div></section>

        <section><h2>{hi?'2. आपके चुने हुए केस का सही रास्ता':'2. The right route for your selected case'}</h2>
          <div className="selected-route-panel" aria-live="polite"><div className="selected-route-heading"><span className="selected-route-check"><Check size={17}/></span><div><small>{hi?'आपका चुना हुआ केस':'YOUR SELECTED CASE'}</small><b>{caseGuidance[selectedCase].title[hi?0:1]}</b></div></div><p>{caseGuidance[selectedCase].intro[hi?0:1]}</p><h3>{hi?'इस केस के लिए दस्तावेज़':'Documents for this case'}</h3><ul className="case-document-list">{caseGuidance[selectedCase].docs.map((point,index)=><li key={index}>{point[hi?0:1]}</li>)}</ul><p className="reader-caution">{caseGuidance[selectedCase].note[hi?0:1]}</p></div>
          <p className="reader-caution">{hi?'नाबालिग, UIDAI डेटा एंट्री गलती और क्षेत्रीय भाषा की गलती अलग स्थितियाँ हैं। इन मामलों में संबंधित UIDAI SOP Annexure जाँचें।':'Minor cases, UIDAI data-entry errors and regional-language errors have separate conditions. Check the relevant UIDAI SOP annexure.'}</p>
        </section>

        <section className="reader-visual-card"><h2>{hi?'नाम में बदलाव के उदाहरण — देखकर समझें':'Name-change examples — visual walkthrough'}</h2><p className="reader-section-intro">{hi?'नीचे पुराने Aadhaar नाम और प्रस्तावित सही नाम की तुलना है। ये केवल काल्पनिक उदाहरण हैं, किसी वास्तविक व्यक्ति या सरकारी रिकॉर्ड के नहीं।':'Compare the existing Aadhaar name with the proposed corrected name. These are fictional examples, not real people or government records.'}</p><div className="name-example-grid">{caseExamples[selectedCase].map((example,index)=><article className="name-example-card" key={index}><div className="example-topline"><span>{hi?'उदाहरण':'EXAMPLE'} {index+1}</span><small>{example.detail}</small></div><div className="name-compare"><div className="name-before"><small>{hi?'Aadhaar में अभी':'CURRENT AADHAAR NAME'}</small><b>{example.old}</b></div><div className="name-arrow">→</div><div className="name-after"><small>{hi?'दस्तावेज़ के अनुसार प्रस्तावित नाम':'NAME AS SUPPORTED BY DOCUMENT'}</small><b>{example.next}</b></div></div><div className="document-demo"><div className="document-demo-head"><FileCheck2 size={17}/><b>{hi?'दस्तावेज़-जैसा डेमो':'DOCUMENT-STYLE DEMO'}</b><span>{hi?'काल्पनिक':'SAMPLE'}</span></div><div className="document-demo-body"><div className="demo-photo">{hi?'फोटो':'PHOTO'}</div><div className="demo-fields"><small>{hi?'नाम / NAME':'NAME'}</small><strong>{example.next}</strong><small>{hi?'दस्तावेज़ प्रकार / DOCUMENT TYPE':'DOCUMENT TYPE'}</small><b>{hi?'उदाहरण: फोटोयुक्त पहचान-पत्र':'Example: photo identity document'}</b></div></div><p>{hi?'यह UIDAI का असली फॉर्म या प्रमाण-पत्र नहीं है। केवल यह दिखाने के लिए है कि नाम कहाँ और कैसे पढ़ना है।':'This is not an actual UIDAI form or certificate. It only illustrates where to read the name.'}</p></div></article>)}</div>
          <div className="reader-visual-card media-plan-section">
            <div className="media-plan-heading"><div><h3>{hi?'इस केस में कौन-सी फोटो/स्क्रीनशॉट दिखेगा?':'Which photos/screenshots belong to this case?'}</h3><p>{hi?'हर केस के लिए नीचे मीडिया का तय नक्शा है। अभी काल्पनिक डेमो दिखेगा; बाद में Media Studio से असली गाइड-डेमो अपलोड करके इन्हीं जगहों पर जोड़ा जाएगा।':'Each case has a defined media map below. Illustrative demos appear for now; later, uploads from Media Studio will populate these exact slots.'}</p></div><span className="media-plan-tag">{hi?'मीडिया प्लान':'MEDIA PLAN'}</span></div>
            <div className="media-plan-grid">{mediaPlan[selectedCase].map((item,index)=><article className="media-plan-card" key={item.key}><div className="media-plan-visual"><div className="media-plan-icon">{index===0?'▧':index===1?'▤':index===2?'▣':'⌕'}</div><span>{hi?'डेमो स्लॉट':'DEMO SLOT'} {index+1}</span><b>{item.kind[hi?0:1]}</b><small>{item.key}</small></div><div className="media-plan-copy"><b>{item.title[hi?0:1]}</b><p>{item.brief[hi?0:1]}</p><small>{hi?'दिखाने की जगह: ':'Placement: '}{item.placement[hi?0:1]}</small></div></article>)}</div>
            <div className="media-plan-footnote">{hi?'एडमिन के लिए तय कुंजी: ':'Future admin media keys: '}{mediaPlan[selectedCase].map(item=>item.key).join(' · ')}</div>
          </div>
          <div className="case-official-links"><b>{hi?'इस केस के लिए सीधे सरकारी स्रोत':'Official sources for this case'}</b><p>{hi?'लिंक नई टैब में खुलेगा। जानकारी देखकर इस गाइड वाली टैब पर लौटें—आपका चुना हुआ केस यहीं बना रहेगा।':'Links open in a new tab. After checking the official information, return to this guide tab; your selected case will remain here.'}</p><div>{caseOfficialLinks[selectedCase].map(item=><a href={item.url} target="_blank" rel="noreferrer" key={item.url}>{item.label[hi?0:1]} <ExternalLink size={13}/></a>)}</div></div>
          <div className="reader-demo-form"><div className="demo-form-title"><FileCheck2 size={18}/><b>{hi?'फॉर्म कैसे समझें — काल्पनिक स्क्रीन डेमो':'Understand the form — illustrative screen demo'}</b><span>{hi?'असली सरकारी फॉर्म नहीं':'NOT AN OFFICIAL FORM'}</span></div><div className="demo-form-fields"><div><small>{hi?'मौजूदा Aadhaar नाम':'CURRENT AADHAAR NAME'}</small><b>{caseExamples[selectedCase][0].old}</b></div><div><small>{hi?'समर्थन दस्तावेज़ में नाम':'NAME ON SUPPORTING DOCUMENT'}</small><b>{caseExamples[selectedCase][0].next}</b></div><div className="demo-form-highlight"><small>{hi?'ऑपरेटर द्वारा दर्ज किया जाने वाला प्रस्तावित नाम':'REQUESTED NAME TO BE ENTERED'}</small><b>{caseExamples[selectedCase][0].next}</b></div><div><small>{hi?'जमा करने से पहले क्या जाँचें?':'CHECK BEFORE SUBMISSION'}</small><b>{hi?'अंग्रेज़ी + स्थानीय भाषा + नाम का क्रम':'English + local language + name order'}</b></div></div><p className="demo-form-explanation">{hi?'इस उदाहरण में Aadhaar पर ANIL KUMAR है, लेकिन सही समर्थन दस्तावेज़ पर ANEEL KUMAR लिखा है। यदि दस्तावेज़ UIDAI की सूची में आपके केस के लिए मान्य है, तो ऑपरेटर से उसी दस्तावेज़ के अनुसार ANEEL KUMAR दर्ज कराने और अंग्रेज़ी/स्थानीय भाषा की वर्तनी जाँचने को कहें।':'In this example, Aadhaar says ANIL KUMAR, while the correct supporting document says ANEEL KUMAR. If that document is valid for your case under UIDAI rules, ask the operator to enter ANEEL KUMAR exactly as shown and verify both English and local-language spellings.'}</p><p>{hi?'यह केवल पढ़ाने के लिए बनाया गया नमूना है। असली आवेदन केंद्र के अधिकृत सॉफ्टवेयर/फॉर्म में ऑपरेटर दर्ज करता है। किसी निजी Aadhaar नंबर या OTP को यहाँ न डालें।':'This is a teaching mock-up only. The operator enters the request in the authorised centre software/form. Never enter a real Aadhaar number or OTP here.'}</p></div>
          <div className="reader-caution">{hi?'ध्यान दें: नाम बदलने का उदाहरण यह साबित नहीं करता कि कोई खास दस्तावेज़ आपके केस में स्वीकार होगा। दस्तावेज़ की पात्रता UIDAI की वर्तमान सूची में अलग से जाँचें।':'Important: an example does not mean a particular document is automatically accepted for your case. Verify eligibility in UIDAI’s current list.'}</div></section>

        <section><h2>{hi?'3. दस्तावेज़ साथ ले जाने से पहले क्या जाँचें?':'3. What to check before carrying a document'}</h2><p>{hi?'ऊपर चुने गए केस के दस्तावेज़ अलग हो सकते हैं। नीचे दी गई जाँच हर बार करें—इससे गलत दस्तावेज़ लेकर केंद्र जाने की संभावना कम होगी।':'The documents for your selected case may differ. Use this checklist each time to avoid visiting the centre with the wrong proof.'}</p><div className="document-check-grid"><article><span>01</span><b>{hi?'नाम और फोटो दोनों देखें':'Check name and photograph'}</b><p>{hi?'PoI यानी पहचान के प्रमाण में आपका नाम और आपकी फोटो दोनों होने चाहिए। केवल नाम लिखा हुआ कागज़ PoI नहीं बन जाता।':'A Proof of Identity (PoI) must contain both your name and photograph. A paper showing only your name is not automatically PoI.'}</p></article><article><span>02</span><b>{hi?'UIDAI सूची में सही कॉलम देखें':'Check the correct UIDAI column'}</b><p>{hi?'दस्तावेज़ सूची में PoI के सामने ✓ होना चाहिए। PoA, PoR और जन्म-तिथि वाले कॉलम अलग उद्देश्य के लिए हैं।':'The UIDAI list must show ✓ under PoI. PoA, PoR and date-of-birth columns serve different purposes.'}</p></article><article><span>03</span><b>{hi?'मूल दस्तावेज़ साथ रखें':'Carry the original document'}</b><p>{hi?'जारी करने वाली संस्था का असली कार्ड/कागज़ साथ ले जाएँ। केंद्र पर जाँच/स्कैन के बाद उसे वापस लें। केवल फोटो-कॉपी पर निर्भर न रहें।':'Carry the original card/paper issued by the authority. Collect it back after verification/scanning at the centre; do not rely only on a photocopy.'}</p></article><article><span>04</span><b>{hi?'पुरानी रसीद कब जरूरी है?':'When is an old receipt needed?'}</b><p>{hi?'अगर पहले नाम अपडेट कराया था, अनुरोध रिजेक्ट हुआ था या अपडेट सीमा/पुराने अनुरोध की जाँच हो रही है, तो पुरानी acknowledgement slip साथ रखें। उस पर URN/EID जैसे नंबर हो सकते हैं।':'Carry an earlier acknowledgement slip if you previously requested a name update, it was rejected, or UIDAI needs to review the earlier request/update limit. It may contain a URN/EID.'}</p></article></div><div className="case-official-links"><b>{hi?'दस्तावेज़ सूची — यहीं से खोलें या डाउनलोड करें':'Document list — open or download directly'}</b><div><a href="https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf" target="_blank" rel="noreferrer">{hi?'UIDAI की आधिकारिक PDF डाउनलोड/खोलें':'Open/download the official UIDAI PDF'} <ExternalLink size={13}/></a><a href="https://uidai.gov.in/en/enrolment-and-updates" target="_blank" rel="noreferrer">{hi?'UIDAI की दस्तावेज़ और फॉर्म वाली वेबसाइट खोलें':'Open UIDAI documents and forms page'} <ExternalLink size={13}/></a></div><p>{hi?'PDF में PoI (पहचान), PoA (पता), PoR (रिश्ता) और PDB (जन्म-तिथि) के अलग-अलग कॉलम देखें। हर दस्तावेज़ के सामने ✓ का मतलब उसी श्रेणी में स्वीकार्यता है।':'In the PDF, check the separate PoI (identity), PoA (address), PoR (relationship) and PDB (date of birth) columns. A tick indicates acceptance for that specific category.'}</p></div><p className="reader-caution">{hi?'याद रखें: किसी दस्तावेज़ का उदाहरण देना उसकी मंजूरी की गारंटी नहीं है। UIDAI की लाइव सूची और आपके केस की विशेष शर्त ही अंतिम आधार है।':'Remember: an example is not a guarantee of acceptance. The live UIDAI list and your case-specific conditions are the final reference.'}</p></section>

        <section className="reader-glossary"><h2>{hi?'सरकारी शब्दों का आसान मतलब':'Government terms, in simple words'}</h2><div className="glossary-grid">
          <div className="glossary-feature"><b>PoI — Proof of Identity (पहचान का प्रमाण)</b><p>{hi?'इसका पूरा नाम Proof of Identity है। आसान भाषा में: ऐसा दस्तावेज़ जो आपकी पहचान बताए और जिस पर आपका नाम तथा आपकी फोटो दोनों हों। उदाहरण के तौर पर पासपोर्ट, PAN कार्ड, वोटर ID या ड्राइविंग लाइसेंस तभी उपयोगी हैं जब UIDAI की मौजूदा सूची में उस दस्तावेज़ को PoI के रूप में ✓ दिया गया हो और आपकी जानकारी/फोटो सही हो। हर कार्ड हर केस में अपने-आप मान्य नहीं होता।':'A document that proves who you are and contains both your name and photograph. Examples may include a passport, PAN card, voter ID or driving licence only where the current UIDAI list marks that document as PoI and its details meet the rules. No card is automatically valid for every case.'}</p><a href="https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf" target="_blank" rel="noreferrer">{hi?'PoI वाले कॉलम में ✓ देखकर जाँचें':'Check the PoI column for ✓'} <ExternalLink size={12}/></a></div>
          <div><b>URN / SRN — Update Request Number / Service Request Number</b><p>{hi?'अपडेट अनुरोध संख्या: केंद्र की रसीद पर छपा नंबर, जिससे अपने आवेदन की स्थिति देखी जाती है। पुरानी रसीद तभी साथ रखें जब पहले भी नाम अपडेट कराया हो या UIDAI ने पुराने अनुरोध का नंबर माँगा हो।':'The number printed on the acknowledgement for tracking an update/service request. Carry an old receipt only if you previously requested an update or UIDAI asks for the earlier request details.'}</p></div>
          <div><b>Original document — मूल दस्तावेज़</b><p>{hi?'जिस संस्था ने दस्तावेज़ जारी किया है उसका असली कागज़/कार्ड या मूल डिजिटल दस्तावेज़। उसकी साफ फोटो-कॉपी को मूल दस्तावेज़ न समझें। केंद्र पर दिखाने के बाद मूल दस्तावेज़ वापस लेना न भूलें।':'The original paper/card issued by the authority, or the original verifiable digital document. A photocopy is not the original. Collect your original back after verification at the centre.'}</p></div>
          <div><b>PoA — Proof of Address</b><p>{hi?'पते का प्रमाण: ऐसा दस्तावेज़ जिसमें आपका वर्तमान पता दर्ज हो।':'A document that establishes your address.'}</p></div>
          <div><b>PoR — Proof of Relationship</b><p>{hi?'रिश्ते का प्रमाण: ऐसा दस्तावेज़ जो परिवार के सदस्य/HoF से आपका संबंध दिखाए।':'A document that establishes your relationship to a family member or Head of Family.'}</p></div>
          <div><b>PDB — Proof of Date of Birth</b><p>{hi?'जन्म-तिथि का प्रमाण: ऐसा दस्तावेज़ जो आपकी जन्म तारीख साबित करे।':'A document that establishes your date of birth.'}</p></div>
          <div><b>HoF — Head of Family</b><p>{hi?'परिवार का मुखिया: UIDAI की प्रक्रिया में वह परिवार सदस्य जिसके आधार पर पात्र पारिवारिक सदस्य का विवरण सत्यापित हो सकता है।':'Head of Family: the family member used for eligible family-based verification under UIDAI rules.'}</p></div>
          <div><b>SOP — Standard Operating Procedure</b><p>{hi?'मानक कार्य-प्रक्रिया: विभाग द्वारा जारी आधिकारिक नियम/कदम जिनके अनुसार काम किया जाता है।':'The official step-by-step procedure issued by an authority.'}</p></div>
          <div><b>Affidavit / शपथ-पत्र</b><p>{hi?'लिखित घोषणा जिसे निर्धारित तरीके से शपथ लेकर/सत्यापित कराकर दिया जाता है।':'A written declaration sworn or attested through the prescribed process.'}</p></div>
          <div><b>Annexure / परिशिष्ट</b><p>{hi?'मुख्य सरकारी नियम या SOP के साथ जुड़ा अलग निर्धारित फॉर्म/नमूना।':'A prescribed form or attachment included with an official SOP.'}</p></div>
          <div><b>Gazette Notification</b><p>{hi?'राजपत्र अधिसूचना: सरकार के आधिकारिक राजपत्र में प्रकाशित नाम परिवर्तन की सूचना।':'A name-change notice published in the government’s official Gazette.'}</p></div>
        </div></section>

        <section><h2>{hi?'4. Aadhaar Centre पर प्रक्रिया':'4. Process at an Aadhaar Centre'}</h2><ol className="reader-steps">
          <li><b>{hi?'सही केंद्र खोजें':'Find an authorised centre'}</b><p>{hi?'अपने PIN code या क्षेत्र से नजदीकी केंद्र खोजें और वहाँ नाम अपडेट की सुविधा उपलब्ध है या नहीं जाँचें।':'Search by PIN code or area and check whether name update is available at that centre.'}</p><p className="inline-official-link"><a href="https://bhuvan-app3.nrsc.gov.in/aadhaar/" target="_blank" rel="noreferrer">{hi?'UIDAI/Bhuvan का सीधा Aadhaar Centre Locator खोलें':'Open the official Aadhaar Centre Locator'} <ExternalLink size={13}/></a></p><WhatsAppHelp hi={hi} topic={hi?'Aadhaar Centre Locator':'Aadhaar Centre Locator'} /></li>
          <li><b>{hi?'मूल दस्तावेज़ साथ ले जाएँ':'Carry original documents'}</b><p>{hi?'UIDAI की सूची में आपके केस के लिए मान्य दस्तावेज़ का मूल कार्ड/कागज़ साथ ले जाएँ। ऑपरेटर जाँच/स्कैन के बाद मूल दस्तावेज़ वापस करे—उसे वहीं वापस लेना न भूलें।':'Carry the original card/paper that is accepted for your case in UIDAI’s list. The operator should return it after checking/scanning; make sure you collect it.'}</p><p className="inline-official-link"><a href="https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf" target="_blank" rel="noreferrer">{hi?'स्वीकार्य दस्तावेज़ों की UIDAI PDF सूची खोलें/डाउनलोड करें':'Open/download UIDAI’s acceptable documents PDF'} <ExternalLink size={13}/></a></p><WhatsAppHelp hi={hi} topic={hi?'UIDAI स्वीकार्य दस्तावेज़ सूची PDF (PoI/PoA/PoR/PDB)':'UIDAI acceptable documents list PDF (PoI/PoA/PoR/PDB)'} download /></li>
          <li><b>{hi?'नाम की सही वर्तनी ध्यान से बताएं':'Confirm the exact spelling'}</b><p>{hi?'अपडेट स्क्रीन पर अंग्रेज़ी और स्थानीय भाषा में नाम ध्यान से जाँचें। नाम/क्रम आपके मान्य समर्थन दस्तावेज़ से मेल खाना चाहिए। सबमिट करने से पहले ऑपरेटर से पढ़कर पुष्टि करें।':'Check the name in English and the local language on the update screen. The name/order should match your accepted supporting document. Ask the operator to show it to you before submission.'}</p><p className="inline-official-link"><a href="https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf" target="_blank" rel="noreferrer">{hi?'नाम के प्रमाण के लिए UIDAI की PoI सूची देखें':'Check UIDAI’s PoI document list for name proof'} <ExternalLink size={13}/></a></p></li>
          <li><b>{hi?'बायोमेट्रिक सत्यापन और शुल्क':'Biometric verification and fee'}</b><p>{hi?'केंद्र पर आवश्यक प्रमाणीकरण पूरा करें और निर्धारित शुल्क ही दें। रसीद/acknowledgement slip अवश्य लें।':'Complete the required authentication, pay only the prescribed fee and collect the acknowledgement slip.'}</p></li>
          <li><b>{hi?'URN/SRN सुरक्षित रखें और स्टेटस देखें':'Keep the URN/SRN and track status'}</b><p>{hi?'रसीद पर दिया अपडेट अनुरोध नंबर सुरक्षित रखें। myAadhaar के आधिकारिक पोर्टल पर उपलब्ध Track Enrolment/Update Status विकल्प से स्थिति जाँचें।':'Keep the update request number printed on the acknowledgement. Use the Track Enrolment/Update Status option on the official myAadhaar portal.'}</p><p className="inline-official-link"><a href="https://myaadhaar.uidai.gov.in/" target="_blank" rel="noreferrer">{hi?'myAadhaar पर स्टेटस देखें':'Track status on myAadhaar'} <ExternalLink size={13}/></a></p><WhatsAppHelp hi={hi} topic={hi?'myAadhaar URN/SRN अपडेट स्टेटस लिंक':'myAadhaar URN/SRN update status link'} /></li>
        </ol><div className="case-official-links"><b>{hi?'केंद्र जाने और आवेदन ट्रैक करने के सीधे लिंक':'Direct links to find a centre and track your request'}</b><div><a href="https://bookappointment.uidai.gov.in/" target="_blank" rel="noreferrer">{hi?'मुफ्त UIDAI अपॉइंटमेंट बुक करें':'Book a free UIDAI appointment'} <ExternalLink size={13}/></a><a href="https://bhuvan-app3.nrsc.gov.in/aadhaar/" target="_blank" rel="noreferrer">{hi?'नजदीकी आधार केंद्र खोजें':'Find an Aadhaar centre'} <ExternalLink size={13}/></a><a href="https://myaadhaar.uidai.gov.in/" target="_blank" rel="noreferrer">{hi?'myAadhaar पोर्टल खोलें':'Open myAadhaar portal'} <ExternalLink size={13}/></a></div><p>{hi?'ये लिंक नई टैब में खुलेंगे। काम पूरा देखकर इसी गाइड पर लौट सकते हैं।':'These links open in a new tab. Return to this guide after completing the official step.'}</p></div></section>

        <section><h2>{hi?'5. कितनी बार नाम बदल सकते हैं?':'5. How many times can the name be updated?'}</h2><p className="inline-official-link"><a href="https://uidai.gov.in/hi/enrolment-and-update" target="_blank" rel="noreferrer">{hi?'UIDAI के नाम अपडेट FAQ और नियम देखें':'Read UIDAI name-update FAQs and rules'} <ExternalLink size={13}/></a></p><p>{hi?'UIDAI की प्रकाशित नीति के अनुसार Aadhaar में नाम अधिकतम दो बार अपडेट किया जा सकता है। यह सीमा पूरी होने पर सामान्य केंद्र प्रक्रिया से तीसरा बदलाव नहीं होता; UIDAI के निर्धारित exception process और क्षेत्रीय कार्यालय की प्रक्रिया लागू हो सकती है। केवल आवेदन देने से मंजूरी की गारंटी नहीं होती।':'UIDAI’s published policy allows a name update up to two times. After the limit is exhausted, a third change is not handled through the ordinary centre process; UIDAI’s prescribed exception process and Regional Office route may apply. Submission does not guarantee approval.'}</p><p>{hi?'यदि आपकी सीमा पूरी हो चुकी है, तो बार-बार नया अनुरोध जमा न करें। अपने पुराने अपडेट की जानकारी, वर्तमान Aadhaar, सही समर्थन दस्तावेज़ और कारण सहित UIDAI से पहले मार्गदर्शन लें।':'If your limit is exhausted, do not keep filing repeated requests. First seek UIDAI guidance with prior update details, current Aadhaar, supporting documents and the reason for the exceptional request.'}</p></section>

        <section><h2>{hi?'6. कितना शुल्क लगेगा और कितना समय लगेगा?':'6. Fee and processing time'}</h2><p className="inline-official-link"><a href="https://www.uidai.gov.in/en/aadhaar-seva-kendra" target="_blank" rel="noreferrer">{hi?'UIDAI की वर्तमान फीस आधिकारिक पेज पर जाँचें':'Verify the current fee on UIDAI’s official page'} <ExternalLink size={13}/></a></p><p>{hi?'UIDAI की वर्तमान Aadhaar Seva Kendra शुल्क जानकारी में अलग से Demographic Update (जिसमें नाम शामिल है) का शुल्क ₹75 बताया गया है। केंद्र पर प्रदर्शित शुल्क और आपको दी गई रसीद को अंतिम मानें; किसी एजेंट को अतिरिक्त “गारंटी शुल्क” न दें।':'UIDAI’s current Aadhaar Seva Kendra fee page lists ₹75 for a separate demographic update, which includes name. Check the fee displayed at the centre and the receipt; do not pay an agent an extra “guarantee fee”.'}</p><p>{hi?'प्रोसेसिंग में सत्यापन के कारण समय लग सकता है। कोई निश्चित तारीख मानकर यात्रा/नौकरी/बैंक का काम न तय करें। स्टेटस आधिकारिक पोर्टल पर देखते रहें।':'Verification can take time. Do not plan travel, employment or banking deadlines around an assumed completion date. Keep checking the official status.'}</p></section>

        <section><h2>{hi?'7. आवेदन रिजेक्ट हो जाए तो क्या करें?':'7. What if the request is rejected?'}</h2><ol className="reader-steps">
          <li>{hi?'रिजेक्शन का कारण और request number रसीद/स्टेटस से नोट करें।':'Note the rejection reason and request number from the acknowledgement/status.'}</li>
          <li>{hi?'देखें कि दस्तावेज़ मान्य था, नाम स्पष्ट था, और मांगा गया बदलाव उसी दस्तावेज़ से समर्थित था।':'Check whether the document was accepted, legible and supported the exact name requested.'}</li>
          <li>{hi?'यदि केंद्र/ऑपरेटर की गलती लगती है, तो रसीद और प्रमाण के साथ UIDAI हेल्पलाइन 1947 पर संपर्क करें।':'If you suspect a centre/operator error, contact UIDAI at 1947 with the receipt and supporting proof.'}</li>
          <li>{hi?'यदि नाम अपडेट की दो बार की सीमा पूरी हो गई है, तो सामान्य retry के बजाय UIDAI के exception process के बारे में पूछें।':'If the two-update limit has been exhausted, ask about UIDAI’s exception process rather than making an ordinary repeat request.'}</li>
        </ol></section>

        <section><h2>{hi?'8. अपडेट के बाद क्या जाँचें?':'8. After the update'}</h2><ul className="reader-list"><li>{hi?'e-Aadhaar डाउनलोड करके अंग्रेज़ी और स्थानीय भाषा में नाम की वर्तनी देखें।':'Download e-Aadhaar and verify the spelling in English and the local language.'}</li><li>{hi?'नाम गलत हो तो नया अनुरोध देने से पहले गलती का कारण और अपडेट लिमिट जाँचें।':'If the name is still wrong, check the cause and remaining update limit before filing another request.'}</li><li>{hi?'बैंक, PAN, पासपोर्ट या अन्य रिकॉर्ड अपने-आप अपडेट नहीं होते; संबंधित विभाग के अलग नियम लागू होंगे।':'Banks, PAN, passport and other records do not update automatically; each authority has its own process.'}</li></ul></section>

        <section><h2>{hi?'9. आधिकारिक लिंक और मदद':'9. Official links and support'}</h2><div className="official-link-list">{officialLinks.filter(x=>!x.url.includes('grievance-redressal')).map(item=><a key={item.url} href={item.url} target="_blank" rel="noreferrer">{item.label}<ExternalLink size={14}/></a>)}<a href="https://uidai.gov.in/en/crm-division" target="_blank" rel="noreferrer">{hi?'UIDAI संपर्क और शिकायत सहायता':'UIDAI contact and grievance support'}<ExternalLink size={14}/></a></div><WhatsAppHelp hi={hi} topic={hi?'Aadhaar Name Correction गाइड में सामान्य सहायता':'general help with the Aadhaar Name Correction guide'} /><p className="reader-caution">{hi?'हेल्पलाइन: 1947। अपना Aadhaar नंबर, OTP या बायोमेट्रिक किसी अनजान व्यक्ति/एजेंट को साझा न करें।':'Helpline: 1947. Never share your Aadhaar number, OTP or biometrics with an unknown person or agent.'}</p></section>

        <footer className="reader-source-note"><b>{hi?'स्रोत और संपादकीय नोट':'Sources and editorial note'}</b><p>{hi?'यह गाइड UIDAI की वेबसाइट, FAQ, स्वीकार्य दस्तावेज़ सूची और शुल्क पृष्ठ के आधार पर तैयार की गई है। नियम/दस्तावेज़/शुल्क बदल सकते हैं। प्रकाशित करने से पहले 18 सितम्बर 2026 को प्रकाशित UIDAI Name Update SOP का पूरा पाठ और उसके बाद के corrigendum की अंतिम जाँच आवश्यक है; इस समय SOP PDF का पूरा पाठ मशीन-पठनीय रूप में सत्यापित नहीं हो पाया है।':'Prepared from UIDAI website FAQs, acceptable document list, fee page and the Name Update SOP dated 18 September 2026. Rules, documents and fees can change. Before publication, the full text of UIDAI’s Name Update SOP published 18 September 2026 and any later corrigendum must be checked; the complete SOP PDF was not machine-readable during this review.'}</p><small>{hi?'यह स्वतंत्र शैक्षिक मार्गदर्शन है, सरकारी सेवा/एजेंसी नहीं। अंतिम निर्णय UIDAI का होगा।':'Independent educational guidance, not a government service or agency. UIDAI makes the final decision.'}</small></footer>
      </div>
      <footer className="reader-site-footer">
        <div className="reader-footer-inner">
          <div className="reader-footer-brand"><span className="reader-brand-mark">T<span>.</span></span><span><b>TANSHU ONLINE</b><small>PREMIUM GUIDES</small></span></div>
          <p>{hi?'यह स्वतंत्र जानकारी और शैक्षिक मार्गदर्शन सेवा है। यह किसी सरकारी विभाग से संबद्ध नहीं है और किसी आवेदन की स्वीकृति की गारंटी नहीं देती। अंतिम निर्णय संबंधित सरकारी प्राधिकरण का होता है।':'Independent information and educational guidance. Not affiliated with any government department and does not guarantee application approval. Final decisions rest with the relevant government authority.'}</p>
          <div className="reader-footer-bottom"><span>© {new Date().getFullYear()} Tanshu Online Premium Guides</span><span>Independent information • Official sources first</span></div>
        </div>
      </footer>fect, useState } from 'react';
import { ArrowLeft, ExternalLink, ShieldCheck, Home, Building2, Fingerprint, FileCheck2, Check, MessageCircle, Volume2 } from 'lucide-react';

type Props = { language: 'hi' | 'en'; onLanguageChange: () => void; onClose: () => void };

const officialLinks = [
  { label: 'UIDAI – Name update and FAQs', url: 'https://uidai.gov.in/hi/enrolment-and-update' },
  { label: 'UIDAI – Official circulars / SOP', url: 'https://uidai.gov.in/en/circulars' },
  { label: 'UIDAI – Acceptable supporting documents (PDF)', url: 'https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf' },
  { label: 'Book a free UIDAI appointment (opens in a new tab)', url: 'https://bookappointment.uidai.gov.in/' },
  { label: 'Find an Aadhaar centre (Bhuvan locator)', url: 'https://bhuvan-app3.nrsc.gov.in/aadhaar/' },
  { label: 'myAadhaar – official portal and status services', url: 'https://myaadhaar.uidai.gov.in/' },
  { label: 'UIDAI – Aadhaar Seva Kendra and charges', url: 'https://www.uidai.gov.in/en/aadhaar-seva-kendra' },
];


const caseGuidance = [
{ title:['छोटी स्पेलिंग गलती','Minor spelling error'], intro:['नाम वही है, केवल छोटी वर्तनी गलती है। पहले जाँचें कि गलती Aadhaar में है या मूल दस्तावेज़ में।','The identity is unchanged; first check whether the error is in Aadhaar or the original document.'], home:[['पहले Aadhaar और मूल पहचान दस्तावेज़ में नाम अक्षर-दर-अक्षर मिलाएँ।','Compare the Aadhaar name and original identity document letter by letter.'],['यदि मूल दस्तावेज़ में नाम सही है लेकिन Aadhaar में गलत है, तो उसी सही नाम/फोटो वाले UIDAI-स्वीकृत PoI के साथ केंद्र पर सुधार माँगें।','If the original document is correct but Aadhaar is wrong, request correction at the centre using the UIDAI-accepted PoI showing the correct name and photo.'],['यदि मूल दस्तावेज़ में ही नाम गलत है, तो पहले उसे जारी करने वाले विभाग/संस्था से ठीक कराएँ; गलत स्रोत दस्तावेज़ के आधार पर Aadhaar में सही नाम दर्ज कराने की कोशिश न करें।','If the source document itself is wrong, first correct it with the issuing authority; do not try to correct Aadhaar using an incorrect source document.'],['पुरानी अपडेट रसीद हो तो साथ रखें; यह पहले किए गए अनुरोध को समझने में मदद कर सकती है।','Carry an earlier update acknowledgement if available; it may help identify a previous request.']], centre:[['अधिकृत केंद्र पर मूल PoI दिखाकर सुधार का अनुरोध करें।','Request correction at an authorised centre with the original PoI.'],['अंग्रेज़ी और स्थानीय भाषा में नाम ध्यान से जाँचें।','Carefully check the name in English and the local language.'],['रसीद/URN लें और सुरक्षित रखें।','Collect and keep the acknowledgement/URN.']], verify:[['UIDAI दस्तावेज़ और अनुरोध की जाँच करेगा; जमा करने से अपडेट की गारंटी नहीं।','UIDAI verifies the document and request; submission does not guarantee an update.'],['रसीद के नंबर से आधिकारिक पोर्टल पर स्टेटस देखें।','Track status on official channels using the receipt number.'],['ऑपरेटर/लिप्यंतरण गलती हो तो 1947 पर सुधार/रीप्रोसेस पूछें।','For operator/transliteration errors, ask 1947 about correction or reprocessing.']], docs:[['सही नाम और फोटो वाला मान्य PoI।','Accepted PoI showing correct name and photograph.'],['मूल दस्तावेज़ और उपलब्ध पुरानी रसीद/अनुरोध संख्या।','Original document and any previous acknowledgement/request number.']], sample:['RAHUL KUMAR','RAHUL KUMAR','RAHUL KUMAR'], note:['छोटी वर्तनी गलती और UIDAI/ऑपरेटर की डेटा-एंट्री गलती अलग हैं।','A minor spelling variation and a UIDAI/operator data-entry error are different cases.'] },
{ title:['सरनेम जोड़ना/हटाना','Add or remove surname'], intro:['सरनेम जोड़ना, हटाना या नाम का क्रम बदलना अलग स्थितियाँ हैं। वयस्क और नाबालिग के नियम भी अलग हो सकते हैं।','Adding/removing a surname or changing name order are distinct cases. Adult and minor rules may differ.'], home:[['पहले तय करें कि सरनेम जोड़ना, हटाना या नाम का क्रम बदलना है।','Decide whether you are adding/removing a surname or changing name order.'],['ऐसा UIDAI-स्वीकृत PoI चुनें जिसमें वांछित पूरा नाम और फोटो हो।','Choose a UIDAI-accepted PoI showing the requested full name and photograph.'],['18 वर्ष से कम उम्र में संशोधित नाम वाले Birth Certificate और HoF शर्तें जाँचें।','For a person under 18, check the revised-name Birth Certificate and HoF conditions.']], centre:[['मूल PoI लेकर अधिकृत आधार केंद्र जाएँ।','Visit an authorised Aadhaar centre with the original PoI.'],['दस्तावेज़ में दर्ज क्रम के अनुसार पूरा नाम बताएं।','Provide the full name in the same order as the document.'],['अंग्रेज़ी और स्थानीय भाषा में नाम जाँचकर ही सबमिट कराएँ।','Check the name in English and the local language before submission.'],['रसीद/URN लें।','Collect the acknowledgement/URN.']], verify:[['UIDAI दस्तावेज़ की पात्रता और दर्ज नाम का मिलान करेगा।','UIDAI checks document eligibility and the name entered.'],['रसीद के नंबर से स्टेटस देखें।','Track status using the receipt number.'],['नाबालिग के कुछ HoF-based अपडेट में संशोधित नाम वाला Birth Certificate लागू होता है।','A revised-name Birth Certificate applies to certain HoF-based minor updates.']], docs:[['वयस्क: मांगा गया नाम और फोटो दिखाने वाला UIDAI-स्वीकृत PoI।','Adult: UIDAI-accepted PoI showing requested name and photograph.'],['नाबालिग: UIDAI शर्तों के अनुसार संशोधित नाम वाला Birth Certificate; HoF पात्रता जाँचें।','Minor: revised-name Birth Certificate under UIDAI conditions; check HoF eligibility.'],['मूल दस्तावेज़ और उपलब्ध पुरानी अपडेट रसीद।','Original documents and any previous update acknowledgement.']], sample:['RAHUL KUMAR','RAHUL KUMAR SHARMA','RAHUL KUMAR SHARMA'], note:['UIDAI की सूची में कुछ नाबालिग HoF-based नाम अपडेट के लिए संशोधित नाम वाला Birth Certificate निर्धारित है।','UIDAI specifies a revised-name Birth Certificate for certain HoF-based minor name updates.'] },
{ title:['शादी के बाद नाम बदलना','Name change after marriage'], intro:['शादी के बाद सरनेम बदलना और पूरे नाम में बड़ा बदलाव एक ही प्रक्रिया नहीं हैं। अपने केस पर लागू UIDAI SOP की शर्तें जाँचें।','A post-marriage surname change and a major full-name change are not the same process. Check the UIDAI SOP conditions for your case.'], home:[['Aadhaar में पुराने नाम और नए नाम वाले दस्तावेज़ों की तुलना करें।','Compare the old Aadhaar name with documents showing the new name.'],['UIDAI की नवीनतम Name Update SOP में विवाह/तलाक वाले केस का निर्धारित affidavit/annexure और PoI नियम पढ़ें।','Check the latest UIDAI Name Update SOP for the prescribed marriage/divorce affidavit/annexure and PoI rules.'],['विवाह/तलाक का प्रमाण और पहचान दस्तावेज़ मूल रूप में रखें।','Keep marriage/divorce evidence and identity documents in original form.']], centre:[['अधिकृत केंद्र पर विवाह के बाद नाम/सरनेम अपडेट का अनुरोध करें।','Request a post-marriage name/surname update at an authorised centre.'],['लागू UIDAI SOP के अनुसार निर्धारित affidavit/annexure और PoI दें।','Submit the prescribed affidavit/annexure and PoI under the applicable UIDAI SOP.'],['नए नाम की अंग्रेज़ी और स्थानीय भाषा में जाँच करें।','Check the new name in English and the local language.'],['रसीद/URN सुरक्षित रखें।','Keep the acknowledgement/URN safe.']], verify:[['UIDAI प्रस्तुत प्रमाण और लागू SOP के अनुसार अनुरोध जाँचेगा।','UIDAI reviews the request against submitted evidence and applicable SOP.'],['रसीद से स्टेटस ट्रैक करें; आवेदन देने से मंजूरी तय नहीं होती।','Track status using the receipt; submission does not guarantee approval.'],['अस्वीकृति पर कारण पढ़कर UIDAI 1947 से अगला कदम पूछें।','If rejected, read the reason and ask UIDAI 1947 for the next step.']], docs:[['विवाह/तलाक से संबंधित प्रमाण, जैसा आपके केस में लागू हो।','Marriage/divorce evidence, as applicable.'],['लागू UIDAI SOP में निर्धारित affidavit/annexure।','Affidavit/annexure prescribed by the applicable UIDAI SOP.'],['UIDAI सूची के अनुसार मान्य PoI और पुराने नाम का प्रमाण, जहाँ लागू हो।','UIDAI-accepted PoI and proof of former name, where required.']], sample:['PRIYA KUMARI','PRIYA KUMARI SHARMA','PRIYA KUMARI SHARMA'], note:['केवल Marriage Certificate को हर केस में पर्याप्त न मानें। लागू UIDAI SOP/Annexure की शर्त पहले जाँचें।','Do not assume a Marriage Certificate alone is sufficient. Check the applicable UIDAI SOP/annexure first.'] },
{ title:['पहला नाम या पूरा नाम बदलना','First-name or full-name change'], intro:['पहला नाम या पूरा नाम बदलना छोटी स्पेलिंग गलती से अलग प्रक्रिया है और इसमें विशेष प्रमाण की जरूरत होती है।','Changing the first or full name is different from a minor spelling correction and requires specific evidence.'], home:[['राज्य या केंद्र सरकार के आधिकारिक Gazette में प्रकाशित नाम परिवर्तन अधिसूचना तैयार करें।','Prepare the name-change notification published in the official State or Union Gazette.'],['Aadhaar में दर्ज पुराने नाम वाला फोटोयुक्त PoI रखें।','Keep a photo-bearing PoI showing the old name recorded in Aadhaar.'],['Gazette में दिए पते और Aadhaar के पते की UIDAI FAQ के अनुसार जाँच करें।','Check the Gazette address against Aadhaar as stated in UIDAI FAQ.']], centre:[['अधिकृत Aadhaar Seva Kendra पर पहले/पूरे नाम में बदलाव का अनुरोध करें।','Request a first/full-name change at an authorised Aadhaar Seva Kendra.'],['Gazette notification और पुराने नाम वाला PoI प्रस्तुत करें।','Present the Gazette notification and old-name PoI.'],['नए नाम की वर्तनी और क्रम सबमिट करने से पहले जाँचें।','Check spelling and order before submission.'],['रसीद/URN सुरक्षित रखें।','Keep the acknowledgement/URN safe.']], verify:[['UIDAI Gazette और पुराने नाम के प्रमाण सहित दस्तावेज़ जाँचेगा।','UIDAI verifies the Gazette and old-name supporting evidence.'],['रसीद के नंबर से स्टेटस देखें।','Track status using the receipt number.'],['अपडेट सीमा या अस्वीकृति पर UIDAI की exception प्रक्रिया पूछें।','If the update limit or rejection applies, ask about UIDAI’s exception process.']], docs:[['राज्य/केंद्र सरकार की Gazette notification।','State/Union Government Gazette notification.'],['Aadhaar में दर्ज पुराने नाम वाला फोटोयुक्त PoI।','Photo-bearing PoI showing the old name recorded in Aadhaar.'],['Gazette और Aadhaar पते की UIDAI FAQ शर्त जाँचें।','Check the UIDAI FAQ condition on Gazette and Aadhaar address.']], sample:['AMIT KUMAR','ARJUN KUMAR','ARJUN KUMAR'], note:['UIDAI FAQ पहले/पूरे नाम के बदलाव के लिए Gazette notification और पुराने नाम वाला PoI बताता है। पते की शर्त भी जाँचें।','UIDAI FAQ specifies a Gazette notification and old-name PoI for first/full-name changes. Check the address condition too.'] }
] as const;

const caseExamples = [
  [
    { old: 'ANIL KUMAR', next: 'ANEEL KUMAR', detail: 'काल्पनिक उदाहरण: Aadhaar में ANIL, दस्तावेज़ में ANEEL — सही दस्तावेज़ के अनुसार ANEEL दर्ज होगा' },
    { old: 'PRIYA KUMRI', next: 'PRIYA KUMARI', detail: 'अंतिम अक्षर की वर्तनी' },
    { old: 'RAHUL KUMR', next: 'RAHUL KUMAR', detail: 'नाम में एक अक्षर कम' },
  ],
  [
    { old: 'NEHA KUMARI', next: 'NEHA SHARMA', detail: 'सरनेम बदलने का उदाहरण' },
    { old: 'ROHIT KUMAR', next: 'ROHIT KUMAR SINGH', detail: 'सरनेम जोड़ने का उदाहरण' },
    { old: 'AMAN SINGH', next: 'AMAN', detail: 'सरनेम हटाने का उदाहरण' },
  ],
  [
    { old: 'PRIYA KUMARI', next: 'PRIYA SHARMA', detail: 'शादी के बाद सरनेम बदलने का उदाहरण' },
    { old: 'ANJALI VERMA', next: 'ANJALI SINGH', detail: 'नया पारिवारिक सरनेम' },
    { old: 'POOJA KUMARI', next: 'POOJA DEVI', detail: 'विवाह के बाद नाम में बदलाव' },
  ],
  [
    { old: 'AMIT KUMAR', next: 'ARJUN KUMAR', detail: 'पहला नाम बदलने का उदाहरण' },
    { old: 'RAJESH PRASAD', next: 'VIKAS KUMAR', detail: 'पूरा नाम बदलने का उदाहरण' },
    { old: 'SUNITA DEVI', next: 'SNEHA KUMARI', detail: 'पहचान में बड़ा नाम परिवर्तन' },
  ],
] as const;


// Media plan for the future Media Studio connection.
// Keep these stable keys when the admin upload workflow is added.
const mediaPlan = [
  [
    { key: 'aadhaar-name-spelling-poi', title: ['सही नाम वाला पहचान दस्तावेज़','Accepted identity proof with correct name'], kind: ['दस्तावेज़ का काल्पनिक नमूना','Fictional document sample'], brief: ['नाम और फोटो कहाँ देखें; PoI कॉलम में ✓ कैसे जाँचें।','Where to check the name and photo; how to verify the PoI tick.'], placement: ['दस्तावेज़ जाँच वाले भाग में','Beside document checklist'] },
    { key: 'aadhaar-name-spelling-form', title: ['नाम सुधार अनुरोध का फॉर्म डेमो','Name-correction request form demo'], kind: ['फॉर्म स्क्रीनशॉट / डेमो','Form screenshot / demo'], brief: ['मौजूदा नाम, सही नाम और अंग्रेज़ी/स्थानीय भाषा की जाँच।','Current name, corrected name and English/local-language review.'], placement: ['आधार केंद्र प्रक्रिया से पहले','Before centre process'] },
    { key: 'aadhaar-name-spelling-ack', title: ['अपडेट रसीद और URN का नमूना','Update acknowledgement and URN sample'], kind: ['रसीद का काल्पनिक नमूना','Fictional acknowledgement sample'], brief: ['रसीद पर अनुरोध संख्या कहाँ होती है; असली नंबर छिपा/काल्पनिक रहेगा।','Where the request number appears; use a fictional/redacted number.'], placement: ['स्टेटस ट्रैकिंग निर्देश के पास','Beside status-tracking instructions'] },
    { key: 'aadhaar-name-spelling-status', title: ['स्टेटस देखने का तरीका','How to check request status'], kind: ['आधिकारिक पोर्टल का स्क्रीनशॉट','Official portal screenshot'], brief: ['किस लिंक पर जाना है और रसीद का नंबर कहाँ भरना है।','Which official link to open and where to enter the receipt number.'], placement: ['सत्यापन और स्टेटस कार्ड में','Inside verification and status card'] },
  ],
  [
    { key: 'aadhaar-surname-before-after', title: ['सरनेम जोड़ने/हटाने के उदाहरण','Surname add/remove examples'], kind: ['पहले और बाद का दृश्य डेमो','Before/after visual demo'], brief: ['पुराना नाम और प्रस्तावित पूरा नाम अलग-अलग रंग में।','Old name and requested full name highlighted separately.'], placement: ['चुने हुए केस के उदाहरण में','In selected-case examples'] },
    { key: 'aadhaar-surname-poi', title: ['वांछित पूरे नाम वाला PoI','PoI showing the requested full name'], kind: ['दस्तावेज़ का काल्पनिक नमूना','Fictional document sample'], brief: ['नाम का क्रम और फोटो; UIDAI की सूची में PoI ✓।','Name order and photo; PoI tick in UIDAI list.'], placement: ['दस्तावेज़ जाँच वाले भाग में','Beside document checklist'] },
    { key: 'aadhaar-surname-form', title: ['सरनेम अपडेट फॉर्म डेमो','Surname update form demo'], kind: ['फॉर्म स्क्रीनशॉट / डेमो','Form screenshot / demo'], brief: ['सरनेम जोड़ने और हटाने के लिए अलग-अलग भरे हुए उदाहरण।','Separate filled examples for adding and removing a surname.'], placement: ['आधार केंद्र प्रक्रिया से पहले','Before centre process'] },
    { key: 'aadhaar-surname-ack', title: ['रसीद और स्टेटस ट्रैकिंग','Acknowledgement and status tracking'], kind: ['काल्पनिक रसीद + पोर्टल डेमो','Fictional receipt + portal demo'], brief: ['URN कहाँ मिलेगा और आधिकारिक पोर्टल पर कैसे जाँचेंगे।','Where to find the URN and how to check it officially.'], placement: ['सत्यापन और स्टेटस कार्ड में','Inside verification and status card'] },
  ],
  [
    { key: 'aadhaar-marriage-name-flow', title: ['शादी के बाद नाम बदलने का क्रम','Post-marriage name-change flow'], kind: ['दस्तावेज़ क्रम का इन्फोग्राफिक','Document-sequence infographic'], brief: ['पुराना नाम, विवाह-संबंधी प्रमाण, लागू शपथ-पत्र/Annexure और प्रस्तावित नाम का संबंध।','How former name, marriage evidence, applicable affidavit/annexure and requested name relate.'], placement: ['चुने हुए केस के रास्ते में','In selected-case route'] },
    { key: 'aadhaar-marriage-affidavit', title: ['लागू शपथ-पत्र/Annexure का नमूना','Applicable affidavit/annexure sample'], kind: ['केवल समझाने वाला काल्पनिक नमूना','Illustrative fictional sample only'], brief: ['कौन-सी जगह किस प्रकार की जानकारी माँग सकती है; इसे सरकारी असली फॉर्म न दिखाएँ।','Explain typical information fields; never present it as an official form.'], placement: ['दस्तावेज़ सूची के पास','Beside document list'] },
    { key: 'aadhaar-marriage-poi', title: ['पुराने और नए नाम का प्रमाण','Evidence for former and requested name'], kind: ['दस्तावेज़ तुलना डेमो','Document comparison demo'], brief: ['कौन-सा दस्तावेज़ किस नाम को साबित करता है।','Which document supports which name.'], placement: ['नाम उदाहरण वाले भाग में','In name examples'] },
    { key: 'aadhaar-marriage-status', title: ['आवेदन रसीद और स्टेटस','Acknowledgement and status'], kind: ['काल्पनिक रसीद + आधिकारिक लिंक','Fictional receipt + official link'], brief: ['URN/SRN और UIDAI से मदद लेने का रास्ता।','URN/SRN and how to seek UIDAI help.'], placement: ['सत्यापन और स्टेटस कार्ड में','Inside verification and status card'] },
  ],
  [
    { key: 'aadhaar-fullname-gazette', title: ['Gazette Notification का नमूना','Gazette Notification sample'], kind: ['काल्पनिक राजपत्र अंश','Fictional Gazette excerpt'], brief: ['प्रकाशन, नाम परिवर्तन और पहचान विवरण कहाँ देखें; असली व्यक्ति की जानकारी नहीं।','Where to identify publication and name-change details; no real person data.'], placement: ['चुने हुए केस के दस्तावेज़ भाग में','In selected-case documents'] },
    { key: 'aadhaar-fullname-old-poi', title: ['Aadhaar में दर्ज पुराने नाम वाला PoI','Old-name PoI matching Aadhaar'], kind: ['दस्तावेज़ का काल्पनिक नमूना','Fictional document sample'], brief: ['पुराने नाम और फोटो का मिलान कैसे करें।','How to compare the former name and photograph.'], placement: ['दस्तावेज़ जाँच वाले भाग में','Beside document checklist'] },
    { key: 'aadhaar-fullname-form', title: ['पहला/पूरा नाम बदलने का फॉर्म डेमो','First/full-name change form demo'], kind: ['फॉर्म स्क्रीनशॉट / डेमो','Form screenshot / demo'], brief: ['Gazette के अनुसार नाम का क्रम और वर्तनी भरने का दृश्य उदाहरण।','Visual example of entering the name order and spelling as in Gazette.'], placement: ['आधार केंद्र प्रक्रिया से पहले','Before centre process'] },
    { key: 'aadhaar-fullname-status', title: ['रसीद, स्टेटस और अपवाद प्रक्रिया','Acknowledgement, status and exception route'], kind: ['काल्पनिक रसीद + UIDAI help links','Fictional receipt + UIDAI help links'], brief: ['दो अपडेट की सीमा/अस्वीकृति पर सही सहायता लिंक।','Correct help route for update limit or rejection.'], placement: ['रिजेक्शन और मदद वाले भाग में','In rejection and help section'] },
  ],
] as const;

const caseOfficialLinks = [
  [
    { label: ['UIDAI स्वीकार्य दस्तावेज़ सूची (PoI कॉलम)','UIDAI acceptable document list (PoI column)'], url: 'https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf' },
    { label: ['नाम अपडेट FAQ','Name update FAQs'], url: 'https://uidai.gov.in/hi/enrolment-and-update' },
  ],
  [
    { label: ['UIDAI दस्तावेज़ सूची और PoI कॉलम','UIDAI document list and PoI column'], url: 'https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf' },
    { label: ['UIDAI नाम अपडेट FAQ','UIDAI name update FAQs'], url: 'https://uidai.gov.in/hi/enrolment-and-update' },
  ],
  [
    { label: ['UIDAI Name Update SOP / आधिकारिक सर्कुलर','UIDAI Name Update SOP / official circulars'], url: 'https://uidai.gov.in/en/circulars' },
    { label: ['UIDAI स्वीकार्य दस्तावेज़ सूची','UIDAI acceptable document list'], url: 'https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf' },
  ],
  [
    { label: ['पहले/पूरे नाम बदलाव पर UIDAI FAQ','UIDAI FAQ for first/full-name change'], url: 'https://uidai.gov.in/hi/enrolment-and-update' },
    { label: ['UIDAI स्वीकार्य दस्तावेज़ सूची','UIDAI acceptable document list'], url: 'https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf' },
  ],
] as const;


const WHATSAPP_NUMBER = '919360714846';
function WhatsAppHelp({ hi, topic, download = false }: { hi: boolean; topic: string; download?: boolean }) {
  const message = hi
    ? `नमस्ते Tanshu Online, मुझे Aadhaar Name Correction गाइड में "${topic}" के लिए मदद चाहिए। कृपया संबंधित लिंक/PDF भेजें या डाउनलोड करने में सहायता करें।`
    : `Hello Tanshu Online, I need help with "${topic}" in the Aadhaar Name Correction guide. Please share the relevant link/PDF or help me download it.`;
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  const actionLabel = hi ? `WhatsApp पर ${topic} की मदद लें` : `Get WhatsApp help for ${topic}`;
  return <div className="guide-whatsapp-help">
    <a className="guide-whatsapp-icon-link" href={href} target="_blank" rel="noreferrer" aria-label={actionLabel} title={actionLabel}>
      <MessageCircle size={18} strokeWidth={2.4} aria-hidden="true" />
    </a>
    <span className="guide-whatsapp-caption">{hi ? `WhatsApp पर ${topic} की मदद लें` : `Get help with ${topic} on WhatsApp`}</span>
    {download && <div className="guide-whatsapp-download">
      <b>{hi ? 'PDF डाउनलोड करने का तरीका:' : 'How to download the PDF:'}</b>
      <ol>
        <li>{hi ? 'ऊपर दिया UIDAI PDF लिंक खोलें; PDF नई टैब में खुलेगी।' : 'Open the UIDAI PDF link above; it opens in a new tab.'}</li>
        <li>{hi ? 'PDF में ऊपर Download (⬇) आइकन दबाएँ या मोबाइल में ⋮ मेन्यू से Download चुनें।' : 'Select the Download (⬇) icon, or choose Download from the ⋮ menu on mobile.'}</li>
        <li>{hi ? 'फाइल अपने Downloads फ़ोल्डर में देखें। डाउनलोड न हो तो WhatsApp आइकन दबाकर संदेश भेजें।' : 'Find the file in your Downloads folder. If it does not download, use the WhatsApp icon and send the prepared message.'}</li>
      </ol>
    </div>}
    <small className="guide-whatsapp-note">{hi ? 'संदेश तैयार होगा; हमें तभी मिलेगा जब आप WhatsApp में Send दबाएँगे।' : 'The message is prepared; we receive it only after you press Send in WhatsApp.'}</small>
  </div>;
}

export default function AadhaarNameGuide({ language, onLanguageChange, onClose }: Props) {
  const hi = language === 'hi';
  const [speechState, setSpeechState] = useState<'idle'|'speaking'|'paused'>('idle');
  const [speechNotice, setSpeechNotice] = useState('');
  const speakText = (rawText: string) => {
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      setSpeechNotice(hi ? 'इस ब्राउज़र में आवाज़ से पढ़ने की सुविधा उपलब्ध नहीं है।' : 'Read-aloud is not supported in this browser.');
      return;
    }
    const text = rawText.replace(/\s+/g, ' ').trim();
    if (!text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = hi ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.9;
    const voices = window.speechSynthesis.getVoices();
    const languageVoices = voices.filter(voice => voice.lang.toLowerCase().startsWith(hi ? 'hi' : 'en'));
    const femaleVoice = languageVoices.find(voice => /female|woman|girl|kalpana|heera|priya|swara|google हिन्दी|google hindi/i.test(voice.name));
    const preferredVoice = femaleVoice || languageVoices.find(voice => voice.lang.toLowerCase() === (hi ? 'hi-in' : 'en-in')) || languageVoices[0];
    if (hi && !languageVoices.length) {
      setSpeechNotice('आपके ब्राउज़र/डिवाइस में हिंदी आवाज़ उपलब्ध नहीं है। हिंदी भाषा की आवाज़ इंस्टॉल/सक्षम करके फिर कोशिश करें।');
      return;
    }
    if (preferredVoice) utterance.voice = preferredVoice;
    setSpeechNotice(femaleVoice ? (hi ? 'महिला हिंदी आवाज़ चुनी गई है।' : 'Female voice selected where available.') : (hi ? 'हिंदी आवाज़ उपलब्ध है; महिला आवाज़ की पहचान इस डिवाइस पर नहीं हो सकी।' : 'A device voice is selected; a female voice could not be identified on this device.'));
    utterance.onstart = () => setSpeechState('speaking');
    utterance.onend = () => setSpeechState('idle');
    utterance.onerror = () => { setSpeechState('idle'); setSpeechNotice(hi ? 'आवाज़ शुरू नहीं हो सकी। ब्राउज़र की भाषा/आवाज़ सेटिंग जाँचें।' : 'Audio could not start. Check your browser voice settings.'); };
    window.speechSynthesis.speak(utterance);
  };
  const stopReading = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeechState('idle');
  };
  const startReading = () => {
    const root = document.querySelector('.reader-body');
    if (!root) return;
    const content = root.cloneNode(true) as HTMLElement;
    content.querySelectorAll('.inline-speak-button').forEach(node => node.remove());
    speakText(content.textContent || '');
  };
  const toggleReading = () => {
    if (!('speechSynthesis' in window)) { startReading(); return; }
    if (speechState === 'speaking' && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setSpeechState('paused');
    } else if (speechState === 'paused' && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setSpeechState('speaking');
    } else {
      startReading();
    }
  };
  useEffect(() => () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }, [language]);
  const [selectedCase, setSelectedCase] = useState(0);
  useEffect(() => {
    const root = document.querySelector('.guide-reader');
    if (!root) return;
    const targets = root.querySelectorAll('.reader-hero h1, .reader-hero > p, .reader-body h2, .reader-body h3, .reader-body > aside p, .reader-body section > p, .reader-body section li, .reader-notice p, .selected-route-panel p, .reader-source-note p');
    const cleanups: Array<() => void> = [];
    targets.forEach((target) => {
      if (target.querySelector('.inline-speak-button')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'inline-speak-button';
      button.setAttribute('aria-label', hi ? 'यह हिस्सा सुनें' : 'Listen to this part');
      button.title = hi ? 'यह हिस्सा सुनें' : 'Listen to this part';
      button.textContent = hi ? '🔊 सुनें' : '🔊 Listen';
      const handler = (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
        const content = target.cloneNode(true) as HTMLElement;
        content.querySelectorAll('.inline-speak-button').forEach(node => node.remove());
        speakText(content.textContent || '');
      };
      button.addEventListener('click', handler);
      target.appendChild(button);
      cleanups.push(() => { button.removeEventListener('click', handler); button.remove(); });
    });
    return () => cleanups.forEach(cleanup => cleanup());
  }, [language, selectedCase]);

  useEffect(() => {
    const root = document.querySelector('.guide-reader');
    if (!root) return;
    const items = root.querySelectorAll('.reader-body section, .reader-notice, .reader-case-grid article, .reader-visual-card, .reader-steps li');
    items.forEach((item) => item.classList.add('guide-reveal'));
    if (!('IntersectionObserver' in window)) { items.forEach((item) => item.classList.add('is-visible')); return; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
  return <div className="guide-reader-overlay" role="dialog" aria-modal="true" aria-labelledby="aadhaar-name-guide-title">
    <div className="guide-reader">
      <div className="guide-reader-top">
        <a className="reader-brand" href="#" onClick={(event)=>{event.preventDefault();onClose();}} aria-label="Tanshu Online Premium Guides home"><span className="reader-brand-mark">T<span>.</span></span><span><b>TANSHU ONLINE</b><small>PREMIUM GUIDES</small></span></a>
        <nav className="reader-nav-links" aria-label={hi?'मुख्य नेविगेशन':'Main navigation'}>
          <a href="#guides" onClick={onClose}>{hi?'समस्या खोजें':'Find a problem'}</a>
          <a href="#how-it-works" onClick={onClose}>{hi?'कैसे मदद मिलेगी':'How it works'}</a>
          <a href="#trust" onClick={onClose}>{hi?'हमारा तरीका':'Our approach'}</a>
          <a href="#guides" onClick={onClose} className="reader-back">{hi?'सभी गाइड पर लौटें':'Back to all guides'}</a>
        </nav>
        <div className="reader-top-actions"><button className="reader-language-button" onClick={()=>{stopReading();onLanguageChange();}}><span>文</span>{hi?'हिंदी':'English'}</button></div>
      </div>
      <div className="reader-audio-bar" role="group" aria-label={hi?'गाइड सुनने के विकल्प':'Guide audio controls'}>
        <span><Volume2 size={17}/>{hi?'गाइड सुनें':'Listen to this guide'}</span>
        <button onClick={toggleReading} className="reader-audio-primary">{speechState==='speaking'?(hi?'रोकें':'Pause'):speechState==='paused'?(hi?'जारी रखें':'Resume'):(hi?'सुनना शुरू करें':'Start listening')}</button>
        {speechState!=='idle'&&<button onClick={stopReading} className="reader-audio-stop">{hi?'बंद करें':'Stop'}</button>}
        <small>{hi?'आपके डिवाइस/ब्राउज़र की आवाज़ का उपयोग होगा; कोई ऑडियो अपलोड नहीं होता।':'Uses your device/browser voice; no audio is uploaded.'}</small>
        {speechNotice && <small className="reader-speech-notice" role="status">{speechNotice}</small>}
      </div>
      <header className="reader-hero"><div className="reader-kicker"><ShieldCheck size={16}/> {hi?'UIDAI के आधिकारिक स्रोतों पर आधारित':'Based on official UIDAI sources'}</div><h1 id="aadhaar-name-guide-title">{hi?'आधार कार्ड में नाम और सरनेम सुधार':'Aadhaar name and surname correction'}</h1><p>{hi?'नाम की स्पेलिंग, सरनेम, शादी के बाद नाम बदलना, पूरे नाम में बदलाव और आवेदन रिजेक्ट होने पर सही अगला कदम।':'A practical guide to spelling corrections, surname changes, post-marriage name changes, full-name changes and what to do after rejection.'}</p><div className="reader-meta"><span>{hi?'लागू क्षेत्र: पूरे भारत में':'Coverage: All India'}</span><span>{hi?'अंतिम स्रोत जाँच: 26 दिसंबर 2026':'Source review: 26 December 2026'}</span></div></header>
      <div className="reader-body">
        <aside className="reader-notice"><b>{hi?'सबसे जरूरी बात':'Important first'}</b><p>{hi?'आधार में नाम का सामान्य सुधार ऑनलाइन myAadhaar से नहीं होता। UIDAI के अनुसार नाम/सरनेम में बदलाव के लिए अधिकृत Aadhaar Enrolment/Update Centre जाना होता है। केवल पता और दस्तावेज़ अपडेट जैसी कुछ सेवाएँ ऑनलाइन उपलब्ध हैं।':'A normal Aadhaar name correction cannot be completed online through myAadhaar. UIDAI directs residents to an authorised Aadhaar Enrolment/Update Centre for name or surname changes. Some other services, such as address and document update, have online routes.'}</p></aside>

        <section><h2>{hi?'1. पहले अपनी समस्या पहचानें':'1. Identify your case first'}</h2><div className="reader-case-grid">
          <button type="button" className={selectedCase===0?'reader-choice selected':'reader-choice'} aria-pressed={selectedCase===0} onClick={()=>setSelectedCase(0)}><span className="choice-check"><Check size={15}/></span><span className="choice-title"><b>{hi?'छोटी स्पेलिंग गलती':'Minor spelling error'}</b></span><p>{hi?'नाम वही है, लेकिन अक्षर/वर्तनी गलत है। सही नाम दिखाने वाला मान्य PoI दस्तावेज़ तैयार रखें।':'The intended name is unchanged but its spelling is wrong. Prepare an accepted Proof of Identity (PoI) document showing the correct name.'}</p></button>
          <button type="button" className={selectedCase===1?'reader-choice selected':'reader-choice'} aria-pressed={selectedCase===1} onClick={()=>setSelectedCase(1)}><span className="choice-check"><Check size={15}/></span><span className="choice-title"><b>{hi?'सरनेम जोड़ना/हटाना':'Add or remove surname'}</b></span><p>{hi?'सरनेम जोड़ने या हटाने के लिए ऐसा स्वीकार्य दस्तावेज़ चुनें जिसमें वांछित नाम दर्ज हो। नाबालिग के कुछ HoF-based minor updates के लिए अलग नियम हैं।':'Use an accepted document that carries the requested name. Specific HoF-based minor name updates for children have separate conditions.'}</p></button>
          <button type="button" className={selectedCase===2?'reader-choice selected':'reader-choice'} aria-pressed={selectedCase===2} onClick={()=>setSelectedCase(2)}><span className="choice-check"><Check size={15}/></span><span className="choice-title"><b>{hi?'शादी के बाद नाम बदलना':'Name change after marriage'}</b></span><p>{hi?'शादी/तलाक के बाद सरनेम बदलने के लिए UIDAI की लागू Name Update SOP में दिए गए विशेष दस्तावेज़ और शपथ-पत्र की शर्त जाँचें। केवल Marriage Certificate को हर केस में पर्याप्त न मानें।':'Check the specific documents and affidavit requirements in UIDAI’s applicable Name Update SOP for a post-marriage/divorce surname change. Do not assume a Marriage Certificate alone is sufficient.'}</p></button>
          <button type="button" className={selectedCase===3?'reader-choice selected':'reader-choice'} aria-pressed={selectedCase===3} onClick={()=>setSelectedCase(3)}><span className="choice-check"><Check size={15}/></span><span className="choice-title"><b>{hi?'पहला नाम या पूरा नाम बदलना':'First-name or full-name change'}</b></span><p>{hi?'UIDAI की स्वीकार्य दस्तावेज़ सूची में Gazette notification को इस श्रेणी के लिए PoI के रूप में सूचीबद्ध किया गया है। UIDAI FAQ Gazette notification, Aadhaar में दर्ज पुराने नाम वाला PoI और Gazette में Aadhaar से मेल खाता पता बताता है।':'UIDAI lists a Gazette notification as PoI for a first-name or full-name change. Its FAQ also says to provide the Gazette copy and an old PoI carrying the name currently in Aadhaar.'}</p></button>
        </div></section>

        <section className="reader-visual-card"><h2>{hi?'अब आगे क्या होगा?':'What happens next?'}</h2><p className="reader-section-intro">{hi?'आपने जो समस्या ऊपर चुनी है, उसी के अनुसार नीचे उसका रास्ता और जानकारी दिखाई जा रही है। नाम का अपडेट अधिकृत आधार केंद्र पर होता है; घर से आप तैयारी कर सकते हैं।':'The guidance below follows the problem you selected above. The name update itself is completed at an authorised Aadhaar centre; you can prepare from home.'}</p><div className="reader-route-grid">{(['home','centre','verify'] as const).map((stage,index)=>{const icons=[<Home size={20}/>,<Building2 size={20}/>,<Fingerprint size={20}/>];const titles=hi?['1. घर बैठे तैयारी','2. आधार केंद्र पर','3. सत्यापन और स्टेटस']:['1. Prepare at home','2. At the Aadhaar centre','3. Verification and status'];const labels=hi?['तैयारी का चरण','मुख्य अपडेट चरण','जाँच और ट्रैकिंग']:['Preparation','Main update step','Verification and tracking'];return <article className="route-info-card" key={stage}><span className={'route-icon '+stage}>{icons[index]}</span><b>{titles[index]}</b><ul className="route-bullet-list">{caseGuidance[selectedCase][stage].map((point,pointIndex)=><li key={pointIndex}>{point[hi?0:1]}</li>)}</ul><small>{labels[index]}</small></article>})}</div></section>

        <section><h2>{hi?'2. आपके चुने हुए केस का सही रास्ता':'2. The right route for your selected case'}</h2>
          <div className="selected-route-panel" aria-live="polite"><div className="selected-route-heading"><span className="selected-route-check"><Check size={17}/></span><div><small>{hi?'आपका चुना हुआ केस':'YOUR SELECTED CASE'}</small><b>{caseGuidance[selectedCase].title[hi?0:1]}</b></div></div><p>{caseGuidance[selectedCase].intro[hi?0:1]}</p><h3>{hi?'इस केस के लिए दस्तावेज़':'Documents for this case'}</h3><ul className="case-document-list">{caseGuidance[selectedCase].docs.map((point,index)=><li key={index}>{point[hi?0:1]}</li>)}</ul><p className="reader-caution">{caseGuidance[selectedCase].note[hi?0:1]}</p></div>
          <p className="reader-caution">{hi?'नाबालिग, UIDAI डेटा एंट्री गलती और क्षेत्रीय भाषा की गलती अलग स्थितियाँ हैं। इन मामलों में संबंधित UIDAI SOP Annexure जाँचें।':'Minor cases, UIDAI data-entry errors and regional-language errors have separate conditions. Check the relevant UIDAI SOP annexure.'}</p>
        </section>

        <section className="reader-visual-card"><h2>{hi?'नाम में बदलाव के उदाहरण — देखकर समझें':'Name-change examples — visual walkthrough'}</h2><p className="reader-section-intro">{hi?'नीचे पुराने Aadhaar नाम और प्रस्तावित सही नाम की तुलना है। ये केवल काल्पनिक उदाहरण हैं, किसी वास्तविक व्यक्ति या सरकारी रिकॉर्ड के नहीं।':'Compare the existing Aadhaar name with the proposed corrected name. These are fictional examples, not real people or government records.'}</p><div className="name-example-grid">{caseExamples[selectedCase].map((example,index)=><article className="name-example-card" key={index}><div className="example-topline"><span>{hi?'उदाहरण':'EXAMPLE'} {index+1}</span><small>{example.detail}</small></div><div className="name-compare"><div className="name-before"><small>{hi?'Aadhaar में अभी':'CURRENT AADHAAR NAME'}</small><b>{example.old}</b></div><div className="name-arrow">→</div><div className="name-after"><small>{hi?'दस्तावेज़ के अनुसार प्रस्तावित नाम':'NAME AS SUPPORTED BY DOCUMENT'}</small><b>{example.next}</b></div></div><div className="document-demo"><div className="document-demo-head"><FileCheck2 size={17}/><b>{hi?'दस्तावेज़-जैसा डेमो':'DOCUMENT-STYLE DEMO'}</b><span>{hi?'काल्पनिक':'SAMPLE'}</span></div><div className="document-demo-body"><div className="demo-photo">{hi?'फोटो':'PHOTO'}</div><div className="demo-fields"><small>{hi?'नाम / NAME':'NAME'}</small><strong>{example.next}</strong><small>{hi?'दस्तावेज़ प्रकार / DOCUMENT TYPE':'DOCUMENT TYPE'}</small><b>{hi?'उदाहरण: फोटोयुक्त पहचान-पत्र':'Example: photo identity document'}</b></div></div><p>{hi?'यह UIDAI का असली फॉर्म या प्रमाण-पत्र नहीं है। केवल यह दिखाने के लिए है कि नाम कहाँ और कैसे पढ़ना है।':'This is not an actual UIDAI form or certificate. It only illustrates where to read the name.'}</p></div></article>)}</div>
          <div className="reader-visual-card media-plan-section">
            <div className="media-plan-heading"><div><h3>{hi?'इस केस में कौन-सी फोटो/स्क्रीनशॉट दिखेगा?':'Which photos/screenshots belong to this case?'}</h3><p>{hi?'हर केस के लिए नीचे मीडिया का तय नक्शा है। अभी काल्पनिक डेमो दिखेगा; बाद में Media Studio से असली गाइड-डेमो अपलोड करके इन्हीं जगहों पर जोड़ा जाएगा।':'Each case has a defined media map below. Illustrative demos appear for now; later, uploads from Media Studio will populate these exact slots.'}</p></div><span className="media-plan-tag">{hi?'मीडिया प्लान':'MEDIA PLAN'}</span></div>
            <div className="media-plan-grid">{mediaPlan[selectedCase].map((item,index)=><article className="media-plan-card" key={item.key}><div className="media-plan-visual"><div className="media-plan-icon">{index===0?'▧':index===1?'▤':index===2?'▣':'⌕'}</div><span>{hi?'डेमो स्लॉट':'DEMO SLOT'} {index+1}</span><b>{item.kind[hi?0:1]}</b><small>{item.key}</small></div><div className="media-plan-copy"><b>{item.title[hi?0:1]}</b><p>{item.brief[hi?0:1]}</p><small>{hi?'दिखाने की जगह: ':'Placement: '}{item.placement[hi?0:1]}</small></div></article>)}</div>
            <div className="media-plan-footnote">{hi?'एडमिन के लिए तय कुंजी: ':'Future admin media keys: '}{mediaPlan[selectedCase].map(item=>item.key).join(' · ')}</div>
          </div>
          <div className="case-official-links"><b>{hi?'इस केस के लिए सीधे सरकारी स्रोत':'Official sources for this case'}</b><p>{hi?'लिंक नई टैब में खुलेगा। जानकारी देखकर इस गाइड वाली टैब पर लौटें—आपका चुना हुआ केस यहीं बना रहेगा।':'Links open in a new tab. After checking the official information, return to this guide tab; your selected case will remain here.'}</p><div>{caseOfficialLinks[selectedCase].map(item=><a href={item.url} target="_blank" rel="noreferrer" key={item.url}>{item.label[hi?0:1]} <ExternalLink size={13}/></a>)}</div></div>
          <div className="reader-demo-form"><div className="demo-form-title"><FileCheck2 size={18}/><b>{hi?'फॉर्म कैसे समझें — काल्पनिक स्क्रीन डेमो':'Understand the form — illustrative screen demo'}</b><span>{hi?'असली सरकारी फॉर्म नहीं':'NOT AN OFFICIAL FORM'}</span></div><div className="demo-form-fields"><div><small>{hi?'मौजूदा Aadhaar नाम':'CURRENT AADHAAR NAME'}</small><b>{caseExamples[selectedCase][0].old}</b></div><div><small>{hi?'समर्थन दस्तावेज़ में नाम':'NAME ON SUPPORTING DOCUMENT'}</small><b>{caseExamples[selectedCase][0].next}</b></div><div className="demo-form-highlight"><small>{hi?'ऑपरेटर द्वारा दर्ज किया जाने वाला प्रस्तावित नाम':'REQUESTED NAME TO BE ENTERED'}</small><b>{caseExamples[selectedCase][0].next}</b></div><div><small>{hi?'जमा करने से पहले क्या जाँचें?':'CHECK BEFORE SUBMISSION'}</small><b>{hi?'अंग्रेज़ी + स्थानीय भाषा + नाम का क्रम':'English + local language + name order'}</b></div></div><p className="demo-form-explanation">{hi?'इस उदाहरण में Aadhaar पर ANIL KUMAR है, लेकिन सही समर्थन दस्तावेज़ पर ANEEL KUMAR लिखा है। यदि दस्तावेज़ UIDAI की सूची में आपके केस के लिए मान्य है, तो ऑपरेटर से उसी दस्तावेज़ के अनुसार ANEEL KUMAR दर्ज कराने और अंग्रेज़ी/स्थानीय भाषा की वर्तनी जाँचने को कहें।':'In this example, Aadhaar says ANIL KUMAR, while the correct supporting document says ANEEL KUMAR. If that document is valid for your case under UIDAI rules, ask the operator to enter ANEEL KUMAR exactly as shown and verify both English and local-language spellings.'}</p><p>{hi?'यह केवल पढ़ाने के लिए बनाया गया नमूना है। असली आवेदन केंद्र के अधिकृत सॉफ्टवेयर/फॉर्म में ऑपरेटर दर्ज करता है। किसी निजी Aadhaar नंबर या OTP को यहाँ न डालें।':'This is a teaching mock-up only. The operator enters the request in the authorised centre software/form. Never enter a real Aadhaar number or OTP here.'}</p></div>
          <div className="reader-caution">{hi?'ध्यान दें: नाम बदलने का उदाहरण यह साबित नहीं करता कि कोई खास दस्तावेज़ आपके केस में स्वीकार होगा। दस्तावेज़ की पात्रता UIDAI की वर्तमान सूची में अलग से जाँचें।':'Important: an example does not mean a particular document is automatically accepted for your case. Verify eligibility in UIDAI’s current list.'}</div></section>

        <section><h2>{hi?'3. दस्तावेज़ साथ ले जाने से पहले क्या जाँचें?':'3. What to check before carrying a document'}</h2><p>{hi?'ऊपर चुने गए केस के दस्तावेज़ अलग हो सकते हैं। नीचे दी गई जाँच हर बार करें—इससे गलत दस्तावेज़ लेकर केंद्र जाने की संभावना कम होगी।':'The documents for your selected case may differ. Use this checklist each time to avoid visiting the centre with the wrong proof.'}</p><div className="document-check-grid"><article><span>01</span><b>{hi?'नाम और फोटो दोनों देखें':'Check name and photograph'}</b><p>{hi?'PoI यानी पहचान के प्रमाण में आपका नाम और आपकी फोटो दोनों होने चाहिए। केवल नाम लिखा हुआ कागज़ PoI नहीं बन जाता।':'A Proof of Identity (PoI) must contain both your name and photograph. A paper showing only your name is not automatically PoI.'}</p></article><article><span>02</span><b>{hi?'UIDAI सूची में सही कॉलम देखें':'Check the correct UIDAI column'}</b><p>{hi?'दस्तावेज़ सूची में PoI के सामने ✓ होना चाहिए। PoA, PoR और जन्म-तिथि वाले कॉलम अलग उद्देश्य के लिए हैं।':'The UIDAI list must show ✓ under PoI. PoA, PoR and date-of-birth columns serve different purposes.'}</p></article><article><span>03</span><b>{hi?'मूल दस्तावेज़ साथ रखें':'Carry the original document'}</b><p>{hi?'जारी करने वाली संस्था का असली कार्ड/कागज़ साथ ले जाएँ। केंद्र पर जाँच/स्कैन के बाद उसे वापस लें। केवल फोटो-कॉपी पर निर्भर न रहें।':'Carry the original card/paper issued by the authority. Collect it back after verification/scanning at the centre; do not rely only on a photocopy.'}</p></article><article><span>04</span><b>{hi?'पुरानी रसीद कब जरूरी है?':'When is an old receipt needed?'}</b><p>{hi?'अगर पहले नाम अपडेट कराया था, अनुरोध रिजेक्ट हुआ था या अपडेट सीमा/पुराने अनुरोध की जाँच हो रही है, तो पुरानी acknowledgement slip साथ रखें। उस पर URN/EID जैसे नंबर हो सकते हैं।':'Carry an earlier acknowledgement slip if you previously requested a name update, it was rejected, or UIDAI needs to review the earlier request/update limit. It may contain a URN/EID.'}</p></article></div><div className="case-official-links"><b>{hi?'दस्तावेज़ सूची — यहीं से खोलें या डाउनलोड करें':'Document list — open or download directly'}</b><div><a href="https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf" target="_blank" rel="noreferrer">{hi?'UIDAI की आधिकारिक PDF डाउनलोड/खोलें':'Open/download the official UIDAI PDF'} <ExternalLink size={13}/></a><a href="https://uidai.gov.in/en/enrolment-and-updates" target="_blank" rel="noreferrer">{hi?'UIDAI की दस्तावेज़ और फॉर्म वाली वेबसाइट खोलें':'Open UIDAI documents and forms page'} <ExternalLink size={13}/></a></div><p>{hi?'PDF में PoI (पहचान), PoA (पता), PoR (रिश्ता) और PDB (जन्म-तिथि) के अलग-अलग कॉलम देखें। हर दस्तावेज़ के सामने ✓ का मतलब उसी श्रेणी में स्वीकार्यता है।':'In the PDF, check the separate PoI (identity), PoA (address), PoR (relationship) and PDB (date of birth) columns. A tick indicates acceptance for that specific category.'}</p></div><p className="reader-caution">{hi?'याद रखें: किसी दस्तावेज़ का उदाहरण देना उसकी मंजूरी की गारंटी नहीं है। UIDAI की लाइव सूची और आपके केस की विशेष शर्त ही अंतिम आधार है।':'Remember: an example is not a guarantee of acceptance. The live UIDAI list and your case-specific conditions are the final reference.'}</p></section>

        <section className="reader-glossary"><h2>{hi?'सरकारी शब्दों का आसान मतलब':'Government terms, in simple words'}</h2><div className="glossary-grid">
          <div className="glossary-feature"><b>PoI — Proof of Identity (पहचान का प्रमाण)</b><p>{hi?'इसका पूरा नाम Proof of Identity है। आसान भाषा में: ऐसा दस्तावेज़ जो आपकी पहचान बताए और जिस पर आपका नाम तथा आपकी फोटो दोनों हों। उदाहरण के तौर पर पासपोर्ट, PAN कार्ड, वोटर ID या ड्राइविंग लाइसेंस तभी उपयोगी हैं जब UIDAI की मौजूदा सूची में उस दस्तावेज़ को PoI के रूप में ✓ दिया गया हो और आपकी जानकारी/फोटो सही हो। हर कार्ड हर केस में अपने-आप मान्य नहीं होता।':'A document that proves who you are and contains both your name and photograph. Examples may include a passport, PAN card, voter ID or driving licence only where the current UIDAI list marks that document as PoI and its details meet the rules. No card is automatically valid for every case.'}</p><a href="https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf" target="_blank" rel="noreferrer">{hi?'PoI वाले कॉलम में ✓ देखकर जाँचें':'Check the PoI column for ✓'} <ExternalLink size={12}/></a></div>
          <div><b>URN / SRN — Update Request Number / Service Request Number</b><p>{hi?'अपडेट अनुरोध संख्या: केंद्र की रसीद पर छपा नंबर, जिससे अपने आवेदन की स्थिति देखी जाती है। पुरानी रसीद तभी साथ रखें जब पहले भी नाम अपडेट कराया हो या UIDAI ने पुराने अनुरोध का नंबर माँगा हो।':'The number printed on the acknowledgement for tracking an update/service request. Carry an old receipt only if you previously requested an update or UIDAI asks for the earlier request details.'}</p></div>
          <div><b>Original document — मूल दस्तावेज़</b><p>{hi?'जिस संस्था ने दस्तावेज़ जारी किया है उसका असली कागज़/कार्ड या मूल डिजिटल दस्तावेज़। उसकी साफ फोटो-कॉपी को मूल दस्तावेज़ न समझें। केंद्र पर दिखाने के बाद मूल दस्तावेज़ वापस लेना न भूलें।':'The original paper/card issued by the authority, or the original verifiable digital document. A photocopy is not the original. Collect your original back after verification at the centre.'}</p></div>
          <div><b>PoA — Proof of Address</b><p>{hi?'पते का प्रमाण: ऐसा दस्तावेज़ जिसमें आपका वर्तमान पता दर्ज हो।':'A document that establishes your address.'}</p></div>
          <div><b>PoR — Proof of Relationship</b><p>{hi?'रिश्ते का प्रमाण: ऐसा दस्तावेज़ जो परिवार के सदस्य/HoF से आपका संबंध दिखाए।':'A document that establishes your relationship to a family member or Head of Family.'}</p></div>
          <div><b>PDB — Proof of Date of Birth</b><p>{hi?'जन्म-तिथि का प्रमाण: ऐसा दस्तावेज़ जो आपकी जन्म तारीख साबित करे।':'A document that establishes your date of birth.'}</p></div>
          <div><b>HoF — Head of Family</b><p>{hi?'परिवार का मुखिया: UIDAI की प्रक्रिया में वह परिवार सदस्य जिसके आधार पर पात्र पारिवारिक सदस्य का विवरण सत्यापित हो सकता है।':'Head of Family: the family member used for eligible family-based verification under UIDAI rules.'}</p></div>
          <div><b>SOP — Standard Operating Procedure</b><p>{hi?'मानक कार्य-प्रक्रिया: विभाग द्वारा जारी आधिकारिक नियम/कदम जिनके अनुसार काम किया जाता है।':'The official step-by-step procedure issued by an authority.'}</p></div>
          <div><b>Affidavit / शपथ-पत्र</b><p>{hi?'लिखित घोषणा जिसे निर्धारित तरीके से शपथ लेकर/सत्यापित कराकर दिया जाता है।':'A written declaration sworn or attested through the prescribed process.'}</p></div>
          <div><b>Annexure / परिशिष्ट</b><p>{hi?'मुख्य सरकारी नियम या SOP के साथ जुड़ा अलग निर्धारित फॉर्म/नमूना।':'A prescribed form or attachment included with an official SOP.'}</p></div>
          <div><b>Gazette Notification</b><p>{hi?'राजपत्र अधिसूचना: सरकार के आधिकारिक राजपत्र में प्रकाशित नाम परिवर्तन की सूचना।':'A name-change notice published in the government’s official Gazette.'}</p></div>
        </div></section>

        <section><h2>{hi?'4. Aadhaar Centre पर प्रक्रिया':'4. Process at an Aadhaar Centre'}</h2><ol className="reader-steps">
          <li><b>{hi?'सही केंद्र खोजें':'Find an authorised centre'}</b><p>{hi?'अपने PIN code या क्षेत्र से नजदीकी केंद्र खोजें और वहाँ नाम अपडेट की सुविधा उपलब्ध है या नहीं जाँचें।':'Search by PIN code or area and check whether name update is available at that centre.'}</p><p className="inline-official-link"><a href="https://bhuvan-app3.nrsc.gov.in/aadhaar/" target="_blank" rel="noreferrer">{hi?'UIDAI/Bhuvan का सीधा Aadhaar Centre Locator खोलें':'Open the official Aadhaar Centre Locator'} <ExternalLink size={13}/></a></p><WhatsAppHelp hi={hi} topic={hi?'Aadhaar Centre Locator':'Aadhaar Centre Locator'} /></li>
          <li><b>{hi?'मूल दस्तावेज़ साथ ले जाएँ':'Carry original documents'}</b><p>{hi?'UIDAI की सूची में आपके केस के लिए मान्य दस्तावेज़ का मूल कार्ड/कागज़ साथ ले जाएँ। ऑपरेटर जाँच/स्कैन के बाद मूल दस्तावेज़ वापस करे—उसे वहीं वापस लेना न भूलें।':'Carry the original card/paper that is accepted for your case in UIDAI’s list. The operator should return it after checking/scanning; make sure you collect it.'}</p><p className="inline-official-link"><a href="https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf" target="_blank" rel="noreferrer">{hi?'स्वीकार्य दस्तावेज़ों की UIDAI PDF सूची खोलें/डाउनलोड करें':'Open/download UIDAI’s acceptable documents PDF'} <ExternalLink size={13}/></a></p><WhatsAppHelp hi={hi} topic={hi?'UIDAI स्वीकार्य दस्तावेज़ सूची PDF (PoI/PoA/PoR/PDB)':'UIDAI acceptable documents list PDF (PoI/PoA/PoR/PDB)'} download /></li>
          <li><b>{hi?'नाम की सही वर्तनी ध्यान से बताएं':'Confirm the exact spelling'}</b><p>{hi?'अपडेट स्क्रीन पर अंग्रेज़ी और स्थानीय भाषा में नाम ध्यान से जाँचें। नाम/क्रम आपके मान्य समर्थन दस्तावेज़ से मेल खाना चाहिए। सबमिट करने से पहले ऑपरेटर से पढ़कर पुष्टि करें।':'Check the name in English and the local language on the update screen. The name/order should match your accepted supporting document. Ask the operator to show it to you before submission.'}</p><p className="inline-official-link"><a href="https://www.uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf" target="_blank" rel="noreferrer">{hi?'नाम के प्रमाण के लिए UIDAI की PoI सूची देखें':'Check UIDAI’s PoI document list for name proof'} <ExternalLink size={13}/></a></p></li>
          <li><b>{hi?'बायोमेट्रिक सत्यापन और शुल्क':'Biometric verification and fee'}</b><p>{hi?'केंद्र पर आवश्यक प्रमाणीकरण पूरा करें और निर्धारित शुल्क ही दें। रसीद/acknowledgement slip अवश्य लें।':'Complete the required authentication, pay only the prescribed fee and collect the acknowledgement slip.'}</p></li>
          <li><b>{hi?'URN/SRN सुरक्षित रखें और स्टेटस देखें':'Keep the URN/SRN and track status'}</b><p>{hi?'रसीद पर दिया अपडेट अनुरोध नंबर सुरक्षित रखें। myAadhaar के आधिकारिक पोर्टल पर उपलब्ध Track Enrolment/Update Status विकल्प से स्थिति जाँचें।':'Keep the update request number printed on the acknowledgement. Use the Track Enrolment/Update Status option on the official myAadhaar portal.'}</p><p className="inline-official-link"><a href="https://myaadhaar.uidai.gov.in/" target="_blank" rel="noreferrer">{hi?'myAadhaar पर स्टेटस देखें':'Track status on myAadhaar'} <ExternalLink size={13}/></a></p><WhatsAppHelp hi={hi} topic={hi?'myAadhaar URN/SRN अपडेट स्टेटस लिंक':'myAadhaar URN/SRN update status link'} /></li>
        </ol><div className="case-official-links"><b>{hi?'केंद्र जाने और आवेदन ट्रैक करने के सीधे लिंक':'Direct links to find a centre and track your request'}</b><div><a href="https://bookappointment.uidai.gov.in/" target="_blank" rel="noreferrer">{hi?'मुफ्त UIDAI अपॉइंटमेंट बुक करें':'Book a free UIDAI appointment'} <ExternalLink size={13}/></a><a href="https://bhuvan-app3.nrsc.gov.in/aadhaar/" target="_blank" rel="noreferrer">{hi?'नजदीकी आधार केंद्र खोजें':'Find an Aadhaar centre'} <ExternalLink size={13}/></a><a href="https://myaadhaar.uidai.gov.in/" target="_blank" rel="noreferrer">{hi?'myAadhaar पोर्टल खोलें':'Open myAadhaar portal'} <ExternalLink size={13}/></a></div><p>{hi?'ये लिंक नई टैब में खुलेंगे। काम पूरा देखकर इसी गाइड पर लौट सकते हैं।':'These links open in a new tab. Return to this guide after completing the official step.'}</p></div></section>

        <section><h2>{hi?'5. कितनी बार नाम बदल सकते हैं?':'5. How many times can the name be updated?'}</h2><p className="inline-official-link"><a href="https://uidai.gov.in/hi/enrolment-and-update" target="_blank" rel="noreferrer">{hi?'UIDAI के नाम अपडेट FAQ और नियम देखें':'Read UIDAI name-update FAQs and rules'} <ExternalLink size={13}/></a></p><p>{hi?'UIDAI की प्रकाशित नीति के अनुसार Aadhaar में नाम अधिकतम दो बार अपडेट किया जा सकता है। यह सीमा पूरी होने पर सामान्य केंद्र प्रक्रिया से तीसरा बदलाव नहीं होता; UIDAI के निर्धारित exception process और क्षेत्रीय कार्यालय की प्रक्रिया लागू हो सकती है। केवल आवेदन देने से मंजूरी की गारंटी नहीं होती।':'UIDAI’s published policy allows a name update up to two times. After the limit is exhausted, a third change is not handled through the ordinary centre process; UIDAI’s prescribed exception process and Regional Office route may apply. Submission does not guarantee approval.'}</p><p>{hi?'यदि आपकी सीमा पूरी हो चुकी है, तो बार-बार नया अनुरोध जमा न करें। अपने पुराने अपडेट की जानकारी, वर्तमान Aadhaar, सही समर्थन दस्तावेज़ और कारण सहित UIDAI से पहले मार्गदर्शन लें।':'If your limit is exhausted, do not keep filing repeated requests. First seek UIDAI guidance with prior update details, current Aadhaar, supporting documents and the reason for the exceptional request.'}</p></section>

        <section><h2>{hi?'6. कितना शुल्क लगेगा और कितना समय लगेगा?':'6. Fee and processing time'}</h2><p className="inline-official-link"><a href="https://www.uidai.gov.in/en/aadhaar-seva-kendra" target="_blank" rel="noreferrer">{hi?'UIDAI की वर्तमान फीस आधिकारिक पेज पर जाँचें':'Verify the current fee on UIDAI’s official page'} <ExternalLink size={13}/></a></p><p>{hi?'UIDAI की वर्तमान Aadhaar Seva Kendra शुल्क जानकारी में अलग से Demographic Update (जिसमें नाम शामिल है) का शुल्क ₹75 बताया गया है। केंद्र पर प्रदर्शित शुल्क और आपको दी गई रसीद को अंतिम मानें; किसी एजेंट को अतिरिक्त “गारंटी शुल्क” न दें।':'UIDAI’s current Aadhaar Seva Kendra fee page lists ₹75 for a separate demographic update, which includes name. Check the fee displayed at the centre and the receipt; do not pay an agent an extra “guarantee fee”.'}</p><p>{hi?'प्रोसेसिंग में सत्यापन के कारण समय लग सकता है। कोई निश्चित तारीख मानकर यात्रा/नौकरी/बैंक का काम न तय करें। स्टेटस आधिकारिक पोर्टल पर देखते रहें।':'Verification can take time. Do not plan travel, employment or banking deadlines around an assumed completion date. Keep checking the official status.'}</p></section>

        <section><h2>{hi?'7. आवेदन रिजेक्ट हो जाए तो क्या करें?':'7. What if the request is rejected?'}</h2><ol className="reader-steps">
          <li>{hi?'रिजेक्शन का कारण और request number रसीद/स्टेटस से नोट करें।':'Note the rejection reason and request number from the acknowledgement/status.'}</li>
          <li>{hi?'देखें कि दस्तावेज़ मान्य था, नाम स्पष्ट था, और मांगा गया बदलाव उसी दस्तावेज़ से समर्थित था।':'Check whether the document was accepted, legible and supported the exact name requested.'}</li>
          <li>{hi?'यदि केंद्र/ऑपरेटर की गलती लगती है, तो रसीद और प्रमाण के साथ UIDAI हेल्पलाइन 1947 पर संपर्क करें।':'If you suspect a centre/operator error, contact UIDAI at 1947 with the receipt and supporting proof.'}</li>
          <li>{hi?'यदि नाम अपडेट की दो बार की सीमा पूरी हो गई है, तो सामान्य retry के बजाय UIDAI के exception process के बारे में पूछें।':'If the two-update limit has been exhausted, ask about UIDAI’s exception process rather than making an ordinary repeat request.'}</li>
        </ol></section>

        <section><h2>{hi?'8. अपडेट के बाद क्या जाँचें?':'8. After the update'}</h2><ul className="reader-list"><li>{hi?'e-Aadhaar डाउनलोड करके अंग्रेज़ी और स्थानीय भाषा में नाम की वर्तनी देखें।':'Download e-Aadhaar and verify the spelling in English and the local language.'}</li><li>{hi?'नाम गलत हो तो नया अनुरोध देने से पहले गलती का कारण और अपडेट लिमिट जाँचें।':'If the name is still wrong, check the cause and remaining update limit before filing another request.'}</li><li>{hi?'बैंक, PAN, पासपोर्ट या अन्य रिकॉर्ड अपने-आप अपडेट नहीं होते; संबंधित विभाग के अलग नियम लागू होंगे।':'Banks, PAN, passport and other records do not update automatically; each authority has its own process.'}</li></ul></section>

        <section><h2>{hi?'9. आधिकारिक लिंक और मदद':'9. Official links and support'}</h2><div className="official-link-list">{officialLinks.filter(x=>!x.url.includes('grievance-redressal')).map(item=><a key={item.url} href={item.url} target="_blank" rel="noreferrer">{item.label}<ExternalLink size={14}/></a>)}<a href="https://uidai.gov.in/en/crm-division" target="_blank" rel="noreferrer">{hi?'UIDAI संपर्क और शिकायत सहायता':'UIDAI contact and grievance support'}<ExternalLink size={14}/></a></div><WhatsAppHelp hi={hi} topic={hi?'Aadhaar Name Correction गाइड में सामान्य सहायता':'general help with the Aadhaar Name Correction guide'} /><p className="reader-caution">{hi?'हेल्पलाइन: 1947। अपना Aadhaar नंबर, OTP या बायोमेट्रिक किसी अनजान व्यक्ति/एजेंट को साझा न करें।':'Helpline: 1947. Never share your Aadhaar number, OTP or biometrics with an unknown person or agent.'}</p></section>

        <footer className="reader-source-note"><b>{hi?'स्रोत और संपादकीय नोट':'Sources and editorial note'}</b><p>{hi?'यह गाइड UIDAI की वेबसाइट, FAQ, स्वीकार्य दस्तावेज़ सूची और शुल्क पृष्ठ के आधार पर तैयार की गई है। नियम/दस्तावेज़/शुल्क बदल सकते हैं। प्रकाशित करने से पहले 18 सितम्बर 2026 को प्रकाशित UIDAI Name Update SOP का पूरा पाठ और उसके बाद के corrigendum की अंतिम जाँच आवश्यक है; इस समय SOP PDF का पूरा पाठ मशीन-पठनीय रूप में सत्यापित नहीं हो पाया है।':'Prepared from UIDAI website FAQs, acceptable document list, fee page and the Name Update SOP dated 18 September 2026. Rules, documents and fees can change. Before publication, the full text of UIDAI’s Name Update SOP published 18 September 2026 and any later corrigendum must be checked; the complete SOP PDF was not machine-readable during this review.'}</p><small>{hi?'यह स्वतंत्र शैक्षिक मार्गदर्शन है, सरकारी सेवा/एजेंसी नहीं। अंतिम निर्णय UIDAI का होगा।':'Independent educational guidance, not a government service or agency. UIDAI makes the final decision.'}</small></footer>
      </div>
      <footer className="reader-site-footer"><div className="reader-footer-brand"><span className="reader-brand-mark">T<span>.</span></span><span><b>TANSHU ONLINE</b><small>PREMIUM GUIDES</small></span></div><p>{hi?'सरकारी प्रक्रियाओं को सरल भाषा में समझने के लिए स्वतंत्र शैक्षिक मार्गदर्शन।':'Independent educational guidance to help make government processes easier to understand.'}</p><small>© {new Date().getFullYear()} Tanshu Online Premium Guides</small></footer>
    </div>
  </div>;
}

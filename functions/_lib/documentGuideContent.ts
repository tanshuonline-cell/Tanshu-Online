export type DocumentLibrarySample = {
  id: string;
  title: string;
  hindiTitle: string;
  description: string;
  hindiDescription: string;
  imageUrl?: string;
  officialUrl?: string;
};

export type DocumentLibraryTopic = {
  id: string;
  title: string;
  hindiTitle: string;
  description: string;
  hindiDescription: string;
  intro?: string;
  hindiIntro?: string;
  officialUrl?: string;
  enabled: boolean;
  documents: DocumentLibrarySample[];
};

// Based on UIDAI's List of Acceptable Documents for Enrolment and Update,
// List IV (Aadhaar update), published 11 June 2026 and last updated 13 October 2026.
// Always re-check the live UIDAI list before relying on a document.
const UIDAI_POA_PDF = 'https://backend.uidai.gov.in/get/files/media/document/2026-06/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf';
const MY_AADHAAR = 'https://myaadhaar.uidai.gov.in/';
const UIDAI_UPDATES = 'https://uidai.gov.in/en/updating-data-on-aadhaar';
const UIDAI_ONLINE_FAQ = 'https://www.uidai.gov.in/en/aadhaar-online-services';

const addressDocuments: DocumentLibrarySample[] = [
  {
    id: 'poa-passport',
    title: '1. Valid Indian Passport',
    hindiTitle: '1. वैध भारतीय पासपोर्ट',
    description: 'UIDAI lists a valid Indian Passport as Proof of Address (PoA) for Aadhaar update. Check that the passport is valid and belongs to the applicant. Use the address printed in the passport as the basis for the address you enter. If the passport has multiple relevant pages or endorsements, follow the upload instructions shown by UIDAI.',
    hindiDescription: 'UIDAI की Aadhaar Update सूची में वैध भारतीय पासपोर्ट को Proof of Address (PoA) के रूप में स्वीकार किया गया है। पासपोर्ट वैध होना चाहिए और उसी व्यक्ति का होना चाहिए जिसका Aadhaar अपडेट किया जा रहा है। आवेदन में वही पता भरें जो पासपोर्ट में दर्ज है। यदि दस्तावेज़ के कई पेज जरूरी हों, तो UIDAI के अपलोड निर्देश के अनुसार सभी संबंधित पेज दें।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-ration-card',
    title: '2. Ration / PDS Photograph Card / e-Ration Card',
    hindiTitle: '2. राशन कार्ड / PDS फोटो कार्ड / ई-राशन कार्ड',
    description: 'UIDAI lists the Ration/PDS Photograph Card/e-Ration Card as PoA. Make sure the applicant’s name is present in the relevant record and the address is readable. For an e-Ration Card, use the genuine official copy that can be verified from the issuing government source. A family member’s card is not automatically a direct PoA in the applicant’s name; if you are borrowing a family address, read the separate family/HoF guidance.',
    hindiDescription: 'UIDAI की सूची में Ration/PDS Photograph Card/e-Ration Card को PoA माना गया है। संबंधित रिकॉर्ड में आवेदक का नाम मौजूद हो और पता साफ पढ़ा जा सके। ई-राशन कार्ड की वास्तविक सरकारी कॉपी दें, जिसे जारी करने वाले सरकारी स्रोत से सत्यापित किया जा सके। केवल परिवार के किसी दूसरे सदस्य के नाम का कार्ड अपने-आप आपके नाम का direct PoA नहीं बन जाता। परिवार का पता इस्तेमाल करना हो तो अलग Family/HoF गाइड देखें।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-voter-id',
    title: '3. Voter Identity Card / e-Voter Identity Card',
    hindiTitle: '3. वोटर आईडी / ई-वोटर आईडी',
    description: 'UIDAI accepts a Voter Identity Card/e-Voter Identity Card as PoA when its details are displayed online on the Election Commission of India website or the concerned Chief Electoral Officer website. Check that the applicant’s name and current address are visible in the official record. If the online electoral record still shows an old address, correct that record first or choose another valid PoA showing the intended address.',
    hindiDescription: 'UIDAI वोटर आईडी/e-Voter ID को PoA मानता है, बशर्ते उसकी जानकारी Election Commission of India या संबंधित Chief Electoral Officer की वेबसाइट पर ऑनलाइन दिखाई देती हो। आधिकारिक रिकॉर्ड में आवेदक का नाम और सही वर्तमान पता जाँचें। यदि ऑनलाइन वोटर रिकॉर्ड में पुराना पता है, तो पहले संबंधित रिकॉर्ड ठीक कराएँ या ऐसा दूसरा वैध PoA चुनें जिसमें सही पता हो।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-government-pension',
    title: '4. Government Service ID / Pensioner Photo ID / PPO',
    hindiTitle: '4. सरकारी सर्विस आईडी / पेंशनर फोटो आईडी / PPO',
    description: 'UIDAI lists specified Service Photo Identity Cards issued by Central/State Government, PSU, regulatory or statutory bodies, and specified Pensioner Photo Identity Cards/Freedom Fighter Photo Identity Cards/Pension Payment Orders issued by those authorities as PoA. The issuing authority and document category matter. An ordinary private-company ID card is not covered by this category. Check that the document carries the applicant’s name and the address being requested.',
    hindiDescription: 'UIDAI की सूची में केंद्र/राज्य सरकार, PSU, Regulatory या Statutory Body द्वारा जारी निर्धारित Service Photo ID तथा संबंधित सरकारी संस्थाओं के Pensioner Photo ID/Freedom Fighter Photo ID/Pension Payment Order (PPO) शामिल हैं। जारी करने वाली संस्था और दस्तावेज़ की सही श्रेणी महत्वपूर्ण है। सामान्य निजी कंपनी का ID कार्ड इस श्रेणी में अपने-आप शामिल नहीं होता। दस्तावेज़ में आवेदक का नाम और वही पता होना चाहिए जिसे Aadhaar में अपडेट कराना है।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-marriage-certificate',
    title: '5. Government-Issued Marriage Certificate',
    hindiTitle: '5. सरकार द्वारा जारी विवाह प्रमाणपत्र',
    description: 'UIDAI lists a Marriage Certificate with or without photograph issued by the Central or State Government as an accepted document for address update. If the certificate does not contain a photograph, UIDAI requires a supporting Proof of Identity document bearing the applicant’s old name with photograph. Check that the certificate is genuine, issued by the competent government authority and that the address details being requested are supported by the accepted record.',
    hindiDescription: 'UIDAI की सूची में केंद्र या राज्य सरकार द्वारा जारी फोटो सहित या बिना फोटो वाला Marriage Certificate Aadhaar Update के लिए शामिल है। यदि विवाह प्रमाणपत्र में फोटो नहीं है, तो UIDAI के अनुसार आवेदक के पुराने नाम वाला फोटो सहित supporting Proof of Identity दस्तावेज़ भी जरूरी है। प्रमाणपत्र सक्षम सरकारी प्राधिकरण द्वारा जारी और सत्यापन योग्य होना चाहिए तथा आवेदन में मांगे गए पते के लिए लागू रिकॉर्ड/शर्तें पूरी होनी चाहिए।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-government-certificates',
    title: '6. Government Certificates and UIDAI Standard Certificate',
    hindiTitle: '6. सरकारी प्रमाणपत्र और UIDAI Standard Certificate',
    description: 'The current UIDAI update list includes specified documents such as MGNREGA/NREGS Job Card, State Government Domicile Certificate, SC/ST/OBC Certificate issued by Central/State Government, and a Third Gender/Transgender Identity Card or Certificate under the applicable law. It also lists address certificates in UIDAI’s prescribed standard format from only the named eligible authorities (for example, MP/MLA/MLC/Municipal Councillor, specified Gazetted Officers/EPFO officers, Tehsildar/Gazetted Officer Group B, District Child Protection Officer (DCPO) with the required Child Care Institution placement order, recognised educational institution (only for its concerned students), Village Panchayat Head/Secretary or equivalent rural authority, and other listed authorities. The current list also separately accepts the UIDAI-prescribed certificate jointly signed and stamped by the Head of a shelter home registered under the RPwD Act, 2016 and the District Social Welfare Officer (DSWO) / authorised officer of equivalent rank for disability-related matters. Do not use a generic letter or a certificate in a different format as if it were automatically accepted.',
    hindiDescription: 'UIDAI की मौजूदा Update सूची में निर्धारित दस्तावेज़ शामिल हैं, जैसे MGNREGA/NREGS Job Card, State Government का Domicile Certificate, केंद्र/राज्य सरकार द्वारा जारी SC/ST/OBC Certificate और लागू कानून के तहत Third Gender/Transgender Identity Card या Certificate। UIDAI के निर्धारित Standard Certificate Format में कुछ खास अधिकृत अधिकारियों द्वारा जारी पता प्रमाण भी सूचीबद्ध हैं—जैसे MP/MLA/MLC/Municipal Councillor, निर्धारित Gazetted Officer/EPFO Officer, Tehsildar/Gazetted Officer Group B, District Child Protection Officer (DCPO) के निर्धारित प्रमाणपत्र के साथ जरूरी Child Care Institution placement order, संबंधित संस्थान के विद्यार्थियों के लिए संस्थान प्रमुख द्वारा हस्ताक्षरित प्रमाणपत्र, Village Panchayat Head/Secretary या समकक्ष ग्रामीण अधिकारी तथा सूची में दिए अन्य अधिकारी। इसके अतिरिक्त, वर्तमान सूची में RPwD Act, 2016 के तहत registered Shelter Home के Head और District Social Welfare Officer (DSWO) / जिले में disability matters के equivalent authorised officer द्वारा संयुक्त रूप से हस्ताक्षरित और मुहर लगा UIDAI-prescribed certificate भी शामिल है। कोई सामान्य सादा पत्र या अलग फॉर्मेट वाला प्रमाणपत्र अपने-आप स्वीकार्य न मानें।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-bank-passbook',
    title: '7. Bank / Post Office Savings Passbook',
    hindiTitle: '7. बैंक / पोस्ट ऑफिस सेविंग्स पासबुक',
    description: 'UIDAI lists a passbook issued by a Scheduled Commercial Bank or State Cooperative Bank with the applicant’s name and photograph, cross-stamped with the bank seal and signed by a bank official. A Post Office Savings Account Passbook must carry the stamp and signature of the issuing Post Office official. A plain photocopy, an unstamped printout, or a passbook without the required photo/seal/signature should not be assumed to qualify under this specific category.',
    hindiDescription: 'UIDAI की सूची में Scheduled Commercial Bank या State Cooperative Bank की ऐसी पासबुक शामिल है जिसमें आवेदक का नाम और फोटो हो, फोटो पर बैंक की क्रॉस-स्टैम्प हो तथा बैंक अधिकारी के हस्ताक्षर हों। Post Office Savings Account Passbook पर जारी करने वाले पोस्ट ऑफिस अधिकारी की मुहर और हस्ताक्षर होने चाहिए। केवल साधारण फोटोकॉपी, बिना मुहर वाला प्रिंट या जरूरी फोटो/सील/हस्ताक्षर के बिना पासबुक को इस श्रेणी में स्वीकार्य न मानें।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-bank-statement',
    title: '8. Bank / Credit Card / Post Office Account Statement',
    hindiTitle: '8. बैंक / क्रेडिट कार्ड / पोस्ट ऑफिस अकाउंट स्टेटमेंट',
    description: 'UIDAI lists Bank Account Statement/Credit Card Statement with the issuing bank official’s stamp and signature, and Post Office Savings Account Statement with the issuing Post Office official’s stamp and signature, provided the statement is not older than 3 months. Use a statement showing the applicant’s name and complete address. A screenshot from a mobile banking app or an unsigned/un-stamped statement may not meet the listed condition.',
    hindiDescription: 'UIDAI की सूची में बैंक अधिकारी की मुहर और हस्ताक्षर वाला Bank Account Statement/Credit Card Statement तथा पोस्ट ऑफिस अधिकारी की मुहर और हस्ताक्षर वाला Post Office Savings Account Statement शामिल है। स्टेटमेंट 3 महीने से पुराना नहीं होना चाहिए। उसमें आवेदक का नाम और पूरा पता दिखना चाहिए। मोबाइल बैंकिंग ऐप का स्क्रीनशॉट या बिना हस्ताक्षर/मुहर वाला स्टेटमेंट सूची की शर्त पूरी न कर सकता है।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-utility-bills',
    title: '9. Electricity, Water, Telephone, Mobile, Broadband and Gas Bills',
    hindiTitle: '9. बिजली, पानी, टेलीफोन, मोबाइल, ब्रॉडबैंड और गैस बिल',
    description: 'UIDAI lists: electricity bill (pre-paid/post-paid), water bill, telephone landline bill, post-paid mobile bill, broadband bill and gas bill. Each of these bills must not be older than 3 months. The bill should show the applicant’s name and the address to be updated. A prepaid mobile recharge receipt, an ordinary payment receipt, a bill in another person’s name, or an old bill is not automatically acceptable. Check the exact bill type and age limit in the latest UIDAI list.',
    hindiDescription: 'UIDAI की सूची में बिजली बिल (Pre-paid/Post-paid), पानी बिल, टेलीफोन लैंडलाइन बिल, Post-paid मोबाइल बिल, ब्रॉडबैंड बिल और गैस बिल शामिल हैं। इन बिलों की तारीख 3 महीने से अधिक पुरानी नहीं होनी चाहिए। बिल में आवेदक का नाम और अपडेट कराया जाने वाला पता होना चाहिए। केवल मोबाइल रिचार्ज रसीद, सामान्य भुगतान रसीद, किसी दूसरे व्यक्ति के नाम का बिल या पुराना बिल अपने-आप मान्य नहीं होता। बिल का प्रकार और समय-सीमा नवीनतम UIDAI सूची से जरूर मिलाएँ।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-property-rent',
    title: '10. Property Tax, Sale/Gift Deed and Rent / Lease Agreement',
    hindiTitle: '10. प्रॉपर्टी टैक्स, सेल/गिफ्ट डीड और रेंट / लीज एग्रीमेंट',
    description: 'UIDAI lists Property Tax Receipt not older than 1 year; a valid sale agreement or gift deed registered with the Registrar Office; and registered or unregistered rent, lease or leave-and-licence agreement. The agreement must be genuine, valid for the relevant period and clearly show the applicant/tenant and the complete premises address. If the document has multiple pages, upload all pages UIDAI asks for, including relevant parties, address, dates and signatures. A handwritten note or informal rent receipt is not the same as the listed agreement.',
    hindiDescription: 'UIDAI की सूची में 1 वर्ष से पुरानी न होने वाली Property Tax Receipt, Registrar Office में Registered Valid Sale Agreement/Gift Deed तथा Registered या Unregistered Rent/Lease/Leave and Licence Agreement शामिल हैं। एग्रीमेंट वास्तविक और संबंधित अवधि के लिए वैध होना चाहिए तथा उसमें आवेदक/किरायेदार और पूरे मकान/परिसर का पता साफ दिखना चाहिए। यदि दस्तावेज़ कई पेज का है, तो UIDAI के निर्देशानुसार सभी जरूरी पेज—पक्षकार, पता, तारीख और हस्ताक्षर वाले पेज—अपलोड करें। हाथ से लिखा नोट या सामान्य किराया रसीद सूची में दिए एग्रीमेंट के समान नहीं है।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-allotment-insurance',
    title: '11. Government Accommodation Allotment Letter / Insurance Policy',
    hindiTitle: '11. सरकारी आवास आवंटन पत्र / इंश्योरेंस पॉलिसी',
    description: 'UIDAI lists an accommodation allotment letter issued by the Central Government, State Government, PSU, regulatory body or statutory body if it is not older than 1 year. It also lists a Life or Medical Insurance Policy that is valid up to 1 year from the date of issue of the policy. Check that the applicant’s name and the complete address are present and that the issuing authority/category and validity conditions match the UIDAI list.',
    hindiDescription: 'UIDAI की सूची में केंद्र सरकार, राज्य सरकार, PSU, Regulatory Body या Statutory Body द्वारा जारी Accommodation Allotment Letter शामिल है, जो 1 वर्ष से पुराना न हो। Life या Medical Insurance Policy भी सूची में है, यदि पॉलिसी जारी होने की तारीख से 1 वर्ष तक वैध हो। आवेदक का नाम और पूरा पता मौजूद होना चाहिए तथा जारी करने वाली संस्था/दस्तावेज़ की श्रेणी और वैधता UIDAI की शर्तों के अनुरूप होनी चाहिए।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-special-cases',
    title: '12. Special Cases: Prisoner Induction Document and Family Address Declaration',
    hindiTitle: '12. विशेष मामले: Prisoner Induction Document और परिवार के पते की घोषणा',
    description: 'UIDAI lists a Prisoner Induction Document issued by a Prison Officer with signature and seal as PoA. Separately, the list includes a self-declaration by an immediate family member certifying the relationship with a person residing at the same address—but this is classified as Proof of Relationship (PoR), not ordinary direct PoA. It is for borrowing an immediate family member’s address and must follow UIDAI’s prescribed format and conditions. Do not present it as a regular address proof in the applicant’s own name; check the separate HoF/family-address route.',
    hindiDescription: 'UIDAI की सूची में Prison Officer द्वारा हस्ताक्षर और मुहर के साथ जारी Prisoner Induction Document को PoA के रूप में शामिल किया गया है। अलग से, उसी पते पर रहने वाले तत्काल परिवार के सदस्य द्वारा संबंध प्रमाणित करने वाला Self-Declaration भी सूची में है—लेकिन इसे सामान्य direct PoA नहीं, बल्कि Proof of Relationship (PoR) माना गया है। यह तत्काल परिवार के सदस्य का पता इस्तेमाल करने के लिए है और UIDAI के निर्धारित फॉर्मेट व शर्तों के अनुसार होना चाहिए। इसे आवेदक के अपने नाम के सामान्य address proof की तरह न दिखाएँ; इसके लिए अलग HoF/Family Address प्रक्रिया देखें।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-kisan-photo-passbook',
    title: '13. Kisan Photo Passbook',
    hindiTitle: '13. किसान फोटो पासबुक',
    description: 'UIDAI List IV explicitly accepts a Kisan Photo Passbook as both Proof of Identity (PoI) and Proof of Address (PoA), subject to the general validity and verification conditions. It is not listed as Proof of Relationship (PoR) or Proof of Date of Birth (PDB). The passbook must belong to the applicant and show the intended address; do not confuse it with an ordinary bank passbook or assume every agricultural record qualifies.',
    hindiDescription: 'UIDAI List IV में Kisan Photo Passbook को लागू सामान्य validity और verification शर्तों के अधीन Proof of Identity (PoI) और Proof of Address (PoA)—दोनों के रूप में स्पष्ट रूप से स्वीकार किया गया है। इसे Proof of Relationship (PoR) या जन्मतिथि प्रमाण (PDB) के रूप में सूचीबद्ध नहीं किया गया है। पासबुक applicant की अपनी होनी चाहिए और उसमें इच्छित पता दर्ज होना चाहिए। इसे सामान्य बैंक पासबुक या किसी भी कृषि रिकॉर्ड के समान न समझें।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-disability-shelter-home-certificate',
    title: '14. UIDAI Certificate from an Eligible Disability Shelter Home',
    hindiTitle: '14. पात्र Disability Shelter Home से UIDAI Certificate',
    description: 'UIDAI List IV accepts a certificate in the exact UIDAI-prescribed format, jointly signed and stamped by the Head of a shelter home registered under the Rights of Persons with Disabilities (RPwD) Act, 2016 and the District Social Welfare Officer (DSWO) / authorised officer of equivalent rank for disability-related matters in the district. The list marks it as PoI and PoA. This is a special route with named issuing authorities and the prescribed format; an ordinary shelter letter, disability card or generic certificate is not automatically equivalent.',
    hindiDescription: 'UIDAI List IV में Rights of Persons with Disabilities (RPwD) Act, 2016 के तहत registered Shelter Home के Head और जिले के District Social Welfare Officer (DSWO) / disability matters के equivalent authorised officer द्वारा संयुक्त रूप से हस्ताक्षरित और मुहर लगा, बिल्कुल UIDAI-prescribed format वाला certificate स्वीकार किया गया है। सूची में इसे PoI और PoA माना गया है। यह खास प्रक्रिया केवल निर्धारित अधिकारी और निर्धारित format के लिए है; सामान्य shelter letter, disability card या कोई generic certificate इसका अपने-आप विकल्प नहीं है।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-not-accepted',
    title: '15. Common Documents That Are NOT PoA in the Current Update List',
    hindiTitle: '15. ऐसे आम दस्तावेज़ जो मौजूदा सूची में PoA नहीं हैं',
    description: 'A document being a government ID does not automatically make it Proof of Address. The current UIDAI List IV has separate PoA, PoI, PoR and date-of-birth columns. For example, Driving Licence and CGHS/ECHS/ESIC/Medi-Claim Card are marked NOT accepted as PoA; a Kisan Photo Passbook, however, IS marked as PoA when it meets UIDAI conditions. Always check the PoA column, not just the document name.',
    hindiDescription: 'किसी दस्तावेज़ का सरकारी ID होना अपने-आप उसे Proof of Address नहीं बनाता। UIDAI की मौजूदा List IV में PoA, PoI, PoR और जन्मतिथि के कॉलम अलग-अलग हैं। उदाहरण के लिए Driving Licence और CGHS/ECHS/ESIC/Medi-Claim Card को PoA के लिए अस्वीकार्य दिखाया गया है; लेकिन Kisan Photo Passbook को निर्धारित शर्तें पूरी होने पर PoA के रूप में स्वीकार किया गया है। इसलिए केवल दस्तावेज़ का नाम नहीं, UIDAI की PoA वाली टिक/क्रॉस जरूर देखें।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-reject-list',
    title: '16. Documents You Must NOT Submit as Address Proof (PoA)',
    hindiTitle: '16. एड्रेस अपडेट में ये दस्तावेज़ PoA के रूप में बिल्कुल न लगाएँ',
    description: `RED ALERT — DO NOT USE THESE AS PoA:

A. UIDAI List IV explicitly marks these documents as NOT accepted in the Proof of Address column:
1. Driving Licence — marked ✗ for PoA. It may be used as Proof of Identity (PoI), but it is not address proof for this update.
2. CGHS / ECHS / ESIC / Medi-Claim Card — marked ✗ for PoA. Do not submit this card as the address proof.
3. Mark-sheet / Certificate issued by a recognised Board, University or higher educational institution — marked ✗ for PoA. It may be relevant for identity/date-of-birth in the listed conditions, but it is not PoA.
4. Gazette Notification used for first-name/full-name change — marked ✗ for PoA. It relates to a name-change request, not proof of residential address.
5. Divorce Decree issued by a Family Court — marked ✗ for PoA. It may support a different relationship/name-related matter, but it does not prove the new residential address.
6. Birth Certificate — marked ✗ for PoA. UIDAI lists it for Proof of Relationship (PoR) and Proof of Date of Birth (PDB), not as direct PoA.
7. Self-declaration by an immediate family member for borrowing their address — marked ✗ for direct PoA and ✓ for PoR only. Use the separate family/HoF address-update route and its prescribed conditions; do not upload it as ordinary PoA.
8. Legal Guardianship document — marked ✗ for direct PoA and ✓ for PoR in the specified case. It is not a standalone address proof.

B. Do not assume these are PoA merely because they look official:
9. PAN Card / e-PAN — not listed as an accepted PoA in the current UIDAI List IV. Do not rely on it as address proof.
10. Generic private-company employee ID, ordinary school/college ID, ATM/debit card, or an informal letter/receipt — not listed as accepted PoA in List IV. Do not use them as the sole PoA unless UIDAI's current official list explicitly recognises the exact document/category for your case.

IMPORTANT CORRECTION: Kisan Photo Passbook IS listed in UIDAI List IV with PoA acceptance (subject to the applicable document conditions). Do NOT treat it as a rejected PoA. This is why the official PoA column must always be checked.

A rejected/invalid supporting document can lead to rejection of the address update request. Always choose a valid PoA from the current UIDAI List IV, issued in the Aadhaar holder's name, showing the intended address and meeting its validity/verification conditions.`,
    hindiDescription: `🔴 RED ALERT — इन दस्तावेज़ों को Address Proof (PoA) बनाकर न लगाएँ:

A. UIDAI की List IV में PoA कॉलम के सामने ✗ (Not Accepted) वाले दस्तावेज़:

1. Driving Licence (ड्राइविंग लाइसेंस) — PoA कॉलम में ✗ है। यह निर्धारित शर्तों में पहचान प्रमाण (PoI) हो सकता है, लेकिन सामान्य Address Update के लिए Address Proof नहीं है।
2. CGHS / ECHS / ESIC / Medi-Claim Card — PoA कॉलम में ✗ है। इस कार्ड को नया पता साबित करने के लिए अपलोड न करें।
3. मान्यता प्राप्त Board / University / Higher Educational Institution की Marksheet या Certificate — PoA कॉलम में ✗ है। यह कुछ शर्तों में पहचान या जन्मतिथि से जुड़े उद्देश्य में काम आ सकता है, लेकिन PoA नहीं है।
4. Gazette Notification (पहला नाम/पूरा नाम बदलने के लिए) — PoA कॉलम में ✗ है। यह नाम परिवर्तन से जुड़ा दस्तावेज़ है, निवास का पता साबित करने वाला दस्तावेज़ नहीं।
5. Family Court का Divorce Decree — PoA कॉलम में ✗ है। यह दूसरे कानूनी/संबंध संबंधी उद्देश्य में उपयोगी हो सकता है, लेकिन नया घर/निवास पता साबित नहीं करता।
6. Birth Certificate (जन्म प्रमाणपत्र) — PoA कॉलम में ✗ है। UIDAI इसे निर्धारित मामले में Proof of Relationship (PoR) और Proof of Date of Birth (PDB) के लिए सूचीबद्ध करता है, direct Address Proof के लिए नहीं।
7. तत्काल परिवार के सदस्य का Self-Declaration (उसका पता इस्तेमाल करने के लिए) — direct PoA कॉलम में ✗ और PoR कॉलम में ✓ है। इसके लिए अलग Family/HoF Address Update प्रक्रिया और निर्धारित शर्तें लागू होती हैं। इसे सामान्य PoA की तरह अपलोड न करें।
8. Legal Guardianship Document (कानूनी अभिभावक प्रमाण) — निर्धारित मामले में PoR के लिए ✓ है, लेकिन direct PoA के लिए ✗ है। यह अकेले Address Proof नहीं है।

B. केवल सरकारी/ऑफिशियल दिखने के कारण इन्हें PoA न समझें:

9. PAN Card / e-PAN — वर्तमान UIDAI List IV में इसे स्वीकार्य PoA के रूप में सूचीबद्ध नहीं किया गया है। इसे अकेले Address Proof के रूप में न दें।
10. सामान्य Private Company Employee ID, साधारण School/College ID, ATM/Debit Card या अनौपचारिक पत्र/रसीद — ये वर्तमान List IV में स्वीकार्य PoA के रूप में सूचीबद्ध नहीं हैं। जब तक UIDAI की आधिकारिक सूची आपके सटीक दस्तावेज़/श्रेणी को स्वीकार न करे, इन्हें अकेले PoA के रूप में इस्तेमाल न करें।

जरूरी सुधार: Kisan Photo Passbook UIDAI की List IV में PoA के रूप में स्वीकार की गई है (लागू शर्तों के अधीन)। इसे गलत तरीके से Reject List में न समझें। इसलिए हमेशा आधिकारिक सूची के PoA कॉलम में ✓ या ✗ देखें।

गलत या अमान्य supporting document देने पर Address Update request रिजेक्ट हो सकती है। हमेशा ऐसा वैध PoA चुनें जो वर्तमान UIDAI List IV में स्वीकार हो, Aadhaar धारक के नाम पर हो, उसी नए पते को दिखाता हो और उसकी वैधता/सत्यापन की शर्तें पूरी करता हो।`,
    officialUrl: UIDAI_POA_PDF
  },

  {
    id: 'poa-no-document-only-aadhaar',
    title: '17. I Have Only Aadhaar — No Address Proof in My Name',
    hindiTitle: '17. मेरे पास केवल Aadhaar है — अपने नाम का Address Proof नहीं',
    description: 'An Aadhaar card is identity evidence, but it is not a substitute for a new Proof of Address showing the address you want to add. If you live at the same address as an eligible family member with a valid Aadhaar at that exact address, check the separate HoF-based address update route. UIDAI requires an eligible relationship and the applicable Proof of Relationship or prescribed HoF self-declaration, plus the living HoF’s consent/approval or authentication. The address recorded in the HoF’s Aadhaar is the address shared. If you do not live at the same address as an eligible HoF, do not use a relative’s Aadhaar as if it were your own PoA. Obtain a document in your own name from the current UIDAI PoA list, or ask an authorised certifier about the exact UIDAI Standard Certificate for Aadhaar Enrolment/Update in the current list. That certificate is not a general affidavit and can only be issued by the listed eligible certifiers in the prescribed format.',
    hindiDescription: 'केवल Aadhaar कार्ड होने से नया पता साबित नहीं होता। Aadhaar पहचान का दस्तावेज़ है, लेकिन जिस नए पते को जोड़ना है उसका अपने नाम का Proof of Address (PoA) इसका विकल्प नहीं है। यदि आप उसी पते पर किसी eligible परिवार के सदस्य के साथ रहते हैं और उसके Aadhaar में भी वही सही पता है, तो अलग HoF-based Address Update देखें। UIDAI की शर्तों के अनुसार स्वीकार्य रिश्ता और लागू Proof of Relationship (PoR) या निर्धारित HoF self-declaration, साथ में जीवित HoF की सहमति/approval या authentication जरूरी है। आपके Aadhaar में HoF के Aadhaar वाला पता साझा होगा। यदि आप उस HoF के साथ उसी पते पर नहीं रहते, तो रिश्तेदार का Aadhaar अपना PoA बताकर न दें। अपने नाम का UIDAI List IV में शामिल PoA बनवाएँ, या वर्तमान सूची में दिए UIDAI Standard Certificate for Aadhaar Enrolment/Update के बारे में केवल अधिकृत certifier से पूछें। यह सामान्य affidavit नहीं है और इसे prescribed format में केवल सूची के पात्र अधिकारी जारी कर सकते हैं।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-old-address-document',
    title: '18. Voter ID / Ration Card / Bill Shows My Old Address',
    hindiTitle: '18. Voter ID / राशन कार्ड / बिल में पुराना पता है',
    description: 'A document that still shows the old address does not prove a different new address. Do not type the new address into myAadhaar while uploading a document that shows another address. First correct the underlying record with its issuing authority if that authority offers an address-correction service; then use the updated document if it is an accepted PoA. Alternatively, use another current UIDAI-listed PoA in your own name that already shows the intended address. If the new address belongs to a family member and you actually live there, check the HoF route and its same-address, relationship and consent conditions. A voter ID/e-Voter ID is accepted as PoA only under the current list conditions, including online availability of its details on the ECI/CEO website.',
    hindiDescription: 'जिस दस्तावेज़ में अभी पुराना पता छपा है, वह किसी दूसरे नए पते का प्रमाण नहीं बनता। पुराने पते वाला दस्तावेज़ upload करके myAadhaar में मनचाहा नया पता न भरें। पहले उस दस्तावेज़ को जारी करने वाले विभाग में address correction कराएँ, यदि वहाँ ऐसी सुविधा उपलब्ध है; फिर updated document को तभी उपयोग करें जब वह UIDAI की वर्तमान PoA सूची में हो। दूसरा रास्ता है अपने नाम का कोई अन्य current UIDAI-listed PoA, जिसमें इच्छित नया पता पहले से दर्ज हो। यदि नया पता परिवार के सदस्य का है और आप सचमुच उसी पते पर रहते हैं, तो HoF route की same-address, relationship और consent शर्तें जाँचें। Voter ID/e-Voter ID के लिए वर्तमान सूची की शर्तें, जिसमें ECI/CEO वेबसाइट पर details उपलब्ध होना भी शामिल है, पूरी होनी चाहिए।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-moving-new-city-state',
    title: '19. I Have Moved to Another City / State / House',
    hindiTitle: '19. मैं दूसरे शहर / राज्य / मकान में शिफ्ट हुआ हूँ',
    description: 'For a genuine move, the Aadhaar address must be supported by a valid PoA that shows the new residence and is issued in the applicant’s own name, or by an eligible HoF route where the applicant actually resides with that HoF at the same address. Depending on the current List IV conditions, examples may include a valid rent/lease/leave-and-licence agreement, qualifying utility bill, bank/post-office statement, passport or another listed document. A document for the previous city cannot prove the new city address. If you are temporarily staying with family and have no PoA in your own name, use the HoF route only if the relationship, same-address and consent requirements are met. Do not use an old address or a relative’s document without the prescribed route.',
    hindiDescription: 'यदि आप सच में दूसरे मकान, शहर या राज्य में शिफ्ट हुए हैं, तो Aadhaar में नया पता दर्ज कराने के लिए ऐसा valid PoA चाहिए जिसमें नया निवास पता हो और जो applicant के अपने नाम पर जारी हो; या eligible HoF route, जहाँ applicant वास्तव में उसी HoF के साथ उसी पते पर रहता हो। वर्तमान List IV की शर्तों के अनुसार valid rent/lease/leave-and-licence agreement, qualifying utility bill, bank/post-office statement, passport या कोई अन्य सूचीबद्ध दस्तावेज़ विकल्प हो सकता है। पुराने शहर का दस्तावेज़ नए शहर का पता साबित नहीं करता। परिवार के साथ रह रहे हैं और अपने नाम का PoA नहीं है, तो HoF route तभी लें जब रिश्ता, same-address और consent की शर्तें पूरी हों। पुराने पते या रिश्तेदार के दस्तावेज़ को बिना निर्धारित प्रक्रिया के इस्तेमाल न करें।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-language-tamil-hindi',
    title: '20. Aadhaar Shows Tamil / Another Language — I Want Hindi',
    hindiTitle: '20. Aadhaar में तमिल / दूसरी भाषा है — मुझे हिन्दी चाहिए',
    description: 'Changing the existing regional language is different from correcting a spelling/transliteration. UIDAI says a change of regional language must be requested at an Aadhaar Enrolment/Update Centre that has this facility; it cannot currently be completed through the online Update Aadhaar service. Ask for a local-language change to Hindi and verify that the centre can process it. UIDAI operator guidance says the operator selects the desired local language and updates demographic details (including name/address) using the required POI and POA documents; documents in English can be accepted as documentary proof. Carefully check the Hindi rendering before biometric sign-off. If the operator is not fluent in Hindi, UIDAI guidance says the applicant must be informed that they are responsible for transliteration errors.',
    hindiDescription: 'पहले यह समझें कि भाषा बदलना और उसी भाषा में spelling/transliteration सुधारना अलग काम हैं। UIDAI के अनुसार पहले से दर्ज regional language को बदलने के लिए ऐसी Aadhaar Enrolment/Update Centre पर जाना होगा जहाँ यह सुविधा उपलब्ध हो; यह बदलाव फिलहाल online Update Aadhaar service से नहीं किया जा सकता। Centre से साफ कहें कि Aadhaar की local language हिन्दी करनी है और पहले पुष्टि करें कि वहाँ यह सुविधा है। UIDAI की operator guidance के अनुसार operator desired local language चुनता है और जरूरी POI/POA दस्तावेज़ों के आधार पर नाम/पता जैसे demographic details अपडेट करता है; English documents भी documentary proof के रूप में स्वीकार किए जा सकते हैं। biometric sign-off से पहले हिन्दी में हर नाम और पते की spelling जाँचें। यदि operator हिन्दी में निपुण नहीं है, तो UIDAI guidance के अनुसार transliteration की गलती की जिम्मेदारी applicant को समझाई जानी चाहिए।',
    officialUrl: 'https://uidai.gov.in/hi/enrolment-and-update'
  },
  {
    id: 'poa-language-english-hindi',
    title: '21. Aadhaar Is English-Only — I Want English + Hindi',
    hindiTitle: '21. Aadhaar में केवल English है — English + हिन्दी चाहिए',
    description: 'Aadhaar displays English together with one selected regional language; it is not a setting to print every Indian language at once. If the existing Aadhaar has no desired regional-language rendering or uses a different language, visit a centre with regional-language update capability and request Hindi as the selected local language. Online address update can enter address details in English and transliterate them into the currently selected regional language, with corrections to transliteration where offered; it does not change the Aadhaar’s existing regional language. Review the English and Hindi versions of the name and complete address at the centre before approving the request.',
    hindiDescription: 'Aadhaar में English के साथ एक चुनी हुई regional language दिखाई जाती है; यह सभी भारतीय भाषाएँ एक साथ print कराने की setting नहीं है। यदि Aadhaar में हिन्दी नहीं है या कोई दूसरी regional language है, तो ऐसी centre पर जाएँ जहाँ regional-language update की सुविधा हो और हिन्दी को selected local language करने का अनुरोध करें। Online address update में English में पता भरकर मौजूदा selected regional language में transliteration किया जा सकता है और उपलब्ध विकल्प से transliteration सुधारा जा सकता है; लेकिन online सेवा Aadhaar की मौजूदा regional language नहीं बदलती। Centre पर request approve करने से पहले English और हिन्दी—दोनों में नाम तथा पूरा पता ध्यान से जाँचें।',
    officialUrl: 'https://uidai.gov.in/en/aadhaar-online-services'
  },
  {
    id: 'poa-foreign-national-documents',
    title: '23. Special Documents for OCI / Nepal-Bhutan / LTV / Other Foreign Nationals',
    hindiTitle: '23. OCI / नेपाल-भूटान / LTV / अन्य विदेशी नागरिकों के विशेष दस्तावेज़',
    description: 'UIDAI List IV has separate categories for foreign nationals; these are not general PoA shortcuts for Indian residents. (1) OCI cardholders: valid foreign passport with OCI card is listed for PoI/PDB, not direct PoA; use an applicable PoA from the List IV address-document categories. (2) Nepal/Bhutan nationals: the listed passport or the specified two same-address documents (citizenship certificate, voter ID, or limited-validity mission photo ID) are category-specific identity/relationship evidence, not by themselves a direct PoA in the table; applicable PoA documents from the preceding list also apply. (3) Eligible Long-Term Visa holders from the specified minority communities of Afghanistan, Bangladesh and Pakistan: valid LTV is listed, with PoA subject to the applicable address-document rules. (4) Other foreign nationals: valid foreign passport with valid visa is not direct PoA; (5) a valid FRRO/FRO Registration Certificate or Residential Permit is listed as PoA for foreign nationals except OCI, LTV and Nepal/Bhutan categories. Always check current immigration status, exact category and List IV notes before applying.',
    hindiDescription: 'UIDAI List IV में विदेशी नागरिकों के लिए अलग श्रेणियाँ हैं; इन्हें भारतीय निवासी के सामान्य PoA विकल्प न समझें। (1) OCI cardholder: वैध foreign passport के साथ OCI card PoI/PDB के लिए सूचीबद्ध है, direct PoA नहीं; पते के लिए List IV में लागू address-document श्रेणी का PoA दें। (2) नेपाल/भूटान के नागरिक: सूची में दिया passport या समान पते वाले निर्धारित दो दस्तावेज़ (citizenship certificate, voter ID या सीमित अवधि वाला Mission photo ID) उनकी विशेष श्रेणी के प्रमाण हैं; तालिका में ये अपने-आप direct PoA नहीं हैं। लागू PoA के लिए ऊपर दी गई address-document सूची भी लागू होती है। (3) अफगानिस्तान, बांग्लादेश और पाकिस्तान के निर्धारित अल्पसंख्यक समुदायों के पात्र Long-Term Visa धारक: valid LTV सूची में है; PoA के लिए लागू address-document नियम भी देखें। (4) अन्य विदेशी नागरिक: valid visa के साथ foreign passport direct PoA नहीं है। (5) वैध FRRO/FRO Registration Certificate या Residential Permit विदेशी नागरिकों के लिए PoA है, लेकिन OCI, LTV और नेपाल/भूटान श्रेणियों के लिए नहीं। आवेदन से पहले अपना immigration status, सही category और List IV की notes जरूर जाँचें।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-father-name-preserve',
    title: '22. Will My Father’s Name Remain When I Update My Address?',
    hindiTitle: '22. Address Update करने पर पिता का नाम रहेगा या हट जाएगा?',
    description: 'Do not assume that an existing “C/o Father [name]” line will automatically remain after a normal address update. UIDAI’s April 2025 memorandum removed manual C/o entry from enrolment/update clients. In a non-HoF update, operators must not manually add C/o, S/o, D/o, W/o or H/o prefixes to the address. Only in an eligible HoF-based update is “C/o [HoF’s name]” automatically appended. Therefore, if the applicant wants the living father’s name to appear as C/o, the father must qualify as the living HoF at the same address and complete the applicable relationship proof and consent/authentication process. If the father is deceased, he cannot approve as HoF; use another eligible living HoF or the applicant’s own PoA for the address, and do not promise that the deceased father’s name can be retained in C/o. Before submitting any update, ask the operator to show the final address preview and explain the current permitted route. See the separate Father Name and C/O guides.',
    hindiDescription: 'यह मानकर न चलें कि सामान्य Address Update के बाद पहले से छपी “C/o Father [नाम]” वाली लाइन अपने-आप बनी रहेगी। UIDAI के अप्रैल 2025 memorandum ने enrolment/update clients से manual C/o entry हटा दी है। Non-HoF update में operator address में अपनी तरफ़ से C/o, S/o, D/o, W/o या H/o prefix नहीं जोड़ सकता। केवल eligible HoF-based update में “C/o [HoF का नाम]” अपने-आप जोड़ा जाता है। इसलिए यदि applicant जीवित पिता का नाम C/o में चाहता है, तो पिता को उसी पते पर रहने वाला eligible living HoF होना होगा और लागू relationship proof तथा consent/authentication प्रक्रिया पूरी करनी होगी। पिता का देहांत हो चुका है तो वे HoF के रूप में approval नहीं दे सकते; दूसरे eligible जीवित HoF या applicant के अपने PoA से पता अपडेट करें और मृत पिता का नाम C/o में बनाए रखने का वादा न करें। किसी भी update से पहले operator से final address preview दिखाने और मौजूदा अनुमत प्रक्रिया समझाने को कहें। अलग Father Name और C/O guides भी देखें।',
    officialUrl: 'https://dhenkanalpostaldivision.org/updates/uploads/1747119749_OM_to_remove_care_of_field_9.5.25_1.pdf'
  }
];

const addressIntro = `किसी दूसरे पते पर Aadhaar अपडेट कराने के लिए सबसे पहले ऐसा दस्तावेज़ चुनें जिसे UIDAI ने वर्तमान Aadhaar Update सूची में Proof of Address (PoA) के रूप में स्वीकार किया हो। दस्तावेज़ में आवेदक का नाम और वही नया पता होना चाहिए जिसे Aadhaar में दर्ज कराना है। सिर्फ किसी सरकारी कार्ड पर पता छपा होना पर्याप्त नहीं—उस दस्तावेज़ का UIDAI की सही PoA श्रेणी में होना भी जरूरी है।

महत्वपूर्ण: यह गाइड केवल अपने नाम के PoA दस्तावेज़ से सामान्य Address Update के लिए है। यदि बिजली बिल/राशन कार्ड/अन्य प्रमाण परिवार के किसी दूसरे सदस्य के नाम पर है, तो उसे अपना direct PoA मानकर अपलोड न करें। ऐसे मामले में UIDAI की अलग HoF/परिवार के पते वाली प्रक्रिया और उसके लिए निर्धारित PoR/घोषणा की शर्तें देखें। C/O लाइन जोड़ना या पिता का नाम बदलना इस गाइड का हिस्सा नहीं है; वे अलग गाइड हैं।`;

const addressHindiSteps = `आवेदन करने से पहले ये बातें ध्यान से जाँचें:

1. दस्तावेज़ की श्रेणी: UIDAI की नवीनतम List IV (Aadhaar Update) में उस दस्तावेज़ के सामने PoA स्वीकार्यता होनी चाहिए।
2. नाम: दस्तावेज़ उसी Aadhaar धारक के नाम पर होना चाहिए जिसका पता अपडेट किया जा रहा है। परिवार के दूसरे सदस्य के नाम का बिल अपने-आप पर्याप्त नहीं है।
3. पता: घर/फ्लैट नंबर, गली/मोहल्ला, गाँव/शहर, जिला, राज्य और PIN Code जैसे उपलब्ध विवरण सही रखें। आवेदन में भरा गया पता दस्तावेज़ के पते से तथ्यात्मक रूप से मेल खाना चाहिए। कोई अलग मकान नंबर, गाँव, जिला या PIN Code न भरें।
4. दस्तावेज़ की वैधता/समय सीमा: जहाँ UIDAI ने 3 महीने, 1 वर्ष या पॉलिसी की वैधता जैसी शर्त दी है, उसका पालन करें।
5. पढ़ने योग्य कॉपी: मूल दस्तावेज़ का साफ, रंगीन स्कैन/फोटो दें। नाम, पता, तारीख, जारीकर्ता, मुहर, हस्ताक्षर और सभी जरूरी पेज कटे या धुंधले न हों।
6. असली और सत्यापन योग्य दस्तावेज़: एडिट किया हुआ, नकली, बदला हुआ या ऐसा दस्तावेज़ न दें जिसे जारी करने वाले स्रोत से सत्यापित न किया जा सके।
7. अंग्रेज़ी और स्थानीय भाषा: ऑनलाइन फॉर्म में पता ध्यान से भरें और हिन्दी/स्थानीय भाषा में उसका transliteration देखकर सुधारें। सबमिट करने से पहले preview में हर पंक्ति जाँचें।`;

const addressEnglishSteps = `Before submitting, check each point carefully:

1. Document category: the latest UIDAI List IV (Aadhaar Update) must mark the document as acceptable for PoA.
2. Applicant name: the document must be issued in the name of the Aadhaar holder whose address is being updated. A bill in another family member’s name is not automatically the applicant’s direct PoA.
3. Address match: keep the house/flat number, street/locality, village/city, district, State and PIN Code accurate. The address entered in the request must factually match the address on the document. Do not enter a different house number, village, district or PIN Code.
4. Validity/time limit: follow any UIDAI condition such as a 3-month bill/statement limit, 1-year receipt/allotment limit or policy validity condition.
5. Clear copy: upload a clear colour scan/image of the original. Do not crop or blur the name, address, date, issuer, stamp, signature or any required page.
6. Genuine and verifiable: never submit an edited, forged, altered or unverifiable document.
7. English and local language: enter the address carefully and review its transliteration into Hindi/your selected regional language. Check every line in the preview before submitting.`;

export const PRIVATE_DOCUMENT_GUIDE_TOPICS: DocumentLibraryTopic[] = [
  {
    id: 'address-update',
    title: 'Document-wise Address Update',
    hindiTitle: 'दस्तावेज़ के आधार पर एड्रेस अपडेट',
    description: 'Complete guide to UIDAI-approved Proof of Address documents, matching rules, upload quality and the address update process.',
    hindiDescription: 'UIDAI द्वारा स्वीकार्य एड्रेस प्रूफ, नाम-पता मिलान, दस्तावेज़ की वैधता, अपलोड और आवेदन की पूरी जानकारी।',
    intro: addressEnglishSteps,
    hindiIntro: addressHindiSteps,
    officialUrl: UIDAI_POA_PDF,
    enabled: true,
    documents: addressDocuments
  },
  {
    id: 'father-name-update',
    title: 'Document-wise Father Name Update',
    hindiTitle: 'दस्तावेज़ के आधार पर पिता / पति के नाम की जानकारी',
    description: 'A practical, bilingual guide to parent/spouse details, family relationship documents and HoF-based address updates. It also explains how a relative’s name may help identify a delivery location, without presenting that as a separate UIDAI-verified adult field.',
    hindiDescription: 'पिता/पति की जानकारी, परिवार के संबंध के दस्तावेज़ और HoF आधारित पता अपडेट की व्यावहारिक द्विभाषी गाइड। इसमें यह भी समझाया गया है कि किसी रिश्तेदार का नाम डिलीवरी के लिए पता पहचानने में कैसे मदद कर सकता है, लेकिन इसे वयस्क Aadhaar का अलग UIDAI-सत्यापित फ़ील्ड नहीं बताया गया है।',
    intro: `सबसे पहले यह समझें कि Aadhaar में पिता या पति का नाम किस उद्देश्य से दर्ज/दिखाया जा रहा है। वयस्क व्यक्ति के लिए माता-पिता या पति/पत्नी की जानकारी दर्ज होना और UIDAI द्वारा उस रिश्ते का दस्तावेज़ों से सत्यापन होना अलग बातें हैं। UIDAI की verifier guidance के अनुसार वयस्क के parent/spouse विवरण का सत्यापन नहीं किया जाता; यह जानकारी internal purpose के लिए दर्ज होती है। इसलिए केवल पिता/पति का नाम लिख देने से वह नाम Aadhaar के मुख्य नाम या पते का प्रमाण नहीं बन जाता।

व्यावहारिक उपयोग: कई घरों में courier, parcel या delivery करने वाले को सही मकान/परिवार पहचानने में मदद के लिए पिता या पति का नाम बताना उपयोगी हो सकता है। यदि किसी delivery app या service के address/landmark/instructions में ऐसा विवरण देने का विकल्प हो, तो सही और सहमति से दिया गया नाम पहचान-सहायता के रूप में लिखें। उदाहरण: “पिता: [नाम] / Father: [Name]” या “पति: [नाम] / Husband: [Name]”। यह केवल delivery-location hint है—इसे UIDAI द्वारा सत्यापित अलग Father/Husband field, address proof या guaranteed Aadhaar update method न समझें। Aadhaar के किसी फ़ील्ड में वही जानकारी भरें जो उस फ़ील्ड के उद्देश्य और वर्तमान UIDAI प्रक्रिया के अनुसार सही हो।\n\nDocument/address matching note: यदि चुने गए Proof of Address के Address भाग में “Father: Rahul Singh” जैसा विवरण सचमुच पते के हिस्से के रूप में छपा है, तो दस्तावेज़ और आवेदन में नाम/पते की spelling तथा क्रम को ध्यान से मिलाएँ और केवल वही विवरण भरें जिसे संबंधित UIDAI address field स्वीकार करता है। पिता का नाम दस्तावेज़ के किसी अलग Father/Relationship/Personal Details भाग में होना, उसे अपने-आप Aadhaar के Address में जोड़ने की अनुमति नहीं देता। सामान्य address update में relationship prefix या अतिरिक्त नाम मनमाने ढंग से न जोड़ें; HoF route में लागू UIDAI प्रक्रिया का पालन करें।

रिश्ते के आधार पर परिवार के किसी सदस्य का पता अपने Aadhaar में लेना हो, तो वह अलग HoF (Head of Family) प्रक्रिया है। उसमें वर्तमान UIDAI सूची के अनुसार मान्य Proof of Relationship (PoR), HoF की सहमति/प्रमाणीकरण और लागू शर्तें जरूरी हैं। केवल रिश्तेदार का नाम, सामान्य पत्र, courier label या किसी दूसरे व्यक्ति का address document अपने-आप PoR/PoA नहीं बनता।

इस गाइड में “पिता = Father” और “पति = Husband” का अनुवाद अलग रखा गया है। यह गाइड केवल parent/spouse details और family relationship/HoF संदर्भ समझाती है; C/O Update इसका हिस्सा नहीं है।`,
    hindiIntro: `आवेदन या जानकारी भरने से पहले यह तय करें कि आपको पिता/पति का नाम किस काम के लिए चाहिए:

1. वयस्क Aadhaar में parent/spouse details: UIDAI की verifier guidance के अनुसार वयस्क के माता-पिता या पति/पत्नी की जानकारी का दस्तावेज़ों से सत्यापन नहीं किया जाता; यह internal purpose के लिए दर्ज होती है। इसे Aadhaar के मुख्य नाम या पते का प्रमाण न समझें।
2. Courier/Delivery के लिए घर की पहचान: यदि courier या delivery service के address, landmark या delivery-instructions में परिवार के पहचान विवरण की जगह उपलब्ध है, तो सहमति से सही नाम लिख सकते हैं। उदाहरण: “पिता: [नाम] / Father: [Name]” या “पति: [नाम] / Husband: [Name]”। इससे delivery person को घर/परिवार पहचानने में मदद मिल सकती है, लेकिन यह UIDAI का अलग verified field या Aadhaar update की गारंटी नहीं है।
3. परिवार के सदस्य का पता Aadhaar में लेना: इसके लिए HoF (Head of Family) आधारित address update की प्रक्रिया देखें। इसमें मान्य PoR document या UIDAI द्वारा निर्धारित HoF self-declaration (जहाँ लागू हो), HoF की सहमति/प्रमाणीकरण और बाकी शर्तें जरूरी हैं। केवल पिता/पति का नाम लिखना या किसी दूसरे सदस्य का पता प्रमाण अपलोड करना पर्याप्त नहीं है।
4. नाम की सही bilingual spelling: “पिता” का English “Father” और “पति” का English “Husband” लिखें। दोनों को एक-दूसरे की जगह न लिखें।
5. कोई भी दस्तावेज़ देने से पहले उसमें आवेदक और HoF के नाम, रिश्ते का विवरण, जारीकर्ता, वैधता और UIDAI की वर्तमान PoR सूची में उसकी श्रेणी जाँचें। PoR दस्तावेज़ में आवश्यक नाम/रिश्ते की जानकारी न हो तो उसे अपने-आप स्वीकार्य न मानें।\n6. Address matching: यदि चुने गए Proof of Address के Address वाले हिस्से में “Father: Rahul Singh” जैसा विवरण वास्तव में पते के हिस्से के रूप में छपा है, तो दस्तावेज़ और आवेदन में नाम तथा पते की spelling/क्रम ध्यान से मिलाएँ। लेकिन पिता का नाम दस्तावेज़ के अलग Father/Relationship/Personal Details भाग में लिखा होना, उसे अपने-आप Aadhaar के Address में जोड़ने की अनुमति नहीं देता। सामान्य Address Update में relationship prefix या अतिरिक्त नाम अपनी तरफ़ से न जोड़ें; संबंधित UIDAI field और मौजूदा प्रक्रिया के अनुसार ही विवरण भरें। HoF route में UIDAI की लागू प्रक्रिया का पालन करें।

महत्वपूर्ण: यह गाइड सामान्य वयस्क Father/Husband विवरण को अलग से UIDAI-verified field बताने का दावा नहीं करती। यह courier address hint, adult parent/spouse information और HoF address update—इन तीनों के उद्देश्य अलग-अलग समझाती है। C/O Update तीसरा अलग विषय है।`,
    officialUrl: 'UIDAI_POA_PDF',
    enabled: true,
    documents: [
      {
        id: 'por-passport',
        title: '1. Valid Indian Passport',
        hindiTitle: '1. वैध भारतीय पासपोर्ट',
        description: 'UIDAI lists a valid Indian Passport as a Proof of Relationship (PoR) option for the applicable HoF route. Use it as PoR only when the document contains the required names and the relationship can be established from the record. A passport is not automatically proof of every family relationship merely because it belongs to a relative. Check the current UIDAI document list and the exact details shown on the passport.',
        hindiDescription: 'UIDAI की वर्तमान सूची में वैध भारतीय पासपोर्ट को लागू HoF प्रक्रिया के लिए Proof of Relationship (PoR) विकल्पों में रखा गया है। इसे PoR के रूप में तभी उपयोग करें जब दस्तावेज़ में जरूरी नाम मौजूद हों और रिकॉर्ड से संबंध स्थापित हो सके। केवल किसी रिश्तेदार का पासपोर्ट होने से हर रिश्ते का प्रमाण अपने-आप नहीं बन जाता। पासपोर्ट में दर्ज विवरण और UIDAI की नवीनतम सूची अवश्य जाँचें।',
        officialUrl: 'UIDAI_POA_PDF'
      },
      {
        id: 'por-ration-card',
        title: '2. Ration Card / PDS Photograph Card / e-Ration Card',
        hindiTitle: '2. राशन कार्ड / PDS फोटो कार्ड / ई-राशन कार्ड',
        description: 'UIDAI includes Ration/PDS Photograph Card/e-Ration Card in the PoR column for the applicable HoF route. Check that the applicant’s name and the HoF/family member details required for the relationship are present in the genuine government record. Use the official, verifiable copy. A card that shows only another person’s name, or does not establish the applicant’s relationship, should not be assumed to qualify.',
        hindiDescription: 'UIDAI की लागू HoF सूची में Ration/PDS Photograph Card/e-Ration Card को PoR विकल्प के रूप में शामिल किया गया है। जाँचें कि वास्तविक सरकारी रिकॉर्ड में आवेदक और HoF/परिवार के सदस्य से संबंधित जरूरी नाम मौजूद हैं। आधिकारिक और सत्यापन योग्य कॉपी ही दें। जिस कार्ड में केवल किसी दूसरे व्यक्ति का नाम हो या आवेदक का संबंध स्पष्ट न हो, उसे अपने-आप मान्य न मानें।',
        officialUrl: 'UIDAI_POA_PDF'
      },
      {
        id: 'por-birth-certificate',
        title: '3. Government Birth Certificate',
        hindiTitle: '3. सरकारी जन्म प्रमाणपत्र',
        description: 'A Birth Certificate issued by the authorised authority under the Registration of Births and Deaths Act is listed as PoR for the applicable HoF route. It is especially relevant where the certificate records the child/applicant and parent details. Check the issuing authority, registration particulars, names and spelling. Do not treat an informal hospital note or an unregistered handwritten paper as the listed Birth Certificate.',
        hindiDescription: 'Registration of Births and Deaths Act के अंतर्गत अधिकृत प्राधिकारी द्वारा जारी Birth Certificate को लागू HoF प्रक्रिया में PoR के रूप में सूचीबद्ध किया गया है। यह विशेष रूप से तब उपयोगी है जब प्रमाणपत्र में बच्चे/आवेदक और माता-पिता के नाम दर्ज हों। जारीकर्ता, रजिस्ट्रेशन विवरण, नाम और spelling जाँचें। सामान्य अस्पताल पर्ची या हाथ से लिखे अपंजीकृत कागज़ को सरकारी Birth Certificate न मानें।',
        officialUrl: 'UIDAI_POA_PDF'
      },
      {
        id: 'por-family-entitlement',
        title: '4. Central / State Government Family Entitlement Document',
        hindiTitle: '4. केंद्र / राज्य सरकार का परिवार पात्रता दस्तावेज़',
        description: 'UIDAI lists family entitlement documents issued by the Central or State Government as PoR in the applicable HoF route. The exact scheme and document matter. Check that the document is genuine, current, issued by the competent government authority and contains the applicant/HoF details required to establish the relationship. An ordinary private letter or an unrelated benefit card is not automatically included.',
        hindiDescription: 'UIDAI की सूची में केंद्र या राज्य सरकार द्वारा जारी Family Entitlement Document को लागू HoF प्रक्रिया में PoR के रूप में शामिल किया गया है। कौन-सी सरकारी योजना और कौन-सा दस्तावेज़ है, यह महत्वपूर्ण है। दस्तावेज़ वास्तविक, वर्तमान, सक्षम सरकारी प्राधिकरण द्वारा जारी और संबंध स्थापित करने वाले आवेदक/HoF विवरण सहित होना चाहिए। सामान्य निजी पत्र या असंबंधित लाभ कार्ड अपने-आप इस श्रेणी में नहीं आते।',
        officialUrl: 'UIDAI_POA_PDF'
      },
      {
        id: 'por-marriage-certificate',
        title: '5. Government-Issued Marriage Certificate',
        hindiTitle: '5. सरकार द्वारा जारी विवाह प्रमाणपत्र',
        description: 'UIDAI lists a Marriage Certificate issued by the Central or State Government as a PoR option for the applicable HoF route. Check that it is issued by the competent government authority and that the names and relationship details relevant to the applicant and HoF are clearly recorded. A wedding invitation, photograph, affidavit from a private party or an informal letter is not the same as a government-issued Marriage Certificate.',
        hindiDescription: 'UIDAI की सूची में केंद्र या राज्य सरकार द्वारा जारी Marriage Certificate को लागू HoF प्रक्रिया में PoR विकल्प के रूप में रखा गया है। प्रमाणपत्र सक्षम सरकारी प्राधिकरण द्वारा जारी हो और आवेदक तथा HoF से संबंधित नाम/रिश्ते का विवरण स्पष्ट हो। शादी का कार्ड, फोटो, निजी व्यक्ति का affidavit या सामान्य पत्र सरकारी Marriage Certificate के समान नहीं है।',
        officialUrl: 'UIDAI_POA_PDF'
      },
      {
        id: 'por-pension-documents',
        title: '6. Pensioner Photo ID / Freedom Fighter Photo ID / Pension Payment Order',
        hindiTitle: '6. पेंशनर फोटो आईडी / स्वतंत्रता सेनानी फोटो आईडी / PPO',
        description: 'UIDAI lists specified Pensioner Photo Identity Cards, Freedom Fighter Photo Identity Cards and Pension Payment Orders issued by Central/State Government, PSU, regulatory or statutory bodies in the PoR column. Use only the listed category and issuing authorities. Check the names and relationship context shown in the record; an ordinary pension slip or private pension document should not be assumed to qualify.',
        hindiDescription: 'UIDAI की सूची में केंद्र/राज्य सरकार, PSU, Regulatory या Statutory Body द्वारा जारी निर्धारित Pensioner Photo ID, Freedom Fighter Photo ID और Pension Payment Order (PPO) को PoR श्रेणी में शामिल किया गया है। केवल सूची में दी गई सही श्रेणी और जारीकर्ता का दस्तावेज़ उपयोग करें। रिकॉर्ड में दर्ज नाम और संबंध का संदर्भ जाँचें; सामान्य पेंशन पर्ची या निजी पेंशन दस्तावेज़ को अपने-आप मान्य न मानें।',
        officialUrl: 'UIDAI_POA_PDF'
      },
      {
        id: 'por-government-photo-certificate',
        title: '7. Government-Issued Photo Identity Card / Certificate',
        hindiTitle: '7. सरकार द्वारा जारी फोटो पहचान पत्र / प्रमाणपत्र',
        description: 'UIDAI includes specified Central/State Government photo identity cards or photo certificates in the PoR list, with examples such as Bhamashah, Domicile Certificate, Jan-Aadhaar, MGNREGA/NREGS Job Card and Labour Card. The document must belong to an accepted category and show the required applicant/HoF details. Do not assume every domicile, labour or identity card is automatically accepted; verify the exact category in the current list.',
        hindiDescription: 'UIDAI की PoR सूची में केंद्र/राज्य सरकार के कुछ निर्धारित फोटो पहचान पत्र/फोटो प्रमाणपत्र शामिल हैं; उदाहरण के रूप में Bhamashah, Domicile Certificate, Jan-Aadhaar, MGNREGA/NREGS Job Card और Labour Card दिए गए हैं। दस्तावेज़ सही स्वीकृत श्रेणी का हो और उसमें जरूरी आवेदक/HoF विवरण हों। हर Domicile, Labour या Identity Card को अपने-आप मान्य न मानें; वर्तमान सूची में उसकी सटीक श्रेणी जाँचें।',
        officialUrl: 'UIDAI_POA_PDF'
      },
      {
        id: 'por-caste-certificate',
        title: '8. Government SC / ST / OBC Certificate',
        hindiTitle: '8. सरकारी SC / ST / OBC प्रमाणपत्र',
        description: 'A certificate issued by the Central or State Government in the listed SC/ST/OBC category is included in UIDAI’s PoR column for the applicable route. Check the issuing authority, applicant and HoF details, and whether the certificate is verifiable. A private association certificate or an informal community letter is not equivalent to the listed government certificate.',
        hindiDescription: 'केंद्र या राज्य सरकार द्वारा जारी निर्धारित SC/ST/OBC Certificate को UIDAI की लागू सूची में PoR श्रेणी में शामिल किया गया है। जारीकर्ता, आवेदक और HoF के विवरण तथा प्रमाणपत्र की सत्यापन-योग्यता जाँचें। किसी निजी संस्था का प्रमाणपत्र या सामान्य समुदाय-पत्र सरकारी प्रमाणपत्र के समान नहीं है।',
        officialUrl: 'UIDAI_POA_PDF'
      },
      {
        id: 'por-transgender-identity',
        title: '9A. Third Gender / Transgender Identity Card or Certificate',
        hindiTitle: '9A. Third Gender / Transgender Identity Card या Certificate',
        description: 'UIDAI List IV includes a Third Gender / Transgender Identity Card or Certificate issued under the Transgender Persons (Protection of Rights) Act, 2019 and its rules in the PoR column, subject to the document containing the required applicant and HoF details. It is also marked for other purposes in the table, but use it only for the specific column and conditions shown in the current official list.',
        hindiDescription: 'UIDAI List IV में Transgender Persons (Protection of Rights) Act, 2019 और उसके नियमों के अंतर्गत जारी Third Gender / Transgender Identity Card या Certificate को PoR कॉलम में शामिल किया गया है, बशर्ते दस्तावेज़ में जरूरी applicant और HoF विवरण हों। सूची में इसे अन्य कुछ उद्देश्यों के लिए भी स्वीकार किया गया है, लेकिन इसे केवल current official list में दिए गए सही column और शर्तों के अनुसार उपयोग करें।',
        officialUrl: UIDAI_POA_PDF
      },
      {
        id: 'por-education-record',
        title: '9. Recognised Board / University Marksheet or Certificate',
        hindiTitle: '9. मान्यता प्राप्त बोर्ड / यूनिवर्सिटी की मार्कशीट या प्रमाणपत्र',
        description: 'UIDAI lists a marksheet/certificate issued by a recognised Board of Education, University, deemed University or higher educational institution established by a Central or State Act in the PoR column. Confirm that the issuing institution falls within the listed category and the record contains the names needed for the relationship route. A coaching-centre certificate or an unrecognised institute document is not automatically accepted.',
        hindiDescription: 'UIDAI की सूची में मान्यता प्राप्त Education Board, University, Deemed University या केंद्रीय/राज्य अधिनियम के अंतर्गत स्थापित Higher Educational Institution द्वारा जारी Marksheet/Certificate को PoR श्रेणी में रखा गया है। जाँचें कि संस्थान सूची की सही श्रेणी में आता हो और रिकॉर्ड में संबंध के लिए जरूरी नाम हों। Coaching Centre का प्रमाणपत्र या गैर-मान्यता प्राप्त संस्थान का कागज़ अपने-आप स्वीकार्य नहीं है।',
        officialUrl: 'UIDAI_POA_PDF'
      },
      {
        id: 'por-hof-self-declaration',
        title: '10. HoF Self-Declaration for Sharing Address',
        hindiTitle: '10. पता साझा करने के लिए HoF की Self-Declaration',
        description: 'UIDAI provides a prescribed self-declaration from the Head of Family for an immediate family member who is residing at the same address. It is valid only for the HoF-based Aadhaar address update purpose, only for immediate family members, and for 3 months from issue. The HoF must provide the declaration and consent to share the Aadhaar address. This is not a general-purpose father-name certificate and cannot be used to claim a relationship outside the stated conditions.',
        hindiDescription: 'UIDAI ने उसी पते पर रहने वाले निकट परिवार के सदस्य के लिए Head of Family की निर्धारित Self-Declaration दी है। यह केवल HoF आधारित Aadhaar Address Update के लिए, केवल immediate family member के लिए और जारी होने की तारीख से 3 महीने तक मान्य है। HoF को घोषणा देकर अपना Aadhaar पता साझा करने की सहमति देनी होती है। यह सामान्य पिता-नाम प्रमाणपत्र नहीं है और इसकी शर्तों से बाहर किसी संबंध के लिए उपयोग नहीं की जा सकती।',
        officialUrl: 'UIDAI_POA_PDF'
      },
      {
        id: 'por-legal-guardianship',
        title: '11. Legal Guardianship Document',
        hindiTitle: '11. कानूनी संरक्षकता का दस्तावेज़',
        description: 'UIDAI lists a document proving legal guardianship in the PoR column for the applicable route. It must be issued by the competent Central/State Government authority or court under the relevant law. This applies to a legally established guardian relationship; a simple consent letter, informal affidavit or a person merely known to the family does not establish legal guardianship.',
        hindiDescription: 'UIDAI की लागू सूची में कानूनी संरक्षकता साबित करने वाला दस्तावेज़ PoR श्रेणी में शामिल है। यह संबंधित कानून के अंतर्गत सक्षम केंद्र/राज्य सरकारी प्राधिकरण या न्यायालय द्वारा जारी होना चाहिए। यह कानूनी रूप से स्थापित Guardian संबंध के लिए है; साधारण सहमति-पत्र, निजी affidavit या परिवार के परिचित व्यक्ति का पत्र कानूनी संरक्षकता साबित नहीं करता।',
        officialUrl: 'UIDAI_POA_PDF'
      },
      {
        id: 'por-relationship-check',
        title: '12. Relationship and HoF Details — Final Verification',
        hindiTitle: '12. रिश्ते और HoF विवरण — अंतिम जाँच',
        description: 'Before selecting any PoR document, confirm that the document is in the current UIDAI list, is genuine and valid, and contains the applicant’s name and the HoF’s name as required. For HoF-based update, the HoF’s Aadhaar and consent/authentication are required under the applicable process. The HoF address is the address that may be shared with the family member. A document accepted as PoR is not automatically accepted as PoA for every type of request.',
        hindiDescription: 'कोई भी PoR दस्तावेज़ चुनने से पहले जाँचें कि वह UIDAI की वर्तमान सूची में है, वास्तविक और वैध है तथा उसमें जरूरत के अनुसार आवेदक और HoF दोनों के नाम मौजूद हैं। HoF आधारित अपडेट में लागू प्रक्रिया के अनुसार HoF का Aadhaar और उसकी सहमति/प्रमाणीकरण जरूरी है। परिवार के सदस्य के साथ HoF का पता साझा किया जा सकता है। PoR के रूप में स्वीकार दस्तावेज़ हर प्रकार के आवेदन में अपने-आप PoA भी नहीं बन जाता।',
        officialUrl: 'UIDAI_POA_PDF'
      },

      {
        id: 'por-father-alive-wrong-name',
        title: '13. Father Is Alive but His Aadhaar Name Is Wrong / Different',
        hindiTitle: '13. पिता जीवित हैं, लेकिन Aadhaar में उनका नाम गलत / अलग है',
        description: 'First identify whether the customer wants the father’s details recorded as adult parent information or wants the father to be the HoF so his name is appended as C/o. These are different. For an adult, parent/spouse details are not verified by UIDAI as proof of relationship. For HoF, the father must have valid Aadhaar with the correct shared address and must be able to consent/authenticate. If his own Aadhaar name is incorrect, he should first seek correction using his own valid Proof of Identity and the applicable UIDAI name-update rules. Do not submit a mismatching father name or altered document as relationship proof. A Gazette notification is relevant only to the qualifying legal/full-name change category; it is not a general shortcut for C/o or address proof.',
        hindiDescription: 'पहले तय करें कि ग्राहक को पिता की जानकारी adult parent details के रूप में चाहिए या पिता को HoF बनाकर उनका नाम C/o में चाहिए। ये दोनों अलग बातें हैं। वयस्क के parent/spouse details को UIDAI रिश्ते के प्रमाण के रूप में verify नहीं करता। HoF बनने के लिए पिता के Aadhaar में सही साझा पता होना और उनका consent/authentication देना जरूरी है। यदि उनके अपने Aadhaar में नाम गलत है, तो पहले वे अपने valid Proof of Identity और UIDAI के लागू name-update नियमों से अपना नाम ठीक कराएँ। गलत नाम वाला रिश्ता-प्रमाण या बदला हुआ दस्तावेज़ जमा न करें। Gazette केवल निर्धारित कानूनी/full-name change श्रेणी में उपयोगी हो सकता है; यह C/o या address proof का सामान्य shortcut नहीं है।',
        officialUrl: 'https://uidai.gov.in/en/updating-data-on-aadhaar'
      },
      {
        id: 'por-father-no-aadhaar-deceased',
        title: '14. Father Has No Aadhaar / Father Has Passed Away',
        hindiTitle: '14. पिता का Aadhaar नहीं है / पिता का देहांत हो चुका है',
        description: 'A father without a valid Aadhaar cannot act as the HoF for this Aadhaar address-update route. A deceased father cannot give current consent or complete authentication. A death certificate records the death; it does not replace a living HoF’s approval and does not authorise manual C/o entry. If the applicant actually lives with another eligible family member at the intended address, check whether that living person can be the HoF with accepted PoR or the prescribed UIDAI self-declaration. Otherwise use the applicant’s own valid PoA or the UIDAI Standard Certificate route where applicable. Do not promise that the father’s name can be newly added or preserved as C/o in these circumstances.',
        hindiDescription: 'जिस पिता के पास valid Aadhaar नहीं है, वे इस Aadhaar address-update route में HoF नहीं बन सकते। जिन पिता का देहांत हो चुका है, वे वर्तमान consent या authentication नहीं दे सकते। Death Certificate केवल मृत्यु दर्ज करता है; यह जीवित HoF की approval का विकल्प नहीं है और manual C/o entry की अनुमति भी नहीं देता। यदि applicant इच्छित पते पर किसी दूसरे eligible परिवार के सदस्य के साथ वास्तव में रहता है, तो accepted PoR या UIDAI के prescribed self-declaration के साथ उस जीवित सदस्य को HoF बनाने की पात्रता जाँचें। अन्यथा applicant अपने नाम के valid PoA या जहाँ लागू हो UIDAI Standard Certificate route का उपयोग करे। ऐसी स्थिति में पिता का नाम नया जोड़ने या C/o में बनाए रखने की guarantee न दें।',
        officialUrl: 'https://uidai.gov.in/hi/enrolment-and-update'
      },
      {
        id: 'por-husband-newly-married',
        title: '15. Newly Married — Wants Husband’s Address / Name',
        hindiTitle: '15. नई शादी हुई है — पति का पता / नाम चाहिए',
        description: 'If the husband is alive, has valid Aadhaar at the exact address where the applicant now resides, and agrees to share it, the applicant may check the HoF-based address-update route. Use a current UIDAI-accepted PoR such as a government-issued Marriage Certificate where the document and List IV conditions are met, or the prescribed HoF self-declaration where applicable. The husband must approve/complete required authentication. The husband’s name may then be appended as C/o through the HoF process; do not manually type “W/o” or “H/o”. A legal change of the applicant’s own name/surname is a separate Name Update and is not automatically completed by changing address.',
        hindiDescription: 'यदि पति जीवित हैं, उनके valid Aadhaar में वही सही पता है जहाँ पत्नी अब वास्तव में रहती हैं, और वे पता साझा करने के लिए सहमत हैं, तो HoF-based Address Update route जाँचें। UIDAI की वर्तमान सूची और शर्तें पूरी होने पर government-issued Marriage Certificate जैसे accepted PoR या जहाँ लागू हो prescribed HoF self-declaration दें। पति को जरूरी approval/authentication पूरा करना होगा। HoF प्रक्रिया में पति का नाम C/o के रूप में अपने-आप जुड़ सकता है; “W/o” या “H/o” खुद से type न करें। पत्नी का अपना कानूनी नाम/surname बदलना अलग Name Update है, केवल address बदलने से वह अपने-आप नहीं बदलता।',
        officialUrl: 'https://uidai.gov.in/hi/enrolment-and-update'
      },
      {
        id: 'por-widow-husband-deceased',
        title: '16. Widow — Husband Has Passed Away',
        hindiTitle: '16. विधवा महिला — पति का देहांत हो चुका है',
        description: 'A deceased husband cannot be the current HoF because he cannot approve or authenticate the request. His old Aadhaar and the death certificate do not replace living HoF consent and do not permit manual C/o entry. If the widow lives with an eligible living family member at the intended address, check that person’s HoF eligibility and the accepted PoR / prescribed declaration route. If she has her own accepted PoA for the new address, use the normal address-update route. A widow pension card, death certificate or marriage record must be checked against the exact current List IV column; do not assume each one is PoA or PoR for every purpose.',
        hindiDescription: 'पति का देहांत हो चुका है तो वे वर्तमान HoF नहीं बन सकते, क्योंकि वे approval या authentication नहीं दे सकते। उनका पुराना Aadhaar और Death Certificate जीवित HoF की सहमति का विकल्प नहीं है और manual C/o entry की अनुमति नहीं देता। यदि विधवा महिला इच्छित पते पर किसी eligible जीवित परिवार के सदस्य के साथ रहती हैं, तो उस व्यक्ति की HoF पात्रता और accepted PoR/prescribed declaration route जाँचें। यदि नए पते का अपने नाम का accepted PoA है, तो सामान्य address update करें। Widow pension card, Death Certificate या Marriage Record को current List IV के सही column से मिलाएँ; हर दस्तावेज़ को हर उद्देश्य के लिए PoA या PoR न मानें।',
        officialUrl: UIDAI_POA_PDF
      },
      {
        id: 'por-married-woman-father-again',
        title: '17. Married Woman Wants to Use Father’s Address Again',
        hindiTitle: '17. शादीशुदा महिला फिर से पिता का पता लेना चाहती हैं',
        description: 'If the father is alive, has valid Aadhaar with the exact address where the daughter now resides, is an eligible HoF and agrees to authenticate, she may check the father-based HoF route with accepted PoR or the prescribed declaration. If the father has passed away, has no valid Aadhaar, lives at another address, or cannot consent, he cannot be used as HoF. Consider another eligible living family member at the same intended address or the applicant’s own valid PoA. A wish to restore the father’s name as C/o does not allow manual entry. If only the applicant’s legal surname/name is to change, follow the separate Name Update process.',
        hindiDescription: 'यदि पिता जीवित हैं, उनके valid Aadhaar में वही पता है जहाँ बेटी अब वास्तव में रहती हैं, वे eligible HoF हैं और authentication के लिए सहमत हैं, तो accepted PoR या prescribed declaration के साथ पिता वाला HoF route जाँच सकती हैं। यदि पिता का देहांत हो चुका है, valid Aadhaar नहीं है, वे दूसरे पते पर रहते हैं या consent नहीं दे सकते, तो उन्हें HoF नहीं बनाया जा सकता। इच्छित पते पर दूसरे eligible जीवित परिवार सदस्य या applicant के अपने valid PoA का रास्ता देखें। पिता का नाम C/o में वापस चाहिए, इससे manual entry की अनुमति नहीं मिलती। केवल अपना कानूनी surname/name बदलना हो तो अलग Name Update प्रक्रिया अपनाएँ।',
        officialUrl: 'https://uidai.gov.in/hi/enrolment-and-update'
      },
      {
        id: 'por-address-update-may-remove-father',
        title: '18. Address Update and Father’s Name — What to Check Before Submit',
        hindiTitle: '18. Address Update और पिता का नाम — Submit से पहले क्या जाँचें',
        description: 'Aadhaar address is one field. The current UIDAI instruction removed manual C/o and other relationship prefixes from non-HoF update packets. If the existing address contains a father’s name as C/o, do not assume it will remain after a normal document-based address update. If the applicant needs a living father’s name as C/o, check the father-based HoF route and the exact eligibility, same-address, PoR/declaration and consent/authentication requirements. If the father is deceased or ineligible, do not type his name into the address or promise retention. Ask the operator to show the final preview before the applicant approves. The separate adult parent-information details are not a verified relationship certificate.',
        hindiDescription: 'Aadhaar में address एक ही field है। UIDAI के वर्तमान निर्देश के अनुसार non-HoF update packet में manual C/o और दूसरे relationship prefixes नहीं जोड़े जा सकते। यदि मौजूदा address में पिता का नाम C/o के रूप में है, तो सामान्य document-based address update के बाद उसके बने रहने की guarantee न मानें। यदि applicant जीवित पिता का नाम C/o में चाहता है, तो father-based HoF route की पात्रता, same-address, PoR/declaration और consent/authentication की शर्तें जाँचें। पिता का देहांत हो चुका है या वे eligible नहीं हैं, तो उनका नाम address में खुद type न करें और बने रहने का वादा न करें। Applicant की approval से पहले operator से final preview दिखाने को कहें। Adult parent-information अलग है और verified relationship certificate नहीं है।',
        officialUrl: 'https://dhenkanalpostaldivision.org/updates/uploads/1747119749_OM_to_remove_care_of_field_9.5.25_1.pdf'
      }
    ]
  },
  {
    "id": "co-update",
    "title": "Document-wise C/O Update",
    "hindiTitle": "C/O (Care of) और परिवार के आधार पर Aadhaar Address Update",
    "description": "A complete bilingual decision guide for the current UIDAI C/o rule, HoF-based address updates, deceased parents or spouses, marriage-related cases, document alternatives, and official escalation. It separates shared-address updates from legal name changes and relationship proof.",
    "hindiDescription": "UIDAI के मौजूदा C/o नियम, HoF आधारित पता अपडेट, पिता/पति के देहांत, शादी से जुड़े मामलों, वैकल्पिक दस्तावेज़ों और आधिकारिक शिकायत प्रक्रिया की पूरी द्विभाषी गाइड।",
    "intro": "UIDAI के अप्रैल 2025 के Office Memorandum (F. No. HQ-16024/4/2020-EU-I-HQ-Part (2), I/43882/2025) के अनुसार सामान्य Aadhaar enrolment/update client से manual C/o field हटा दिया गया है। सामान्य update में operator से C/o [किसी व्यक्ति का नाम] या S/o, D/o, W/o, H/o जैसे relationship prefixes address में manually दर्ज नहीं कराए जा सकते। केवल HoF (Head of Family) आधारित enrolment/update में HoF का नाम C/o के रूप में address के साथ अपने-आप जोड़ा जाता है। इसलिए आज C/O कोई अलग standalone field या अलग service नहीं है; C/o दिखाने का वर्तमान स्वीकृत रास्ता eligible HoF-based address update है। यह बदलाव इसलिए किया गया क्योंकि पुराने manual C/o नाम को UIDAI रिश्ते का प्रमाण मानकर verify नहीं करता था और उसका गलत इस्तेमाल हो सकता था।\n\nतीन अलग बातें कभी न मिलाएँ:\n1. Address update: व्यक्ति का वास्तविक वर्तमान पता UIDAI की List IV में दिए गए अपने नाम के valid Proof of Address (PoA) से update करना।\n2. HoF-based address update: उसी पते पर रहने वाले eligible family member/HoF की सहमति और मान्य Proof of Relationship (PoR) या लागू UIDAI self-declaration के आधार पर उनका Aadhaar address लेना। इस प्रक्रिया में HoF का नाम C/o के रूप में auto-append होता है।\n3. Name change: अपना कानूनी नाम/सरनेम बदलना। यह अलग demographic update है; Gazette या Marriage Certificate का उपयोग केवल उनकी सूची में बताई गई name-change शर्तों के अनुसार होता है। Gazette या सामान्य affidavit से manual C/o field वापस नहीं खुलता।\n\nमुख्य Highlight — पिता या पति का देहांत:\nमृत पिता/पति वर्तमान HoF के रूप में request approve/authenticate नहीं कर सकते। उनका पुराना Aadhaar या मृत्यु प्रमाणपत्र किसी जीवित HoF की सहमति का विकल्प नहीं है। लेकिन applicant अपना पता update करा सकता है: (a) उसी पते पर रहने वाले किसी अन्य eligible जीवित family member को HoF बनाकर, यदि current relationship/PoR या लागू self-declaration और consent की शर्तें पूरी हों; या (b) अपने नाम के valid PoA से सामान्य address update करके। यदि दोनों रास्ते उपलब्ध नहीं हैं, तो UIDAI से अपने specific case पर लिखित मार्गदर्शन लें। मृत व्यक्ति का नाम C/o में जोड़ने के लिए कोई guaranteed affidavit/death-certificate exception प्रकाशित नियमों में नहीं दिया गया है।\n\nदस्तावेज़ की स्वीकृति उसके नाम से नहीं, बल्कि UIDAI की current List IV में उस document के सामने PoI, PoA, PoR या PDB के रूप में दी गई अनुमति, उसमें दर्ज नाम/पता/रिश्ते, validity और online verifiability से तय होती है।",
    "hindiIntro": "अप्रैल 2025 के UIDAI Office Memorandum के बाद सामान्य Aadhaar update में C/o का नाम खुद टाइप कराने वाला field हटा दिया गया है। सामान्य update में operator से Father, Husband या किसी अन्य व्यक्ति का नाम C/o के रूप में manually नहीं जुड़वाया जा सकता। सामान्य packet में C/o [नाम] या S/o, D/o, W/o, H/o जैसे prefixes डालना नियम के विरुद्ध है। अब केवल HoF (Head of Family) आधारित enrolment/update में HoF का नाम address में C/o के रूप में अपने-आप जुड़ता है। इसलिए C/O को अलग से जोड़ने की कोई सामान्य standalone service नहीं है।\n\nमुख्य Highlight — पिता/पति का देहांत हो चुका है:\nमृत पिता या पति वर्तमान HoF के रूप में consent/authentication नहीं दे सकते। उनका पुराना Aadhaar या मृत्यु प्रमाणपत्र जीवित HoF का विकल्प नहीं है। फिर भी applicant के पास दो वैध रास्ते हो सकते हैं:\n1. उसी पते पर रहने वाले किसी अन्य eligible जीवित family member को HoF बनाना—बशर्ते उसका Aadhaar valid हो, रिश्ता UIDAI की मौजूदा प्रक्रिया में स्वीकार्य हो, और वह आवश्यक PoR या लागू UIDAI self-declaration तथा consent दे सके।\n2. अपने नाम का UIDAI List IV में स्वीकृत PoA देकर सामान्य Address Update कराना। इससे पता update हो सकता है, लेकिन मृत पिता/पति का नाम C/o में manually नहीं जोड़ा जा सकता।\nयदि दोनों विकल्प संभव नहीं हैं, तो 1947, help@uidai.gov.in या UIDAI grievance portal से अपने exact case पर लिखित उत्तर लें। Regional Office grievance की जाँच कर सकता है, लेकिन मृत व्यक्ति का नाम C/o में जोड़ने की guaranteed exception प्रक्रिया मानकर न चलें।\n\nदस्तावेज़ की भूमिका अलग-अलग है: Voter ID/e-Voter ID और State Domicile Certificate List IV में PoI तथा PoA हैं; SC/ST/OBC Certificate PoI, PoA और PoR है; recognised Board/University Marksheet PoI, PoR और PDB है, लेकिन PoA नहीं। इसलिए Marksheet अकेले सामान्य address update का PoA नहीं है; वह eligible living HoF के साथ PoR में मदद कर सकती है यदि दोनों के आवश्यक नाम/रिश्ते दर्ज हों। Marriage Certificate List IV में PoI/PoA/PoR के रूप में दर्ज है; बिना photograph वाले certificate के साथ पुराने नाम का photo PoI भी जरूरी है।\n\nAffidavit और Gazette को C/o का shortcut न समझें। सामान्य notarized affidavit, मृत्यु प्रमाणपत्र या Gazette notification से manual C/o field वापस नहीं खुलता। UIDAI का prescribed HoF self-declaration अलग है—इसे eligible जीवित HoF same-address immediate family member के लिए देता है; यह 3 महीने valid और केवल HoF address update के लिए है। Gazette first/full name change के लिए PoI है, C/o/PoA/PoR नहीं।",
    "officialUrl": "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf",
    "enabled": true,
    "documents": [
      {
        "id": "co-current-rule",
        "title": "1. Current C/O Rule — Manual Field Removed",
        "hindiTitle": "1. C/O का वर्तमान नियम — Manual Field हट चुका है",
        "description": "UIDAI Office Memorandum dated April 2025, ref. I/43882/2025, removes the manually entered C/o field from enrolment/update clients. Only HoF-based enrolment/update may automatically append C/o [HoF name]. Non-HoF packets with manually entered C/o or S/o, D/o, W/o, H/o prefixes are to be rejected. A normal operator cannot manually add a father or husband name.",
        "hindiDescription": "अप्रैल 2025 के UIDAI Office Memorandum I/43882/2025 के अनुसार enrolment/update clients से manual C/o field हटा दिया गया। केवल HoF आधारित प्रक्रिया में C/o [HoF का नाम] अपने-आप जुड़ता है। सामान्य update में C/o या S/o, D/o, W/o, H/o prefixes manually डालने वाले packet reject किए जाने हैं। सामान्य operator पिता/पति का नाम manually नहीं जोड़ सकता।",
        "officialUrl": "https://dhenkanalpostaldivision.org/updates/uploads/1747119749_OM_to_remove_care_of_field_9.5.25_1.pdf"
      },
      {
        "id": "co-hof-basics",
        "title": "2. HoF-Based Address Update — Who Can Be HoF?",
        "hindiTitle": "2. HoF आधारित Address Update — HoF कौन बन सकता है?",
        "description": "HoF-based update is for an Aadhaar holder living at the same address as a family member but lacking PoA in their own name. The HoF must be living, hold a valid Aadhaar with the correct shared address, be an eligible relationship under the current process, and consent/authenticate. Accepted PoR or the UIDAI-prescribed HoF self-declaration is required where applicable. C/o is appended automatically; this is not legal proof of relationship for other purposes.",
        "hindiDescription": "जिस Aadhaar धारक के अपने नाम पर PoA नहीं है, वह उसी पते पर रहने वाले परिवार के सदस्य की सहमति से HoF-based update करा सकता है। HoF जीवित हो, valid Aadhaar में सही साझा पता हो, रिश्ता मौजूदा प्रक्रिया में eligible हो और वह consent/authentication दे। लागू होने पर accepted PoR या UIDAI prescribed HoF self-declaration चाहिए। C/o अपने-आप जुड़ता है; यह दूसरे कामों के लिए कानूनी relationship proof नहीं है।",
        "officialUrl": "https://uidai.gov.in/hi/enrolment-and-update"
      },
      {
        "id": "co-father-alive",
        "title": "3. Father Is Alive and Has Valid Aadhaar",
        "hindiTitle": "3. पिता जीवित हैं और उनका Aadhaar सही/चालू है",
        "description": "If applicant lives with the father at the same address, father may act as HoF if eligible and willing. Use current List IV PoR showing both names and relationship, or the prescribed HoF self-declaration only where its immediate-family/same-address conditions apply. Online: sign in to myAadhaar/Aadhaar App, choose family-member/HoF address update, enter HoF details and relationship, upload PoR, submit and save SRN; father must approve/authenticate. At a centre, applicant and HoF attend with Aadhaar and PoR for required authentication. UIDAI makes the final decision.",
        "hindiDescription": "यदि आवेदक पिता के साथ उसी पते पर रहता है, तो पिता eligible और इच्छुक होने पर HoF बन सकते हैं। Current List IV का PoR जिसमें दोनों के नाम और रिश्ता हों, या शर्तें पूरी होने पर prescribed HoF self-declaration दें। Online में myAadhaar/Aadhaar App पर family-member/HoF address update चुनें, HoF विवरण और रिश्ता भरें, PoR upload कर SRN लें; पिता approval/authentication दें। Centre पर applicant और HoF Aadhaar तथा PoR के साथ जाएँ। अंतिम निर्णय UIDAI का है।",
        "officialUrl": "https://uidai.gov.in/hi/aadhaar-app-faq"
      },
      {
        "id": "co-father-deceased",
        "title": "4. Father Has Passed Away — No Aadhaar / Cannot Approve",
        "hindiTitle": "4. पिता का देहांत — Aadhaar नहीं है या approval संभव नहीं",
        "description": "A deceased father cannot act as current HoF because he cannot consent/authenticate. His old Aadhaar or death certificate does not replace a living HoF. First check whether another living eligible family member at the same address can act as HoF with accepted PoR or applicable UIDAI self-declaration. If not, use a valid PoA in the applicant’s own name for a normal address update. The address may be updated, but the deceased father name cannot be manually added as C/o. UIDAI does not publish a guaranteed affidavit/death-certificate exception to insert a deceased person in C/o.",
        "hindiDescription": "मृत पिता वर्तमान HoF नहीं बन सकते क्योंकि वे consent/authentication नहीं दे सकते। उनका पुराना Aadhaar या मृत्यु प्रमाणपत्र जीवित HoF का विकल्प नहीं है। पहले देखें कि उसी पते पर कोई दूसरा eligible जीवित family member accepted PoR या लागू UIDAI self-declaration के साथ HoF बन सकता है या नहीं। ऐसा न हो तो आवेदक अपने नाम के valid PoA से सामान्य Address Update कराए। पता update हो सकता है, लेकिन मृत पिता का नाम C/o में manually नहीं जोड़ा जा सकता। UIDAI ने मृत व्यक्ति का नाम C/o में जोड़ने के लिए guaranteed affidavit/death-certificate exception प्रकाशित नहीं किया है।",
        "officialUrl": "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf"
      },
      {
        "id": "co-father-alive-no-aadhaar",
        "title": "5. Father Is Alive but Has Never Enrolled for Aadhaar",
        "hindiTitle": "5. पिता जीवित हैं, लेकिन उनका Aadhaar कभी बना ही नहीं",
        "description": "A person without a valid Aadhaar cannot act as HoF for an Aadhaar address update because the HoF route requires a valid Aadhaar and consent/authentication. If the father is alive but has never enrolled, do not enter his name manually as C/o. The applicant can use another eligible living HoF at the same address, or their own valid PoA/UIDAI-prescribed standard Address Certificate. If the father himself needs Aadhaar, he must follow the applicable UIDAI enrolment route separately; only after an Aadhaar is generated and all HoF conditions are met can a later HoF request be considered. Do not confuse the child-specific HoF enrolment rules with an adult’s address-update request.",
        "hindiDescription": "जिस व्यक्ति का valid Aadhaar नहीं है, वह Aadhaar Address Update में HoF नहीं बन सकता क्योंकि HoF route में valid Aadhaar और consent/authentication जरूरी है। पिता जीवित हैं लेकिन उनका Aadhaar कभी बना ही नहीं, तो उनका नाम C/o में manually न लिखवाएँ। Applicant उसी पते पर किसी अन्य eligible जीवित HoF का रास्ता देख सकता है या अपने नाम का valid PoA/UIDAI-prescribed standard Address Certificate दे सकता है। यदि पिता को स्वयं Aadhaar बनवाना है तो वे अलग से UIDAI की लागू enrolment प्रक्रिया अपनाएँ; Aadhaar बन जाने और बाकी HoF शर्तें पूरी होने के बाद ही आगे HoF request पर विचार हो सकता है। बच्चे की HoF enrolment प्रक्रिया को वयस्क के address-update मामले से न मिलाएँ।",
        "officialUrl": "https://uidai.gov.in/hi/enrolment-and-update"
      },
      {
        "id": "co-father-wrong-name",
        "title": "6. Father Has Aadhaar but His Name Is Incorrect",
        "hindiTitle": "6. पिता का Aadhaar है, लेकिन उसमें नाम गलत है",
        "description": "Do not submit a HoF request with a relationship/name mismatch. If father is alive, he should first correct his own Aadhaar name using a valid PoI accepted by UIDAI at an update centre. If update limits are exhausted or a request is rejected, use the official exception/grievance route with EID/URN and evidence. Gazette is relevant only to qualifying first/full legal name change, not as a general C/o document. Once the father’s Aadhaar is correct and active, the applicant may separately apply for HoF update if all conditions are met, or use own PoA.",
        "hindiDescription": "नाम या रिश्ते में mismatch रहते HoF request न डालें। पिता जीवित हैं तो पहले UIDAI द्वारा स्वीकार PoI से update centre पर अपने Aadhaar का नाम सही कराएँ। Update limit पूरी हो या request reject हो तो EID/URN और प्रमाणों के साथ official exception/grievance route लें। Gazette केवल योग्य first/full legal name change के लिए है, सामान्य C/o document नहीं। पिता का Aadhaar सही और active होने के बाद ही बाकी शर्तें पूरी हों तो HoF update करें; अन्यथा अपना PoA दें।",
        "officialUrl": "https://uidai.gov.in/hi/enrolment-and-update"
      },
      {
        "id": "co-father-wrong-address",
        "title": "7. Father Has Aadhaar but His Address Is Old or Incorrect",
        "hindiTitle": "7. पिता का Aadhaar है, लेकिन पता गलत/पुराना है",
        "description": "HoF shares the address recorded in the HoF Aadhaar. If it is not the applicant’s actual current shared address, do not use it just to obtain the father name in C/o. The living father should first update his own address with valid PoA in his name, or the family may identify another eligible living HoF whose Aadhaar has the correct shared address. Applicant may also use own PoA. Do not use a relative’s document as applicant’s PoA unless the current UIDAI route expressly permits it.",
        "hindiDescription": "HoF के Aadhaar में दर्ज पता ही साझा होता है। यदि वह आवेदक का वास्तविक वर्तमान साझा पता नहीं है, तो केवल C/o में पिता का नाम पाने के लिए उसका उपयोग न करें। जीवित पिता पहले अपने नाम के valid PoA से अपना पता update कराएँ, या परिवार दूसरा eligible जीवित HoF चुने जिसके Aadhaar में सही साझा पता हो। आवेदक अपना PoA भी दे सकता है। UIDAI की स्पष्ट अनुमति के बिना रिश्तेदार का दस्तावेज़ अपना PoA बताकर न दें।",
        "officialUrl": "https://uidai.gov.in/en/updating-data-on-aadhaar"
      },
      {
        "id": "co-husband-deceased",
        "title": "8. Husband Has Passed Away — Widow Needs Address Update",
        "hindiTitle": "8. पति का देहांत — महिला को Address Update कराना है",
        "description": "The deceased husband cannot approve a HoF request. His Aadhaar and death certificate do not make him an active HoF or authorize manual C/o entry. If the widow lives with another eligible living family member at the same address, that person may be considered as HoF subject to accepted relationship, PoR/self-declaration and consent. Otherwise, she may use valid PoA issued in her own name for normal address update. Death certificate may explain the circumstances in a grievance, but it is not a List IV substitute PoA/PoR for adding the deceased husband to C/o.",
        "hindiDescription": "मृत पति HoF request approve नहीं कर सकते। उनका Aadhaar और मृत्यु प्रमाणपत्र उन्हें active HoF नहीं बनाता और manual C/o entry की अनुमति नहीं देता। यदि महिला उसी पते पर किसी अन्य eligible जीवित family member के साथ रहती है, तो accepted relationship, PoR/self-declaration और consent की शर्तों पर वह HoF हो सकता है। अन्यथा महिला अपने नाम के valid PoA से सामान्य Address Update करा सकती है। मृत्यु प्रमाणपत्र grievance में परिस्थिति समझा सकता है, लेकिन मृत पति को C/o में जोड़ने का List IV PoA/PoR विकल्प नहीं है।",
        "officialUrl": "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf"
      },
      {
        "id": "co-new-marriage",
        "title": "9. Newly Married Applicant Wants Husband Name / In-Laws Address",
        "hindiTitle": "9. नई शादी के बाद पति का नाम / ससुराल का पता चाहिए",
        "description": "If husband is alive, has valid Aadhaar with the correct current shared address and agrees to act as HoF, applicant may use HoF-based address update. Use a current UIDAI-accepted PoR such as a government Marriage Certificate where it meets the listed requirements, or prescribed HoF self-declaration if eligible. Husband must approve/authenticate. If she wants to change her legal name/surname, that is a separate Name Update; check List IV Marriage Certificate conditions. Marriage alone does not let an operator manually type husband name into C/o.",
        "hindiDescription": "यदि पति जीवित हैं, उनका valid Aadhaar सही वर्तमान साझा पते पर है और वे HoF बनने की सहमति देते हैं, तो महिला HoF-based Address Update करा सकती है। List IV की शर्तें पूरी करने वाला सरकारी Marriage Certificate PoR के रूप में या पात्र होने पर prescribed HoF self-declaration दें। पति approval/authentication दें। कानूनी नाम/सरनेम बदलना अलग Name Update है; Marriage Certificate की List IV शर्तें देखें। केवल शादी से operator पति का नाम C/o में manually नहीं लिख सकता।",
        "officialUrl": "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf"
      },
      {
        "id": "co-father-after-marriage",
        "title": "10. Married Woman Wants Father Name Again",
        "hindiTitle": "10. शादी के बाद महिला अपने पिता का नाम फिर से चाहती है",
        "description": "Restoring a father name in C/o is not a separate relationship/name update; manual C/o is no longer available. If father is alive, has valid Aadhaar at the correct shared address and consents, she may check eligibility for HoF-based address update with him. If father has passed away, use another eligible living HoF at the same address or her own PoA for normal address update. If she wants to change her legal name/surname, that is a separate name-change request and does not insert father name into C/o.",
        "hindiDescription": "C/o में पिता का नाम वापस दिखाना अलग relationship/name update नहीं है; manual C/o अब उपलब्ध नहीं है। पिता जीवित हैं, उनका valid Aadhaar सही साझा पते पर है और वे सहमति देते हैं, तो उनके साथ HoF-based Address Update की पात्रता जाँचें। पिता का देहांत हो तो उसी पते पर दूसरा eligible जीवित HoF या महिला के अपने नाम का PoA सामान्य update का रास्ता है। कानूनी नाम/सरनेम बदलना अलग Name Update है; इससे C/o में पिता का नाम नहीं जुड़ता।",
        "officialUrl": "https://uidai.gov.in/hi/enrolment-and-update"
      },
      {
        "id": "co-no-hof-own-poa",
        "title": "11. No Living HoF Available — Use Applicant’s Own PoA",
        "hindiTitle": "11. कोई eligible जीवित HoF नहीं — अपने नाम का PoA दें",
        "description": "When no eligible living HoF can consent, use a valid Proof of Address in the applicant’s own name from UIDAI List IV. Examples include online-verifiable Voter ID/e-Voter ID, State Domicile Certificate, SC/ST/OBC certificate, UIDAI-prescribed Certificate for Aadhaar Enrolment/Update issued in the official format by one of the listed certifiers, eligible government photo identity/address certificate, qualifying utility bill, bank/post-office statement or passbook, eligible rent/lease document, property tax receipt and other currently listed PoA documents. Check validity, applicant name, address and verifiability. This updates the applicant’s address only; it does not add another person as C/o.",
        "hindiDescription": "जब कोई eligible जीवित HoF सहमति नहीं दे सकता, तो UIDAI List IV में स्वीकृत आवेदक के अपने नाम का PoA दें। उदाहरण: ECI/CEO portal पर verify होने वाला Voter ID/e-Voter ID, State Domicile Certificate, SC/ST/OBC Certificate, UIDAI के official format में सूचीबद्ध अधिकृत certifier द्वारा जारी Certificate for Aadhaar Enrolment/Update, eligible सरकारी photo identity/address certificate, निर्धारित utility bill, bank/post-office statement या passbook, eligible rent/lease document, property tax receipt आदि। Validity, applicant का नाम, पता और verification जाँचें। इससे applicant का पता update होता है; किसी अन्य व्यक्ति का नाम C/o में नहीं जुड़ता।",
        "officialUrl": "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf"
      },
      {
        "id": "co-uidai-poa-certificate",
        "title": "UIDAI Standard Address Certificate — When You Have No Other PoA",
        "hindiTitle": "UIDAI का Standard Address Certificate — जब अपना PoA नहीं है",
        "description": "The current UIDAI List IV includes a prescribed Certificate for Aadhaar Enrolment/Update to be used as Proof of Address, valid for 3 months. It must be completed on UIDAI’s exact A4 format with the applicant’s name/address and photo, signed/stamped by an authorised certifier named in the form/list (such as MP/MLA/MLC/Municipal Councillor, Gazetted Officer Group A/EPFO Officer, Tehsildar/Gazetted Officer Group B, specified NACO/State Health Department officer, head of the applicant’s recognised educational institution for its own students, or the listed rural Panchayat/Mukhiya/Village Revenue authority). It is not a generic notarized affidavit and not every local official can issue it. Follow the current form instructions exactly; incomplete, altered or expired certificates may be rejected. This can provide a normal PoA route when no living HoF is available, but it does not add anyone’s name as C/o.",
        "hindiDescription": "UIDAI की current List IV में Aadhaar Enrolment/Update के लिए prescribed Certificate दिया गया है, जिसे Proof of Address के रूप में उपयोग किया जा सकता है और जिसकी validity 3 महीने है। इसे UIDAI के exact A4 format में applicant का नाम/पता और photo देकर, form/list में बताए अधिकृत certifier से sign/stamp कराना होता है—जैसे MP/MLA/MLC/Municipal Councillor, Gazetted Officer Group A/EPFO Officer, Tehsildar/Gazetted Officer Group B, निर्दिष्ट NACO/State Health Department अधिकारी, केवल अपने संस्थान के संबंधित छात्र के लिए recognised educational institution का head, या सूचीबद्ध ग्रामीण Panchayat/Mukhiya/Village Revenue authority। यह सामान्य notarized affidavit नहीं है और हर स्थानीय अधिकारी इसे जारी नहीं कर सकता। Current form के निर्देश ठीक से मानें; अधूरा, बदला हुआ या expired certificate reject हो सकता है। जब living HoF उपलब्ध न हो तो यह सामान्य PoA का वैध रास्ता हो सकता है, लेकिन इससे किसी का नाम C/o में नहीं जुड़ता।",
        "officialUrl": "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf"
      },
      {
        "id": "co-document-matrix",
        "title": "12. Voter ID, Domicile, Caste Certificate, Marksheet — Which Purpose?",
        "hindiTitle": "12. Voter ID, निवास, जाति प्रमाणपत्र, Marksheet — किस काम आते हैं?",
        "description": "Check the exact List IV columns. ECI/CEO-verifiable Voter ID/e-Voter ID is PoI and PoA, not PoR. State Domicile Certificate and SC/ST/OBC Certificate are PoI, PoA and PoR. Recognised Board/University Marksheet/Certificate is PoI, PoR and PDB, but not PoA. A Marksheet may support HoF relationship only when it contains the required applicant and HoF details; it cannot alone support a normal address update as PoA. Marriage Certificate is listed as PoI, PoA and PoR subject to its conditions; if it has no photo, old-name photo PoI is required. Always check the current official list and actual document contents.",
        "hindiDescription": "List IV के exact columns देखें। ECI/CEO से verify होने वाला Voter ID/e-Voter ID PoI और PoA है, PoR नहीं। State Domicile Certificate और SC/ST/OBC Certificate PoI, PoA और PoR हैं। Recognised Board/University Marksheet/Certificate PoI, PoR और PDB है, लेकिन PoA नहीं। Marksheet में applicant और HoF के जरूरी विवरण हों तो वह HoF relationship में मदद कर सकती है; सामान्य Address Update के लिए अकेले PoA नहीं है। Marriage Certificate शर्तों के अधीन PoI, PoA और PoR है; बिना photo के पुराने नाम का photo PoI जरूरी है। Current official list और document पर छपे विवरण जाँचें।",
        "officialUrl": "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf"
      },
      {
        "id": "co-affidavit-gazette",
        "title": "13. Affidavit, Death Certificate and Gazette — What They Can and Cannot Do",
        "hindiTitle": "13. Affidavit, मृत्यु प्रमाणपत्र और Gazette — क्या कर सकते हैं, क्या नहीं",
        "description": "A general notarized affidavit is not a substitute for listed PoA/PoR and does not reopen the removed manual C/o field. UIDAI’s prescribed HoF self-declaration is a specific route for an eligible living HoF sharing an address with an immediate family member at the same address; List IV says it is valid for 3 months and only for borrowing the HoF address. A death certificate records death but does not provide living HoF consent or automatically establish PoA/PoR for C/o. Gazette notification is listed for first/full name change as PoI, not C/o, PoA or PoR. Never promise affidavit/Gazette as a guaranteed C/o solution.",
        "hindiDescription": "सामान्य notarized affidavit, List IV के PoA/PoR का विकल्प नहीं है और manual C/o field वापस नहीं खोलता। UIDAI का prescribed HoF self-declaration अलग प्रक्रिया है: eligible जीवित HoF उसी पते पर रहने वाले immediate family member को अपना पता साझा करने की घोषणा करता है; List IV के अनुसार यह 3 महीने valid और केवल HoF का पता लेने के लिए है। मृत्यु प्रमाणपत्र मृत्यु दर्ज करता है, लेकिन जीवित HoF की सहमति या C/o के लिए अपने-आप PoA/PoR नहीं बनता। Gazette notification first/full name change के PoI के लिए है, C/o/PoA/PoR के लिए नहीं। Affidavit/Gazette को C/o का guaranteed समाधान न बताएं।",
        "officialUrl": "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf"
      },
      {
        "id": "co-hof-self-declaration",
        "title": "14. UIDAI HoF Self-Declaration — Exact Conditions",
        "hindiTitle": "14. UIDAI HoF Self-Declaration — सही शर्तें",
        "description": "Use only the official UIDAI-prescribed HoF self-declaration, not a privately drafted affidavit. It is signed by a living HoF whose name/address are as in Aadhaar, confirms the applicant is an immediate family member residing at the same address, and gives consent to share that address. It is valid for 3 months and only for HoF-based address update. The HoF must be able to sign and complete required authentication/approval. A deceased parent or spouse cannot sign it.",
        "hindiDescription": "अपनी तरफ़ से बनाया affidavit नहीं, केवल UIDAI का official prescribed HoF self-declaration उपयोग करें। इसे जीवित HoF देता है, जिसका नाम/पता Aadhaar के अनुसार हो; वह पुष्टि करता है कि applicant उसका immediate family member है और उसी पते पर रहता है; साथ ही पता साझा करने की सहमति देता है। यह 3 महीने valid और केवल HoF-based Address Update के लिए है। HoF को हस्ताक्षर और जरूरी authentication/approval देना होगा। मृत पिता या पति यह घोषणा नहीं कर सकते।",
        "officialUrl": "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf"
      },
      {
        "id": "co-online-steps",
        "title": "15. Step-by-Step Online Address / HoF Update",
        "hindiTitle": "15. Online Address / HoF Update — Step by Step",
        "description": "Normal update: sign in to myAadhaar using applicant Aadhaar and registered-mobile OTP, choose address update, enter the address supported by applicant’s own valid PoA, upload a clear scan of the original document, check English/local-language preview, pay the displayed fee and save SRN. HoF route: choose family-member/HoF address update, enter the living HoF Aadhaar and relationship, upload accepted PoR or applicable prescribed self-declaration, submit and save SRN. HoF must approve through their UIDAI account/app within the displayed acceptance window. Track status and do not submit duplicates while pending.",
        "hindiDescription": "सामान्य update: applicant अपने Aadhaar और registered-mobile OTP से myAadhaar में login करे, address update चुने, अपने नाम के valid PoA के अनुसार पता भरे, original document की साफ scan upload करे, English/local-language preview जाँचे, displayed fee दे और SRN रखे। HoF route: family-member/HoF address update चुनें, जीवित HoF का Aadhaar और रिश्ता भरें, accepted PoR या लागू prescribed self-declaration upload करें, submit कर SRN रखें। HoF अपने UIDAI account/app से displayed acceptance window में approval दें। Status track करें और pending request रहते duplicate आवेदन न करें।",
        "officialUrl": "https://myaadhaar.uidai.gov.in/"
      },
      {
        "id": "co-centre-steps",
        "title": "16. Step-by-Step at Aadhaar Enrolment Centre / ASK",
        "hindiTitle": "16. Aadhaar Centre / ASK पर आवेदन — Step by Step",
        "description": "Locate an authorised centre using UIDAI’s Bhuvan Aadhaar locator or book at a UIDAI-run Aadhaar Seva Kendra. Normal address update: carry applicant Aadhaar and original valid PoA in applicant’s own name. HoF update: applicant and living HoF attend as required with Aadhaar details and accepted PoR or prescribed self-declaration; HoF completes required biometric authentication/consent. Select the correct route, review the address preview before confirmation, pay only the displayed official fee, and collect the acknowledgement slip with URN/EID. Keep it for tracking.",
        "hindiDescription": "UIDAI के Bhuvan Aadhaar locator से authorised centre खोजें या UIDAI-run Aadhaar Seva Kendra में appointment लें। सामान्य update: applicant अपना Aadhaar और अपने नाम का original valid PoA ले जाए। HoF update: applicant और जीवित HoF आवश्यकतानुसार Aadhaar विवरण तथा accepted PoR/prescribed self-declaration के साथ जाएँ; HoF biometric authentication/consent दें। सही route चुनें, confirmation से पहले address preview जाँचें, displayed official fee दें और URN/EID वाली acknowledgement slip लें। Tracking के लिए सुरक्षित रखें।",
        "officialUrl": "https://www.uidai.gov.in/en/aadhaar-seva-kendra"
      },
      {
        "id": "co-rejection-regional-office",
        "title": "17. Rejected Request — Complaint and Regional Office",
        "hindiTitle": "17. Request Reject — Complaint और Regional Office",
        "description": "Keep SRN/URN/EID, acknowledgement, submitted document copy and rejection reason. Correct only with a genuinely valid document; do not repeatedly submit the same invalid paper. Raise a grievance through myAadhaar grievance/feedback, call UIDAI 1947, email help@uidai.gov.in, or contact the Regional Office listed for the state. Ask for written clarification about PoR/PoA eligibility, HoF relationship or a wrongly rejected packet. A Regional Office may examine a grievance where UIDAI rules allow, but this is not a guaranteed route to insert a deceased person’s name in C/o. Bihar, Jharkhand and West Bengal fall under UIDAI RO Ranchi; verify current contact details before visiting.",
        "hindiDescription": "SRN/URN/EID, acknowledgement, जमा दस्तावेज़ की copy और rejection reason सुरक्षित रखें। केवल वास्तविक valid document से सुधार करें; वही invalid paper बार-बार न दें। myAadhaar grievance/feedback पर शिकायत करें, UIDAI 1947 पर call करें, help@uidai.gov.in पर email करें या राज्य के Regional Office से संपर्क करें। PoR/PoA eligibility, HoF relationship या गलत rejection पर लिखित clarification माँगें। UIDAI नियमों के अनुसार Regional Office grievance देख सकता है, लेकिन मृत व्यक्ति का नाम C/o में जोड़ने की guaranteed प्रक्रिया नहीं है। Bihar, Jharkhand और West Bengal UIDAI RO Ranchi के jurisdiction में हैं; जाने से पहले current contact जाँचें।",
        "officialUrl": "https://uidai.gov.in/hi/regional-offices"
      },
      {
        "id": "co-final-checklist",
        "title": "18. Final Checklist Before Submitting",
        "hindiTitle": "18. आवेदन से पहले अंतिम जाँच",
        "description": "Identify whether the applicant needs a current address, a family member’s shared address, or a legal name change. Do not attempt to manually add C/o. For HoF, verify the person is alive, has valid Aadhaar at the correct same address, is an eligible relationship, and can consent/authenticate; verify PoR or prescribed self-declaration. For normal update, ensure PoA is in applicant’s own name and marked PoA in current List IV. Check spelling, address, PIN, validity and legibility. Never guarantee approval or describe Aadhaar C/o as legal proof of relationship.",
        "hindiDescription": "पहचानें कि applicant को वर्तमान पता चाहिए, परिवार के सदस्य का साझा पता चाहिए या कानूनी नाम बदलना है। Manual C/o जोड़ने की कोशिश न करें। HoF के लिए जाँचें कि व्यक्ति जीवित है, valid Aadhaar में सही साझा पता है, रिश्ता eligible है और वह consent/authentication दे सकता है; PoR या prescribed self-declaration valid हो। सामान्य update में PoA applicant के अपने नाम पर और current List IV में PoA के रूप में स्वीकृत हो। Spelling, address, PIN, validity और साफ़ scan जाँचें। Approval की guarantee न दें और Aadhaar C/o को कानूनी relationship proof न बताएं।",
        "officialUrl": "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf"
      },
      {
        "id": "co-minor-guardian",
        "title": "19. Minor Applicant / Legal Guardian / Both Parents Unavailable",
        "hindiTitle": "19. नाबालिग Applicant / Legal Guardian / माता-पिता उपलब्ध नहीं",
        "description": "For a minor, do not treat an unrelated adult or a deceased parent as an automatic HoF. Follow the child-specific UIDAI process for the child’s age and circumstances. Where a legally appointed guardian is involved, carry the guardianship order/document issued by the competent government authority or court and confirm the current HoF/guardian route with UIDAI before submission. The current List IV includes legal-guardianship proof under PoR for applicable cases. A death certificate alone does not appoint a guardian or authorize manual C/o entry.",
        "hindiDescription": "नाबालिग के मामले में किसी भी दूसरे वयस्क या मृत parent को अपने-आप HoF न मानें। बच्चे की उम्र और परिस्थिति के अनुसार UIDAI की child-specific प्रक्रिया अपनाएँ। कानूनी guardian होने पर सक्षम सरकारी प्राधिकारी या न्यायालय द्वारा जारी guardianship order/document ले जाएँ और जमा करने से पहले UIDAI से वर्तमान HoF/guardian route की पुष्टि करें। Current List IV में लागू मामलों के लिए legal-guardianship proof PoR के अंतर्गत है। केवल मृत्यु प्रमाणपत्र किसी को guardian नियुक्त नहीं करता और न manual C/o entry की अनुमति देता है।",
        "officialUrl": "https://uidai.gov.in/hi/enrolment-and-update"
      },
      {
        "id": "co-divorce-separation",
        "title": "20. Divorce / Separation / Husband Not Available",
        "hindiTitle": "20. Divorce / अलगाव / पति उपलब्ध नहीं",
        "description": "If a spouse is divorced, separated, missing or unwilling to consent, do not submit that person as HoF without their valid consent and the required authentication. The Divorce Decree in current List IV is marked as PoI, not PoA or PoR; it does not itself authorize a C/o entry. Use another eligible living HoF at the same address if the relationship and proof are accepted, or update the applicant’s address using their own valid PoA. If the request is about a legal name change after divorce, follow the separate name-update requirements and use the decree only for the purpose/column UIDAI lists.",
        "hindiDescription": "यदि पति-पत्नी का divorce हो चुका है, अलग रह रहे हैं, पति लापता हैं या सहमति नहीं देते, तो उनकी वैध consent और जरूरी authentication के बिना उन्हें HoF बनाकर request न डालें। Current List IV में Divorce Decree को PoI के रूप में दिखाया गया है, PoA या PoR के रूप में नहीं; इससे C/o entry की अनुमति अपने-आप नहीं मिलती। उसी पते पर कोई दूसरा eligible जीवित HoF हो और रिश्ता/प्रमाण स्वीकार्य हों तो वह रास्ता देखें, अन्यथा applicant अपने नाम के valid PoA से address update करे। Divorce के बाद कानूनी नाम बदलना हो तो अलग Name Update नियम अपनाएँ और decree को UIDAI द्वारा सूचीबद्ध उद्देश्य/column में ही उपयोग करें।",
        "officialUrl": "https://uidai.gov.in/images/commdoc/List_of_Supporting_Document_for_Aadhaar_Enrolment_and_Update.pdf"
      }
      ,
      {
        "id": "co-existing-father-name-address-update",
        "title": "21. Existing Aadhaar Shows C/o Father — Will It Stay After Address Update?",
        "hindiTitle": "21. Aadhaar में पहले से C/o पिता लिखा है — Address Update के बाद रहेगा?",
        "description": "Do not promise that an existing C/o father line will remain after a normal address update. UIDAI’s April 2025 Office Memorandum removed the manual C/o field from enrolment/update clients and says only HoF-based enrolment/update automatically appends “C/o [HoF’s name]”. Non-HoF packets containing manually inserted C/o or S/o, D/o, W/o, H/o prefixes are to be rejected. If the father is alive, has valid Aadhaar at the same address where the applicant resides, and can provide the required relationship proof/declaration and consent/authentication, check the father as HoF route. If the father is deceased, has no valid Aadhaar or cannot consent, he cannot be HoF; consider another eligible living HoF or the applicant’s own PoA. Before a normal address update, ask the operator to show the final address preview and explain whether the existing C/o will change. There is no guaranteed manual-retention method.",
        "hindiDescription": "सामान्य Address Update के बाद पहले से छपी C/o पिता वाली लाइन बनी रहेगी—ऐसा वादा न करें। UIDAI के अप्रैल 2025 Office Memorandum ने enrolment/update clients से manual C/o field हटा दिया है और केवल HoF-based enrolment/update में “C/o [HoF का नाम]” अपने-आप जोड़ने की बात कही है। Non-HoF packet में manually डाला गया C/o या S/o, D/o, W/o, H/o prefix reject किया जाना है। यदि पिता जीवित हैं, applicant के साथ उसी पते पर रहते हैं, valid Aadhaar रखते हैं और जरूरी relationship proof/declaration तथा consent/authentication दे सकते हैं, तो father-as-HoF route जाँचें। यदि पिता का देहांत हो चुका है, valid Aadhaar नहीं है या consent नहीं दे सकते, तो वे HoF नहीं बन सकते; दूसरे eligible living HoF या applicant के अपने PoA का रास्ता देखें। सामान्य address update से पहले operator से final address preview दिखाने और यह समझाने को कहें कि मौजूदा C/o में क्या बदलाव होगा। Manual retention का कोई guaranteed तरीका नहीं है।",
        "officialUrl": "https://dhenkanalpostaldivision.org/updates/uploads/1747119749_OM_to_remove_care_of_field_9.5.25_1.pdf"
      },
      {
        "id": "co-address-language-cross-guide",
        "title": "22. Address Update Has a Language / Script Problem",
        "hindiTitle": "22. Address Update में भाषा / लिपि की समस्या है",
        "description": "If the address is correct but the regional language shown in Aadhaar is wrong (for example Tamil instead of Hindi), this is a regional-language update, not a C/o or relationship change. UIDAI says the existing regional language must be changed at an Aadhaar Enrolment/Update Centre with this facility; it cannot currently be changed through the online Update Aadhaar service. Online address entry is in English and is transliterated into the already selected regional language, with corrections to transliteration where offered. For English + Hindi, ask an enabled centre to select Hindi as the regional language and review both versions before sign-off. See “Document-wise Address Update” for full language examples and centre steps.",
        "hindiDescription": "यदि पता सही है लेकिन Aadhaar में regional language गलत दिखाई दे रही है (जैसे हिन्दी की जगह तमिल), तो यह regional-language update है, C/o या रिश्ते का बदलाव नहीं। UIDAI के अनुसार मौजूदा regional language बदलने के लिए ऐसी Aadhaar Enrolment/Update Centre जाना होगा जहाँ यह सुविधा हो; online Update Aadhaar service से यह बदलाव फिलहाल नहीं होता। Online address English में भरते हैं और वह पहले से चुनी हुई regional language में transliterate होता है; उपलब्ध विकल्प से transliteration सुधारा जा सकता है। English + हिन्दी के लिए सुविधा वाली centre पर हिन्दी को regional language चुनने का अनुरोध करें और sign-off से पहले दोनों versions जाँचें। भाषा के पूरे उदाहरण और centre steps के लिए “Document-wise Address Update” देखें।",
        "officialUrl": "https://uidai.gov.in/hi/enrolment-and-update"
      }
    ]
  }
];

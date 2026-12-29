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
    description: 'The current UIDAI update list includes specified documents such as MGNREGA/NREGS Job Card, State Government Domicile Certificate, SC/ST/OBC Certificate issued by Central/State Government, and a Third Gender/Transgender Identity Card or Certificate under the applicable law. It also lists address certificates in UIDAI’s prescribed standard format from only the named eligible authorities (for example, MP/MLA/MLC/Municipal Councillor, specified Gazetted Officers/EPFO officers, Tehsildar/Gazetted Officer Group B, District Child Protection Officer (DCPO) with the required Child Care Institution placement order, recognised educational institution (only for its concerned students), Village Panchayat Head/Secretary or equivalent rural authority, and other listed authorities). Do not use a generic letter or a certificate in a different format as if it were automatically accepted.',
    hindiDescription: 'UIDAI की मौजूदा Update सूची में निर्धारित दस्तावेज़ शामिल हैं, जैसे MGNREGA/NREGS Job Card, State Government का Domicile Certificate, केंद्र/राज्य सरकार द्वारा जारी SC/ST/OBC Certificate और लागू कानून के तहत Third Gender/Transgender Identity Card या Certificate। UIDAI के निर्धारित Standard Certificate Format में कुछ खास अधिकृत अधिकारियों द्वारा जारी पता प्रमाण भी सूचीबद्ध हैं—जैसे MP/MLA/MLC/Municipal Councillor, निर्धारित Gazetted Officer/EPFO Officer, Tehsildar/Gazetted Officer Group B, District Child Protection Officer (DCPO) के निर्धारित प्रमाणपत्र के साथ जरूरी Child Care Institution placement order, संबंधित संस्थान के विद्यार्थियों के लिए संस्थान प्रमुख द्वारा हस्ताक्षरित प्रमाणपत्र, Village Panchayat Head/Secretary या समकक्ष ग्रामीण अधिकारी तथा सूची में दिए अन्य अधिकारी। कोई सामान्य सादा पत्र या अलग फॉर्मेट वाला प्रमाणपत्र अपने-आप स्वीकार्य न मानें।',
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
    id: 'poa-not-accepted',
    title: '13. Common Documents That Are NOT PoA in the Current Update List',
    hindiTitle: '13. ऐसे आम दस्तावेज़ जो मौजूदा सूची में PoA नहीं हैं',
    description: 'A document being a government ID does not automatically make it Proof of Address. The current UIDAI List IV has separate PoA, PoI, PoR and date-of-birth columns. For example, Driving Licence and CGHS/ECHS/ESIC/Medi-Claim Card are marked NOT accepted as PoA; a Kisan Photo Passbook, however, IS marked as PoA when it meets UIDAI conditions. Always check the PoA column, not just the document name.',
    hindiDescription: 'किसी दस्तावेज़ का सरकारी ID होना अपने-आप उसे Proof of Address नहीं बनाता। UIDAI की मौजूदा List IV में PoA, PoI, PoR और जन्मतिथि के कॉलम अलग-अलग हैं। उदाहरण के लिए Driving Licence और CGHS/ECHS/ESIC/Medi-Claim Card को PoA के लिए अस्वीकार्य दिखाया गया है; लेकिन Kisan Photo Passbook को निर्धारित शर्तें पूरी होने पर PoA के रूप में स्वीकार किया गया है। इसलिए केवल दस्तावेज़ का नाम नहीं, UIDAI की PoA वाली टिक/क्रॉस जरूर देखें।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-reject-list',
    title: '14. Documents You Must NOT Submit as Address Proof (PoA)',
    hindiTitle: '14. एड्रेस अपडेट में ये दस्तावेज़ PoA के रूप में बिल्कुल न लगाएँ',
    description: 'IMPORTANT — RED ALERT: The following documents are either explicitly marked ✗ in the PoA column of UIDAI List IV, or are not listed there as an accepted PoA for an ordinary resident address update. Do NOT upload them as your only/sole address proof. UIDAI may reject the request if the supporting document is not a valid PoA. Some of these documents can still be valid for a different purpose (identity, relationship or date of birth); that does not make them address proof.',
    hindiDescription: '⚠️ जरूरी चेतावनी — लाल निशान वाले दस्तावेज़ सामान्य Aadhaar Address Update में अपने-आप Address Proof (PoA) नहीं बनते। नीचे जिन दस्तावेज़ों के सामने UIDAI की List IV के PoA कॉलम में ✗ है, उन्हें Address Proof के रूप में अपलोड न करें। जिन दस्तावेज़ों का नाम PoA सूची में नहीं है, उन्हें भी केवल सरकारी/फोटो ID होने के कारण PoA न मानें। गलत या अमान्य PoA देने पर UIDAI आपका अनुरोध रिजेक्ट कर सकता है। इनमें से कुछ दस्तावेज़ पहचान (PoI), संबंध (PoR) या जन्मतिथि (PDB) के लिए मान्य हो सकते हैं—लेकिन इसका अर्थ यह नहीं कि वे Address Proof भी हैं।',
    officialUrl: UIDAI_POA_PDF
  },
  {
    id: 'poa-reject-list',
    title: '14. Documents You Must NOT Submit as Address Proof (PoA)',
    hindiTitle: '14. एड्रेस अपडेट में ये दस्तावेज़ PoA के रूप में बिल्कुल न लगाएँ',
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

export const DEFAULT_DOCUMENT_TOPICS: DocumentLibraryTopic[] = [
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
    hindiTitle: 'दस्तावेज़ के आधार पर पिता के नाम में सुधार',
    description: 'Understand which Aadhaar field or address detail is involved before choosing a supporting document. Do not assume every father-name request is a standalone field update.',
    hindiDescription: 'दस्तावेज़ चुनने से पहले समझें कि मामला Aadhaar के किस फ़ील्ड या पते के विवरण से जुड़ा है। हर पिता-नाम अनुरोध को अलग standalone field update न मानें।',
    enabled: true,
    documents: []
  },
  {
    id: 'co-update',
    title: 'Document-wise C/O Update',
    hindiTitle: 'दस्तावेज़ के आधार पर C/O अपडेट',
    description: 'UIDAI treats C/o as an optional part of the address. The underlying address update still needs to satisfy the applicable PoA or family/HoF route.',
    hindiDescription: 'UIDAI के अनुसार C/o पते का वैकल्पिक हिस्सा है। मूल पता अपडेट के लिए फिर भी लागू PoA या Family/HoF प्रक्रिया की शर्तें पूरी करनी होती हैं।',
    enabled: true,
    documents: []
  }
];

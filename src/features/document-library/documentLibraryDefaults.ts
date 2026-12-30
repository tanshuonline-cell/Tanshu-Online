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
  customerQuestions?: Array<{ en: string; hi: string }>;
  officialUrl?: string;
  enabled: boolean;
  documents: DocumentLibrarySample[];
};

// Public catalogue only. Detailed guidance and document-by-document explanations
// are intentionally kept in functions/_lib/documentGuideContent.ts and delivered
// only by the protected /api/document-guide/content endpoint after payment.
export const DEFAULT_DOCUMENT_TOPICS: DocumentLibraryTopic[] = [
  {
    id: 'address-update',
    title: 'Document-wise Address Update',
    hindiTitle: 'दस्तावेज़ के आधार पर एड्रेस अपडेट',
    description: 'Preview the purpose of the guide, then unlock the complete document-wise address guidance.',
    hindiDescription: 'गाइड का उद्देश्य समझें और भुगतान के बाद दस्तावेज़ के अनुसार पूरी एड्रेस अपडेट जानकारी प्राप्त करें।',
    intro: 'An address update must be supported by a document accepted by UIDAI for Proof of Address. Check that the applicant\'s name and intended address match the document and that the scan is clear. The paid guide explains each document and its conditions.',
    hindiIntro: 'Address Update के लिए UIDAI द्वारा स्वीकार्य Proof of Address जरूरी है। दस्तावेज़ में आवेदक का नाम और इच्छित पता मेल खाना चाहिए तथा scan साफ होना चाहिए। Paid guide में हर दस्तावेज़ और उसकी शर्तें विस्तार से हैं।',
    officialUrl: 'https://uidai.gov.in/en/enrolment-and-updates',
    customerQuestions: [
      { en: "I only have my school marksheet. Can I use it for an address change?", hi: "मेरे पास सिर्फ स्कूल की मार्कशीट है। क्या इससे पता बदल सकता है?" },
      { en: "My PAN card is available, but I do not have a separate address proof. What should I check?", hi: "मेरे पास PAN कार्ड है, लेकिन अलग Address Proof नहीं है। मुझे क्या देखना चाहिए?" },
      { en: "My Voter ID still shows my old address. I now live in another city or state. What are my options?", hi: "मेरे Voter ID में पुराना पता है, अब मैं दूसरे शहर या राज्य में रहता/रहती हूँ। क्या विकल्प हैं?" },
      { en: "I have a State Domicile or Residence Certificate. Can it support my new address?", hi: "मेरे पास State Domicile या Residence Certificate है। क्या इससे नया पता अपडेट हो सकता है?" },
      { en: "I have a ration card, but it also contains my family members’ names. Which route applies to me?", hi: "मेरे पास राशन कार्ड है, जिसमें परिवार के सदस्यों के नाम भी हैं। मेरे लिए कौन-सा तरीका लागू होगा?" },
      { en: "After marriage, should I use my parental home address or my in-laws’ address?", hi: "शादी के बाद मायके का पता रखना है या ससुराल का—कौन-सा दस्तावेज़ लगेगा?" },
      { en: "I have a birth certificate, driving licence or learning licence. Does it show the type of proof I need?", hi: "मेरे पास Birth Certificate, Driving Licence या Learning Licence है। क्या यह पता प्रमाण के काम आएगा?" },
      { en: "My Aadhaar address is in Tamil, but I need it in Hindi or English and Hindi. What can I do?", hi: "मेरे Aadhaar में पता Tamil में है, मुझे Hindi या English और Hindi में चाहिए। क्या करूँ?" },
      { en: "I have a government certificate, bank passbook, utility bill or rent agreement. Which details must match?", hi: "मेरे पास सरकारी प्रमाणपत्र, बैंक पासबुक, बिल या Rent Agreement है। उसमें कौन-सी जानकारी मिलनी चाहिए?" },
    ],
    enabled: true,
    documents: []
  },
  {
    id: 'father-name-update',
    title: 'Document-wise Father Name Update',
    hindiTitle: 'दस्तावेज़ के आधार पर पिता / पति के नाम की जानकारी',
    description: 'Preview the distinction between parent details and HoF-based address guidance before unlocking the full guide.',
    hindiDescription: 'Parent details और HoF-based address guidance का अंतर समझें; पूरी गाइड भुगतान के बाद खुलेगी।',
    intro: 'For an adult, parent/spouse details and a verified Proof of Relationship are not the same thing. A family member\'s address requires the eligible HoF route, accepted relationship proof and consent. The full guide explains the documents and cases.',
    hindiIntro: 'वयस्क Aadhaar में parent/spouse details और verified Proof of Relationship अलग बातें हैं। परिवार के सदस्य का पता लेने के लिए पात्र HoF प्रक्रिया, स्वीकार्य relationship proof और consent जरूरी हैं। पूरी गाइड में दस्तावेज़ और परिस्थितियाँ विस्तार से दी गई हैं।',
    officialUrl: 'https://uidai.gov.in/en/enrolment-and-updates',
    customerQuestions: [
      { en: "My father has passed away. I have only my marksheet showing his name. What can I do?", hi: "मेरे पिताजी का देहांत हो चुका है। मेरे पास सिर्फ मार्कशीट है, जिसमें उनका नाम है। अब क्या करूँ?" },
      { en: "My father is alive but has no Aadhaar. Can I still use his details for my update?", hi: "मेरे पिताजी जीवित हैं, लेकिन उनका Aadhaar नहीं है। क्या उनके विवरण से अपडेट हो सकता है?" },
      { en: "My father’s name is spelled differently across my marksheet, certificates and Aadhaar. Which record should I check?", hi: "मेरी मार्कशीट, प्रमाणपत्र और Aadhaar में पिता के नाम की spelling अलग है। क्या जाँचूँ?" },
      { en: "After marriage, I need to understand father’s name and husband’s name records. Which document applies?", hi: "शादी के बाद पिता और पति के नाम से जुड़े रिकॉर्ड समझने हैं। कौन-सा दस्तावेज़ लागू होगा?" },
      { en: "I am a widow and need to update my address or family details. What are my options?", hi: "मैं विधवा हूँ और पता या परिवार से जुड़ी जानकारी अपडेट करना चाहती हूँ। क्या विकल्प हैं?" },
      { en: "I want to return to my father’s home address after marriage. What proof may be required?", hi: "शादी के बाद फिर मायके का पता रखना है। कौन-सा प्रमाण लग सकता है?" },
      { en: "My father’s name appears on a school certificate, but not on my other records. How should I handle this?", hi: "स्कूल प्रमाणपत्र में पिता का नाम है, लेकिन दूसरे रिकॉर्ड में नहीं। इसे कैसे समझूँ?" },
      { en: "My parent or guardian details are different because of adoption, guardianship or family circumstances. Which case applies?", hi: "गोद लेने, कानूनी अभिभावक या पारिवारिक परिस्थिति के कारण माता-पिता का विवरण अलग है। कौन-सा मामला लागू होगा?" },
    ],
    enabled: true,
    documents: []
  },
  {
    id: 'co-update',
    title: 'Document-wise C/O Update',
    hindiTitle: 'दस्तावेज़ के आधार पर C/O अपडेट',
    description: 'Preview the C/O and HoF topic, then unlock the full guidance and document-wise explanations.',
    hindiDescription: 'C/O और HoF विषय की शुरुआती जानकारी देखें; पूरी दस्तावेज़-वार गाइड भुगतान के बाद खुलेगी।',
    intro: 'UIDAI\'s current instructions distinguish an ordinary address update from an eligible HoF-based update. Do not assume a C/o name can be manually added in a normal update. The paid guide explains the relevant documents and scenarios.',
    hindiIntro: 'UIDAI के मौजूदा निर्देश सामान्य Address Update और पात्र HoF-based update में अंतर बताते हैं। सामान्य update में C/o नाम manually जोड़ने की अनुमति मानकर न चलें। पूरी गाइड में दस्तावेज़ और परिस्थितियाँ समझाई गई हैं।',
    officialUrl: 'https://uidai.gov.in/en/enrolment-and-updates',
    customerQuestions: [
      { en: "My Aadhaar already has C/o my father. Will it remain if I update my address?", hi: "मेरे Aadhaar में पहले से C/o पिता का नाम है। पता बदलने पर क्या यह बना रहेगा?" },
      { en: "My father has passed away or does not have Aadhaar. Can his name be added or retained in C/o?", hi: "मेरे पिता का देहांत हो चुका है या उनका Aadhaar नहीं है। क्या C/o में उनका नाम जुड़ या बना रह सकता है?" },
      { en: "I am married. Can I use my husband’s address, my parental address or another eligible family member’s address?", hi: "मेरी शादी हो चुकी है। पति, मायके या किसी दूसरे पात्र परिवार सदस्य का पता कैसे चुनूँ?" },
      { en: "I have a ration card or family document showing several names. Can it establish my relationship?", hi: "मेरे पास कई सदस्यों के नाम वाला राशन कार्ड या पारिवारिक दस्तावेज़ है। क्या इससे रिश्ता साबित होगा?" },
      { en: "The Head of Family lives at the address I want to use. What if they cannot visit or approve?", hi: "जिस परिवार सदस्य का पता चाहिए, वे वहीं रहते हैं। अगर वे centre नहीं आ सकते या approval नहीं दे सकते तो?" },
      { en: "My husband is unavailable, separated or divorced. Can I use him as Head of Family?", hi: "पति उपलब्ध नहीं हैं, अलगाव या तलाक हो चुका है। क्या उन्हें Head of Family बना सकती/सकता हूँ?" },
      { en: "I want to remove C/o, change the person named there or keep the existing entry. What is possible?", hi: "मुझे C/o हटाना है, नाम बदलना है या पुरानी entry रखनी है। क्या संभव है?" },
      { en: "I have a marksheet, birth certificate, PAN or driving licence. Does it prove my family relationship or address?", hi: "मेरे पास मार्कशीट, Birth Certificate, PAN या Driving Licence है। क्या इससे रिश्ता या पता साबित होगा?" },
      { en: "My regional language is wrong, or I need the address in English and Hindi. Is this a C/o update?", hi: "मेरी regional language गलत है या पता English और Hindi में चाहिए। क्या यह C/o update है?" },
    ],
    enabled: true,
    documents: []
  }
];

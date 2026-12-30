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
    title: 'Document Wise Address Update',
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

      { en: "My electricity, water or gas bill is in my spouse’s or parent’s name. Can I use it?", hi: "बिजली, पानी या गैस बिल पति/पत्नी या माता-पिता के नाम पर है। क्या मैं इसे लगा सकता/सकती हूँ?" },
      { en: "I live in a rented house and do not have a bill in my name. What documents should I compare?", hi: "मैं किराये के मकान में रहता/रहती हूँ और मेरे नाम पर बिल नहीं है। कौन-से दस्तावेज़ देखूँ?" },
      { en: "Can I use a bank statement, passbook or post-office passbook? Does it need a stamp or recent date?", hi: "क्या बैंक स्टेटमेंट, पासबुक या पोस्ट ऑफिस पासबुक चलेगी? क्या मुहर और नई तारीख जरूरी है?" },
      { en: "My address proof is in my name but the spelling or house number differs slightly. Will that matter?", hi: "Address Proof मेरे नाम पर है, लेकिन spelling या मकान नंबर थोड़ा अलग है। क्या दिक्कत होगी?" },
      { en: "My family member has the correct address proof, but it is not in my name. Can I use it?", hi: "सही पते का प्रमाण परिवार के सदस्य के नाम पर है, मेरे नाम पर नहीं। क्या इसे लगा सकता/सकती हूँ?" },
      { en: "I do not have any address proof. Can I use the Head of Family (HoF) route?", hi: "मेरे पास कोई Address Proof नहीं है। क्या Head of Family (HoF) वाला तरीका अपनाया जा सकता है?" },
      { en: "My HoF has not received the OTP or has not approved the request. What happens next?", hi: "मेरे HoF को OTP नहीं मिला या उन्होंने request approve नहीं की। आगे क्या होगा?" },
      { en: "My online address update was rejected or is still pending. How can I understand the reason?", hi: "मेरा online address update reject हो गया या pending है। कारण कैसे समझूँ?" },
      { en: "The PIN code, village, post office, district or house details are not fitting correctly. What should I check?", hi: "PIN code, गाँव, Post Office, जिला या मकान का विवरण सही से नहीं बैठ रहा। क्या जाँचूँ?" },
      { en: "Can I update my address if my Aadhaar-linked mobile number is inactive or unavailable?", hi: "Aadhaar से जुड़ा मोबाइल नंबर बंद है या उपलब्ध नहीं है। क्या पता अपडेट कर सकता/सकती हूँ?" },
      { en: "Can I use a passport, property document, rent agreement or government-issued certificate?", hi: "क्या Passport, Property Document, Rent Agreement या सरकारी प्रमाणपत्र इस्तेमाल कर सकता/सकती हूँ?" },
      { en: "Will my address update also change my name, date of birth or mobile number?", hi: "क्या Address Update करने से मेरा नाम, जन्मतिथि या मोबाइल नंबर भी बदल जाएगा?" },    ],
    enabled: true,
    documents: []
  },
  {
    id: 'father-name-update',
    title: 'Document Wise Father Name Update',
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

      { en: "My Aadhaar has no separate father-name field. Where does the parent’s name appear?", hi: "मेरे Aadhaar में पिता के नाम का अलग कॉलम नहीं है। फिर पिता का नाम कहाँ दिखता है?" },
      { en: "Can I add my mother’s name or legal guardian’s name instead of my father’s?", hi: "क्या पिता की जगह माता या कानूनी अभिभावक का नाम जुड़ सकता है?" },
      { en: "My father’s Aadhaar has a spelling mistake too. Which record should be corrected first?", hi: "मेरे पिता के Aadhaar में भी spelling गलत है। पहले कौन-सा रिकॉर्ड ठीक कराना चाहिए?" },
      { en: "My father lives in another city. Can he approve an eligible HoF request remotely?", hi: "मेरे पिता दूसरे शहर में रहते हैं। क्या वे पात्र HoF request को दूर से approve कर सकते हैं?" },
      { en: "My father does not have a mobile number linked to Aadhaar. What options should I check?", hi: "मेरे पिता के Aadhaar से मोबाइल नंबर लिंक नहीं है। मुझे कौन-से विकल्प देखने चाहिए?" },
      { en: "I have a school marksheet, transfer certificate or birth certificate. Which one can prove what?", hi: "मेरे पास स्कूल मार्कशीट, Transfer Certificate या Birth Certificate है। इनमें से कौन किस बात का प्रमाण है?" },
      { en: "My father’s name is missing from Aadhaar but appears on PAN, voter ID or other records. What should I understand first?", hi: "Aadhaar में पिता का नाम नहीं है, लेकिन PAN, Voter ID या दूसरे रिकॉर्ड में है। पहले क्या समझूँ?" },
      { en: "My update request was rejected because of a relationship or document issue. What should I review?", hi: "रिश्ते या दस्तावेज़ की वजह से मेरी request reject हुई। मुझे क्या जाँचना चाहिए?" },
      { en: "Can a deceased father be selected as the Head of Family for a new HoF request?", hi: "क्या दिवंगत पिता को नई HoF request में Head of Family चुना जा सकता है?" },
      { en: "Can my spouse, mother, sibling or another eligible relative be the Head of Family instead?", hi: "क्या पति/पत्नी, माता, भाई-बहन या कोई दूसरा पात्र रिश्तेदार Head of Family बन सकता है?" },
      { en: "Does changing the father’s name in C/o also change the name in my other identity documents?", hi: "C/o में पिता का नाम बदलने से क्या दूसरे पहचान पत्रों में भी नाम बदल जाएगा?" },    ],
    enabled: true,
    documents: []
  },
  {
    id: 'co-update',
    title: 'Document Wise C/O Update',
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

      { en: "What does C/o mean, and is it the same as S/o, D/o or W/o?", hi: "C/o का मतलब क्या है? क्या यह S/o, D/o या W/o जैसा ही है?" },
      { en: "Is the C/o field compulsory, or can I keep the address without a C/o name?", hi: "क्या C/o भरना जरूरी है या बिना C/o नाम के भी पता रखा जा सकता है?" },
      { en: "Can I add my mother’s name, guardian’s name or spouse’s name in the relevant family details?", hi: "क्या संबंधित family details में माता, अभिभावक या पति/पत्नी का नाम दिया जा सकता है?" },
      { en: "Why did the C/o name disappear or change after my Aadhaar address update?", hi: "Aadhaar Address Update के बाद C/o का नाम क्यों हट गया या बदल गया?" },
      { en: "Can I change only the C/o name while keeping the same address?", hi: "क्या पता वही रखते हुए सिर्फ C/o का नाम बदल सकता/सकती हूँ?" },
      { en: "Does the name in C/o have to match the Head of Family’s Aadhaar exactly?", hi: "क्या C/o में नाम Head of Family के Aadhaar से बिल्कुल मेल खाना चाहिए?" },
      { en: "What if the HoF refuses, does not respond or the request expires?", hi: "अगर HoF मना कर दें, जवाब न दें या request की समय-सीमा खत्म हो जाए तो?" },
      { en: "Can a son, daughter, sibling or spouse use another family member’s address through HoF?", hi: "क्या बेटा, बेटी, भाई-बहन या पति/पत्नी HoF के जरिए दूसरे परिवार सदस्य का पता ले सकते हैं?" },
      { en: "If the HoF address is different from where I actually live, should I still use that route?", hi: "अगर HoF का पता मेरे वास्तविक रहने के पते से अलग है, तो क्या वह तरीका अपनाना चाहिए?" },
      { en: "Will C/o display exactly as I type it, or is it controlled by the Aadhaar update process?", hi: "क्या C/o में नाम मेरे टाइप करने जैसा ही छपेगा या Aadhaar update प्रक्रिया के नियम लागू होंगे?" },
      { en: "Can I use a family relationship document if the names are in different languages or spellings?", hi: "अगर family document में नाम अलग भाषा या spelling में हैं, तो क्या वह इस्तेमाल हो सकता है?" },
      { en: "My C/o update is pending or rejected. Where can I check the request status and reason?", hi: "मेरा C/o update pending या reject है। Status और कारण कहाँ देखूँ?" },    ],
    enabled: true,
    documents: []
  }
];

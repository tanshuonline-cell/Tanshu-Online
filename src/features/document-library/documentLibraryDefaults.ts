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
    enabled: true,
    documents: []
  }
];

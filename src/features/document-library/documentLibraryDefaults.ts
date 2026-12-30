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
    intro: 'Understand how to choose a supporting document for an Aadhaar address update. The paid guide includes document-wise explanations, important checks and practical guidance.',
    hindiIntro: 'Aadhaar Address Update के लिए सही supporting document चुनने की शुरुआती जानकारी यहाँ देखें। Paid guide में दस्तावेज़ के अनुसार पूरी व्याख्या, जरूरी जाँच और practical guidance मिलेगी।',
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
    intro: 'Learn what kind of Aadhaar update you actually need when a father’s or spouse’s name is involved. The full guide explains the relevant document categories and conditions.',
    hindiIntro: 'पिता या पति का नाम Aadhaar में किस उद्देश्य से चाहिए, पहले यह समझें। पूरी गाइड में संबंधित दस्तावेज़ों की श्रेणियाँ और लागू शर्तें विस्तार से दी गई हैं।',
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
    intro: 'Understand the difference between an ordinary address update and an eligible Head of Family (HoF) route. The paid guide includes detailed scenarios and document-wise explanations.',
    hindiIntro: 'सामान्य Address Update और पात्र Head of Family (HoF) प्रक्रिया का अंतर समझें। Paid guide में अलग-अलग परिस्थितियों और दस्तावेज़ों की पूरी व्याख्या मिलेगी।',
    officialUrl: 'https://uidai.gov.in/en/enrolment-and-updates',
    enabled: true,
    documents: []
  }
];

export type ApplicantCorrection = {
  id: string;
  label: string;
  hindi: string;
  description?: string;
  descriptionHindi?: string;
};

export type ServiceDocumentOption = {
  id: string;
  label: string;
  hindi: string;
  purpose: string;
  purposeHindi: string;
  required?: boolean;
};

export const CORRECTION_OPTIONS: Record<string, ApplicantCorrection[]> = {
  "pan-correction": [
    { id: "name", label: "Applicant name", hindi: "आवेदक का नाम" },
    { id: "father-name", label: "Father's name", hindi: "पिता का नाम" },
    { id: "mobile", label: "Contact mobile number (where supported)", hindi: "संपर्क मोबाइल नंबर (जहाँ प्रदाता अनुमति दे)" },
    { id: "mother-name", label: "Mother's name", hindi: "माता का नाम" },
    { id: "date-of-birth", label: "Date of birth", hindi: "जन्मतिथि" },
    { id: "gender", label: "Gender", hindi: "लिंग" },
    { id: "address", label: "Communication address", hindi: "पत्राचार का पता" },
    { id: "email", label: "Email ID", hindi: "ईमेल आईडी" },
    { id: "parent-print", label: "Parent name to be printed (Father / Mother)", hindi: "कार्ड पर छपने वाला अभिभावक का नाम (पिता / माता)" },
    { id: "passport-number", label: "Passport number", hindi: "पासपोर्ट नंबर" },
    { id: "taxpayer-id", label: "Taxpayer Identification Number in country of residence (where applicable)", hindi: "निवास देश का Taxpayer Identification Number (जहाँ लागू)" },
    { id: "landline", label: "Landline number with ISD / STD code", hindi: "ISD / STD कोड सहित लैंडलाइन नंबर" },
    { id: "other", label: "Other permitted correction", hindi: "अन्य अनुमत सुधार" }
  ],
  "pan-photo-signature": [
    { id: "photo", label: "Photograph", hindi: "फोटो" },
    { id: "signature", label: "Signature", hindi: "हस्ताक्षर" }
  ],
  "aadhaar-address-doc": [
    { id: "address", label: "Address", hindi: "पता" }
  ],
  "aadhaar-address-hof": [
    { id: "address", label: "Address through Head of Family", hindi: "परिवार के मुखिया के माध्यम से पता" }
  ],
  "aadhaar-co": [
    { id: "care-of", label: "C/O field in address", hindi: "पते में C/O फ़ील्ड" },
    { id: "address", label: "Other address details", hindi: "पते का अन्य विवरण" }
  ],
  "voter-correction": [
    { id: "name", label: "Name", hindi: "नाम" },
    { id: "gender", label: "Gender", hindi: "लिंग" },
    { id: "date-of-birth", label: "Date of birth / Age", hindi: "जन्मतिथि / आयु" },
    { id: "relation-type", label: "Relation type", hindi: "रिश्ते का प्रकार" },
    { id: "relation-name", label: "Relative's name", hindi: "रिश्तेदार का नाम" },
    { id: "address", label: "Address", hindi: "पता" },
    { id: "mobile", label: "Mobile number", hindi: "मोबाइल नंबर" },
    { id: "photo", label: "Photograph", hindi: "फोटो" }
  ],
  "state-income-certificate": [
    doc("identity", "Applicant identity proof accepted by the selected State/UT", "चुने गए राज्य/केंद्र शासित प्रदेश द्वारा स्वीकार्य पहचान प्रमाण", "Exact accepted list depends on the selected official portal.", "सटीक स्वीकार्य सूची चुने गए आधिकारिक पोर्टल पर निर्भर है।", true),
    doc("address-proof", "Current residence / address proof", "वर्तमान निवास / पता प्रमाण", "Use the state portal's accepted address list.", "राज्य पोर्टल की स्वीकार्य पता सूची का उपयोग करें।", true),
    doc("income-proof", "Salary / pension / business / agricultural / other income evidence", "वेतन / पेंशन / व्यवसाय / कृषि / अन्य आय प्रमाण", "Choose evidence for the applicant's actual income source.", "आवेदक के वास्तविक आय स्रोत का प्रमाण चुनें।"),
    doc("self-declaration", "Self-declaration / affidavit where prescribed", "जहाँ निर्धारित हो स्व-घोषणा / शपथपत्र", "Only if the selected State/UT form asks for it.", "केवल यदि चुना गया राज्य फॉर्म माँगे।")
  ],
  "state-caste-certificate": [
    doc("identity", "Applicant identity proof accepted by the selected State/UT", "चुने गए राज्य/केंद्र शासित प्रदेश द्वारा स्वीकार्य पहचान प्रमाण", "Exact accepted list depends on the selected official portal.", "सटीक स्वीकार्य सूची चुने गए आधिकारिक पोर्टल पर निर्भर है।", true),
    doc("address-proof", "Residence / local jurisdiction proof", "निवास / स्थानीय क्षेत्र का प्रमाण", "Use the selected State/UT's current official checklist.", "चुने गए राज्य की वर्तमान आधिकारिक सूची का उपयोग करें।", true),
    doc("caste-evidence", "Caste / community and family lineage records", "जाति / समुदाय और पारिवारिक वंशावली रिकॉर्ड", "Examples may include parent/ancestor certificate, school register, revenue record or other evidence specifically accepted by the authority.", "उदाहरण: माता-पिता/पूर्वज प्रमाणपत्र, स्कूल रजिस्टर, राजस्व रिकॉर्ड या प्राधिकारी द्वारा स्वीकार अन्य प्रमाण।"),
    doc("affidavit", "Affidavit / self-declaration where prescribed", "जहाँ निर्धारित हो शपथपत्र / स्व-घोषणा", "Only if the live State/UT form requires it.", "केवल यदि वर्तमान राज्य फॉर्म माँगे।")
  ],
  "state-residence-certificate": [
    doc("identity", "Applicant identity proof accepted by the selected State/UT", "चुने गए राज्य/केंद्र शासित प्रदेश द्वारा स्वीकार्य पहचान प्रमाण", "Exact accepted list depends on the selected official portal.", "सटीक स्वीकार्य सूची चुने गए आधिकारिक पोर्टल पर निर्भर है।", true),
    doc("address-proof", "Current residence proof", "वर्तमान निवास प्रमाण", "Use the selected State/UT's current official checklist.", "चुने गए राज्य की वर्तमान आधिकारिक सूची का उपयोग करें।", true),
    doc("residence-period", "Residence-period / family / land / local-body record where required", "जहाँ आवश्यक हो निवास अवधि / परिवार / भूमि / स्थानीय निकाय रिकॉर्ड", "Requirements differ by State/UT and issuing level.", "राज्य/केंद्र शासित प्रदेश और जारीकर्ता स्तर के अनुसार आवश्यकता अलग है।")
  ],
  "state-ration-card": [
    doc("family-details", "Details and identity proof of all family members", "परिवार के सभी सदस्यों का विवरण और पहचान प्रमाण", "Exact member fields depend on the selected State/UT form.", "सदस्य विवरण चुने गए राज्य के फॉर्म पर निर्भर है।", true),
    doc("address-proof", "Current family residence proof", "परिवार के वर्तमान निवास का प्रमाण", "Use the current official food-supply portal checklist.", "वर्तमान आधिकारिक खाद्य आपूर्ति पोर्टल की सूची का उपयोग करें।", true),
    doc("jan-aadhaar", "Jan Aadhaar / family ID where required in Rajasthan", "राजस्थान में जहाँ आवश्यक हो जन आधार / परिवार आईडी", "State-specific requirement; not universal across India.", "राज्य विशेष आवश्यकता; पूरे भारत में अनिवार्य नहीं।"),
    doc("existing-ration", "Existing ration card / migration / surrender record where applicable", "जहाँ लागू हो मौजूदा राशन कार्ड / प्रवासन / समर्पण रिकॉर्ड", "Required for updates or certain new-card eligibility routes.", "अपडेट या कुछ नए कार्ड पात्रता मार्गों में आवश्यक।")
  ],
  "ration-update": [
    { id: "add-member", label: "Add a family member", hindi: "परिवार के सदस्य का नाम जोड़ें" },
    { id: "remove-member", label: "Remove a family member", hindi: "परिवार के सदस्य का नाम हटाएँ" },
    { id: "member-correction", label: "Correct a member's details", hindi: "सदस्य का विवरण सुधारें" },
    { id: "head-change", label: "Change family head", hindi: "परिवार के मुखिया में बदलाव" },
    { id: "address", label: "Address correction", hindi: "पते में सुधार" },
    { id: "other", label: "Other permitted update", hindi: "अन्य अनुमत अपडेट" }
  ],
  "certificate-correction": [
    { id: "name", label: "Name", hindi: "नाम" },
    { id: "father-name", label: "Father's name", hindi: "पिता का नाम" },
    { id: "mother-name", label: "Mother's name", hindi: "माता का नाम" },
    { id: "date-of-birth", label: "Date of birth", hindi: "जन्मतिथि" },
    { id: "address", label: "Address", hindi: "पता" },
    { id: "category", label: "Category / caste details", hindi: "श्रेणी / जाति का विवरण" },
    { id: "other", label: "Other correction", hindi: "अन्य सुधार" }
  ]
};

function doc(id: string, label: string, hindi: string, purpose: string, purposeHindi: string, required = false): ServiceDocumentOption {
  return { id, label, hindi, purpose, purposeHindi, required };
}

const COMMON_IDENTITY = [
  doc("aadhaar", "Aadhaar card / e-Aadhaar", "आधार कार्ड / ई-आधार", "Identity and/or address proof only where the selected official route accepts it.", "पहचान/पते का प्रमाण — केवल जहाँ चुना गया आधिकारिक माध्यम इसे स्वीकार करता हो।"),
  doc("voter-id", "Voter ID / e-EPIC", "वोटर आईडी / ई-EPIC", "Use only for the proof category accepted by the selected authority.", "केवल संबंधित विभाग द्वारा स्वीकार्य प्रमाण श्रेणी में।"),
  doc("passport", "Indian passport", "भारतीय पासपोर्ट", "Identity, address or date-of-birth proof where the rules permit.", "नियमों के अनुसार पहचान, पता या जन्मतिथि प्रमाण।"),
  doc("driving-licence", "Driving licence", "ड्राइविंग लाइसेंस", "Use only for the proof category accepted by the selected authority.", "केवल संबंधित विभाग द्वारा स्वीकार्य प्रमाण श्रेणी में।"),
  doc("birth-certificate", "Birth certificate", "जन्म प्रमाण पत्र", "Date-of-birth proof where accepted.", "जहाँ स्वीकार्य हो वहाँ जन्मतिथि का प्रमाण।"),
  doc("school-certificate", "Class 10 / 12 certificate or marksheet", "10वीं / 12वीं का प्रमाणपत्र या मार्कशीट", "Date-of-birth proof where accepted and the date is printed.", "जहाँ स्वीकार्य हो और जन्मतिथि अंकित हो वहाँ जन्मतिथि प्रमाण।"),
  doc("residence-certificate", "Residence / domicile certificate", "निवास / मूल निवास प्रमाणपत्र", "Address proof only where the selected route accepts it.", "पते का प्रमाण — केवल जहाँ चुना गया माध्यम स्वीकार करे।"),
  doc("other-proof", "Other supporting document", "अन्य सहायक दस्तावेज़", "Enter the exact document name; acceptance must be checked against the official route.", "दस्तावेज़ का सही नाम लिखें; स्वीकार्यता आधिकारिक माध्यम से जाँची जाएगी।")
];

export const SERVICE_DOCUMENTS: Record<string, ServiceDocumentOption[]> = {
  "pan-new": [
    doc("aadhaar", "Aadhaar (mandatory except exempt categories)", "आधार (छूट वाली श्रेणी को छोड़कर अनिवार्य)", "PAN 2026 rules require Aadhaar except exempt categories; identity/address use is subject to the current rule.", "PAN 2026 नियमों के अनुसार छूट वाली श्रेणी छोड़कर आधार आवश्यक है।", true),
    doc("passport", "Indian passport", "भारतीय पासपोर्ट", "Accepted identity, address and date-of-birth proof.", "पहचान, पता और जन्मतिथि प्रमाण।"),
    doc("driving-licence", "Driving licence", "ड्राइविंग लाइसेंस", "Accepted identity, address and date-of-birth proof.", "पहचान, पता और जन्मतिथि प्रमाण।"),
    doc("voter-id", "Voter ID", "वोटर आईडी", "Accepted identity, address and date-of-birth proof.", "पहचान, पता और जन्मतिथि प्रमाण।"),
    doc("ration-photo", "Ration card with applicant photograph", "आवेदक की फोटो वाला राशन कार्ड", "Identity proof only; not address or DOB proof in the current PAN table.", "वर्तमान PAN सूची में केवल पहचान प्रमाण; पता या जन्मतिथि प्रमाण नहीं।"),
    doc("birth-certificate", "Birth certificate", "जन्म प्रमाण पत्र", "Date-of-birth proof.", "जन्मतिथि प्रमाण।"),
    doc("school-certificate", "Recognised board matriculation certificate / marksheet", "मान्यता प्राप्त बोर्ड की मैट्रिक प्रमाणपत्र / मार्कशीट", "Date-of-birth proof.", "जन्मतिथि प्रमाण।"),
    doc("photo", "Recent colour photograph (4.5 × 3.5 cm)", "हाल की रंगीन फोटो (4.5 × 3.5 सेमी)", "Paper Form 93 instructions specify recent photographs; provider's digital route may have different upload specifications.", "पेपर Form 93 में हाल की फोटो बताई गई है; डिजिटल माध्यम में प्रदाता के अलग निर्देश हो सकते हैं।", true),
    doc("signature", "Applicant signature / thumb impression", "आवेदक के हस्ताक्षर / अंगूठे का निशान", "As required by the selected paper or digital route.", "चुने गए पेपर या डिजिटल माध्यम के अनुसार।", true)
  ],
  "pan-correction": [
    doc("existing-pan", "Existing PAN card / PAN allotment letter", "मौजूदा PAN कार्ड / PAN आवंटन पत्र", "PAN CR-01 asks for PAN copy; if lost, the form guideline says FIR copy.", "PAN CR-01 में PAN की कॉपी माँगी गई है; खो जाने पर निर्देश में FIR कॉपी बताई गई है।", true),
    doc("aadhaar", "Aadhaar (mandatory except exempt categories)", "आधार (छूट वाली श्रेणी को छोड़कर अनिवार्य)", "Quote Aadhaar except exempt categories.", "छूट वाली श्रेणी छोड़कर आधार देना आवश्यक है।", true),
    ...COMMON_IDENTITY,
    doc("gazette", "Gazette notification / official name-change proof", "राजपत्र अधिसूचना / आधिकारिक नाम परिवर्तन प्रमाण", "May be needed for a material name change; exact proof depends on the correction and provider.", "बड़े नाम परिवर्तन में आवश्यक हो सकता है; सही प्रमाण सुधार और प्रदाता पर निर्भर है।"),
    doc("father-proof", "Document supporting the corrected father's name", "सुधारे गए पिता के नाम का समर्थन करने वाला दस्तावेज़", "Select a document that actually shows the requested correct particulars; PAN provider may request additional evidence.", "ऐसा दस्तावेज़ चुनें जिसमें सही विवरण स्पष्ट हो; PAN प्रदाता अतिरिक्त प्रमाण माँग सकता है।"),
    doc("mother-proof", "Document supporting the corrected mother's name", "सुधारे गए माता के नाम का समर्थन करने वाला दस्तावेज़", "Select a document that actually shows the requested correct particulars; PAN provider may request additional evidence.", "ऐसा दस्तावेज़ चुनें जिसमें सही विवरण स्पष्ट हो; PAN प्रदाता अतिरिक्त प्रमाण माँग सकता है।"),
    doc("electricity", "Electricity bill (not older than 3 months)", "बिजली बिल (3 महीने से पुराना नहीं)", "Proof of address under Rule 158 where the current PAN route accepts it.", "Rule 158 के अनुसार पता प्रमाण, जहाँ वर्तमान PAN माध्यम स्वीकार करे।"),
    doc("water-bill", "Water bill (not older than 3 months)", "पानी का बिल (3 महीने से पुराना नहीं)", "Proof of address under Rule 158 where accepted.", "Rule 158 के अनुसार पता प्रमाण, जहाँ स्वीकार हो।"),
    doc("phone-bill", "Landline / broadband bill (not older than 3 months)", "लैंडलाइन / ब्रॉडबैंड बिल (3 महीने से पुराना नहीं)", "Proof of address under Rule 158 where accepted.", "Rule 158 के अनुसार पता प्रमाण, जहाँ स्वीकार हो।"),
    doc("gas-bill", "Gas connection card / book / piped gas bill (not older than 3 months)", "गैस कनेक्शन कार्ड / बुक / पाइप गैस बिल (3 महीने से पुराना नहीं)", "Proof of address under Rule 158 where accepted.", "Rule 158 के अनुसार पता प्रमाण, जहाँ स्वीकार हो।"),
    doc("bank-statement", "Bank account statement (not older than 3 months)", "बैंक खाता स्टेटमेंट (3 महीने से पुराना नहीं)", "Proof of address under Rule 158, subject to the listed conditions.", "Rule 158 के अनुसार पता प्रमाण, सूची की शर्तों के अधीन।"),
    doc("post-office", "Post-office passbook with applicant address", "आवेदक के पते वाली पोस्ट ऑफिस पासबुक", "Proof of address under Rule 158 where accepted.", "Rule 158 के अनुसार पता प्रमाण, जहाँ स्वीकार हो।"),
    doc("property-record", "Property registration document / latest property tax assessment", "प्रॉपर्टी रजिस्ट्रेशन दस्तावेज़ / नवीनतम प्रॉपर्टी टैक्स आकलन", "Proof of address under Rule 158 where accepted.", "Rule 158 के अनुसार पता प्रमाण, जहाँ स्वीकार हो।"),
    doc("accommodation-letter", "Government accommodation allotment letter (not older than 3 years)", "सरकारी आवास आवंटन पत्र (3 वर्ष से पुराना नहीं)", "Proof of address under Rule 158 where accepted.", "Rule 158 के अनुसार पता प्रमाण, जहाँ स्वीकार हो।"),
    doc("government-id", "Government / PSU photo identity card", "सरकारी / PSU फोटो पहचान पत्र", "Proof of identity; category-specific use applies.", "पहचान प्रमाण; श्रेणी के अनुसार उपयोग लागू होगा।"),
    doc("pension-order", "Pension payment order", "पेंशन भुगतान आदेश", "Date-of-birth proof where the current PAN table accepts it.", "वर्तमान PAN सूची में जहाँ स्वीकार हो वहाँ जन्मतिथि प्रमाण।"),
    doc("marriage-certificate", "Marriage certificate issued by Registrar of Marriages", "विवाह रजिस्ट्रार द्वारा जारी विवाह प्रमाणपत्र", "Date-of-birth proof in the current PAN table; additional change proof may be required.", "वर्तमान PAN सूची में जन्मतिथि प्रमाण; अतिरिक्त सुधार प्रमाण माँगा जा सकता है।"),
    doc("magistrate-affidavit", "Magistrate-sworn affidavit stating date of birth", "जन्मतिथि बताने वाला मजिस्ट्रेट के समक्ष शपथपत्र", "Date-of-birth proof under Rule 158 where accepted.", "Rule 158 के अनुसार जन्मतिथि प्रमाण, जहाँ स्वीकार हो।"),
    doc("transgender-id", "Transgender Identity Card / Certificate under the 2019 Act", "2019 अधिनियम के अंतर्गत ट्रांसजेंडर पहचान पत्र / प्रमाणपत्र", "Current Income Tax Rules 2026 Form 93 list recognises this as PoI, PoA and DoB proof.", "आयकर नियम 2026 Form 93 सूची में पहचान, पता और जन्मतिथि प्रमाण के रूप में मान्य।"),
    doc("government-id", "Central / State Government or PSU photo identity card", "केंद्र / राज्य सरकार या PSU का फोटो पहचान पत्र", "PoI and DoB where the current PAN rule table permits; not general PoA.", "वर्तमान PAN नियमों में जहाँ अनुमति हो वहाँ पहचान और जन्मतिथि प्रमाण; सामान्य पता प्रमाण नहीं।"),
    doc("pensioner-id", "Government pensioner photo identity card", "सरकारी पेंशनर फोटो पहचान पत्र", "PoI; not general PoA or DoB unless the current route specifically accepts it.", "पहचान प्रमाण; जब तक वर्तमान माध्यम विशेष रूप से न माने, पता या जन्मतिथि प्रमाण नहीं।"),
    doc("cghs-card", "CGHS / ECHS photo card", "CGHS / ECHS फोटो कार्ड", "PoI and DoB where listed under Rule 158; category restrictions apply.", "Rule 158 में जहाँ सूचीबद्ध हो वहाँ पहचान और जन्मतिथि प्रमाण; श्रेणी संबंधी शर्तें लागू।"),
    doc("bank-certificate", "Bank certificate on branch letterhead with attested photograph, account number, officer name and stamp", "बैंक शाखा के लेटरहेड पर प्रमाणपत्र, सत्यापित फोटो, खाता नंबर, अधिकारी का नाम और मुहर सहित", "Recognised as PoI under the current PAN rules when all prescribed conditions are met.", "सभी निर्धारित शर्तें पूरी होने पर वर्तमान PAN नियमों में पहचान प्रमाण।"),
    doc("address-certificate", "Address certificate signed by MP / MLA / Municipal Councillor / Gazetted Officer", "सांसद / विधायक / नगर पार्षद / राजपत्रित अधिकारी द्वारा हस्ताक्षरित पता प्रमाणपत्र", "Recognised as PoA under the current PAN rules where the prescribed format/conditions are met.", "निर्धारित प्रारूप और शर्तें पूरी होने पर वर्तमान PAN नियमों में पता प्रमाण।"),
    doc("employer-certificate", "Employer certificate for address", "नियोक्ता का पता प्रमाणपत्र", "Recognised as PoA under the current PAN rules where prescribed conditions are met.", "निर्धारित शर्तें पूरी होने पर वर्तमान PAN नियमों में पता प्रमाण।"),
    doc("birth-certificate", "Birth certificate", "जन्म प्रमाणपत्र", "Proof of date of birth where the current PAN rules accept it.", "वर्तमान PAN नियमों में स्वीकार होने पर जन्मतिथि प्रमाण।"),
    doc("school-certificate", "Recognised Board matriculation certificate / marksheet", "मान्यता प्राप्त बोर्ड का मैट्रिक प्रमाणपत्र / मार्कशीट", "Proof of date of birth where it contains the required date details.", "आवश्यक जन्मतिथि विवरण होने पर जन्मतिथि प्रमाण।"),
    doc("pension-order", "Government pension payment order", "सरकारी पेंशन भुगतान आदेश", "Use for date-of-birth proof only where the current Rule 158 table permits.", "केवल जहाँ वर्तमान Rule 158 सूची अनुमति दे वहाँ जन्मतिथि प्रमाण।")
  ],
  "pan-photo-signature": [
    doc("existing-pan", "Existing PAN card / PAN allotment letter", "मौजूदा PAN कार्ड / PAN आवंटन पत्र", "PAN CR-01 supporting PAN copy.", "PAN CR-01 के अनुसार PAN की कॉपी।", true),
    doc("aadhaar", "Aadhaar (mandatory except exempt categories)", "आधार (छूट वाली श्रेणी को छोड़कर अनिवार्य)", "Quote Aadhaar except exempt categories.", "छूट वाली श्रेणी छोड़कर आधार देना आवश्यक है।", true),
    doc("photo", "Two recent colour photographs (4.5 cm × 3.5 cm)", "दो हाल की रंगीन फोटो (4.5 सेमी × 3.5 सेमी)", "PAN CR-01: sign / left thumb impression across the left photograph; keep the right photograph clear. Digital provider upload rules may differ.", "PAN CR-01: बाईं फोटो पर हस्ताक्षर / बाएँ अंगूठे का निशान फोटो पर और फॉर्म पर दोनों जगह हो; दाईं फोटो साफ रखें। डिजिटल प्रदाता के अपलोड नियम अलग हो सकते हैं।"),
    doc("signature", "New signature image", "नया हस्ताक्षर", "Use the current provider's image size, format and file-size rules.", "वर्तमान प्रदाता के आकार, फॉर्मेट और फ़ाइल-साइज नियम लागू होंगे।"),
    doc("change-proof", "Other proof requested by PAN provider", "PAN प्रदाता द्वारा माँगा गया अन्य प्रमाण", "The provider may require supporting proof for the requested change.", "माँगे गए बदलाव के लिए प्रदाता सहायक प्रमाण माँग सकता है।")
  ],
  "aadhaar-address-doc": [
    doc("address-proof", "Choose one valid UIDAI List IV Proof of Address document", "UIDAI सूची IV का एक मान्य पता प्रमाण चुनें", "Upload one current, verifiable document that is marked as PoA below. Not every identity or relationship document is valid as address proof.", "नीचे PoA के रूप में चिह्नित कोई एक वर्तमान और सत्यापन योग्य दस्तावेज़ अपलोड करें। हर पहचान या संबंध दस्तावेज़ पता प्रमाण नहीं है।", true),
    doc("passport", "Valid Indian Passport — PoI / PoA / PoR / DoB", "वैध भारतीय पासपोर्ट — पहचान / पता / संबंध / जन्मतिथि", "UIDAI List IV item 1; all four proof categories are marked.", "UIDAI सूची IV मद 1; चारों प्रमाण श्रेणियों में मान्य।"),
    doc("ration-card", "Ration / PDS Photograph Card / e-Ration Card — PoI / PoA / PoR", "राशन / PDS फोटो कार्ड / ई-राशन कार्ड — पहचान / पता / संबंध", "UIDAI List IV item 2; not DoB.", "UIDAI सूची IV मद 2; जन्मतिथि प्रमाण नहीं।"),
    doc("voter-id", "Voter ID / e-Voter ID verifiable on ECI / CEO website — PoI / PoA", "ECI / CEO वेबसाइट पर सत्यापन योग्य वोटर आईडी / e-Voter ID — पहचान / पता", "UIDAI List IV item 3; not PoR or DoB.", "UIDAI सूची IV मद 3; संबंध या जन्मतिथि प्रमाण नहीं।"),
    doc("driving-licence", "Driving Licence — PoI only", "ड्राइविंग लाइसेंस — केवल पहचान प्रमाण", "UIDAI List IV item 4; not PoA.", "UIDAI सूची IV मद 4; पता प्रमाण नहीं।"),
    doc("government-id", "Central / State Government, PSU, regulatory or statutory-body Service Photo ID — PoI / PoA / DoB", "केंद्र / राज्य सरकार, PSU, नियामक या वैधानिक निकाय का सेवा फोटो आईडी — पहचान / पता / जन्मतिथि", "UIDAI List IV item 5; DoB where marked by the document.", "UIDAI सूची IV मद 5; दस्तावेज़ में अंकित होने पर जन्मतिथि प्रमाण।"),
    doc("pensioner-id", "Pensioner / Freedom Fighter Photo ID or Pension Payment Order — PoI / PoA / PoR / DoB", "पेंशनर / स्वतंत्रता सेनानी फोटो आईडी या पेंशन भुगतान आदेश — पहचान / पता / संबंध / जन्मतिथि", "UIDAI List IV item 6; DoB where marked.", "UIDAI सूची IV मद 6; जहाँ अंकित हो वहाँ जन्मतिथि प्रमाण।"),
    doc("kisan-passbook", "Kisan Photo Passbook — PoI / PoA", "किसान फोटो पासबुक — पहचान / पता", "UIDAI List IV item 7; not PoR or DoB.", "UIDAI सूची IV मद 7; संबंध या जन्मतिथि प्रमाण नहीं।"),
    doc("health-card", "CGHS / ECHS / ESIC / Medi-Claim Card — PoI only", "CGHS / ECHS / ESIC / Medi-Claim कार्ड — केवल पहचान प्रमाण", "UIDAI List IV item 8; not PoA.", "UIDAI सूची IV मद 8; पता प्रमाण नहीं।"),
    doc("shelter-home-certificate", "UIDAI-format certificate jointly signed by registered Shelter Home Head and DSWO / authorised equivalent officer — PoI / PoA", "पंजीकृत शेल्टर होम प्रमुख और DSWO / अधिकृत समकक्ष अधिकारी का संयुक्त UIDAI-प्रारूप प्रमाणपत्र — पहचान / पता", "UIDAI List IV item 9; specific disability-related shelter-home conditions apply.", "UIDAI सूची IV मद 9; दिव्यांगता संबंधी शेल्टर होम की विशेष शर्तें लागू।"),
    doc("mgnrega-domicile", "MGNREGA / NREGS Job Card and State Government Domicile Certificate — PoI / PoA / PoR", "मनरेगा / NREGS जॉब कार्ड और राज्य सरकार का मूल निवास प्रमाणपत्र — पहचान / पता / संबंध", "UIDAI List IV item 10.", "UIDAI सूची IV मद 10।"),
    doc("marriage-certificate", "Marriage Certificate issued by Central / State Government — PoI / PoA / PoR", "केंद्र / राज्य सरकार का विवाह प्रमाणपत्र — पहचान / पता / संबंध", "UIDAI List IV item 11; if it has no photograph, also provide old-name photo identity proof.", "UIDAI सूची IV मद 11; फोटो न होने पर पुराने नाम वाला फोटो पहचान प्रमाण भी दें।"),
    doc("divorce-decree", "Family Court Divorce Decree — PoI only", "फैमिली कोर्ट की तलाक डिक्री — केवल पहचान प्रमाण", "UIDAI List IV item 12; if it has no photograph, also provide old-name photo identity proof.", "UIDAI सूची IV मद 12; फोटो न होने पर पुराने नाम वाला फोटो पहचान प्रमाण भी दें।"),
    doc("uidai-mp-councillor", "UIDAI-standard certificate signed by MP / MLA / MLC / Municipal Councillor — PoA only", "सांसद / विधायक / MLC / नगर पार्षद का UIDAI-निर्धारित प्रमाणपत्र — केवल पता प्रमाण", "UIDAI List IV item 19(i); prescribed format is mandatory.", "UIDAI सूची IV मद 19(i); निर्धारित प्रारूप अनिवार्य।"),
    doc("uidai-gazetted-a", "UIDAI-standard certificate signed by Gazetted Officer Group A / EPFO Officer — PoA only", "राजपत्रित अधिकारी समूह A / EPFO अधिकारी का UIDAI-निर्धारित प्रमाणपत्र — केवल पता प्रमाण", "UIDAI List IV item 19(ii); prescribed format is mandatory.", "UIDAI सूची IV मद 19(ii); निर्धारित प्रारूप अनिवार्य।"),
    doc("uidai-tehsildar", "UIDAI-standard certificate signed by Tehsildar / Gazetted Officer Group B — PoA only", "तहसीलदार / राजपत्रित अधिकारी समूह B का UIDAI-निर्धारित प्रमाणपत्र — केवल पता प्रमाण", "UIDAI List IV item 19(iii); prescribed format is mandatory.", "UIDAI सूची IV मद 19(iii); निर्धारित प्रारूप अनिवार्य।"),
    doc("uidai-naco", "UIDAI-standard certificate signed by NACO / State Health Department authorised officer — PoI / PoA", "NACO / राज्य स्वास्थ्य विभाग के अधिकृत अधिकारी का UIDAI-निर्धारित प्रमाणपत्र — पहचान / पता", "UIDAI List IV item 19(iv); limited to the listed HIV-related circumstances.", "UIDAI सूची IV मद 19(iv); सूचीबद्ध HIV-संबंधी परिस्थितियों तक सीमित।"),
    doc("uidai-dcpo", "UIDAI-standard certificate from DCPO with Child Care Institution placement order — PoI / PoA", "CCI में प्लेसमेंट आदेश सहित DCPO का UIDAI-निर्धारित प्रमाणपत्र — पहचान / पता", "UIDAI List IV item 19(v); only for the specified child-care institution circumstances.", "UIDAI सूची IV मद 19(v); केवल निर्दिष्ट बाल देखभाल संस्था परिस्थितियों में।"),
    doc("caste-certificate", "SC / ST / OBC Certificate issued by Central / State Government — PoI / PoA / PoR", "केंद्र / राज्य सरकार का SC / ST / OBC प्रमाणपत्र — पहचान / पता / संबंध", "UIDAI List IV item 13.", "UIDAI सूची IV मद 13।"),
    doc("school-certificate", "Recognised Board / University / Deemed University / Higher Educational Institution marksheet or certificate — PoI / PoR / DoB", "मान्यता प्राप्त बोर्ड / विश्वविद्यालय / उच्च शिक्षण संस्था की मार्कशीट या प्रमाणपत्र — पहचान / संबंध / जन्मतिथि", "UIDAI List IV item 14; not PoA.", "UIDAI सूची IV मद 14; पता प्रमाण नहीं।"),
    doc("bank-passbook", "Scheduled Commercial / State Cooperative Bank photo passbook with cross bank seal and official signature, or Post Office Savings Passbook — PoA only", "बैंक मुहर और अधिकारी हस्ताक्षर वाली फोटो पासबुक या पोस्ट ऑफिस बचत पासबुक — केवल पता प्रमाण", "UIDAI List IV item 15; all stamping/signature conditions must be met.", "UIDAI सूची IV मद 15; सभी मुहर/हस्ताक्षर शर्तें पूरी हों।"),
    doc("bank-statement", "Bank / Credit Card / Post Office account statement, not older than 3 months, with official stamp and signature — PoA only", "3 महीने से पुराना नहीं बैंक / क्रेडिट कार्ड / पोस्ट ऑफिस स्टेटमेंट, मुहर और हस्ताक्षर सहित — केवल पता प्रमाण", "UIDAI List IV item 16.", "UIDAI सूची IV मद 16।"),
    doc("transgender-id", "Third Gender / Transgender Identity Card or Certificate under the 2019 Act — PoI / PoA / PoR / DoB", "2019 अधिनियम का थर्ड जेंडर / ट्रांसजेंडर पहचान पत्र या प्रमाणपत्र — पहचान / पता / संबंध / जन्मतिथि", "UIDAI List IV item 17; also accepted for gender and full-name change.", "UIDAI सूची IV मद 17; लिंग और पूरे नाम के बदलाव में भी मान्य।"),
    doc("gazette-name-change", "Gazette Notification — PoI for first-name / full-name change only", "राजपत्र अधिसूचना — केवल प्रथम / पूर्ण नाम परिवर्तन के लिए पहचान प्रमाण", "UIDAI List IV item 18.", "UIDAI सूची IV मद 18।"),
    doc("education-address", "Recognised educational institution certificate signed by Head of Institution — PoA only", "संस्था प्रमुख के हस्ताक्षर वाला मान्यता प्राप्त शैक्षणिक संस्था प्रमाणपत्र — केवल पता प्रमाण", "UIDAI List IV item 19(vi); only for students of that institution.", "UIDAI सूची IV मद 19(vi); केवल उसी संस्था के विद्यार्थियों के लिए।"),
    doc("panchayat-address", "UIDAI-standard certificate from Village Panchayat Head / President / Mukhiya / Gaon Bura / Panchayat Secretary / Village Revenue Officer — PoA only", "ग्राम पंचायत प्रमुख / अध्यक्ष / मुखिया / गाँव बुजुर्ग / पंचायत सचिव / ग्राम राजस्व अधिकारी का UIDAI-निर्धारित प्रमाणपत्र — केवल पता प्रमाण", "UIDAI List IV item 19(vii); only for eligible rural areas and authorised signatories.", "UIDAI सूची IV मद 19(vii); पात्र ग्रामीण क्षेत्र और अधिकृत हस्ताक्षरकर्ता के लिए।"),
    doc("electricity", "Electricity Bill (pre-paid / post-paid), not older than 3 months — PoA only", "बिजली बिल (प्रीपेड / पोस्टपेड), 3 महीने से पुराना नहीं — केवल पता प्रमाण", "UIDAI List IV item 20.", "UIDAI सूची IV मद 20।"),
    doc("water-bill", "Water Bill, not older than 3 months — PoA only", "पानी का बिल, 3 महीने से पुराना नहीं — केवल पता प्रमाण", "UIDAI List IV item 21.", "UIDAI सूची IV मद 21।"),
    doc("phone-bill", "Telephone Landline / Post-paid Mobile / Broadband Bill, not older than 3 months — PoA only", "लैंडलाइन / पोस्टपेड मोबाइल / ब्रॉडबैंड बिल, 3 महीने से पुराना नहीं — केवल पता प्रमाण", "UIDAI List IV item 22.", "UIDAI सूची IV मद 22।"),
    doc("property-tax", "Property Tax Receipt, not older than 1 year — PoA only", "प्रॉपर्टी टैक्स रसीद, 1 वर्ष से पुरानी नहीं — केवल पता प्रमाण", "UIDAI List IV item 23.", "UIDAI सूची IV मद 23।"),
    doc("rent-lease", "Registered Sale Agreement / Gift Deed or Registered / Unregistered Rent, Lease or Leave-and-Licence Agreement — PoA only", "पंजीकृत बिक्री समझौता / दानपत्र या पंजीकृत / अपंजीकृत किराया / लीज़ / लाइसेंस समझौता — केवल पता प्रमाण", "UIDAI List IV item 24; document must relate to the address being updated.", "UIDAI सूची IV मद 24; दस्तावेज़ अपडेट किए जा रहे पते से संबंधित हो।"),
    doc("gas-bill", "Gas Bill, not older than 3 months — PoA only", "गैस बिल, 3 महीने से पुराना नहीं — केवल पता प्रमाण", "UIDAI List IV item 25.", "UIDAI सूची IV मद 25।"),
    doc("accommodation-letter", "Government / PSU / regulatory / statutory-body accommodation allotment letter, not older than 1 year — PoA only", "सरकारी / PSU / नियामक / वैधानिक निकाय का आवास आवंटन पत्र, 1 वर्ष से पुराना नहीं — केवल पता प्रमाण", "UIDAI List IV item 26.", "UIDAI सूची IV मद 26।"),
    doc("insurance-policy", "Life or Medical Insurance Policy valid up to 1 year from issue — PoA only", "जारी होने से 1 वर्ष तक वैध जीवन या चिकित्सा बीमा पॉलिसी — केवल पता प्रमाण", "UIDAI List IV item 27.", "UIDAI सूची IV मद 27।"),
    doc("birth-certificate", "Birth Certificate under the Registration of Births and Deaths Act, 1969 — PoR / DoB only", "जन्म एवं मृत्यु पंजीकरण अधिनियम 1969 के अंतर्गत जन्म प्रमाणपत्र — केवल संबंध / जन्मतिथि", "UIDAI List IV item 28; not PoA.", "UIDAI सूची IV मद 28; पता प्रमाण नहीं।"),
    doc("prisoner-induction", "Prisoner Induction Document signed and sealed by Prison Officer — PoI / PoA", "जेल अधिकारी के हस्ताक्षर और मुहर वाला Prisoner Induction Document — पहचान / पता", "UIDAI List IV item 29.", "UIDAI सूची IV मद 29।"),
    doc("family-declaration", "Immediate-family self-declaration for borrowing same-address proof — PoR only", "समान पते पर रहने वाले निकट परिवार सदस्य की स्व-घोषणा — केवल संबंध प्रमाण", "UIDAI List IV item 30; valid only for borrowing an immediate family member's address.", "UIDAI सूची IV मद 30; केवल निकट परिवार सदस्य का पता उपयोग करने के लिए।"),
    doc("legal-guardianship", "Legal Guardianship Document from competent Government authority / court — PoR only", "सक्षम सरकारी प्राधिकारी / न्यायालय का कानूनी अभिभावक दस्तावेज़ — केवल संबंध प्रमाण", "UIDAI List IV item 31.", "UIDAI सूची IV मद 31।")
  ],
  "aadhaar-address-hof": [
    doc("applicant-aadhaar", "Applicant's Aadhaar", "आवेदक का आधार", "Do not type the full Aadhaar number in this Preview form.", "इस Preview फॉर्म में पूरा आधार नंबर न लिखें।", true),
    doc("hof-aadhaar", "Head of Family's Aadhaar", "परिवार के मुखिया का आधार", "HoF must meet UIDAI's relationship and age conditions.", "HoF को UIDAI की रिश्ते और आयु संबंधी शर्तें पूरी करनी होंगी।", true),
    doc("relationship-proof", "UIDAI-accepted Proof of Relationship", "UIDAI द्वारा स्वीकार्य संबंध प्रमाण", "Must contain the applicant's and HoF's names where required.", "जहाँ आवश्यक हो, आवेदक और HoF दोनों के नाम होने चाहिए।", true),
    doc("hof-consent", "HoF consent / authentication", "HoF की सहमति / प्रमाणीकरण", "HoF must complete the required consent/authentication step directly.", "HoF को आवश्यक सहमति/प्रमाणीकरण स्वयं पूरा करना होगा।", true)
  ],
  "aadhaar-co": [
    doc("applicant-aadhaar", "Applicant Aadhaar details", "आवेदक के आधार का विवरण", "Do not enter or upload a full Aadhaar number in this form.", "इस फॉर्म में पूरा आधार नंबर दर्ज या अपलोड न करें।", true),
    doc("hof-aadhaar", "Head of Family Aadhaar details", "परिवार के मुखिया के आधार का विवरण", "The HoF must meet UIDAI relationship and age eligibility rules.", "HoF को UIDAI के रिश्ते और आयु संबंधी पात्रता नियम पूरे करने होंगे।", true),
    doc("relationship-proof", "UIDAI-accepted Proof of Relationship, where required", "जहाँ आवश्यक हो UIDAI-स्वीकृत संबंध प्रमाण", "The document must support the declared applicant–HoF relationship.", "दस्तावेज़ घोषित आवेदक–HoF संबंध का समर्थन करे।", true),
    doc("hof-consent", "HoF consent / authentication", "HoF की सहमति / प्रमाणीकरण", "The HoF must complete the required consent/authentication directly.", "HoF को आवश्यक सहमति/प्रमाणीकरण स्वयं पूरा करना होगा।", true)
  ],
  "aadhaar-mobile": [doc("aadhaar", "Current Aadhaar", "मौजूदा आधार", "Do not enter the full Aadhaar number or OTP here.", "यहाँ पूरा आधार नंबर या OTP न लिखें।", true)],
  "aadhaar-email": [doc("aadhaar", "Current Aadhaar", "मौजूदा आधार", "Do not enter the full Aadhaar number or OTP here.", "यहाँ पूरा आधार नंबर या OTP न लिखें।", true)],
  "aadhaar-lost": [doc("identity-details", "Name as recorded in Aadhaar", "आधार में दर्ज नाम", "Registered mobile/email access may be needed; customer enters OTP directly.", "रजिस्टर्ड मोबाइल/ईमेल की पहुँच जरूरी हो सकती है; OTP ग्राहक स्वयं दर्ज करेगा।", true)],
  "aadhaar-download": [doc("registered-mobile", "Access to registered mobile for OTP", "OTP के लिए रजिस्टर्ड मोबाइल की पहुँच", "Customer enters OTP directly on the official UIDAI portal.", "ग्राहक आधिकारिक UIDAI पोर्टल पर OTP स्वयं दर्ज करेगा।", true)],
  "certificate-income": [
    doc("identity", "Applicant identity proof", "आवेदक का पहचान प्रमाण", "Choose one document from the current Bihar ServicePlus identity list.", "वर्तमान बिहार ServicePlus पहचान सूची में से एक दस्तावेज़ चुनें।", true),
    doc("passport", "Passport", "पासपोर्ट", "Bihar ServicePlus income-certificate identity list.", "बिहार ServicePlus आय प्रमाणपत्र पहचान सूची।"),
    doc("service-id", "Government / PSU service identity card", "सरकारी / PSU सेवा पहचान पत्र", "Bihar ServicePlus income-certificate identity list.", "बिहार ServicePlus आय प्रमाणपत्र पहचान सूची।"),
    doc("mgnrega", "MGNREGA job card", "मनरेगा जॉब कार्ड", "Bihar ServicePlus income-certificate identity list.", "बिहार ServicePlus आय प्रमाणपत्र पहचान सूची।"),
    doc("pensioner-id", "Pension document with photograph", "फोटो सहित पेंशन दस्तावेज़", "Bihar ServicePlus income-certificate identity list.", "बिहार ServicePlus आय प्रमाणपत्र पहचान सूची।"),
    doc("health-card", "Health insurance smart card under a government scheme", "सरकारी योजना का स्वास्थ्य बीमा स्मार्ट कार्ड", "Bihar ServicePlus income-certificate identity list.", "बिहार ServicePlus आय प्रमाणपत्र पहचान सूची।"),
    doc("voter-id", "Voter ID", "वोटर आईडी", "Bihar ServicePlus income-certificate identity list.", "बिहार ServicePlus आय प्रमाणपत्र पहचान सूची।"),
    doc("driving-licence", "Driving licence", "ड्राइविंग लाइसेंस", "Bihar ServicePlus income-certificate identity list.", "बिहार ServicePlus आय प्रमाणपत्र पहचान सूची।"),
    doc("aadhaar", "Aadhaar card", "आधार कार्ड", "Bihar ServicePlus income-certificate identity list; do not enter the full Aadhaar number here.", "बिहार ServicePlus आय प्रमाणपत्र पहचान सूची; यहाँ पूरा आधार नंबर न लिखें।"),
    doc("bank-passbook", "Bank / post-office passbook with photograph", "फोटो वाली बैंक / पोस्ट ऑफिस पासबुक", "Bihar ServicePlus income-certificate identity list.", "बिहार ServicePlus आय प्रमाणपत्र पहचान सूची।"),
    doc("pan-card", "PAN card", "PAN कार्ड", "Bihar ServicePlus income-certificate identity list.", "बिहार ServicePlus आय प्रमाणपत्र पहचान सूची।"),
    doc("self-affidavit", "Form-XVII self-affidavit", "Form-XVII स्व-शपथ-पत्र", "Listed in Bihar ServicePlus income-certificate enclosure checklist.", "बिहार ServicePlus की आय प्रमाणपत्र सूची में।"),
    doc("salary-pension", "Salary slip / pension slip", "वेतन पर्ची / पेंशन पर्ची", "Where applicable to the applicant's income source.", "आवेदक की आय के स्रोत के अनुसार।"),
    doc("itr", "Income-tax return", "आयकर रिटर्न", "Where available and relevant.", "जहाँ उपलब्ध और लागू हो।"),
    doc("previous-certificate", "Previous-level income certificate (SDO: CO certificate; DM: SDO certificate)", "पिछले स्तर का आय प्रमाणपत्र (SDO: CO प्रमाणपत्र; DM: SDO प्रमाणपत्र)", "Bihar ServicePlus higher-level forms ask for the certificate issued at the preceding level.", "बिहार ServicePlus के उच्च स्तर के फॉर्म में पिछले स्तर का प्रमाणपत्र माँगा गया है।", true),
    doc("other-income", "Other income supporting record", "आय का अन्य सहायक रिकॉर्ड", "Describe the exact record; authority may ask for additional evidence.", "रिकॉर्ड का सही नाम लिखें; अधिकारी अतिरिक्त प्रमाण माँग सकता है।")
  ],
  "certificate-caste": [
    doc("identity", "Applicant identity proof", "आवेदक का पहचान प्रमाण", "Select a document from the applicable Bihar ServicePlus list.", "बिहार ServicePlus की लागू सूची से दस्तावेज़ चुनें।", true),
    doc("form-ii", "Form-II self-affidavit", "Form-II स्व-शपथ-पत्र", "Listed in Bihar ServicePlus caste-certificate checklist.", "बिहार ServicePlus की जाति प्रमाणपत्र सूची में।"),
    doc("form-iii", "Form-III self-affidavit", "Form-III स्व-शपथ-पत्र", "Listed in Bihar ServicePlus caste-certificate checklist.", "बिहार ServicePlus की जाति प्रमाणपत्र सूची में।"),
    doc("form-v", "Form-V self-affidavit", "Form-V स्व-शपथ-पत्र", "Listed in Bihar ServicePlus caste-certificate checklist.", "बिहार ServicePlus की जाति प्रमाणपत्र सूची में।"),
    doc("khatiyan", "Ancestor's revenue record / Khatiyan", "पूर्वज का राजस्व रिकॉर्ड / खतियान", "Bihar ServicePlus lists revenue records as caste evidence.", "बिहार ServicePlus जाति प्रमाण के रूप में राजस्व रिकॉर्ड सूचीबद्ध करता है।"),
    doc("gift-deed", "Gift deed / land document / land-allotment record", "दानपत्र / भूमि दस्तावेज़ / भूमि आवंटन रिकॉर्ड", "Select the relevant record of the applicant's father/ancestor.", "आवेदक के पिता/पूर्वज का संबंधित रिकॉर्ड चुनें।"),
    doc("previous-certificate", "Previous-level caste certificate (for SDO / DM route)", "पिछले स्तर का जाति प्रमाणपत्र (SDO / DM के लिए)", "Higher-level applications may require the certificate from the preceding level.", "उच्च स्तर के आवेदन में पिछले स्तर का प्रमाणपत्र माँगा जा सकता है।", true),
    doc("field-verification", "Request for field verification if revenue records are unavailable", "राजस्व रिकॉर्ड न होने पर स्थल जाँच का अनुरोध", "Bihar ServicePlus form includes this route.", "बिहार ServicePlus फॉर्म में यह विकल्प है।")
  ],
  "certificate-residence": [
    doc("identity", "Applicant identity proof", "आवेदक का पहचान प्रमाण", "Select a currently accepted Bihar ServicePlus identity document.", "बिहार ServicePlus में वर्तमान में स्वीकार्य पहचान दस्तावेज़।", true),
    doc("form-xiv", "Form-XIV self-affidavit", "Form-XIV स्व-शपथ-पत्र", "Listed in Bihar ServicePlus residence-certificate checklist.", "बिहार ServicePlus की निवास प्रमाणपत्र सूची में।"),
    doc("ration-card", "Ration card", "राशन कार्ड", "Bihar ServicePlus residence evidence list.", "बिहार ServicePlus की निवास प्रमाण सूची में।"),
    doc("voter-id", "Voter ID", "वोटर आईडी", "Bihar ServicePlus residence evidence list.", "बिहार ServicePlus की निवास प्रमाण सूची में।"),
    doc("electricity", "Electricity bill", "बिजली बिल", "Bihar ServicePlus residence evidence list.", "बिहार ServicePlus की निवास प्रमाण सूची में।"),
    doc("phone-bill", "Telephone bill", "टेलीफोन बिल", "Bihar ServicePlus residence evidence list.", "बिहार ServicePlus की निवास प्रमाण सूची में।"),
    doc("previous-certificate", "Previous-level residence certificate (for SDO / DM route)", "पिछले स्तर का निवास प्रमाणपत्र (SDO / DM के लिए)", "Higher-level applications may require the certificate from the preceding level.", "उच्च स्तर के आवेदन में पिछले स्तर का प्रमाणपत्र माँगा जा सकता है।"),
    doc("land-record", "Khatiyan / gift deed / other land revenue record", "खतियान / दानपत्र / अन्य भूमि राजस्व रिकॉर्ड", "Select the applicant's or parent's/ancestor's relevant record as asked by the form.", "फॉर्म के अनुसार आवेदक या माता-पिता/पूर्वज का संबंधित रिकॉर्ड।")
  ],
  "certificate-correction": [
    doc("existing-certificate", "Existing certificate", "मौजूदा प्रमाणपत्र", "The issuing authority must correct its own record.", "मूल जारीकर्ता विभाग ही अपने रिकॉर्ड में सुधार करेगा।", true),
    doc("correct-proof", "Proof showing the correct detail", "सही विवरण दिखाने वाला प्रमाण", "Choose the source record that supports the exact requested correction.", "जिस मूल रिकॉर्ड से माँगा गया सुधार सिद्ध होता हो।", true),
    doc("application-copy", "Previous application / acknowledgement, if available", "पुराना आवेदन / पावती, यदि उपलब्ध हो", "Helps identify the issuing record.", "जारी रिकॉर्ड पहचानने में मदद करता है।")
  ],
  "voter-new": [
    doc("age-proof", "Age proof: birth certificate / Aadhaar / PAN / driving licence / Class X-XII certificate / passport", "आयु प्रमाण: जन्म प्रमाणपत्र / आधार / PAN / ड्राइविंग लाइसेंस / 10वीं-12वीं प्रमाणपत्र / पासपोर्ट", "Form 6 lists these age-proof options; self-attested copy.", "Form 6 में ये आयु प्रमाण विकल्प हैं; स्व-प्रमाणित प्रति।", true),
    doc("address-proof", "Ordinary residence proof (as listed in Form 6)", "सामान्य निवास का प्रमाण (Form 6 की सूची अनुसार)", "Use the applicant/parent/spouse document allowed by the form.", "फॉर्म के अनुसार आवेदक/माता-पिता/जीवनसाथी का अनुमत दस्तावेज़।", true),
    doc("photo", "Recent unsigned colour photograph (4.5 × 3.5 cm, white background)", "हाल की बिना हस्ताक्षर वाली रंगीन फोटो (4.5 × 3.5 सेमी, सफेद बैकग्राउंड)", "As specified in Form 6.", "Form 6 के अनुसार।", true)
  ],
  "voter-correction": [
    doc("epic", "Existing EPIC / Voter ID details", "मौजूदा EPIC / वोटर आईडी विवरण", "Form 8 is for an enrolled elector.", "Form 8 पहले से पंजीकृत मतदाता के लिए है।", true),
    doc("correction-proof", "Self-attested proof for each selected correction", "हर चुने गए सुधार का स्व-प्रमाणित प्रमाण", "Form 8 requires documentary proof supporting the claim.", "Form 8 में दावे के समर्थन में दस्तावेज़ आवश्यक है।", true),
    doc("address-proof", "Address proof for shifting / address correction", "पता बदलने / पता सुधार का प्रमाण", "Use one of the current Form 8 accepted documents.", "Form 8 की वर्तमान स्वीकार्य सूची में से एक।"),
    doc("photo", "Recent unsigned colour photograph (4.5 × 3.5 cm, white background)", "हाल की बिना हस्ताक्षर वाली रंगीन फोटो (4.5 × 3.5 सेमी, सफेद बैकग्राउंड)", "Required when the applicant requests a photo change.", "फोटो बदलने का अनुरोध होने पर।")
  ],
  "ration-new": [
    doc("family-details", "Details of all family members", "परिवार के सभी सदस्यों का विवरण", "Exact fields depend on the active Bihar PDS application route.", "वर्तमान बिहार PDS आवेदन माध्यम के अनुसार विवरण।", true),
    doc("identity", "Identity documents of family members", "परिवार के सदस्यों के पहचान दस्तावेज़", "Select documents requested by the live department form.", "वर्तमान विभागीय फॉर्म द्वारा माँगे गए दस्तावेज़ चुनें।", true),
    doc("address-proof", "Family address / residence proof", "परिवार के पते / निवास का प्रमाण", "Exact accepted list depends on the current Bihar PDS route.", "स्वीकार्य सूची वर्तमान बिहार PDS माध्यम पर निर्भर है।", true),
    doc("income-eligibility", "Income / eligibility record, if requested", "आय / पात्रता रिकॉर्ड, यदि माँगा जाए", "Do not assume this is required for every applicant.", "हर आवेदक के लिए इसे अनिवार्य न मानें।"),
    doc("photo", "Family / member photographs, if requested", "परिवार / सदस्य की फोटो, यदि माँगी जाए", "Only where the active portal asks for it.", "केवल जहाँ सक्रिय पोर्टल माँगे।")
  ],
  "ration-update": [
    doc("existing-ration", "Existing ration card", "मौजूदा राशन कार्ड", "Required to identify the current family record.", "मौजूदा परिवार रिकॉर्ड पहचानने के लिए।", true),
    doc("member-id", "Identity proof of affected member(s)", "प्रभावित सदस्य(ों) का पहचान प्रमाण", "For addition/correction, as required by the live PDS form.", "नाम जोड़ने/सुधार के लिए वर्तमान PDS फॉर्म अनुसार।"),
    doc("relationship", "Relationship / birth / marriage proof, where relevant", "संबंध / जन्म / विवाह प्रमाण, जहाँ लागू हो", "Depends on whether a member is added, removed or corrected.", "सदस्य जोड़ने, हटाने या सुधारने के अनुसार।"),
    doc("address-proof", "Address proof for address change", "पता बदलने का प्रमाण", "Only for address correction.", "केवल पता सुधार के लिए।"),
    doc("death-certificate", "Death certificate, if removing a deceased member", "मृत सदस्य हटाने पर मृत्यु प्रमाणपत्र", "Only where applicable.", "केवल जहाँ लागू हो।")
  ],
  "scheme-check": [
    doc("scheme-details", "Selected scheme name and applicant profile details", "चुनी गई योजना और आवेदक की प्रोफ़ाइल", "A scheme-specific checklist will be prepared after selecting the exact scheme.", "सटीक योजना चुनने के बाद अलग दस्तावेज़ सूची बनेगी।", true),
    doc("scheme-proof", "Scheme-specific proof documents", "योजना के अनुसार प्रमाण दस्तावेज़", "Do not upload or assume a universal document list.", "सभी योजनाओं के लिए एक जैसी सूची न मानें।")
  ],
  "online-form": [
    doc("form-notice", "Official form / notification / advertisement", "आधिकारिक फॉर्म / अधिसूचना / विज्ञापन", "Needed to identify the correct form and its current checklist.", "सही फॉर्म और उसकी वर्तमान सूची पहचानने के लिए।", true),
    doc("form-documents", "Documents listed in the selected official form", "चुने गए आधिकारिक फॉर्म में बताए दस्तावेज़", "The list is determined by the exact form, not a generic checklist.", "सूची सटीक फॉर्म से तय होगी, सामान्य सूची से नहीं।")
  ],
  "website-services": [
    doc("project-brief", "Website purpose, business/project description and page content", "वेबसाइट का उद्देश्य, व्यवसाय/प्रोजेक्ट विवरण और पेज सामग्री", "A written scope is needed before quoting.", "कोटेशन से पहले लिखित कार्य-सीमा चाहिए।"),
    doc("brand-assets", "Logo, brand colours, images and reference links, if available", "लोगो, ब्रांड रंग, फोटो और संदर्भ लिंक, यदि उपलब्ध हों", "Only upload assets you own or are authorised to use.", "केवल अपने या उपयोग की अनुमति वाले संसाधन दें।")
  ],
  "pdf-text-edit": [
    doc("source-pdf", "Original customer-owned PDF", "ग्राहक की मूल PDF", "Provide exact page number and exact replacement text; lawful corrections only.", "सटीक पेज और नया टेक्स्ट दें; केवल वैध सुधार।", true),
    doc("correction-instructions", "Written correction instructions / source proof", "लिखित सुधार निर्देश / मूल प्रमाण", "No falsification or misleading alteration of official, education or financial records.", "सरकारी, शैक्षणिक या वित्तीय रिकॉर्ड में भ्रामक बदलाव नहीं।", true)
  ],
  "pdf-compress": [doc("source-pdf", "PDF file", "PDF फ़ाइल", "Choose target size if the receiving portal specifies one.", "यदि पोर्टल ने सीमा दी है तो लक्ष्य साइज बताएँ।", true)],
  "pdf-merge": [doc("source-pdfs", "All PDF files to combine", "जोड़ने वाली सभी PDF फ़ाइलें", "Specify the desired order.", "पेज/फ़ाइल का क्रम बताएँ।", true)],
  "pdf-split": [doc("source-pdf", "Original PDF", "मूल PDF", "Specify page numbers or ranges.", "पेज नंबर या रेंज बताएँ।", true)],
  "pdf-jpg": [doc("source-images", "JPG / PNG / WebP images", "JPG / PNG / WebP फोटो", "Specify page size and image order.", "पेज साइज और फोटो का क्रम बताएँ।", true)],
  "pdf-word": [doc("source-pdf", "Original PDF", "मूल PDF", "Text extraction and layout accuracy depend on source quality.", "टेक्स्ट और लेआउट की सटीकता मूल फ़ाइल पर निर्भर है।", true)],
  "pdf-edit": [doc("source-pdf", "Customer-owned PDF", "ग्राहक की अपनी PDF", "Provide exact instructions for reorder, rotate, delete or annotate.", "पेज क्रम, घुमाने, हटाने या नोट जोड़ने के स्पष्ट निर्देश दें।", true)],
  "image-compress": [doc("source-image", "Original JPG / PNG / WebP image", "मूल JPG / PNG / WebP फोटो", "Specify target KB and dimensions, if any.", "लक्ष्य KB और आयाम बताएँ, यदि हों।", true)],
  "signature-resize": [doc("source-signature", "Clear signature image", "साफ हस्ताक्षर की फोटो", "Specify target KB and dimensions from the form/portal.", "फॉर्म/पोर्टल के अनुसार लक्ष्य KB और आयाम बताएँ।", true)],
  "scan-clean": [doc("source-scan", "Original scan / document photo", "मूल स्कैन / दस्तावेज़ की फोटो", "Only crop, align and improve readability; do not change facts.", "केवल क्रॉप, सीधा और स्पष्ट करें; तथ्य न बदलें।", true)],
  "typing-format": [doc("source-content", "Text / handwritten content / source file", "टेक्स्ट / हस्तलिखित सामग्री / मूल फ़ाइल", "Specify language, output format and page size.", "भाषा, आउटपुट फॉर्मेट और पेज साइज बताएँ।", true)],
  "aadhaar-pvc-assistance": [doc("uidai-access", "Access to official UIDAI portal and registered mobile", "आधिकारिक UIDAI पोर्टल और रजिस्टर्ड मोबाइल की पहुँच", "Customer must enter OTP and place the order themselves.", "ग्राहक OTP स्वयं दर्ज करेगा और ऑर्डर स्वयं करेगा।", true)],
  "bw-print": [doc("print-file", "PDF / document to print", "प्रिंट करने की PDF / दस्तावेज़", "Confirm page range, copies and paper.", "पेज रेंज, कॉपी और पेपर की पुष्टि करें।", true)],
  "colour-print": [doc("print-file", "PDF / image to print", "प्रिंट करने की PDF / फोटो", "Confirm page range, copies and paper type.", "पेज रेंज, कॉपी और पेपर की पुष्टि करें।", true)]
};

export function getServiceDocumentOptions(serviceId: string, selectedCorrections: string[] = [], quickTaskLabel = ''): ServiceDocumentOption[] {
  const route = quickTaskLabel.toLocaleLowerCase();
  if (serviceId === 'state-caste-certificate' && route.includes('uttar pradesh')) return [
    doc('identity', 'Applicant identity proof', 'आवेदक का पहचान प्रमाण', 'Use a currently accepted identity proof for the applicant.', 'आवेदक का वर्तमान में स्वीकार्य पहचान प्रमाण दें।', true),
    doc('self-declaration', 'Self-declaration form', 'स्व-घोषणा फॉर्म', 'Complete the declaration prescribed by UP e-District.', 'UP e-District द्वारा निर्धारित घोषणा भरें।', true),
    doc('local-body-caste-report', 'Ward Councillor / Gram Pradhan caste or residence report', 'वार्ड सभासद / ग्राम प्रधान की जाति या निवास रिपोर्ट', 'Attach the report required for the applicant’s category and locality.', 'आवेदक की श्रेणी और क्षेत्र के अनुसार आवश्यक रिपोर्ट लगाएँ।', true),
    doc('residence-proof', 'Residence certificate / ration card / accepted address proof', 'निवास प्रमाणपत्र / राशन कार्ड / स्वीकार्य पता प्रमाण', 'Use the current UP e-District checklist for the selected district.', 'चुने जिले की वर्तमान UP e-District सूची देखें।', true),
    doc('caste-evidence', 'Caste / family lineage supporting record', 'जाति / पारिवारिक वंशावली का सहायक रिकॉर्ड', 'Attach the record specifically accepted for the applicant’s category.', 'आवेदक की श्रेणी के लिए स्वीकार्य रिकॉर्ड लगाएँ।')
  ];
  if (serviceId === 'state-caste-certificate' && route.includes('chhattisgarh')) return [
    doc('identity', 'Applicant identity proof', 'आवेदक का पहचान प्रमाण', 'Aadhaar / Voter ID / ration card or another accepted ID.', 'आधार / वोटर आईडी / राशन कार्ड या अन्य स्वीकार्य पहचान प्रमाण।', true),
    doc('patwari-report', 'Patwari and Sarpanch / Parshad report', 'पटवारी और सरपंच / पार्षद की रिपोर्ट', 'As required by the district / category route.', 'जिला / श्रेणी के अनुसार आवश्यक।', true),
    doc('self-declaration', 'Self-declaration / affidavit', 'स्व-घोषणा / शपथपत्र', 'Complete the prescribed declaration.', 'निर्धारित घोषणा भरें।', true),
    doc('ancestral-records', 'Ancestral caste / revenue record (P-6, Jamabandi, Misal, B-1 or equivalent)', 'पूर्वजों का जाति / राजस्व रिकॉर्ड (P-6, जमाबंदी, मिसल, B-1 आदि)', 'Exact historical record depends on SC/ST/OBC category and local rules.', 'सटीक पुराना रिकॉर्ड SC/ST/OBC श्रेणी और स्थानीय नियमों पर निर्भर है।', true),
    doc('education-proof', 'Class 5 / 8 certificate or affidavit if not educated', 'कक्षा 5 / 8 का प्रमाणपत्र या अशिक्षित होने पर शपथपत्र', 'Provide where required by the district checklist.', 'जिला सूची में माँगे जाने पर दें।')
  ];
  if (serviceId === 'state-caste-certificate' && route.includes('jharkhand')) return [
    doc('identity', 'Applicant identity proof', 'आवेदक का पहचान प्रमाण', 'Current JharSewa accepted identity proof.', 'वर्तमान JharSewa द्वारा स्वीकार्य पहचान प्रमाण।', true),
    doc('citizenship-proof', 'Proof of Indian citizenship', 'भारतीय नागरिकता का प्रमाण', 'Attach the proof prescribed for the selected caste category.', 'चुनी जाति श्रेणी के लिए निर्धारित प्रमाण लगाएँ।', true),
    doc('residence-proof', 'Proof of ordinary and permanent residence', 'सामान्य और स्थायी निवास का प्रमाण', 'Use the current JharSewa service checklist.', 'वर्तमान JharSewa सेवा सूची देखें।', true),
    doc('caste-evidence', 'Caste / community proof', 'जाति / समुदाय का प्रमाण', 'Attach family or community evidence accepted by the Circle Officer.', 'अंचल अधिकारी द्वारा स्वीकार पारिवारिक / समुदाय प्रमाण लगाएँ।', true),
    doc('self-declaration', 'Self-declaration by applicant / parents for a minor', 'आवेदक / नाबालिग के माता-पिता की स्व-घोषणा', 'Use the prescribed declaration.', 'निर्धारित घोषणा दें।', true),
    doc('previous-certificate', 'Circle Officer certificate reference for SDO / DC level', 'SDO / DC स्तर के लिए अंचल अधिकारी प्रमाणपत्र संदर्भ', 'Required only for the higher issuing level.', 'केवल उच्च जारीकर्ता स्तर पर आवश्यक।')
  ];
  if (serviceId === 'state-residence-certificate' && route.includes('uttar pradesh')) return [
    doc('identity', 'Applicant identity proof', 'आवेदक का पहचान प्रमाण', 'Use current UP e-District accepted identity proof.', 'वर्तमान UP e-District पहचान प्रमाण दें।', true),
    doc('address-proof', 'Ration card / electricity bill / current address proof', 'राशन कार्ड / बिजली बिल / वर्तमान पता प्रमाण', 'The document should support the declared residence.', 'दस्तावेज़ घोषित निवास का समर्थन करे।', true),
    doc('voter-id', 'Voter ID proof', 'वोटर आईडी प्रमाण', 'Attach where available / required by the district route.', 'उपलब्ध हो या जिला मार्ग में माँगा जाए तो लगाएँ।'),
    doc('self-declaration', 'Self-declaration form', 'स्व-घोषणा फॉर्म', 'Complete the prescribed declaration.', 'निर्धारित घोषणा भरें।', true),
    doc('education-proof', 'Educational certificate', 'शैक्षणिक प्रमाणपत्र', 'Only where the current form asks for it.', 'केवल वर्तमान फॉर्म में माँगे जाने पर।')
  ];
  if (serviceId === 'state-residence-certificate' && route.includes('chhattisgarh')) return [
    doc('self-declaration', 'Affidavit / self-declaration', 'शपथपत्र / स्व-घोषणा', 'Use the prescribed Sewa Setu form.', 'निर्धारित सेवा सेतु फॉर्म दें।', true),
    doc('photo', 'Applicant photograph', 'आवेदक की फोटो', 'Recent photograph as required by the portal.', 'पोर्टल के अनुसार हाल की फोटो।', true),
    doc('residence-15-years', 'Proof of at least 15 years’ residence', 'कम-से-कम 15 वर्ष के निवास का प्रमाण', 'Examples include parent/guardian residence, voter ID, land/house records, birth record, ration card or electricity bill.', 'उदाहरण: माता-पिता का निवास, वोटर आईडी, भूमि/मकान रिकॉर्ड, जन्म रिकॉर्ड, राशन कार्ड या बिजली बिल।', true),
    doc('education-proof', 'School / educational certificate', 'स्कूल / शैक्षणिक प्रमाणपत्र', 'Provide the applicable school or education record.', 'लागू स्कूल या शिक्षा रिकॉर्ड दें।', true),
    doc('local-body-report', 'Ward / Sarpanch / local representative certificate', 'वार्ड / सरपंच / स्थानीय प्रतिनिधि प्रमाणपत्र', 'Attach where the official route requires it.', 'आधिकारिक मार्ग में माँगे जाने पर लगाएँ।')
  ];
  if (serviceId === 'state-residence-certificate' && route.includes('jharkhand')) return [
    doc('residence-proof', 'Residential proof', 'निवास प्रमाण', 'Current JharSewa accepted residential proof.', 'वर्तमान JharSewa द्वारा स्वीकार्य निवास प्रमाण।', true),
    doc('self-declaration', 'Self-declaration by applicant / parents for a minor', 'आवेदक / नाबालिग के माता-पिता की स्व-घोषणा', 'Use the prescribed declaration.', 'निर्धारित घोषणा दें।', true),
    doc('letter-of-pledge', 'Letter of pledge', 'प्रतिज्ञा पत्र', 'Use the JharSewa prescribed format.', 'JharSewa का निर्धारित प्रारूप दें।', true),
    doc('local-resident-evidence', 'Documents supporting the local-resident claim', 'स्थानीय निवासी दावे के समर्थन में दस्तावेज़', 'Attach the evidence relevant to the applicant’s claim.', 'आवेदक के दावे से संबंधित प्रमाण लगाएँ।', true)
  ];
  if (serviceId === 'state-income-certificate' && route.includes('uttar pradesh')) return [
    doc('identity', 'Applicant identity proof', 'आवेदक का पहचान प्रमाण', 'Use current UP e-District accepted identity proof.', 'वर्तमान UP e-District पहचान प्रमाण दें।', true),
    doc('address-proof', 'Residence proof', 'निवास प्रमाण', 'Use the accepted document for the applicant’s address.', 'आवेदक के पते का स्वीकार्य दस्तावेज़ दें।', true),
    doc('self-declaration', 'Self-certified declaration', 'स्व-प्रमाणित घोषणा', 'Complete the current e-District declaration.', 'वर्तमान e-District घोषणा भरें।', true),
    doc('income-proof', 'Salary slip / pension / other income evidence', 'वेतन पर्ची / पेंशन / अन्य आय प्रमाण', 'Provide income evidence for the actual source, if applicable.', 'वास्तविक आय स्रोत का प्रमाण दें।')
  ];
  if (serviceId === 'state-income-certificate' && route.includes('chhattisgarh')) return [
    doc('income-affidavit', 'Income-related affidavit', 'आय संबंधी शपथपत्र', 'Use the current Sewa Setu declaration.', 'वर्तमान सेवा सेतु घोषणा दें।', true),
    doc('income-proof', 'Salary slip / Form 16 / agricultural or other income evidence', 'वेतन पर्ची / Form 16 / कृषि या अन्य आय प्रमाण', 'Choose the evidence for the applicant’s actual income source.', 'आवेदक के वास्तविक आय स्रोत का प्रमाण दें।', true),
    doc('local-income-report', 'Patwari / Sarpanch / Councillor income report', 'पटवारी / सरपंच / पार्षद की आय रिपोर्ट', 'Attach where the selected Sewa Setu route asks for it.', 'चुने सेवा सेतु मार्ग में माँगे जाने पर लगाएँ।', true),
    doc('ration-card', 'Ration card / family record', 'राशन कार्ड / परिवार रिकॉर्ड', 'Attach where required by the district form.', 'जिला फॉर्म में माँगे जाने पर लगाएँ।')
  ];
  if (serviceId === 'state-income-certificate' && route.includes('jharkhand')) return [
    doc('salary-slip', 'Salary slip', 'वेतन पर्ची', 'Original / scan as specified by JharSewa.', 'JharSewa के अनुसार मूल / स्कैन।'),
    doc('income-affidavit', 'Income-related affidavit', 'आय संबंधी शपथपत्र', 'Required for the income certificate route.', 'आय प्रमाणपत्र मार्ग के लिए आवश्यक।', true),
    doc('parent-affidavit', 'Affidavit from parent', 'माता-पिता का शपथपत्र', 'Attach where applicable to the applicant.', 'आवेदक पर लागू होने पर लगाएँ।'),
    doc('previous-income-certificate', 'Previous income certificate', 'पिछला आय प्रमाणपत्र', 'Attach if requested by the current service form.', 'वर्तमान सेवा फॉर्म में माँगे जाने पर लगाएँ।'),
    doc('tatkal-proof', 'Justified document for Tatkal', 'तत्काल आवेदन का औचित्य दस्तावेज़', 'Only for Tatkal applications.', 'केवल तत्काल आवेदन के लिए।')
  ];
  if (serviceId === 'state-ration-card' && route.includes('west bengal')) return [
    doc('family-aadhaar', 'Aadhaar copy of every applicant / family member', 'हर आवेदक / परिवार सदस्य का आधार', 'Except a child below 5 years who does not have Aadhaar.', '5 वर्ष से कम बच्चे के पास आधार न हो तो अपवाद।', true),
    doc('address-proof', 'Family address / residence details', 'परिवार के पते / निवास का विवरण', 'Enter the address and locality details matching the current WB Food & Supplies form.', 'वर्तमान WB खाद्य विभाग फॉर्म के अनुसार पता भरें।', true),
    doc('child-birth-certificate', 'Birth certificate for a child below 5 without Aadhaar', '5 वर्ष से कम आधार-विहीन बच्चे का जन्म प्रमाणपत्र', 'Attach only where applicable.', 'केवल लागू होने पर।'),
    doc('existing-drc', 'Existing family member Aadhaar and Digital Ration Card (DRC)', 'परिवार के मौजूदा सदस्य का आधार और डिजिटल राशन कार्ड', 'Required when joining an existing family.', 'मौजूदा परिवार में जुड़ने पर आवश्यक।'),
    doc('death-certificate', 'Death certificate', 'मृत्यु प्रमाणपत्र', 'Required only when surrender is due to death.', 'केवल मृत्यु के कारण समर्पण पर आवश्यक।')
  ];
  if (serviceId === 'state-ration-card' && route.includes('rajasthan')) return [
    doc('family-details', 'Applicant and all family-member details', 'आवेदक और परिवार के सभी सदस्यों का विवरण', 'Keep names, relations, date of birth and identity details ready.', 'नाम, संबंध, जन्मतिथि और पहचान विवरण तैयार रखें।', true),
    doc('address-proof', 'Present and permanent address details / residence proof', 'वर्तमान और स्थायी पता / निवास प्रमाण', 'District, block/municipality, panchayat/village and PIN details.', 'जिला, ब्लॉक/नगरपालिका, पंचायत/गाँव और PIN विवरण।', true),
    doc('voter-id', 'Voter ID number / identity proof', 'वोटर आईडी नंबर / पहचान प्रमाण', 'Provide where the current e-Mitra form asks for it.', 'वर्तमान ई-मित्र फॉर्म में माँगे जाने पर दें।'),
    doc('jan-aadhaar', 'Jan Aadhaar / family mapping details', 'जन आधार / परिवार मैपिंग विवरण', 'Use the official Rajasthan portal where required.', 'जहाँ आवश्यक हो आधिकारिक राजस्थान पोर्टल पर दें।'),
    doc('income-eligibility', 'Family income and eligibility / exclusion details', 'परिवार की आय और पात्रता / अपवर्जन विवरण', 'Answer the official eligibility questions accurately.', 'आधिकारिक पात्रता प्रश्नों के सही उत्तर दें।'),
    doc('head-photo-signature', 'Head of family photograph and signature', 'परिवार के मुखिया की फोटो और हस्ताक्षर', 'Use the current portal format and upload limit.', 'वर्तमान पोर्टल प्रारूप और अपलोड सीमा के अनुसार दें。')
  ];
  const all = SERVICE_DOCUMENTS[serviceId] || [
    doc("service-instructions", "Service-specific instructions / supporting documents", "सेवा के निर्देश / सहायक दस्तावेज़", "The exact checklist must be confirmed against the selected official route.", "सटीक सूची चुने गए आधिकारिक माध्यम से सत्यापित होगी।")
  ];
  if (!selectedCorrections.length) return all;
  const selected = new Set(selectedCorrections);
  if (serviceId === "pan-photo-signature") {
    return all.filter((item) => ["existing-pan", "aadhaar", "change-proof"].includes(item.id) ||
      (selected.has("photo") && item.id === "photo") || (selected.has("signature") && item.id === "signature"));
  }
  if (serviceId === "pan-correction") {
    const always = new Set(["existing-pan", "aadhaar"]);
    const relevant = new Set<string>();
    if (selected.has("name")) ["gazette", "passport", "voter-id", "driving-licence", "government-id", "other-proof"].forEach((x) => relevant.add(x));
    if (selected.has("father-name")) ["father-proof", "birth-certificate", "school-certificate", "other-proof"].forEach((x) => relevant.add(x));
    if (selected.has("mother-name")) ["mother-proof", "birth-certificate", "school-certificate", "other-proof"].forEach((x) => relevant.add(x));
    if (selected.has("parent-print")) ["father-proof", "mother-proof", "birth-certificate", "school-certificate", "other-proof"].forEach((x) => relevant.add(x));
    if (selected.has("passport-number")) ["passport", "other-proof"].forEach((x) => relevant.add(x));
    if (selected.has("taxpayer-id")) ["other-proof"].forEach((x) => relevant.add(x));
    if (selected.has("landline")) ["address-proof", "other-proof"].forEach((x) => relevant.add(x));
    if (selected.has("date-of-birth")) ["birth-certificate", "school-certificate", "passport", "driving-licence", "pension-order", "marriage-certificate", "magistrate-affidavit", "other-proof"].forEach((x) => relevant.add(x));
    if (selected.has("address")) ["passport", "voter-id", "driving-licence", "residence-certificate", "electricity", "water-bill", "phone-bill", "gas-bill", "bank-statement", "post-office", "property-record", "accommodation-letter", "other-proof"].forEach((x) => relevant.add(x));
    if (selected.has("gender") || selected.has("other")) ["government-id", "other-proof"].forEach((x) => relevant.add(x));
    return all.filter((item) => always.has(item.id) || relevant.has(item.id));
  }
  if (serviceId === "voter-correction") {
    const relevant = new Set(["epic"]);
    if (selected.has("address")) relevant.add("address-proof");
    if (selected.has("photo")) relevant.add("photo");
    if (Array.from(selected).some((x) => x !== "address" && x !== "photo")) relevant.add("correction-proof");
    return all.filter((item) => relevant.has(item.id));
  }
  if (serviceId === "ration-update") {
    const relevant = new Set(["existing-ration"]);
    if (selected.has("add-member") || selected.has("member-correction")) ["member-id", "relationship"].forEach((x) => relevant.add(x));
    if (selected.has("remove-member")) ["relationship", "death-certificate"].forEach((x) => relevant.add(x));
    if (selected.has("address")) relevant.add("address-proof");
    if (selected.has("other")) ["member-id", "relationship", "address-proof"].forEach((x) => relevant.add(x));
    return all.filter((item) => relevant.has(item.id));
  }
  if (serviceId === "certificate-correction") {
    return all;
  }
  return all;
}

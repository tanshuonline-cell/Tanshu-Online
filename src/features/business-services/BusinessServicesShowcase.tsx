import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Code2, Palette, Smartphone, MonitorSmartphone, Layers3, X, MessageCircle, Sparkles, ExternalLink, Video, Gamepad2, Headphones, FileText, Calculator, Wrench, ShoppingBag, Plane, Users, Utensils, GraduationCap, HeartPulse, CalendarCheck, Home, Bot, MessageSquare, ListTodo, CloudSun, Lightbulb } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSiteMedia } from '../../context/SiteMediaContext';
import { IndustryWebsiteDemoPage } from './IndustryWebsiteDemoPage';
import { MobileApplicationDemoPage } from './MobileApplicationDemoPage';
import { WebApplicationDemoPage } from './WebApplicationDemoPage';
import { CustomSoftwareStudioPage } from './CreativeMediaSoftwareShowcase';
import { GraphicDesignStudioPage } from './GraphicDesignStudioPage';
import { VideoEditingServices } from './GraphicDesignStudioPage';

type ServiceId = 'website' | 'mobile' | 'webapp' | 'software' | 'design';
type DemoKind = 'landing' | 'business' | 'professional' | 'ecommerce';
type Service = {
  id: ServiceId; title: string; hiTitle: string; eyebrow: string; hiEyebrow: string;
  description: string; hiDescription: string; image: string; icon: React.ReactNode;
  summary: string; hiSummary: string; features: string[]; hiFeatures: string[];
  starting: string; hiStarting: string;
};

const services: Service[] = [
  { id:'website',title:'Website Design & Development',hiTitle:'वेबसाइट डिजाइन और डेवलपमेंट',eyebrow:'YOUR BUSINESS, ONLINE',hiEyebrow:'आपका बिज़नेस, ऑनलाइन',description:'Professional, mobile-friendly websites that help customers understand your business and contact you with confidence.',hiDescription:'प्रोफेशनल और मोबाइल-फ्रेंडली वेबसाइट, जिससे ग्राहक आपके बिज़नेस को समझें और आसानी से संपर्क कर सकें।',image:'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=1200&q=85',icon:<MonitorSmartphone size={22}/>,summary:'From a focused landing page to a complete business or e-commerce website, designed around your brand and goals.',hiSummary:'एक शानदार लैंडिंग पेज से लेकर पूरी बिज़नेस या ई-कॉमर्स वेबसाइट तक — आपके ब्रांड और लक्ष्य के अनुसार।',features:['Responsive design for mobile, tablet and desktop','Business pages, services, gallery and contact details','WhatsApp enquiry and lead-generation links','SEO-ready structure and performance-conscious build','Optional product catalogue, blog or online store'],hiFeatures:['मोबाइल, टैबलेट और डेस्कटॉप के लिए responsive डिजाइन','बिज़नेस, सेवाएँ, गैलरी और संपर्क पेज','WhatsApp पूछताछ और ग्राहक संपर्क लिंक','SEO-ready संरचना और बेहतर परफॉर्मेंस','वैकल्पिक प्रोडक्ट कैटलॉग, ब्लॉग या ऑनलाइन स्टोर'],starting:'Packages from ₹1,999',hiStarting:'पैकेज ₹1,999 से'},
  { id:'mobile',title:'Mobile Application Development',hiTitle:'मोबाइल ऐप डेवलपमेंट',eyebrow:'IDEA TO APP',hiEyebrow:'आइडिया से ऐप तक',description:'Android-first mobile experiences for customer apps, service businesses, booking flows and internal teams.',hiDescription:'कस्टमर ऐप, सर्विस बिज़नेस, बुकिंग फ्लो और टीम के काम के लिए Android-first मोबाइल ऐप।',image:'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=1200&q=85',icon:<Smartphone size={22}/>,summary:'Plan and build a mobile app around the real tasks your customers or staff need to complete.',hiSummary:'आपके ग्राहक या स्टाफ जिन कामों के लिए ऐप इस्तेमाल करेंगे, उसी के अनुसार ऐप की योजना और निर्माण।',features:['Android app planning and UI/UX','Customer login and profile flows','Service catalogue, forms and notifications','API and database integration where required','Testing, release preparation and handover'],hiFeatures:['Android ऐप की योजना और UI/UX','कस्टमर लॉगिन और प्रोफाइल','सेवा सूची, फॉर्म और नोटिफिकेशन','ज़रूरत के अनुसार API और डेटाबेस इंटीग्रेशन','टेस्टिंग, रिलीज़ तैयारी और हैंडओवर'],starting:'Packages from ₹9,999',hiStarting:'पैकेज ₹9,999 से'},
  { id:'webapp',title:'Web Application Development',hiTitle:'वेब एप्लिकेशन डेवलपमेंट',eyebrow:'SMART WORKFLOWS',hiEyebrow:'स्मार्ट वर्कफ़्लो',description:'Interactive browser-based platforms, customer portals, dashboards and workflow tools built for your process.',hiDescription:'आपकी प्रक्रिया के अनुसार इंटरैक्टिव वेब प्लेटफॉर्म, कस्टमर पोर्टल, डैशबोर्ड और वर्कफ़्लो टूल।',image:'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=1200&q=85',icon:<Code2 size={22}/>,summary:'Turn manual or spreadsheet-based processes into a structured online workspace.',hiSummary:'मैनुअल या स्प्रेडशीट वाले काम को एक व्यवस्थित ऑनलाइन वर्कस्पेस में बदलें।',features:['Role-based dashboards and user accounts','Forms, records, search and status tracking','Admin panels and reporting views','Secure API and database integration','Responsive interface for teams and customers'],hiFeatures:['अलग-अलग भूमिकाओं के डैशबोर्ड और यूज़र अकाउंट','फॉर्म, रिकॉर्ड, सर्च और स्टेटस ट्रैकिंग','एडमिन पैनल और रिपोर्टिंग','सुरक्षित API और डेटाबेस इंटीग्रेशन','टीम और ग्राहकों के लिए responsive इंटरफेस'],starting:'Packages from ₹14,999',hiStarting:'पैकेज ₹14,999 से'},
  { id:'software',title:'Custom Software Development',hiTitle:'कस्टम सॉफ्टवेयर डेवलपमेंट',eyebrow:'BUILT AROUND YOUR WORK',hiEyebrow:'आपके काम के अनुसार',description:'Purpose-built software for operations, records, inventory, billing, staff workflows and business automation.',hiDescription:'ऑपरेशन, रिकॉर्ड, इन्वेंटरी, बिलिंग, स्टाफ वर्कफ़्लो और बिज़नेस ऑटोमेशन के लिए विशेष सॉफ्टवेयर।',image:'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=85',icon:<Layers3 size={22}/>,summary:'A tailored solution when off-the-shelf tools do not match how your organisation works.',hiSummary:'जब सामान्य सॉफ्टवेयर आपके संगठन के काम के तरीके से मेल न खाए, तब आपके लिए बनाया गया समाधान।',features:['Requirement mapping and workflow planning','Custom modules, roles and permissions','Data management and export tools','Integration with existing services where possible','Documentation, testing and handover'],hiFeatures:['ज़रूरतों और वर्कफ़्लो की योजना','कस्टम मॉड्यूल, रोल और परमिशन','डेटा मैनेजमेंट और एक्सपोर्ट टूल','संभव होने पर मौजूदा सेवाओं से इंटीग्रेशन','डॉक्यूमेंटेशन, टेस्टिंग और हैंडओवर'],starting:'Packages from ₹19,999',hiStarting:'पैकेज ₹19,999 से'},
  { id:'design',title:'Graphic & Creative Design',hiTitle:'ग्राफिक और क्रिएटिव डिजाइन',eyebrow:'MAKE YOUR BRAND MEMORABLE',hiEyebrow:'अपने ब्रांड को खास पहचान दें',description:'Cohesive visual identity and marketing creatives for digital campaigns, print and everyday business use.',hiDescription:'डिजिटल कैंपेन, प्रिंट और रोज़मर्रा के बिज़नेस उपयोग के लिए एक जैसी ब्रांड पहचान और क्रिएटिव डिजाइन।',image:'https://images.unsplash.com/photo-1545235617-9465d2a55698?w=1200&q=85',icon:<Palette size={22}/>,summary:'Create a consistent visual language across your logo, social posts, brochures and promotional materials.',hiSummary:'लोगो, सोशल पोस्ट, ब्रोशर और प्रमोशनल सामग्री में एक जैसी विज़ुअल पहचान तैयार करें।',features:['Logo and brand identity concepts','Social media posts and campaign sets','Posters, banners and brochures','Business cards and print-ready layouts','Consistent colours, typography and design system'],hiFeatures:['लोगो और ब्रांड पहचान के कॉन्सेप्ट','सोशल मीडिया पोस्ट और कैंपेन सेट','पोस्टर, बैनर और ब्रोशर','बिज़नेस कार्ड और प्रिंट-रेडी लेआउट','एक जैसे रंग, टाइपोग्राफी और डिजाइन सिस्टम'],starting:'Packages from ₹499',hiStarting:'पैकेज ₹499 से'}
];

export type AppIdea = { id:string; title:string; hiTitle:string; description:string; hiDescription:string; posterUrl?:string; imageUrl?:string; hindiTitle?:string; hindiDescription?:string; enabled?:boolean; icon:React.ReactNode; examples:string[]; hiExamples:string[] };
export const defaultAppIdeas: AppIdea[] = [
  { id:'gaming-app', title:'Gaming App & Game Development', hiTitle:'गेमिंग ऐप और गेम डेवलपमेंट', description:'Casual games, quiz games, multiplayer concepts, scoreboards and player profiles.', hiDescription:'कैजुअल गेम, क्विज गेम, मल्टीप्लेयर कॉन्सेप्ट, स्कोरबोर्ड और प्लेयर प्रोफाइल।', icon:<Gamepad2 size={22}/>, examples:['2D / 3D game concepts','Quiz, puzzle and arcade games','Player profiles and leaderboards'], hiExamples:['2D / 3D गेम कॉन्सेप्ट','क्विज, पज़ल और आर्केड गेम','प्लेयर प्रोफाइल और लीडरबोर्ड'], posterUrl:'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=900&q=82' },
  { id:'audio-streaming-app', title:'Audio Streaming App', hiTitle:'ऑडियो स्ट्रीमिंग ऐप', description:'Build an original audio platform for stories, podcasts, lessons and creator channels.', hiDescription:'कहानियों, पॉडकास्ट, लेसन और क्रिएटर चैनलों के लिए अपना ऑडियो प्लेटफॉर्म।', icon:<Headphones size={22}/>, examples:['Audio library and categories','Creator uploads and subscriptions','Player, playlists and listening history'], hiExamples:['ऑडियो लाइब्रेरी और कैटेगरी','क्रिएटर अपलोड और सब्सक्रिप्शन','प्लेयर, प्लेलिस्ट और सुनने का इतिहास'], posterUrl:'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=900&q=82' },
  { id:'invoice-app', title:'Invoice, Billing & GST App', hiTitle:'इनवॉइस, बिलिंग और GST ऐप', description:'Create invoices, quotations, customer records and business reports.', hiDescription:'इनवॉइस, कोटेशन, ग्राहक रिकॉर्ड और बिज़नेस रिपोर्ट तैयार करें।', icon:<FileText size={22}/>, examples:['Invoice and quotation maker','Customer and item catalogue','PDF export and payment status'], hiExamples:['इनवॉइस और कोटेशन मेकर','ग्राहक और सामान कैटलॉग','PDF एक्सपोर्ट और पेमेंट स्टेटस'], posterUrl:'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=900&q=82' },
  { id:'resume-builder-app', title:'Resume & CV Builder App', hiTitle:'रिज्यूमे और CV बनाने वाला ऐप', description:'Help users create, format and download professional resumes.', hiDescription:'यूज़र्स के लिए प्रोफेशनल रिज्यूमे बनाना, फॉर्मेट करना और डाउनलोड करना।', icon:<FileText size={22}/>, examples:['Resume templates and sections','Hindi / English profile details','PDF download and edit later'], hiExamples:['रिज्यूमे टेम्पलेट और सेक्शन','हिंदी / English प्रोफाइल विवरण','PDF डाउनलोड और बाद में एडिट'], posterUrl:'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=900&q=82' },
  { id:'calculator-app', title:'Calculator & Smart Utility Apps', hiTitle:'कैलकुलेटर और स्मार्ट यूटिलिटी ऐप', description:'Purpose-built calculators and everyday utility tools for specific audiences.', hiDescription:'अलग-अलग उपयोगकर्ताओं के लिए खास कैलकुलेटर और रोज़मर्रा के यूटिलिटी टूल।', icon:<Calculator size={22}/>, examples:['Business, EMI and percentage calculators','Unit, date and measurement converters','Custom tools for a niche workflow'], hiExamples:['बिज़नेस, EMI और प्रतिशत कैलकुलेटर','यूनिट, तारीख और माप कन्वर्टर','किसी खास काम के लिए कस्टम टूल'], posterUrl:'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=900&q=82' },
  { id:'food-delivery-app', title:'Food Delivery & Restaurant App', hiTitle:'फूड डिलीवरी और रेस्टोरेंट ऐप', description:'Ordering and restaurant-management experiences for a food business.', hiDescription:'फूड बिज़नेस के लिए ऑनलाइन ऑर्डर और रेस्टोरेंट मैनेजमेंट सिस्टम।', icon:<Utensils size={22}/>, examples:['Menu, cart and order management','Restaurant and delivery dashboards','Order status and notifications'], hiExamples:['मेन्यू, कार्ट और ऑर्डर मैनेजमेंट','रेस्टोरेंट और डिलीवरी डैशबोर्ड','ऑर्डर स्टेटस और नोटिफिकेशन'], posterUrl:'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900&q=82' },
  { id:'travel-booking-app', title:'Travel & Booking App', hiTitle:'ट्रैवल और बुकिंग ऐप', description:'Plan a travel, tour, hotel or local booking platform around your business model.', hiDescription:'अपने बिज़नेस के अनुसार ट्रैवल, टूर, होटल या लोकल बुकिंग प्लेटफॉर्म।', icon:<Plane size={22}/>, examples:['Tour packages and enquiry forms','Hotel / activity booking workflows','Booking calendar and admin panel'], hiExamples:['टूर पैकेज और पूछताछ फॉर्म','होटल / एक्टिविटी बुकिंग प्रक्रिया','बुकिंग कैलेंडर और एडमिन पैनल'], posterUrl:'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900&q=82' },
  { id:'fashion-store-app', title:'Fashion & Clothing Store App', hiTitle:'फैशन और कपड़ों का स्टोर ऐप', description:'Launch a branded shopping app or online store for clothing and accessories.', hiDescription:'कपड़ों और एक्सेसरीज़ के लिए अपना ब्रांडेड शॉपिंग ऐप या ऑनलाइन स्टोर।', icon:<ShoppingBag size={22}/>, examples:['Product catalogue and size variants','Cart, orders and customer accounts','Offers and inventory tools'], hiExamples:['प्रोडक्ट कैटलॉग और साइज़ विकल्प','कार्ट, ऑर्डर और ग्राहक अकाउंट','ऑफर और इन्वेंटरी टूल'], posterUrl:'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=82' },
  { id:'grocery-app', title:'Grocery & Local Store App', hiTitle:'किराना और लोकल स्टोर ऐप', description:'Take local orders, manage products and coordinate fulfilment.', hiDescription:'लोकल ऑर्डर लें, प्रोडक्ट मैनेज करें और डिलीवरी का समन्वय करें।', icon:<ShoppingBag size={22}/>, examples:['Product list and repeat orders','Delivery slots and order tracking','Stock and store dashboard'], hiExamples:['प्रोडक्ट लिस्ट और दोबारा ऑर्डर','डिलीवरी स्लॉट और ऑर्डर ट्रैकिंग','स्टॉक और स्टोर डैशबोर्ड'], posterUrl:'https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&q=82' },
  { id:'social-community-app', title:'Social & Community App', hiTitle:'सोशल और कम्युनिटी ऐप', description:'Create a focused community for members, creators, learners or local groups.', hiDescription:'मेंबर्स, क्रिएटर्स, सीखने वालों या स्थानीय समूहों के लिए अपना कम्युनिटी प्लेटफॉर्म।', icon:<Users size={22}/>, examples:['Profiles, posts and reactions','Groups and moderation tools','Notifications and member controls'], hiExamples:['प्रोफाइल, पोस्ट और रिएक्शन','ग्रुप और मॉडरेशन टूल','नोटिफिकेशन और मेंबर कंट्रोल'], posterUrl:'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900&q=82' },
  { id:'chat-messaging-app', title:'Chat & Messaging App', hiTitle:'चैट और मैसेजिंग ऐप', description:'Build a private or business-focused messaging experience with suitable safeguards.', hiDescription:'उपयुक्त सुरक्षा सुविधाओं के साथ निजी या बिज़नेस मैसेजिंग ऐप।', icon:<MessageSquare size={22}/>, examples:['One-to-one and group chat','Media sharing and notifications','Admin, reporting and privacy controls'], hiExamples:['वन-टू-वन और ग्रुप चैट','मीडिया शेयरिंग और नोटिफिकेशन','एडमिन, रिपोर्टिंग और प्राइवेसी कंट्रोल'], posterUrl:'https://images.unsplash.com/photo-1577563908411-5077b6dc7624?w=900&q=82' },
  { id:'education-lms-app', title:'Education, Course & LMS App', hiTitle:'एजुकेशन, कोर्स और LMS ऐप', description:'Deliver lessons, courses, quizzes and learner progress in one place.', hiDescription:'लेसन, कोर्स, क्विज और सीखने की प्रगति को एक ही जगह उपलब्ध कराएँ।', icon:<GraduationCap size={22}/>, examples:['Video lessons and course modules','Quizzes and learner progress','Instructor and admin dashboard'], hiExamples:['वीडियो लेसन और कोर्स मॉड्यूल','क्विज और सीखने की प्रगति','इंस्ट्रक्टर और एडमिन डैशबोर्ड'], posterUrl:'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=900&q=82' },
  { id:'health-fitness-app', title:'Health & Fitness App', hiTitle:'हेल्थ और फिटनेस ऐप', description:'Build wellness, workout, habit or appointment tools with appropriate privacy safeguards.', hiDescription:'उचित प्राइवेसी सुरक्षा के साथ वेलनेस, वर्कआउट, आदत या अपॉइंटमेंट टूल।', icon:<HeartPulse size={22}/>, examples:['Workout and habit tracking','Appointment and reminder flows','Progress dashboards'], hiExamples:['वर्कआउट और आदत ट्रैकिंग','अपॉइंटमेंट और रिमाइंडर','प्रोग्रेस डैशबोर्ड'], posterUrl:'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=900&q=82' },
  { id:'appointment-booking-app', title:'Salon, Clinic & Appointment App', hiTitle:'सैलून, क्लिनिक और अपॉइंटमेंट ऐप', description:'Let customers discover services, choose slots and manage appointments.', hiDescription:'ग्राहक सर्विस देखें, समय चुनें और अपने अपॉइंटमेंट मैनेज करें।', icon:<CalendarCheck size={22}/>, examples:['Service menu and slot booking','Staff calendars and reminders','Customer history and admin tools'], hiExamples:['सर्विस मेन्यू और स्लॉट बुकिंग','स्टाफ कैलेंडर और रिमाइंडर','ग्राहक इतिहास और एडमिन टूल'], posterUrl:'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=900&q=82' },
  { id:'real-estate-app', title:'Real Estate & Property App', hiTitle:'रियल एस्टेट और प्रॉपर्टी ऐप', description:'List properties, capture leads and organise enquiries for agents or builders.', hiDescription:'एजेंट या बिल्डर के लिए प्रॉपर्टी लिस्ट करें, लीड लें और पूछताछ व्यवस्थित करें।', icon:<Home size={22}/>, examples:['Property listings and filters','Lead forms and agent profiles','Saved properties and enquiry tracking'], hiExamples:['प्रॉपर्टी लिस्टिंग और फ़िल्टर','लीड फॉर्म और एजेंट प्रोफाइल','सेव प्रॉपर्टी और पूछताछ ट्रैकिंग'], posterUrl:'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=900&q=82' },
  { id:'event-ticket-app', title:'Event & Ticket Booking App', hiTitle:'इवेंट और टिकट बुकिंग ऐप', description:'Manage event discovery, registrations, passes and organiser workflows.', hiDescription:'इवेंट खोज, रजिस्ट्रेशन, पास और आयोजक के काम मैनेज करें।', icon:<CalendarCheck size={22}/>, examples:['Event pages and registration','Ticket / pass generation','Attendee list and check-in tools'], hiExamples:['इवेंट पेज और रजिस्ट्रेशन','टिकट / पास जनरेशन','अटेंडी लिस्ट और चेक-इन टूल'], posterUrl:'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900&q=82' },
  { id:'task-notes-app', title:'Task, Notes & Productivity App', hiTitle:'टास्क, नोट्स और प्रोडक्टिविटी ऐप', description:'Organise tasks, notes, reminders and simple team workflows.', hiDescription:'टास्क, नोट्स, रिमाइंडर और टीम के आसान वर्कफ़्लो व्यवस्थित करें।', posterUrl:'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900&q=82', icon:<ListTodo size={22}/>, examples:['To-do lists and reminders','Notes, folders and search','Team assignments and status'], hiExamples:['टू-डू लिस्ट और रिमाइंडर','नोट्स, फोल्डर और सर्च','टीम असाइनमेंट और स्टेटस'] },
  { id:'weather-app', title:'Weather & Local Information App', hiTitle:'मौसम और स्थानीय जानकारी ऐप', description:'Present location-based forecasts, alerts or curated local information.', hiDescription:'लोकेशन के अनुसार मौसम पूर्वानुमान, अलर्ट या स्थानीय जानकारी दिखाएँ।', icon:<CloudSun size={22}/>, examples:['Location and forecast views','Weather alerts and saved places','Local information modules'], hiExamples:['लोकेशन और पूर्वानुमान','मौसम अलर्ट और सेव लोकेशन','स्थानीय जानकारी मॉड्यूल'], posterUrl:'https://images.unsplash.com/photo-1504608524841-42fe6f032b4b?w=900&q=82' },
  { id:'ai-assistant-app', title:'AI Assistant & Automation App', hiTitle:'AI असिस्टेंट और ऑटोमेशन ऐप', description:'Design practical AI-powered assistants and workflows for a defined business task.', hiDescription:'किसी खास बिज़नेस काम के लिए उपयोगी AI असिस्टेंट और ऑटोमेशन वर्कफ़्लो।', icon:<Bot size={22}/>, examples:['FAQ and customer-support assistant','Document / content workflow helpers','Business task automation'], hiExamples:['FAQ और ग्राहक सहायता असिस्टेंट','डॉक्यूमेंट / कंटेंट वर्कफ़्लो टूल','बिज़नेस काम का ऑटोमेशन'], posterUrl:'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900&q=82' },
  { id:'custom-app-idea', title:'Have a Different App Idea?', hiTitle:'कोई अलग ऐप बनवाना है?', description:'Tell us your idea—even if it is not listed. We can review the scope and discuss a suitable approach.', hiDescription:'आपका आइडिया लिस्ट में नहीं है, तब भी हमें बताइए। हम जरूरत समझकर उपयुक्त तरीका चर्चा करेंगे।', icon:<Lightbulb size={22}/>, examples:['Share your idea and target users','Discuss features and feasibility','Request a project quotation'], hiExamples:['अपना आइडिया और यूज़र बताएं','फीचर और व्यवहार्यता पर चर्चा करें','प्रोजेक्ट का कोटेशन पूछें'], posterUrl:'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900&q=82' }
];

const websitePackages: { name: string; price: string; demo: DemoKind }[] = [
  { name:'Simple Landing Page', price:'₹1,999–₹4,999', demo:'landing' },
  { name:'Business Website (5–10 pages)', price:'₹6,999–₹14,999', demo:'business' },
  { name:'Professional Business Website', price:'₹14,999–₹29,999', demo:'professional' },
  { name:'E-commerce Website', price:'₹19,999–₹39,999+', demo:'ecommerce' }
];

const whatsappUrl = (title: string) => 'https://wa.me/919360714846?text=' + encodeURIComponent('Hello TANSHU ONLINE, I would like to enquire about: ' + title + '. Please share the suitable package, features and quotation.');

export const BusinessServicesShowcase: React.FC = () => {
  const { isHindi } = useLanguage();
  const { media } = useSiteMedia();
  const [selectedId, setSelectedId] = useState<ServiceId | null>(null);
  const [activeDemo, setActiveDemo] = useState<ServiceId | null>(null);
  const [videoEditingDemoOpen, setVideoEditingDemoOpen] = useState(false);
  const [selectedAppIdea, setSelectedAppIdea] = useState<AppIdea | null>(null);
  const [playingTutorial, setPlayingTutorial] = useState<string>('');
  useEffect(() => { const openShortcut = (event: Event) => { const id = (event as CustomEvent<{id?: ServiceId}>).detail?.id; if (id && ['website','mobile','webapp','software','design'].includes(id)) setSelectedId(id); }; window.addEventListener('tanshu:open-business-service', openShortcut); return () => window.removeEventListener('tanshu:open-business-service', openShortcut); }, []);
  useEffect(() => { const returnHome = (event: Event) => { const section = (event as CustomEvent<{section?: string}>).detail?.section; setActiveDemo(null); setSelectedId(null); setVideoEditingDemoOpen(false); setSelectedAppIdea(null); setPlayingTutorial(''); window.history.replaceState({}, '', '/'); window.requestAnimationFrame(() => { if (section) document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); else window.scrollTo({ top: 0, behavior: 'instant' }); }); }; window.addEventListener('tanshu:business-demo-home', returnHome); return () => window.removeEventListener('tanshu:business-demo-home', returnHome); }, []);
  useEffect(() => {
    const nodes=Array.from(document.querySelectorAll<HTMLElement>('[data-business-reveal]'));
    if(!nodes.length) return;
    if(!('IntersectionObserver' in window)) { nodes.forEach(node=>node.classList.add('is-revealed')); return; }
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) { nodes.forEach(node=>node.classList.add('is-revealed')); return; }
    const observer=new IntersectionObserver((entries)=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-revealed');observer.unobserve(entry.target);}}),{threshold:0.12,rootMargin:'0px 0px -35px 0px'});
    nodes.forEach(node=>observer.observe(node));
    return ()=>observer.disconnect();
  }, []);
  useEffect(() => { const lockPageScroll = Boolean(selectedId || activeDemo || videoEditingDemoOpen || selectedAppIdea); if (!lockPageScroll) return; const previousBodyOverflow = document.body.style.overflow; const previousHtmlOverflow = document.documentElement.style.overflow; document.body.style.overflow = 'hidden'; document.documentElement.style.overflow = 'hidden'; return () => { document.body.style.overflow = previousBodyOverflow; document.documentElement.style.overflow = previousHtmlOverflow; }; }, [selectedId, activeDemo, videoEditingDemoOpen, selectedAppIdea]);
  const selected = useMemo(() => services.find((service) => service.id === selectedId) || null, [selectedId]);
  const configuredAppItems = media['business-app-solutions']?.items;
  const appDisplayIdeas: AppIdea[] = configuredAppItems?.length
    ? configuredAppItems.filter((item:any)=>item.enabled!==false && item.title).map((item:any)=>{const base=defaultAppIdeas.find((idea)=>idea.id===item.id);return {id:item.id,title:item.title,hiTitle:item.hindiTitle||item.title,description:item.description||'',hiDescription:item.hindiDescription||item.description||'',posterUrl:base?.posterUrl, imageUrl:item.imageUrl,enabled:item.enabled,icon:base?.icon||<Code2 size={22}/>,examples:base?.examples||['Custom feature planning','User-friendly design','Admin and support options'],hiExamples:base?.hiExamples||['जरूरत के अनुसार फीचर','यूज़र-फ्रेंडली डिजाइन','एडमिन और सपोर्ट विकल्प']};})
    : defaultAppIdeas.filter((idea)=>idea.enabled!==false);

  const hi = isHindi;

  return (
    <>
    <style>{`
      .business-reveal{opacity:0;transform:translateY(18px);transition:opacity .72s ease,transform .72s cubic-bezier(.2,.7,.2,1)}
      .business-reveal.is-revealed{opacity:1;transform:translateY(0)}
      @media(prefers-reduced-motion:reduce){.business-reveal{opacity:1;transform:none;transition:none}}
    `}</style>
    <section id="business-services" className="relative mx-auto w-full max-w-7xl px-4 py-7 sm:px-6 lg:px-8" aria-labelledby="business-services-title">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-extrabold tracking-[.18em] text-amber-800"><Sparkles size={13}/> {hi ? 'डिजिटल और क्रिएटिव सॉल्यूशंस' : 'DIGITAL & CREATIVE SOLUTIONS'}</span>
          <h2 id="business-services-title" className="mt-3 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">{hi ? 'अपने बिज़नेस को डिजिटल पहचान दें' : 'Build Your Business for the Digital World'}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{hi ? 'वेबसाइट, मोबाइल ऐप, वेब एप्लिकेशन, कस्टम सॉफ्टवेयर और ग्राफिक डिजाइन — अपने अगले प्रोजेक्ट के लिए सही समाधान चुनें।' : 'Websites, mobile apps, web applications, custom software and creative design — explore a solution for your next project.'}</p>
        </div>
        <div className="shrink-0 text-xs font-semibold text-slate-500">{hi ? '6 प्रमुख सेवाएँ • कोटेशन आधारित' : '6 SERVICES • QUOTE-LED'}</div>
      </div>

      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-5 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-6 lg:overflow-visible">
        {services.map((service) => (
          <button key={service.id} type="button" onClick={() => setSelectedId(service.id)} className="group w-[82vw] max-w-[300px] shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 lg:w-auto lg:max-w-none">
            <div className="relative h-36 overflow-hidden bg-slate-100">
              <img src={media['showcase.' + service.id]?.imageUrl || service.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/>
              <span className="absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-xl border border-white/50 bg-white/90 text-slate-900 shadow">{service.icon}</span>
              <span className="absolute bottom-3 left-3 rounded-full bg-slate-950/75 px-2.5 py-1 text-[9px] font-bold tracking-wider text-white">{hi ? service.hiEyebrow : service.eyebrow}</span>
            </div>
            <div className="p-4">
              <h3 className="min-h-[48px] text-base font-extrabold leading-6 text-slate-900">{hi ? (media['showcase.' + service.id]?.hindiTitle || service.hiTitle) : (media['showcase.' + service.id]?.title || service.title)}</h3>
              <p className="mt-2 min-h-[60px] text-xs leading-5 text-slate-600">{hi ? (media['showcase.' + service.id]?.hindiDescription || service.hiDescription) : (media['showcase.' + service.id]?.description || service.description)}</p>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-[11px] font-extrabold text-amber-800">{hi ? service.hiStarting : service.starting}</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">{hi ? 'विवरण' : 'Explore'} <ArrowRight className="tanshu-cta-arrow" size={14}/></span>
              </div>
            </div>
          </button>
        ))}
        <button type="button" onClick={() => setVideoEditingDemoOpen(true)} className="group w-[82vw] max-w-[300px] shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 lg:w-auto lg:max-w-none">
          <div className="relative h-36 overflow-hidden bg-slate-900"><img src={media['showcase.video-editing']?.imageUrl || 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=1200&q=85'} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105"/><span className="absolute left-3 top-3 grid h-10 w-10 place-items-center rounded-xl border border-white/50 bg-white/90 text-slate-900 shadow"><Video size={22}/></span><span className="absolute bottom-3 left-3 rounded-full bg-slate-950/75 px-2.5 py-1 text-[9px] font-bold tracking-wider text-white">{hi ? 'वीडियो को क्रिएटिव टच' : 'VIDEO • EDIT • CREATE'}</span></div>
          <div className="p-4"><h3 className="min-h-[48px] text-base font-extrabold leading-6 text-slate-900">{hi ? (media['showcase.video-editing']?.hindiTitle || 'वीडियो एडिटिंग सेवाएँ') : (media['showcase.video-editing']?.title || 'Video Editing Services')}</h3><p className="mt-2 min-h-[60px] text-xs leading-5 text-slate-600">{hi ? (media['showcase.video-editing']?.hindiDescription || 'YouTube, Reels, बिज़नेस वीडियो और ट्यूटोरियल एडिटिंग — WhatsApp पर अपनी जरूरत बताएं।') : (media['showcase.video-editing']?.description || 'Editing for YouTube, Reels, business promos and tutorials. Tell us what you need on WhatsApp.')}</p><div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3"><span className="text-[11px] font-extrabold text-amber-800">{hi ? 'कोटेशन के लिए संपर्क करें' : 'Quote on request'}</span><span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">{hi ? 'विवरण' : 'Explore'} <ArrowRight className="tanshu-cta-arrow" size={14}/></span></div></div>
        </button>
      </div>
      <section aria-labelledby="custom-app-ideas-title" data-business-reveal className="business-reveal mt-8 overflow-hidden rounded-[28px] border border-[#d9c58a] bg-gradient-to-br from-[#0d1b32] via-[#18233d] to-[#281a34] p-4 text-white shadow-[0_18px_55px_rgba(16,24,40,.18)] sm:p-6">
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-[9px] font-black tracking-[.18em] text-amber-200"><Sparkles size={13}/> DIGITAL PRODUCT STUDIO · TANSHU ONLINE</span>
            <h3 id="custom-app-ideas-title" className="mt-3 text-2xl font-black leading-tight tracking-tight text-white sm:text-3xl">{hi ? 'आपका आइडिया, आपका डिजिटल प्रोडक्ट' : 'Build the Digital Product You Imagine'}</h3>
            <p className="mt-2 max-w-2xl text-xs leading-6 text-slate-300 sm:text-sm">{hi ? 'ऐप, गेम, वेबसाइट और बिज़नेस सॉफ्टवेयर — सीखें, समझें या अपने आइडिया को बनवाने के लिए हमसे जुड़ें।' : 'Apps, games, websites and business software — explore tutorials, understand what is possible, and bring your idea to life.'}</p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-2 text-[10px] font-bold text-emerald-200"><MessageCircle size={13}/> {hi ? 'सीधा WhatsApp संपर्क' : 'DIRECT WHATSAPP ENQUIRY'}</span>
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(240px,.85fr)]">
          <div className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-3">
            {[
              {id:'app-tutorial-1',title:'App Idea to Working Product',hiTitle:'ऐप आइडिया से प्रोडक्ट तक',poster:'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=900&q=82',url:''},
              {id:'app-tutorial-2',title:'Plan Features & User Experience',hiTitle:'फीचर और यूज़र अनुभव समझें',poster:'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=900&q=82',url:''},
              {id:'app-tutorial-3',title:'Launch Your Digital Business',hiTitle:'अपना डिजिटल बिज़नेस शुरू करें',poster:'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&q=82',url:''}
            ].map((fallback) => {
              const configured = (media['business-app-solutions']?.videos || []).find((video)=>video.id===fallback.id);
              const title = hi ? (configured?.hindiTitle || fallback.hiTitle) : (configured?.title || fallback.title);
              const poster = configured?.imageUrl || fallback.poster;
              const videoUrl = configured?.videoUrl || '';
              const isPlaying = playingTutorial === fallback.id;
              const embedUrl = /^https:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)/i.test(videoUrl)
                ? 'https://www.youtube-nocookie.com/embed/' + (videoUrl.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/)?.[1] || '') + '?autoplay=1&rel=0'
                : videoUrl;
              return <article key={fallback.id} data-business-reveal className="business-reveal group overflow-hidden rounded-2xl border border-white/15 bg-white/[.07] shadow-lg transition duration-500 hover:-translate-y-1 hover:border-amber-300/60 hover:shadow-2xl">
                <div className="relative aspect-video overflow-hidden bg-slate-900">
                  {isPlaying && videoUrl ? <><iframe src={embedUrl} title={title} className="absolute inset-0 h-full w-full" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/><button type="button" onClick={()=>setPlayingTutorial('')} className="absolute right-2 top-2 rounded-full bg-slate-950/80 px-2.5 py-1.5 text-[9px] font-bold text-white">{hi ? 'बंद करें' : 'Close video'}</button></> : <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/>}
                  {!isPlaying && <button type="button" disabled={!videoUrl} onClick={()=>setPlayingTutorial(fallback.id)} aria-label={hi ? 'ट्यूटोरियल चलाएँ' : 'Play tutorial'} className="absolute inset-0 grid place-items-center bg-slate-950/15 transition hover:bg-slate-950/30 disabled:cursor-default"><span className="grid h-12 w-12 place-items-center rounded-full border border-white/80 bg-white/90 text-slate-950 shadow-xl transition duration-300 group-hover:scale-110"><Video size={21}/></span></button>}
                  <span className="absolute left-2 top-2 rounded-full bg-slate-950/75 px-2 py-1 text-[8px] font-black tracking-wider text-amber-200">SHORT TUTORIAL</span>
                </div>
                <div className="p-3"><h4 className="text-[11px] font-extrabold leading-4 text-white">{title}</h4><p className="mt-1 text-[9px] leading-4 text-slate-400">{hi ? 'वीडियो ट्यूटोरियल' : 'Learn step by step'}</p></div>
              </article>;
            })}
          </div>
          <aside className="flex flex-col justify-between rounded-2xl border border-amber-200/30 bg-gradient-to-br from-[#fff8e8] to-[#f3e6c8] p-4 text-slate-900 shadow-xl sm:p-5">
            <div><span className="text-[9px] font-black tracking-[.18em] text-amber-900">TANSHU ONLINE · PROJECT GUIDANCE</span><h4 className="mt-2 text-lg font-black leading-tight">{hi ? 'आइडिया से लॉन्च तक, सही मार्गदर्शन' : 'Clear Direction for Your Next Digital Step'}</h4>
              <div className="mt-4 space-y-3">
                {[{en:'Clear Guidance',hi:'स्पष्ट मार्गदर्शन',desc:'Understand the right solution and project scope.',hiDesc:'सही समाधान और प्रोजेक्ट का दायरा समझें.',icon:<CheckCircle2 size={17}/>},{en:'Relevant Documents',hi:'जरूरी जानकारी',desc:'Know the content, access and material needed.',hiDesc:'जरूरी कंटेंट, एक्सेस और सामग्री जानें.',icon:<FileText size={17}/>},{en:'Next Steps',hi:'अगले कदम',desc:'Discuss timeline, features and a suitable quotation.',hiDesc:'समय, फीचर और उपयुक्त कोटेशन पर चर्चा करें.',icon:<ArrowRight size={17}/> }].map((item)=><div key={item.en} className="flex items-start gap-3 border-b border-amber-900/10 pb-3 last:border-0 last:pb-0"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-amber-900 shadow-sm">{item.icon}</span><div><p className="text-xs font-black">{hi ? item.hi : item.en}</p><p className="mt-1 text-[9px] leading-4 text-slate-600">{hi ? item.hiDesc : item.desc}</p></div></div>)}
              </div>
            </div>
            <a href={whatsappUrl(hi ? 'Custom app, software or digital product project' : 'Custom app, software or digital product project')} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-xs font-black text-white shadow-lg transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-800"><MessageCircle size={15}/> {hi ? 'प्रोजेक्ट पर बात करें' : 'Discuss Your Project'} <ArrowRight size={14}/></a>
          </aside>
        </div>
        <div className="mt-6 flex flex-col gap-2 border-t border-white/15 pt-5 sm:flex-row sm:items-end sm:justify-between">
          <div><span className="text-[9px] font-black tracking-[.18em] text-amber-200">EXPLORE APP & SOFTWARE IDEAS</span><h4 className="mt-1 text-lg font-black text-white sm:text-xl">{hi ? 'किस प्रकार का ऐप बनवाना चाहते हैं?' : 'What Would You Like to Build?'}</h4></div>
          <p className="max-w-xl text-[10px] leading-5 text-slate-400">{hi ? 'हर पोस्टर खोलें, फीचर देखें और सीधे WhatsApp पर अपनी जरूरत बताएं।' : 'Explore each visual concept, review possible features and enquire directly on WhatsApp.'}</p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {appDisplayIdeas.map((idea) => {
            const poster = idea.imageUrl || idea.posterUrl || 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=900&q=82';
            const title = hi ? (idea.hindiTitle || idea.hiTitle) : (idea.title || idea.hiTitle);
            const description = hi ? (idea.hindiDescription || idea.hiDescription) : (idea.description || idea.hiDescription);
            const currentIdea = {...idea,examples:idea.examples||['Custom feature planning','User-friendly design','Admin and support options'],hiExamples:idea.hiExamples||['जरूरत के अनुसार फीचर','यूज़र-फ्रेंडली डिजाइन','एडमिन और सपोर्ट विकल्प']};
            return <article key={idea.id} data-business-reveal className="business-reveal group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/15 bg-white text-slate-900 shadow-lg transition duration-500 hover:-translate-y-1 hover:border-amber-300 hover:shadow-2xl">
              <div className="relative aspect-[16/9] overflow-hidden bg-slate-200">
                <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent"/>
                <span className="absolute bottom-3 left-3 right-3 text-sm font-black leading-5 text-white drop-shadow-lg">{title}</span>
                <span className="absolute right-3 top-3 rounded-full border border-white/40 bg-slate-950/65 px-2 py-1 text-[8px] font-black text-white">APP IDEA</span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <p className="min-h-[52px] text-[11px] leading-5 text-slate-600">{description}</p>
                <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                  <button type="button" onClick={() => setSelectedAppIdea(currentIdea)} className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-[10px] font-extrabold text-slate-800 transition duration-300 hover:border-amber-400 hover:bg-amber-50">{hi ? 'Explore' : 'Explore'} <ArrowRight size={13}/></button>
                  <a href={whatsappUrl(title)} target="_blank" rel="noopener noreferrer" className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-[10px] font-extrabold text-white transition duration-300 hover:bg-emerald-800"><MessageCircle size={13}/> WhatsApp</a>
                </div>
              </div>
            </article>;
          })}
        </div>
      </section>

      {videoEditingDemoOpen && <div className="fixed inset-0 z-[10050] overflow-y-auto overscroll-contain bg-[#0d1020]" role="dialog" aria-modal="true" aria-label={hi ? 'वीडियो एडिटिंग सेवाओं का डेमो' : 'Video editing services demo'}><button type="button" onClick={() => setVideoEditingDemoOpen(false)} className="fixed right-4 top-4 z-[10060] inline-flex items-center gap-2 rounded-full bg-white px-4 py-3 text-xs font-black text-slate-950 shadow-2xl transition hover:bg-amber-300"><X size={16}/> {hi ? 'डेमो बंद करें' : 'Close Demo'}</button><VideoEditingServices /></div>}

      {selectedAppIdea && (
        <div className="fixed inset-0 z-[10040] flex items-start justify-center overflow-y-auto overscroll-contain bg-slate-950/75 p-3 backdrop-blur-sm sm:items-center sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedAppIdea(null); }}>
          <article className="my-0 w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="custom-app-idea-detail-title">
            <div className="relative bg-gradient-to-br from-[#102344] via-[#1c2e50] to-[#351b3d] p-6 text-white sm:p-8">
              <button type="button" onClick={() => setSelectedAppIdea(null)} aria-label={hi ? 'बंद करें' : 'Close'} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"><X size={18}/></button>
              <span className="grid h-12 w-12 place-items-center rounded-2xl border border-amber-200/30 bg-white/10 text-amber-200">{selectedAppIdea.icon}</span>
              <h3 id="custom-app-idea-detail-title" className="mt-4 pr-8 text-xl font-black sm:text-2xl">{hi ? selectedAppIdea.hiTitle : selectedAppIdea.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-200">{hi ? selectedAppIdea.hiDescription : selectedAppIdea.description}</p>
            </div>
            <div className="p-6 sm:p-8">
              <h4 className="text-sm font-extrabold text-slate-900">{hi ? 'संभावित फीचर' : 'Possible features'}</h4>
              <ul className="mt-3 space-y-3">{(hi ? selectedAppIdea.hiExamples : selectedAppIdea.examples).map((feature) => <li key={feature} className="flex items-start gap-2 text-sm leading-6 text-slate-700"><CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-600"/>{feature}</li>)}</ul>
              <p className="mt-5 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-slate-600">{hi ? 'अंतिम फीचर, टेक्नोलॉजी, समय और कीमत आपकी जरूरत समझने के बाद तय होंगे। यह अभी केवल पूछताछ है; कोई भुगतान या बुकिंग नहीं होगी।' : 'Final features, technology, timeline and quotation are discussed after understanding your requirements. This is an enquiry only; no payment or booking is created.'}</p>
              <a href={whatsappUrl(hi ? selectedAppIdea.hiTitle : selectedAppIdea.title)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3.5 text-sm font-extrabold text-white transition hover:bg-emerald-800"><MessageCircle size={17}/> {hi ? 'इस ऐप के लिए WhatsApp करें' : 'Enquire about this app on WhatsApp'} <ArrowRight size={15}/></a>
            </div>
          </article>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[10030] flex items-start justify-center overflow-y-auto overscroll-contain bg-slate-950/75 p-3 backdrop-blur-sm sm:items-center sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null); }}>
          <article className="my-0 max-h-[calc(100dvh-1.5rem)] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-3xl bg-white shadow-2xl sm:max-h-[calc(100dvh-3rem)]" role="dialog" aria-modal="true" aria-labelledby="business-service-detail-title">
            <div className="sticky top-0 z-20 h-48 shrink-0 sm:h-64">
              <img src={media['showcase.' + selected.id + '.poster']?.imageUrl || media['showcase.' + selected.id]?.imageUrl || selected.image} alt="" className="h-full w-full object-cover"/>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent"/>
              <button type="button" onClick={() => setSelectedId(null)} aria-label={hi ? 'बंद करें' : 'Close'} className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-slate-900 shadow"><X size={19}/></button>
              <div className="absolute bottom-5 left-5 right-5 text-white sm:left-8 sm:bottom-7"><span className="text-[10px] font-extrabold tracking-[.2em] text-amber-200">{hi ? selected.hiEyebrow : selected.eyebrow}</span><h3 id="business-service-detail-title" className="mt-2 text-2xl font-black sm:text-3xl">{hi ? (media['showcase.' + selected.id]?.hindiTitle || selected.hiTitle) : (media['showcase.' + selected.id]?.title || selected.title)}</h3></div>
            </div>
            <div className="grid gap-7 p-5 sm:p-8 md:grid-cols-[1.15fr_.85fr]">
              <div>
                <p className="text-sm leading-7 text-slate-600">{hi ? selected.hiSummary : selected.summary}</p>
                <h4 className="mt-6 text-sm font-extrabold text-slate-900">{hi ? 'मुख्य सुविधाएँ' : 'What can be included'}</h4>
                <ul className="mt-3 space-y-2.5">{(hi ? selected.hiFeatures : selected.features).map((feature) => <li key={feature} className="flex items-start gap-2 text-sm leading-6 text-slate-700"><CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-600"/>{feature}</li>)}</ul>
                {selected.id === 'website' && <div className="mt-7"><h4 className="text-sm font-extrabold text-slate-900">{hi ? 'वेबसाइट पैकेज, कीमत और लाइव सैंपल' : 'Website packages, pricing & live samples'}</h4><p className="mt-1 text-xs leading-5 text-slate-500">{hi ? 'हर पैकेज का अलग डेमो खोलें। पेजों को एक-एक करके देखकर ग्राहक पूरा लेआउट समझ सकता है।' : 'Open a separate demo for each package and navigate through its individual pages.'}</p><div className="mt-3 space-y-2">{websitePackages.map((pkg) => <div key={pkg.demo} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3"><div className="min-w-0"><div className="text-xs font-bold text-slate-800">{pkg.name}</div><strong className="mt-1 block text-sm text-slate-950">{pkg.price}</strong></div><button type="button" onClick={() => { setActiveDemo(selected.id); }} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-2 text-[11px] font-extrabold text-white transition hover:bg-amber-600">{hi ? 'सैंपल देखें' : 'View Sample'} <ArrowRight className="tanshu-cta-arrow" size={13}/></button></div>)}</div></div>}
              </div>
              <aside className="rounded-2xl bg-slate-50 p-5">
                <span className="text-[10px] font-extrabold tracking-[.18em] text-amber-800">{hi ? 'शुरुआती बजट' : 'STARTING BUDGET'}</span>
                <p className="mt-2 text-2xl font-black text-slate-950">{hi ? selected.hiStarting : selected.starting}</p>
                <p className="mt-3 text-xs leading-6 text-slate-500">{hi ? 'यह शुरुआती अनुमान है। वास्तविक कीमत फीचर, डिजाइन, कंटेंट, इंटीग्रेशन और काम की जटिलता देखकर लिखित कोटेशन में तय होगी।' : 'Indicative starting range only. Final pricing depends on features, design, content, integrations and project complexity; we confirm it in a written quotation.'}</p>
                {selected.id === 'website' && <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-slate-700"><strong>{hi ? 'पैकेज में क्या शामिल है?' : 'What is included?'}</strong><p className="mt-1">{hi ? 'वेबसाइट पैकेज में डिजाइन, बेसिक सेटअप और पूरा प्रीव्यू शामिल है। पूरा भुगतान मिलने के बाद तैयार वेबसाइट और सहमत फाइलें/एक्सेस सौंपे जाएँगे।' : 'Website packages include design, basic setup and a complete preview. The finished website and agreed files/access are handed over after full payment.'}</p><p className="mt-1">{hi ? 'डोमेन, होस्टिंग, प्रीमियम थीम/प्लगइन, पेमेंट गेटवे शुल्क, वीडियो स्टोरेज/अपलोड सेवाएँ और अन्य थर्ड-पार्टी फीचर/सब्सक्रिप्शन अलग से ग्राहक के खर्च पर होंगे।' : 'Domain, hosting, premium themes/plugins, payment-gateway fees, video storage/upload services and other third-party features or subscriptions are separate customer costs.'}</p></div>}
                {selected.id !== 'website' && <button type="button" onClick={() => { setActiveDemo(selected.id); }} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-extrabold text-slate-900 transition hover:border-amber-400 hover:bg-amber-50"><ExternalLink size={16}/> {hi ? 'इंटरैक्टिव डेमो देखें' : 'View Interactive Demo'}</button>}
                <a href={whatsappUrl(hi ? selected.hiTitle : selected.title)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-emerald-800"><MessageCircle size={17}/> {hi ? 'WhatsApp पर पूछताछ करें' : 'Enquire on WhatsApp'} <ArrowRight className="tanshu-cta-arrow" size={15}/></a>
                <p className="mt-3 text-[10px] leading-5 text-slate-500">{hi ? 'यह केवल पूछताछ है — भुगतान या पक्की बुकिंग नहीं।' : 'Enquiry only — no payment or confirmed booking is created here.'}</p>
              </aside>
            </div>
          </article>
        </div>
      )}
      {activeDemo && <div data-business-demo-scroll className="fixed inset-0 z-[10050] overflow-y-auto overscroll-contain bg-white" role="dialog" aria-modal="true" aria-label="Interactive service demo"><button type="button" onClick={() => setActiveDemo(null)} className="fixed right-4 top-4 z-[10060] inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-3 text-xs font-black text-white shadow-2xl hover:bg-amber-600"><X size={16}/> {hi ? 'डेमो बंद करें' : 'Close Demo'}</button>{activeDemo === 'website' && <IndustryWebsiteDemoPage/>}{activeDemo === 'mobile' && <MobileApplicationDemoPage/>}{activeDemo === 'webapp' && <WebApplicationDemoPage/>}{activeDemo === 'software' && <CustomSoftwareStudioPage/>}{activeDemo === 'design' && <GraphicDesignStudioPage/>}</div>}
    </section>
    </>
  );
};

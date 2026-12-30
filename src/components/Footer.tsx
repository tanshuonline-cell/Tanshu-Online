import React from 'react';
import { ExternalLink, Mail, Heart, Instagram, Facebook, Youtube, MessageCircle } from 'lucide-react';
import { TANSHU_PROFILE_PHOTO } from './Header';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';

interface Props {
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<Props> = ({ onNavigate }) => {
  const { isHindi, t } = useLanguage();
  const { media } = useSiteMedia();
  return (
    <footer className="bg-slate-950 text-slate-400 text-xs border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Col 1: Profile Photo & Brand & Bio */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {/* Slightly larger circular profile photo using exact original image */}
              <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-blue-500/60 shadow-md shrink-0 bg-slate-900">
                <img
                  data-visual-editor-key="brand.footer.image"
                  src={media['brand.footer']?.imageUrl || TANSHU_PROFILE_PHOTO}
                  alt="Tanshu Online Founder & Trainer"
                  className="w-full h-full object-cover object-center"
                  style={{ borderRadius: '50%' }}
                  loading="lazy"
                />
              </div>

              <div>
                <div className="flex items-center gap-2">{media['brand.footer-logo']?.imageUrl && <img data-visual-editor-key="brand.footer-logo.image" src={media['brand.footer-logo'].imageUrl} alt="TANSHU ONLINE brand symbol" className="h-7 w-7 shrink-0 object-contain" />}<span className="text-base font-black tracking-tight text-white">TANSHU</span><span className="-ml-2 text-base font-black tracking-tight text-blue-500">ONLINE</span></div>
                <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                  {isHindi ? 'डिजिटल सार्वजनिक सेवाएँ और प्रशिक्षण' : 'Digital Public Services & Training'}
                </p>
              </div>
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              {isHindi ? 'डिजिटल सार्वजनिक सेवाओं और साइबर कैफ़े के लिए उपयोगी टूल्स। फोटो क्रॉपिंग, ID कार्ड प्रिंटिंग और विश्वसनीय सार्वजनिक जानकारी।' : 'India’s digital public utilities portal and cyber cafe toolkit for photo cropping, ID printing, and public information.'}
            </p>

            <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
              <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <a href="mailto:tanshuonline@gmail.com" className="hover:text-white transition-colors">{t('footer.contact', 'Contact')}: tanshuonline@gmail.com</a>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">{t('footer.quickLinks', 'Portal Directory')}</h4>
            <ul className="space-y-2">
              {[
                { id: 'home', label: t('footer.nav.home', 'Home') },
                { id: 'csc-toolkit', label: isHindi ? 'CSC और साइबर कैफे टूल्स' : 'CSC & Cyber Cafe Tools' },
                { id: 'videos', label: t('footer.nav.videos', 'Latest Videos') },
                { id: 'about', label: t('footer.nav.about', 'About Us') },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => onNavigate(item.id)}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-slate-800 pt-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Contact with us</h4>
              <div className="grid grid-cols-2 gap-2">
                <a href="https://youtube.com/@tanshuonline?si=MSwlXsajZRAZUl0-" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"><Youtube className="h-4 w-4" /> YouTube</a>
                <a href="https://www.instagram.com/tanshuonline?obrf=MTY3dmhkNTV2cHk1Mw==" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"><Instagram className="h-4 w-4" /> Instagram</a>
                <a href="https://www.facebook.com/share/19bDrHwUdD/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"><Facebook className="h-4 w-4" /> Facebook</a>
                <a href="https://wa.me/919360714846" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
              </div>
            </div>
            <div className="pt-3">
              <a href="/digital-seva" className="hover:text-white transition-colors cursor-pointer text-left">Digital Seva Center</a>
            </div>

          </div>

          {/* Col 3: Key Tools */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">{t('footer.popularTools', 'Featured Utilities')}</h4>
            <ul className="space-y-2 text-slate-400">
              {(isHindi ? ['पासपोर्ट साइज फोटो मेकर (3.5×4.5 सेमी)', 'ऑटो डॉक्यूमेंट क्रॉपर और सीधा करें', 'PDF से PVC कार्ड क्रॉपर', 'ID कार्ड आगे-पीछे प्रिंट लेआउट', 'GST / बिना GST इनवॉइस मेकर', 'नया राशन कार्ड पोर्टल निर्देशिका', 'भारतीय डाक PIN कोड खोजें'] : ['Passport Size Photo Maker (3.5×4.5 cm)', 'Auto Document Cropper & Deskew', 'PDF to PVC Card CR80 Cropper', 'ID Card Front-Back Print Layout', 'GST / Non-GST Invoice Maker', 'New Ration Card Portal Directory', 'Indian Postal PIN Code Finder']).map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>

          {/* Col 4: Important Official Portals */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">{isHindi ? 'आधिकारिक सरकारी पोर्टल' : 'Official Govt Portals'}</h4>
            <ul className="space-y-2">
              {[
                { name: isHindi ? 'UIDAI माई आधार पोर्टल' : 'UIDAI myAadhaar', url: 'https://myaadhaar.uidai.gov.in' },
                { name: isHindi ? 'ECI वोटर पोर्टल' : 'ECI Voters Portal', url: 'https://voters.eci.gov.in' },
                { name: isHindi ? 'सारथी परिवहन (DL/RC)' : 'Sarathi Parivahan (DL/RC)', url: 'https://parivahan.gov.in' },
                { name: isHindi ? 'Protean TIN-NSDL (PAN)' : 'Protean TIN-NSDL (PAN)', url: 'https://www.onlineservices.nsdl.com' },
                { name: isHindi ? 'पासपोर्ट सेवा पोर्टल' : 'Passport Seva Portal', url: 'https://www.passportindia.gov.in' },
                { name: isHindi ? 'NFSA खाद्य सुरक्षा पोर्टल' : 'NFSA Food Security', url: 'https://nfsa.gov.in' },
                { name: isHindi ? 'भारत का राष्ट्रीय पोर्टल' : 'National Portal of India', url: 'https://india.gov.in' },
              ].map((link) => (
                <li key={link.name}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-400 transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>{link.name}</span>
                    <ExternalLink className="w-3 h-3 text-slate-500" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Disclaimer & Copyright */}
        <div className="pt-8 border-t border-slate-800 text-[11px] text-slate-400 space-y-3">
          <p className="leading-relaxed">
            <strong className="text-slate-200">{t('footer.legal', 'Legal Disclaimer')}:</strong> {isHindi ? 'TANSHU ONLINE एक स्वतंत्र डिजिटल टूल और सार्वजनिक सेवा जानकारी प्लेटफ़ॉर्म है। यह भारत सरकार या किसी राज्य प्रशासन की आधिकारिक एजेंसी नहीं है। सभी सरकारी लोगो, विभागीय ट्रेडमार्क और पोर्टल नाम संबंधित प्राधिकरणों के हैं।' : 'TANSHU ONLINE is an independent digital tool and public service reference platform. It is not an official agency of the Government of India or any state administration. Official logos, trademarks, and portal names belong to their respective authorities.'}
          </p>

          <nav aria-label="Legal information" className="flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-semibold text-slate-300">
            <a href="/privacy-policy" className="hover:text-white transition-colors">{isHindi ? 'गोपनीयता नीति' : 'Privacy Policy'}</a>
            <a href="/terms-and-conditions" className="hover:text-white transition-colors">{isHindi ? 'नियम और शर्तें' : 'Terms & Conditions'}</a>
            <a href="/disclaimer" className="hover:text-white transition-colors">{isHindi ? 'अस्वीकरण' : 'Disclaimer'}</a>
            <a href="/refund-policy" className="hover:text-white transition-colors">{isHindi ? 'रिफंड नीति' : 'Refund Policy'}</a>
            <a href="/copyright" className="hover:text-white transition-colors">{isHindi ? 'कॉपीराइट' : 'Copyright'}</a>
            <a href="/contact" className="hover:text-white transition-colors">{isHindi ? 'संपर्क' : 'Contact'}</a>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div>
              © {new Date().getFullYear()} TANSHU ONLINE. {isHindi ? 'सर्वाधिकार सुरक्षित। गोपनीयता और सेवा संबंधी जानकारी के लिए हमारी नीतियाँ पढ़ें।' : 'All rights reserved. Read our policies for privacy and service information.'}
            </div>
            <div className="flex items-center gap-1 text-slate-400">
              <span>{t('footer.empowering', 'Empowering Digital India with')}</span>
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-current" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

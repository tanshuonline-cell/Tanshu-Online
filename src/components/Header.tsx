import React, { useEffect, useState } from 'react';
import { Menu, X, ArrowRight, User, Instagram, Facebook, Youtube, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSiteMedia } from '../context/SiteMediaContext';

export const TANSHU_PROFILE_PHOTO = '/assets/aistudio/WhatsApp_Image_2026-10-31_at_4.17.05_PM_d70d41a1.jpeg';

interface Props {
  onNavigate: (sectionId: string) => void;
  activeSection: string;
  onOpenCustomerAuth?: () => void;
}

export const Header: React.FC<Props> = ({ onNavigate, activeSection, onOpenCustomerAuth }) => {
  const { media } = useSiteMedia();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [homepageBrand, setHomepageBrand] = useState<{ profilePhoto?: string }>({});
  useEffect(() => { fetch('/api/homepage-content').then(r => r.ok ? r.json() : null).then(data => { if (data?.success) setHomepageBrand(data.content || {}); }).catch(() => {}); }, []);
  const { language, setLanguage, t, isHindi } = useLanguage();
  const navLinks = [
    { id: 'about', label: t('nav.about', 'About') },
  ];

  const handleLinkClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="sticky top-0 z-40 w-full shadow-xs">
      {/* 1. BRAND ROW: existing profile photo and name with Indian tricolor Digital Seva Hub mark */}
      <div className="bg-[#0A1324] text-white border-b border-slate-800/90 px-3 sm:px-6 lg:px-8 py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Original Profile Photo + Branding: "TANSHU ONLINE" */}
          <div
            onClick={() => handleLinkClick('home')}
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer select-none shrink-0 group"
          >
            {/* Small circular profile photo using exact original image */}
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border-2 border-blue-500/70 shadow-xs shrink-0 bg-slate-800">
              <img
                src={media['brand.header']?.imageUrl || homepageBrand.profilePhoto || TANSHU_PROFILE_PHOTO}
                alt="Tanshu Online Founder & Instructor"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                style={{ borderRadius: '50%' }}
                loading="eager"
              />
            </div>

            {/* Brand symbol is an optional image; the official name is always kept as text. */}
            <div className="flex items-center gap-2 font-sans tracking-tight">
              {media['logo.homepage.header']?.imageUrl && <img src={media['logo.homepage.header'].imageUrl} alt="TANSHU ONLINE logo" className="h-7 w-7 shrink-0 object-contain" />}
              <span className="whitespace-nowrap text-sm font-black tracking-wide text-white sm:text-base">
                TANSHU <span className="text-blue-400">ONLINE</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5">
            <span className="flex flex-col gap-[3px] overflow-hidden rounded-sm">
              <span className="h-1 w-5 rounded-full bg-[#FF9933]" />
              <span className="h-1 w-5 rounded-full bg-white" />
              <span className="h-1 w-5 rounded-full bg-[#138808]" />
            </span>
            <span className="text-[10px] sm:text-xs font-black uppercase tracking-[.12em] text-white">Digital Seva Hub</span>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION BAR: Clean White Bar (No duplicated branding) */}
      <header className="bg-white/98 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          {/* Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-3 xl:gap-5 text-xs font-semibold text-slate-700">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleLinkClick(link.id)}
                  className={`inline-flex items-center rounded-lg border px-2.5 py-1.5 whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm cursor-pointer ${
                    isActive ? 'rounded-[3px_14px_3px_14px] border-violet-500 bg-[#F3E8FF] text-[#4C1D95] shadow-[inset_3px_0_0_#8B5CF6,0_3px_10px_rgba(109,40,217,0.13)]' : 'rounded-[3px_14px_3px_14px] border-violet-200 bg-white text-[#6D28D9] hover:bg-violet-50 hover:border-violet-400'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
            <a href="https://www.instagram.com/tanshuonline?obrf=MTY3dmhkNTV2cHk1Mw==" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[18px_5px_18px_5px] border border-[#E9A3C4] bg-[#FFF1F7] px-2.5 py-1.5 text-xs font-bold text-[#B83269] shadow-[0_2px_7px_rgba(190,24,93,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"><Instagram className="h-4 w-4" /> Instagram</a>
            <a href="https://www.facebook.com/share/19bDrHwUdD/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[5px_18px_18px_5px] border border-[#9CC7F2] bg-[#EDF6FF] px-3 py-1.5 text-xs font-bold text-[#1769AA] shadow-[0_2px_7px_rgba(23,105,170,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"><Facebook className="h-4 w-4" /> Facebook</a>
            <a href="https://youtube.com/@tanshuonline?si=MSwlXsajZRAZUl0-" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[4px_4px_15px_4px] border border-[#F2A09A] bg-[#FFF0EE] px-2.5 py-1.5 text-xs font-bold text-[#B4232F] shadow-[0_2px_7px_rgba(198,40,40,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"><Youtube className="h-4 w-4" /> YouTube</a>
            <a href="https://wa.me/919360714846" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-[18px_18px_18px_4px] border border-[#8ED7B7] bg-[#E9FFF5] px-2.5 py-1.5 text-xs font-bold text-[#087F5B] shadow-[0_2px_7px_rgba(8,127,91,0.10)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
          </nav>

          {/* Left on Mobile / Tablet: Quick section label */}
          <div className="lg:hidden flex items-center gap-1.5 text-xs font-bold text-slate-800"><span>{isHindi ? 'संपर्क' : 'Contact'}</span></div>

          {/* Right: Language Switcher ("हिंदी | English") + Customer Access + Explore Tools Action */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Homepage language switcher styled to match Advanced Passport Photo Studio */}
            <div
              className="inline-flex items-center gap-1 rounded-[16px_5px_16px_5px] border border-[#D6B56D]/70 bg-[#10243D] p-1.5 shadow-[0_4px_14px_rgba(11,28,53,0.24)] shadow-slate-900/20 select-none"
              title="भाषा बदलें / Switch Language"
              aria-label="Language selection"
            >
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                aria-pressed={language === 'hi'}
                className={`inline-flex h-7 w-[52px] shrink-0 items-center justify-center rounded-md px-2 py-1.5 text-[10px] font-extrabold transition-colors duration-200 sm:text-xs ${
                  language === 'hi'
                    ? 'rounded-[5px_12px_5px_12px] bg-gradient-to-br from-[#FFE7A8] to-[#E4B34F] text-[#17233F] shadow-md'
                    : 'rounded-full bg-gradient-to-r from-[#7DD3FC]/20 to-[#A5F3FC]/20 text-[#E0F2FE] ring-1 ring-cyan-200/30 hover:bg-white/15 hover:shadow-sm'
                }`}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={`inline-flex h-7 w-[52px] shrink-0 items-center justify-center rounded-md px-2 py-1.5 text-[10px] font-extrabold transition-colors duration-200 sm:text-xs ${
                  language === 'en'
                    ? 'rounded-full bg-gradient-to-r from-[#BDEBFF] to-[#78C8F2] text-[#103653] shadow-md'
                    : 'rounded-[5px_12px_5px_12px] bg-white/10 text-[#D9F3FF] ring-1 ring-white/15 hover:bg-white/20'
                }`}
              >
                EN
              </button>
            </div>

            {/* Customer Access / Login Trigger */}
            {onOpenCustomerAuth && (
              <button
                type="button"
                onClick={onOpenCustomerAuth}
                className="inline-flex h-8 w-9 shrink-0 items-center justify-center gap-1.5 rounded-[5px_18px_5px_18px] border border-[#9BC9E9] bg-[#EAF6FF] px-2.5 text-xs font-bold text-[#145A91] shadow-[0_2px_8px_rgba(20,90,145,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md cursor-pointer sm:w-[132px] sm:px-3"
                title={language === 'hi' ? 'ग्राहक लॉगिन एवं वीडियो एक्सेस' : 'Customer Access'}
              >
                <User className="w-3.5 h-3.5 text-[#C62828] shrink-0" />
                <span className="hidden sm:inline">
                  {language === 'hi' ? 'ग्राहक लॉगिन' : 'Customer Access'}
                </span>
              </button>
            )}

            {/* Explore CSC Tools now opens the sibling digital-tools platform directly. */}
            <a
              href="https://tanshu-digital-tools.pages.dev"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open TANSHU DIGITAL TOOLS in a new tab"
              title="TANSHU DIGITAL TOOLS"
              className="hidden h-8 w-[132px] shrink-0 items-center justify-center gap-1.5 rounded-[4px_16px_4px_16px] border border-[#A82C37] bg-[#C93645] px-3.5 py-1.5 text-xs font-bold tracking-wide text-white shadow-[0_3px_10px_rgba(185,28,53,0.24),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-md hover:brightness-105 whitespace-nowrap sm:inline-flex"
            >
              <span>{isHindi ? 'CSC टूल्स देखें' : 'Explore CSC Tools'}</span>
              <ArrowRight className="w-3.5 h-3.5 tanshu-cta-arrow" />
            </a>

            {/* Compact Sarkari Talk shortcut beside Explore CSC Tools. */}
            <a
              href="https://portal.sarkaritalk.workers.dev/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Sarkari Talk in a new tab"
              title="Sarkari Talk"
              className="hidden h-8 shrink-0 items-center justify-center rounded-[16px_16px_4px_16px] border border-[#08745E] bg-[#087F68] px-2.5 py-1.5 text-[10px] font-extrabold tracking-wide text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md hover:brightness-105 whitespace-nowrap sm:inline-flex"
            >
              <span>{isHindi ? 'सरकारी टॉक' : 'Sarkari Talk'}</span>
            </a>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2 shadow-lg animate-fadeIn">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`w-full text-left px-4 py-2.5 rounded-[4px_16px_4px_16px] border-l-[3px] text-xs font-bold transition-all cursor-pointer block ${
                  activeSection === link.id ? 'border-violet-500 bg-violet-50 text-violet-900' : 'border-violet-200 text-slate-700 hover:border-violet-400 hover:bg-violet-50'
                }`}
              >
                {link.label}
              </button>
            ))}
            <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <a href="https://www.instagram.com/tanshuonline?obrf=MTY3dmhkNTV2cHk1Mw==" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-[18px_5px_18px_5px] border border-[#E9A3C4] bg-[#FFF1F7] px-3 py-2 text-xs font-bold text-[#B83269] shadow-sm hover:-translate-y-0.5 hover:shadow-md"><Instagram className="h-4 w-4" /> Instagram</a>
              <a href="https://www.facebook.com/share/19bDrHwUdD/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-[5px_18px_18px_5px] border border-[#9CC7F2] bg-[#EDF6FF] px-3 py-2 text-xs font-bold text-[#1769AA] shadow-sm hover:-translate-y-0.5 hover:shadow-md"><Facebook className="h-4 w-4" /> Facebook</a>
              <a href="https://youtube.com/@tanshuonline?si=MSwlXsajZRAZUl0-" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-[4px_4px_15px_4px] border border-[#F2A09A] bg-[#FFF0EE] px-3 py-2 text-xs font-bold text-[#B4232F] shadow-sm hover:-translate-y-0.5 hover:shadow-md"><Youtube className="h-4 w-4" /> YouTube</a>
              <a href="https://wa.me/919360714846" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-[18px_18px_18px_4px] border border-[#8ED7B7] bg-[#E9FFF5] px-3 py-2 text-xs font-bold text-[#087F5B] shadow-sm hover:-translate-y-0.5 hover:shadow-md"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
            </div>

            {/* Mobile Customer Access Trigger */}
            {onOpenCustomerAuth && (
              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenCustomerAuth();
                  }}
                  className="w-full py-2 px-3 border border-blue-200 bg-gradient-to-r from-blue-50 to-sky-100 hover:from-blue-100 hover:to-sky-100 rounded-[8px_18px_8px_18px] text-xs font-bold text-[#145A91] flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <User className="w-4 h-4 text-[#C62828]" />
                  <span>{language === 'hi' ? 'ग्राहक लॉगिन एवं वीडियो एक्सेस' : 'Customer Video Access / Sign In'}</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href="https://tanshu-digital-tools.pages.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 bg-gradient-to-br from-[#F05A55] via-[#D94343] to-[#A91D3A] hover:brightness-105 text-white rounded-[18px_8px_18px_8px] text-xs font-bold text-center block shadow-sm"
              >
                {isHindi ? 'CSC टूल्स देखें' : 'Explore CSC Tools'}
              </a>
              <a
                href="https://portal.sarkaritalk.workers.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 bg-[#087F68] hover:bg-[#066B57] text-white rounded-[16px_16px_4px_16px] border border-emerald-900/20 text-xs font-bold text-center block shadow-sm"
              >
                {isHindi ? 'सरकारी टॉक' : 'Sarkari Talk'}
              </a>
            </div>
          </div>
        )}

        {/* Existing animated decorative strip retained below the navigation. */}
        <style>{`
          @keyframes tanshu-tricolor-flow {
            0% { background-position: 0% 50%; }
            100% { background-position: 200% 50%; }
          }
          .tanshu-tricolor-wrap {
            isolation: isolate;
            position: relative;
            z-index: 0;
            cursor: default;
          }
          .tanshu-tricolor-base {
            background: linear-gradient(90deg, #ff9933 0%, #ffb35e 18%, #fff 38%, #fff 58%, #138808 78%, #21a51b 100%);
            background-size: 220% 100%;
            animation: tanshu-tricolor-flow 6s linear infinite alternate;
          }
          .tanshu-tricolor-pointer {
            background: radial-gradient(115px circle at var(--tanshu-pointer-x, 50%) 50%, rgba(255,255,255,.95), rgba(255,153,51,.55) 22%, rgba(19,136,8,.35) 48%, transparent 76%);
            mix-blend-mode: screen;
            opacity: .9;
          }
          @media (prefers-reduced-motion: reduce) {
            .tanshu-tricolor-base { animation: none; }
          }
        `}</style>
        <div
          className="tanshu-tricolor-wrap h-[2.5px] w-full"
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const x = Math.max(0, Math.min(bounds.width, event.clientX - bounds.left));
            event.currentTarget.style.setProperty('--tanshu-pointer-x', `${(x / bounds.width) * 100}%`);
          }}
          onPointerLeave={(event) => event.currentTarget.style.removeProperty('--tanshu-pointer-x')}
          aria-hidden="true"
        >
          <div className="tanshu-tricolor-base absolute inset-0" />
          <div className="tanshu-tricolor-pointer absolute inset-x-0 -top-[8px] -bottom-[8px] pointer-events-none" />
        </div>
      </header>
    </div>
  );
};

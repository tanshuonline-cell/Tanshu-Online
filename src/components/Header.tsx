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
                    isActive ? 'border-violet-300 bg-violet-100 text-violet-900 shadow-sm' : 'border-violet-100 bg-violet-50/80 text-violet-800 hover:border-violet-200 hover:bg-violet-100'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
            <a href="https://www.instagram.com/tanshuonline?obrf=MTY3dmhkNTV2cHk1Mw==" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-pink-100 bg-pink-50 px-2.5 py-1.5 text-xs font-semibold text-[#B83269] transition-all duration-200 hover:-translate-y-0.5 hover:bg-pink-100 hover:shadow-sm"><Instagram className="h-4 w-4" /> Instagram</a>
            <a href="https://www.facebook.com/share/19bDrHwUdD/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-[#1769AA] transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-100 hover:shadow-sm"><Facebook className="h-4 w-4" /> Facebook</a>
            <a href="https://youtube.com/@tanshuonline?si=MSwlXsajZRAZUl0-" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-100 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-[#C62828] transition-all duration-200 hover:-translate-y-0.5 hover:bg-red-100 hover:shadow-sm"><Youtube className="h-4 w-4" /> YouTube</a>
            <a href="https://wa.me/919360714846" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-100 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-[#087F5B] transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-100 hover:shadow-sm"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
          </nav>

          {/* Left on Mobile / Tablet: Quick section label */}
          <div className="lg:hidden flex items-center gap-1.5 text-xs font-bold text-slate-800"><span>{isHindi ? 'संपर्क' : 'Contact'}</span></div>

          {/* Right: Language Switcher ("हिंदी | English") + Customer Access + Explore Tools Action */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Homepage language switcher styled to match Advanced Passport Photo Studio */}
            <div
              className="inline-flex items-center gap-1 rounded-xl border border-[#D6B56D]/60 bg-gradient-to-r from-[#10233F] to-[#1B3558] p-1 shadow-md shadow-slate-900/20 select-none"
              title="भाषा बदलें / Switch Language"
              aria-label="Language selection"
            >
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                aria-pressed={language === 'hi'}
                className={`inline-flex h-7 w-[52px] shrink-0 items-center justify-center rounded-md px-2 py-1.5 text-[10px] font-extrabold transition-colors duration-200 sm:text-xs ${
                  language === 'hi'
                    ? 'bg-gradient-to-r from-[#F6D58A] to-[#DDAA42] text-[#17233F] shadow-sm'
                    : 'text-slate-100 hover:bg-white/10 hover:shadow-sm'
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
                    ? 'bg-white text-slate-900 shadow-md'
                    : 'text-blue-100 hover:bg-white/10 hover:shadow-sm'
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
                className="inline-flex h-8 w-9 shrink-0 items-center justify-center gap-1.5 rounded-[8px_18px_8px_18px] border border-blue-300/80 bg-gradient-to-br from-white via-sky-50 to-blue-100 px-2.5 text-xs font-bold text-[#145A91] shadow-[0_2px_8px_rgba(20,90,145,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md cursor-pointer sm:w-[132px] sm:px-3"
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
              className="hidden h-8 w-[132px] shrink-0 items-center justify-center gap-1.5 rounded-[18px_8px_18px_8px] border border-rose-800/30 bg-gradient-to-br from-[#F05A55] via-[#D94343] to-[#A91D3A] px-3.5 py-1.5 text-xs font-bold tracking-wide text-white shadow-[0_3px_10px_rgba(185,28,53,0.24),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-md hover:brightness-105 whitespace-nowrap sm:inline-flex"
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
              className="hidden h-8 shrink-0 items-center justify-center rounded-lg border border-emerald-700/20 bg-gradient-to-r from-[#0C9A75] to-[#087F5B] px-2.5 py-1.5 text-[10px] font-extrabold tracking-wide text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md hover:brightness-105 whitespace-nowrap sm:inline-flex"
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
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer block ${
                  activeSection === link.id ? 'bg-red-50 text-[#C62828] font-bold' : 'text-slate-700 hover:bg-red-50 hover:text-[#C62828]'
                }`}
              >
                {link.label}
              </button>
            ))}
            <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <a href="https://www.instagram.com/tanshuonline?obrf=MTY3dmhkNTV2cHk1Mw==" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-pink-100 bg-pink-50 px-3 py-2 text-xs font-semibold text-[#B83269] hover:bg-pink-100"><Instagram className="h-4 w-4" /> Instagram</a>
              <a href="https://www.facebook.com/share/19bDrHwUdD/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-[#1769AA] hover:bg-blue-100"><Facebook className="h-4 w-4" /> Facebook</a>
              <a href="https://youtube.com/@tanshuonline?si=MSwlXsajZRAZUl0-" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-semibold text-[#C62828] hover:bg-red-100"><Youtube className="h-4 w-4" /> YouTube</a>
              <a href="https://wa.me/919360714846" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-semibold text-[#087F5B] hover:bg-emerald-100"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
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
                className="py-2.5 bg-gradient-to-r from-[#0C9A75] to-[#087F5B] hover:brightness-105 text-white rounded-lg text-xs font-bold text-center block shadow-sm"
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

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
  useEffect(() => {
    fetch('/api/homepage-content')
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data?.success) setHomepageBrand(data.content || {}); })
      .catch(() => {});
  }, []);
  const { language, setLanguage, t, isHindi } = useLanguage();
  const navLinks = [{ id: 'about', label: t('nav.about', 'About') }];

  const handleLinkClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  const socialLinks = [
    { label: 'Instagram', href: 'https://www.instagram.com/tanshuonline?obrf=MTY3dmhkNTV2cHk1Mw==', Icon: Instagram, tone: 'instagram' },
    { label: 'Facebook', href: 'https://www.facebook.com/share/19bDrHwUdD/', Icon: Facebook, tone: 'facebook' },
    { label: 'YouTube', href: 'https://youtube.com/@tanshuonline?si=MSwlXsajZRAZUl0-', Icon: Youtube, tone: 'youtube' },
    { label: 'WhatsApp', href: 'https://wa.me/919360714846', Icon: MessageCircle, tone: 'whatsapp' },
  ];

  const socialTone: Record<string, string> = {
    instagram: 'border-[#D9A4B8] bg-[#FFF8FA] text-[#963D61] hover:bg-[#FCEBF1]',
    facebook: 'border-[#A7C3DD] bg-[#F5F9FD] text-[#285B82] hover:bg-[#EAF3FB]',
    youtube: 'border-[#E2AAA0] bg-[#FFF8F5] text-[#A13D32] hover:bg-[#FCEDE9]',
    whatsapp: 'border-[#9CCBB5] bg-[#F4FBF6] text-[#176B4F] hover:bg-[#E8F6EE]',
  };

  const customerLabel = language === 'hi' ? 'ग्राहक लॉगिन' : 'Customer Access';
  const toolsLabel = isHindi ? 'CSC टूल्स देखें' : 'Explore CSC Tools';
  const sarkariLabel = isHindi ? 'सरकारी टॉक' : 'Sarkari Talk';

  return (
    <div className="sticky top-0 z-40 w-full shadow-[0_8px_24px_rgba(10,19,36,0.10)]">
      {/* Brand identity row */}
      <div className="border-b border-white/10 bg-[#0A1324] px-3 py-2.5 text-white sm:px-5 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="group flex min-w-0 shrink items-center gap-2.5 text-left"
            aria-label="Tanshu Online home"
          >
            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border-2 border-[#C7A45C] bg-slate-800 shadow-[0_0_0_3px_rgba(199,164,92,0.12)] sm:h-10 sm:w-10">
              <img
                src={media['brand.header']?.imageUrl || homepageBrand.profilePhoto || TANSHU_PROFILE_PHOTO}
                alt="Tanshu Online Founder & Instructor"
                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                loading="eager"
              />
            </span>
            <span className="flex min-w-0 items-center gap-2">
              {media['logo.homepage.header']?.imageUrl && (
                <img src={media['logo.homepage.header'].imageUrl} alt="TANSHU ONLINE logo" className="hidden h-7 w-7 shrink-0 object-contain sm:block" />
              )}
              <span className="whitespace-nowrap text-[13px] font-black tracking-[0.07em] text-white sm:text-base">
                TANSHU <span className="text-[#8CCBFA]">ONLINE</span>
              </span>
            </span>
          </button>

          <div className="flex shrink-0 items-center gap-2 rounded-full border border-[#D9BD7B]/25 bg-white/[0.045] px-2 py-1.5 sm:gap-2.5 sm:px-3">
            <span className="flex flex-col gap-[3px] overflow-hidden rounded-sm">
              <span className="h-[3px] w-4 rounded-full bg-[#FF9933] sm:w-5" />
              <span className="h-[3px] w-4 rounded-full bg-white sm:w-5" />
              <span className="h-[3px] w-4 rounded-full bg-[#138808] sm:w-5" />
            </span>
            <span className="text-[9px] font-extrabold uppercase tracking-[0.09em] text-[#F5E8C6] sm:text-[11px] sm:tracking-[0.13em]">Digital Seva Hub</span>
          </div>
        </div>
      </div>

      {/* Responsive navigation: full labels on wide screens, compact actions on medium screens */}
      <header className="border-b border-[#D9DDE4] bg-[#FBFCFE]/[0.98] backdrop-blur-xl">
        <div className="mx-auto flex min-h-[58px] max-w-7xl items-center justify-between gap-2 px-3 sm:px-5 lg:px-8">
          <nav className="hidden items-center gap-2 2xl:flex" aria-label="Main navigation">
            {navLinks.map(link => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                aria-current={activeSection === link.id ? 'page' : undefined}
                className={`rounded-[5px_15px_5px_15px] border px-3 py-2 text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                  activeSection === link.id
                    ? 'border-[#B99A55] bg-[#172B43] text-[#F8E9C1] shadow-[0_4px_12px_rgba(15,31,52,0.16)]'
                    : 'border-[#D8CBAE] bg-white text-[#31445C] hover:border-[#B99A55] hover:bg-[#FBF7EC]'
                }`}
              >{link.label}</button>
            ))}
            {socialLinks.map(({ label, href, Icon, tone }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${socialTone[tone]}`}>
                <Icon className="h-4 w-4" />{label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-1.5  xl:flex 2xl:hidden" aria-label="Main navigation">
            {navLinks.map(link => (
              <button key={link.id} type="button" onClick={() => handleLinkClick(link.id)}
                aria-current={activeSection === link.id ? 'page' : undefined}
                title={link.label}
                className={`grid h-9 w-9 place-items-center rounded-xl border text-xs font-bold transition-all ${
                  activeSection === link.id ? 'border-[#B99A55] bg-[#172B43] text-[#F8E9C1]' : 'border-[#D8CBAE] bg-white text-[#31445C] hover:bg-[#FBF7EC]'
                }`}>{link.label.slice(0, 1)}</button>
            ))}
            {socialLinks.map(({ label, href, Icon, tone }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
                className={`grid h-9 w-9 place-items-center rounded-xl border transition-all hover:-translate-y-0.5 hover:shadow-md ${socialTone[tone]}`}>
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 sm:gap-2">
            <div className="inline-flex shrink-0 items-center gap-0.5 rounded-xl border border-[#C7A45C] bg-gradient-to-br from-[#0B1B30] via-[#142E49] to-[#203D58] p-1 shadow-[0_3px_10px_rgba(11,28,53,0.20)]"
              title="भाषा बदलें / Switch Language" aria-label="Language selection">
              <button type="button" onClick={() => setLanguage('hi')} aria-pressed={language === 'hi'}
                className={`h-8 min-w-[42px] rounded-lg px-2 text-[11px] font-extrabold transition-colors sm:min-w-[48px] sm:text-xs ${
                  language === 'hi' ? 'bg-gradient-to-br from-[#FFE7A8] to-[#E4B34F] text-[#17233F] shadow-sm' : 'text-[#E0F2FE] hover:bg-white/10'
                }`}>हिंदी</button>
              <button type="button" onClick={() => setLanguage('en')} aria-pressed={language === 'en'}
                className={`h-8 min-w-[38px] rounded-lg px-2 text-[11px] font-extrabold transition-colors sm:min-w-[44px] sm:text-xs ${
                  language === 'en' ? 'bg-gradient-to-br from-[#BDEBFF] to-[#78C8F2] text-[#103653] shadow-sm' : 'text-[#D9F3FF] hover:bg-white/10'
                }`}>EN</button>
            </div>

            {onOpenCustomerAuth && (
              <button type="button" onClick={onOpenCustomerAuth}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-[6px_16px_6px_16px] border border-[#B99A55] bg-gradient-to-br from-[#172B43] to-[#263F5A] px-2 text-xs font-bold text-[#F8E9C1] shadow-[0_3px_10px_rgba(15,31,52,0.16)] transition-all hover:-translate-y-0.5 hover:brightness-110 sm:w-auto sm:min-w-[132px] sm:px-3"
                title={language === 'hi' ? 'ग्राहक लॉगिन एवं वीडियो एक्सेस' : 'Customer Access'}>
                <User className="h-4 w-4 shrink-0 text-[#E7C77F]" />
                <span className="hidden sm:inline">{customerLabel}</span>
              </button>
            )}

            <a href="https://tanshu-digital-tools.pages.dev" target="_blank" rel="noopener noreferrer"
              aria-label="Open TANSHU DIGITAL TOOLS in a new tab" title="TANSHU DIGITAL TOOLS"
              className="hidden h-10 shrink-0 items-center justify-center gap-1.5 rounded-[5px_15px_5px_15px] border border-[#8D2633] bg-gradient-to-br from-[#D94B50] via-[#B72F40] to-[#84283B] px-3 text-xs font-bold text-white shadow-[0_3px_10px_rgba(185,28,53,0.20)] transition-all hover:-translate-y-0.5 hover:brightness-105 2xl:inline-flex">
              {toolsLabel}<ArrowRight className="h-3.5 w-3.5" />
            </a>
            <a href="https://portal.sarkaritalk.workers.dev/" target="_blank" rel="noopener noreferrer"
              aria-label="Open Sarkari Talk in a new tab" title="Sarkari Talk"
              className="hidden h-10 shrink-0 items-center justify-center rounded-[15px_15px_5px_15px] border border-[#0A5D4E] bg-gradient-to-br from-[#159879] to-[#075B50] px-3 text-xs font-extrabold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:brightness-105 2xl:inline-flex">
              {sarkariLabel}
            </a>

            <button type="button" onClick={() => setMobileMenuOpen(open => !open)} aria-expanded={mobileMenuOpen}
              aria-controls="tanshu-mobile-navigation" aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#D6DCE5] bg-white text-[#172B43] shadow-sm transition-colors hover:border-[#B99A55] hover:bg-[#FBF7EC] 2xl:hidden">
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="tanshu-mobile-navigation" className="border-t border-[#E4E8EF] bg-white px-3 py-4 shadow-[0_14px_24px_rgba(10,19,36,0.12)] sm:px-5 2xl:hidden">
            <div className="mx-auto max-w-7xl space-y-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {navLinks.map(link => (
                  <button key={link.id} type="button" onClick={() => handleLinkClick(link.id)}
                    className={`rounded-xl border-l-4 px-4 py-3 text-left text-sm font-bold transition-colors ${
                      activeSection === link.id ? 'border-[#B99A55] bg-[#172B43] text-[#F8E9C1]' : 'border-[#D8CBAE] bg-[#FBFCFE] text-[#31445C] hover:bg-[#FBF7EC]'
                    }`}>{link.label}</button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {socialLinks.map(({ label, href, Icon, tone }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-2 py-2.5 text-xs font-bold transition-colors ${socialTone[tone]}`}>
                    <Icon className="h-4 w-4" />{label}
                  </a>
                ))}
              </div>

              {onOpenCustomerAuth && (
                <button type="button" onClick={() => { setMobileMenuOpen(false); onOpenCustomerAuth(); }}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[6px_17px_6px_17px] border border-[#B99A55] bg-gradient-to-r from-[#172B43] to-[#263F5A] px-4 py-3 text-sm font-bold text-[#F8E9C1] shadow-sm transition-all hover:brightness-110">
                  <User className="h-4 w-4 text-[#E7C77F]" />
                  {language === 'hi' ? 'ग्राहक लॉगिन एवं वीडियो एक्सेस' : 'Customer Access / Sign In'}
                </button>
              )}

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <a href="https://tanshu-digital-tools.pages.dev" target="_blank" rel="noopener noreferrer"
                  className="flex min-h-12 items-center justify-center gap-2 rounded-[5px_16px_5px_16px] border border-[#8D2633] bg-gradient-to-br from-[#D94B50] via-[#B72F40] to-[#84283B] px-3 py-3 text-sm font-bold text-white shadow-sm transition-all hover:brightness-110">
                  {toolsLabel}<ArrowRight className="h-4 w-4" />
                </a>
                <a href="https://portal.sarkaritalk.workers.dev/" target="_blank" rel="noopener noreferrer"
                  className="flex min-h-12 items-center justify-center rounded-[16px_16px_5px_16px] border border-[#0A5D4E] bg-gradient-to-br from-[#159879] to-[#075B50] px-3 py-3 text-sm font-bold text-white shadow-sm transition-all hover:brightness-110">
                  {sarkariLabel}
                </a>
              </div>
            </div>
          </div>
        )}

        <style>{`
          @keyframes tanshu-tricolor-flow {
            0% { background-position: 0% 50%; }
            100% { background-position: 200% 50%; }
          }
          .tanshu-tricolor-wrap { isolation: isolate; position: relative; z-index: 0; cursor: default; }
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
          @media (prefers-reduced-motion: reduce) { .tanshu-tricolor-base { animation: none; } }
        `}</style>
        <div className="tanshu-tricolor-wrap h-[2.5px] w-full" onPointerMove={event => {
          const bounds = event.currentTarget.getBoundingClientRect();
          const x = Math.max(0, Math.min(bounds.width, event.clientX - bounds.left));
          event.currentTarget.style.setProperty('--tanshu-pointer-x', `${(x / bounds.width) * 100}%`);
        }} onPointerLeave={event => event.currentTarget.style.removeProperty('--tanshu-pointer-x')} aria-hidden="true">
          <div className="tanshu-tricolor-base absolute inset-0" />
          <div className="tanshu-tricolor-pointer pointer-events-none absolute -inset-y-2 inset-x-0" />
        </div>
      </header>
    </div>
  );
};

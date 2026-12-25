import React, { useEffect, useState } from 'react';
import { Menu, X, ArrowRight, User, Instagram, Facebook, Youtube, MessageCircle, Info } from 'lucide-react';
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
    { label: 'Instagram', href: 'https://www.instagram.com/tanshuonline?obrf=MTY3dmhkNTV2cHk1Mw==', Icon: Instagram },
    { label: 'Facebook', href: 'https://www.facebook.com/share/19bDrHwUdD/', Icon: Facebook },
    { label: 'YouTube', href: 'https://youtube.com/@tanshuonline?si=MSwlXsajZRAZUl0-', Icon: Youtube },
    { label: 'WhatsApp', href: 'https://wa.me/919360714846', Icon: MessageCircle },
  ];

  const customerLabel = language === 'hi' ? 'ग्राहक लॉगिन' : 'Customer Access';
  const toolsLabel = isHindi ? 'CSC टूल्स देखें' : 'Explore CSC Tools';
  const sarkariLabel = isHindi ? 'सरकारी टॉक' : 'Sarkari Talk';

  return (
    <div className="sticky top-0 z-40 w-full">
      <header className="relative overflow-visible border-b border-[#D4B66F]/45 bg-[linear-gradient(110deg,#071426_0%,#10253D_48%,#09182B_100%)] text-white shadow-[0_12px_34px_rgba(3,10,22,.28)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3D58F]/80 to-transparent" />
        <div className="mx-auto flex min-h-[76px] max-w-[1440px] items-center justify-between gap-1 px-2 py-2.5 sm:gap-3 sm:px-5 lg:px-7 2xl:px-8">
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="group flex min-w-0 shrink-0 items-center gap-2 text-left sm:gap-3"
            aria-label="Tanshu Online home"
          >
            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border-2 border-[#D8B96D] bg-[#13243A] shadow-[0_0_0_3px_rgba(216,185,109,.12),0_5px_15px_rgba(0,0,0,.25)] sm:h-11 sm:w-11">
              <img
                src={media['brand.header']?.imageUrl || homepageBrand.profilePhoto || TANSHU_PROFILE_PHOTO}
                alt="Tanshu Online Founder & Instructor"
                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                loading="eager"
              />
            </span>
            <span className="flex min-w-0 flex-col justify-center">
              <span className="whitespace-nowrap text-[12px] font-black tracking-[0.055em] text-white sm:text-[15px] sm:tracking-[0.075em]">
                TANSHU <span className="text-[#E7C77F]">ONLINE</span>
              </span>
              <span className="mt-0.5 hidden text-[9px] font-semibold tracking-[0.19em] text-[#AFC2D5] sm:block">DIGITAL SEVA • LEARN • GROW</span>
            </span>
            <span className="ml-1 hidden h-8 w-px bg-gradient-to-b from-transparent via-[#D8B96D]/60 to-transparent xl:block" />
            <span className="hidden items-center gap-2 rounded-full border border-[#D8B96D]/25 bg-white/[0.045] px-3 py-2 xl:inline-flex">
              <span className="flex flex-col gap-[3px] overflow-hidden rounded-sm">
                <span className="h-[3px] w-4 rounded-full bg-[#FF9933]" />
                <span className="h-[3px] w-4 rounded-full bg-white" />
                <span className="h-[3px] w-4 rounded-full bg-[#138808]" />
              </span>
              <span className="whitespace-nowrap text-[9px] font-extrabold uppercase tracking-[0.12em] text-[#F1DFB4]">Digital Seva Hub</span>
            </span>
          </button>

          <nav className="hidden shrink-0 items-center gap-1 xl:flex" aria-label="Main navigation">
            {navLinks.map(link => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                aria-current={activeSection === link.id ? 'page' : undefined}
                className={`inline-flex h-10 items-center gap-2 rounded-full px-3 text-[12px] font-bold transition-colors duration-150 ${
                  activeSection === link.id
                    ? 'bg-white/10 text-[#F4D995] ring-1 ring-inset ring-[#D8B96D]/45'
                    : 'text-[#D7E2ED] hover:bg-white/[0.07] hover:text-white'
                }`}
              ><Info className="h-4 w-4 text-[#D8B96D]" />{link.label}</button>
            ))}
            <span className="mx-1 h-6 w-px bg-white/15" />
            {socialLinks.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[0.045] text-[#DCE7F1] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#D8B96D]/70 hover:bg-[#D8B96D]/10 hover:text-[#F4D995]"
              ><Icon className="h-4 w-4" /></a>
            ))}
          </nav>

          <div className="flex min-w-0 shrink-0 items-center justify-end gap-1 sm:gap-2.5">
            <div
              className="inline-flex h-10 w-[96px] shrink-0 items-center gap-0.5 rounded-full border border-[#D6B66C]/70 bg-[#081629] p-1 shadow-[inset_0_1px_4px_rgba(0,0,0,.35)] sm:w-[104px]"
              title="भाषा बदलें / Switch Language"
              aria-label="Language selection"
            >
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                aria-pressed={language === 'hi'}
                className={`flex h-8 w-[45px] shrink-0 items-center justify-center rounded-full px-1 text-[11px] font-extrabold leading-none transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C979] sm:w-[49px] ${
                  language === 'hi' ? 'bg-gradient-to-b from-[#F8E5B2] to-[#D6AD58] text-[#142238] shadow-sm' : 'text-[#E7D9B8] hover:bg-white/10'
                }`}
              >हिंदी</button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={`flex h-8 w-[41px] shrink-0 items-center justify-center rounded-full px-1 text-[11px] font-extrabold leading-none transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C979] sm:w-[45px] ${
                  language === 'en' ? 'bg-gradient-to-b from-[#D9F1FF] to-[#8DCDF0] text-[#12334D] shadow-sm' : 'text-[#D8EAF5] hover:bg-white/10'
                }`}
              >EN</button>
            </div>

            {onOpenCustomerAuth && (
              <button
                type="button"
                onClick={onOpenCustomerAuth}
                title={language === 'hi' ? 'ग्राहक लॉगिन एवं वीडियो एक्सेस' : 'Customer Access'}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[#E1C47C] bg-gradient-to-b from-[#F3D995] to-[#C99C45] px-0 text-[#17263A] shadow-[0_4px_14px_rgba(0,0,0,.2)] transition-all duration-150 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4D995] sm:w-[148px] sm:px-3"
              >
                <User className="h-4 w-4 shrink-0" />
                <span className="hidden whitespace-nowrap text-[11px] font-extrabold sm:inline">{customerLabel}</span>
              </button>
            )}

            <a
              href="https://tanshu-digital-tools.pages.dev"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open TANSHU DIGITAL TOOLS in a new tab"
              title="TANSHU DIGITAL TOOLS"
              className="hidden h-10 w-[148px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#E4B5A0]/65 bg-gradient-to-r from-[#8D3441] to-[#632B3D] px-3 text-[11px] font-extrabold text-[#FFF2E8] shadow-[0_4px_13px_rgba(0,0,0,.18)] transition-all hover:-translate-y-0.5 hover:brightness-110 2xl:inline-flex"
            >{toolsLabel}<ArrowRight className="h-3.5 w-3.5 shrink-0" /></a>

            <a
              href="https://portal.sarkaritalk.workers.dev/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Sarkari Talk in a new tab"
              title="Sarkari Talk"
              className="hidden h-10 w-[112px] shrink-0 items-center justify-center rounded-full border border-[#65B8A1]/55 bg-[#0D594E]/75 px-3 text-[11px] font-extrabold text-[#D7F5E9] transition-all hover:-translate-y-0.5 hover:bg-[#11715F] 2xl:inline-flex"
            >{sarkariLabel}</a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(open => !open)}
              aria-expanded={mobileMenuOpen}
              aria-controls="tanshu-mobile-navigation"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#D8B96D]/45 bg-white/[0.06] text-[#F2D995] transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4D995] 2xl:hidden"
            >{mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div id="tanshu-mobile-navigation" className="border-t border-[#D8B96D]/25 bg-[#0A192C] px-3 py-4 shadow-[0_18px_28px_rgba(0,0,0,.28)] sm:px-5 2xl:hidden">
            <div className="mx-auto max-w-[1400px] space-y-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {navLinks.map(link => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleLinkClick(link.id)}
                    className={`flex min-h-11 items-center gap-2 rounded-xl border px-4 py-3 text-left text-sm font-bold transition-colors ${
                      activeSection === link.id ? 'border-[#D8B96D]/70 bg-white/10 text-[#F4D995]' : 'border-white/10 bg-white/[0.035] text-[#E0EAF3] hover:border-[#D8B96D]/40 hover:bg-white/[0.07]'
                    }`}
                  ><Info className="h-4 w-4 text-[#D8B96D]" />{link.label}</button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {socialLinks.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-2 py-2.5 text-xs font-bold text-[#E0EAF3] transition-colors hover:border-[#D8B96D]/45 hover:bg-white/[0.08]"
                  ><Icon className="h-4 w-4 text-[#E5C77D]" />{label}</a>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <a
                  href="https://tanshu-digital-tools.pages.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D68B82]/60 bg-gradient-to-r from-[#8D3441] to-[#632B3D] px-3 py-3 text-sm font-extrabold text-[#FFF2E8] shadow-sm transition-all hover:brightness-110"
                >{toolsLabel}<ArrowRight className="h-4 w-4" /></a>
                <a
                  href="https://portal.sarkaritalk.workers.dev/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center justify-center rounded-xl border border-[#65B8A1]/45 bg-[#0D594E]/75 px-3 py-3 text-sm font-extrabold text-[#D7F5E9] transition-all hover:bg-[#11715F]"
                >{sarkariLabel}</a>
              </div>
            </div>
          </div>
        )}

        <div className="h-[3px] w-full bg-[linear-gradient(90deg,#FF9933_0%,#F7F3E9_48%,#138808_100%)] shadow-[0_1px_5px_rgba(255,255,255,.12)]" />
      </header>
    </div>
  );
};

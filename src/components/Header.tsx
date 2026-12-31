import React, { useEffect, useState } from 'react';
import { Menu, X, ArrowRight, User, Instagram, Facebook, Youtube, Info, Send, Landmark, BookOpen, GraduationCap, Wrench, ScrollText } from 'lucide-react';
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

  const WhatsAppMark: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.08 0C5.5 0 .15 5.35.15 11.93c0 2.1.55 4.15 1.6 5.96L.05 24l6.26-1.64a11.9 11.9 0 0 0 5.77 1.47h.01c6.58 0 11.93-5.35 11.93-11.93 0-3.19-1.24-6.19-3.5-8.42ZM12.09 21.8a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.85 9.85 0 0 1-1.51-5.26c0-5.45 4.43-9.88 9.88-9.88 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.43 9.88-9.88 9.88Zm5.42-7.4c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.27.5 1.7.64.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );

  const socialLinks = [
    { label: 'Instagram', labelHi: 'Instagram', shortLabel: 'Instagram', href: 'https://www.instagram.com/tanshuonline?obrf=MTY3dmhkNTV2cHk1Mw==', Icon: Instagram, hoverClass: 'hover:border-transparent hover:bg-gradient-to-tr hover:from-[#FEDA75] hover:via-[#D62976] hover:to-[#4F5BD5] hover:text-white' },
    { label: 'Facebook', labelHi: 'Facebook', shortLabel: 'Facebook', href: 'https://www.facebook.com/share/19bDrHwUdD/', Icon: Facebook, hoverClass: 'hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white' },
    { label: 'YouTube', labelHi: 'YouTube', shortLabel: 'YouTube', href: 'https://youtube.com/@tanshuonline?si=MSwlXsajZRAZUl0-', Icon: Youtube, hoverClass: 'hover:border-[#FF0033] hover:bg-[#FF0033] hover:text-white' },
    { label: 'WhatsApp', labelHi: 'WhatsApp', shortLabel: 'WhatsApp', href: 'https://wa.me/919360714846', Icon: WhatsAppMark, hoverClass: 'hover:border-[#25D366] hover:bg-[#25D366] hover:text-white' },
    { label: 'Telegram Channel Join करें', labelHi: 'Telegram चैनल जॉइन करें', shortLabel: 'Telegram', href: 'https://t.me/Tanshuonlinehelp', Icon: Send, hoverClass: 'hover:border-[#229ED9] hover:bg-[#229ED9] hover:text-white' },
    { label: 'WhatsApp Channel Join करें', labelHi: 'WhatsApp चैनल जॉइन करें', shortLabel: 'WA Channel', href: 'https://whatsapp.com/channel/0029Vb7JHqLJkK7CabIPPj3k', Icon: WhatsAppMark, hoverClass: 'hover:border-[#25D366] hover:bg-[#25D366] hover:text-white' },
  ];

  const headerShortcuts = [
    { label: isHindi ? 'डिजिटल सेवा सेंटर' : 'Digital Seva Center', href: '/digital-seva', Icon: Landmark, tone: 'header-shortcut header-shortcut-seva' },
    { label: 'Real Step', href: '/document-library', Icon: BookOpen, tone: 'header-shortcut header-shortcut-guide' },
    { label: isHindi ? 'सीखो और कमाओ' : 'Learn & Earn', href: '/academy', Icon: GraduationCap, tone: 'header-shortcut header-shortcut-academy' },
  ];

  const customerLabel = 'Admin';
  const toolsLabel = 'CSC Tools';
  const sarkariLabel = isHindi ? 'सरकारी टॉक' : 'Sarkari Talk';

  return (
    <div className="sticky top-0 z-40 w-full">
      <style>{`
        .header-shortcut { color:#fff !important; font-weight:800; text-shadow:0 1px 2px rgba(0,0,0,.8); box-shadow:0 3px 9px rgba(0,0,0,.18); }
        .header-shortcut-seva { background:#145442; border-color:#55b99b; }
        .header-shortcut-seva:hover { background:#217b60; border-color:#9be8cf; box-shadow:0 0 13px rgba(69,205,164,.3); }
        .header-shortcut-guide { background:#173e60; border-color:#6aaed8; }
        .header-shortcut-guide:hover { background:#28658e; border-color:#b4e3ff; box-shadow:0 0 13px rgba(94,184,238,.3); }
        .header-shortcut-academy { background:#624516; border-color:#d2aa55; }
        .header-shortcut-academy:hover { background:#896522; border-color:#f5d78e; box-shadow:0 0 13px rgba(231,185,82,.3); }
        .header-shortcut-icon { transform-origin:center; }
        .header-draw-icon { overflow:visible; clip-path:inset(0 100% 0 0); animation:header-icon-reveal 3.4s ease-in-out infinite; }
        .header-draw-icon path, .header-draw-icon circle, .header-draw-icon rect, .header-draw-icon polyline, .header-draw-icon line {
          stroke-dasharray:38; stroke-dashoffset:38; animation:header-icon-draw 3.4s ease-in-out infinite;
        }
        .header-draw-icon path:nth-of-type(2), .header-draw-icon circle:nth-of-type(2) { animation-delay:.08s; }
        .header-draw-icon path:nth-of-type(3), .header-draw-icon circle:nth-of-type(3) { animation-delay:.16s; }
        .header-social-icon { color:#F0DCA9; filter:drop-shadow(0 0 2px rgba(240,220,169,.18)); }
        .header-social-link:hover .header-social-icon { color:#fff; filter:drop-shadow(0 0 5px currentColor); }
        .header-admin-icon { color:#27364B; }
        .header-tools-label { display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:.92; letter-spacing:.01em; }
        .header-sarkari-label { display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:.92; letter-spacing:.01em; }
        .header-shortcut-seva .header-shortcut-icon { animation:seva-build 3.2s ease-in-out infinite, header-icon-reveal 3.4s ease-in-out infinite; }
        .header-shortcut-guide .header-shortcut-icon { animation:guide-page 2.8s ease-in-out infinite, header-icon-reveal 3.4s ease-in-out infinite; }
        .header-shortcut-academy .header-shortcut-icon { animation:academy-lift 2.6s ease-in-out infinite, header-icon-reveal 3.4s ease-in-out infinite; }
        .header-arrow-motion { animation:header-arrow-drift 2.6s ease-in-out infinite; }
        @keyframes header-icon-draw { 0%{stroke-dashoffset:38;opacity:.35} 28%{stroke-dashoffset:0;opacity:1} 62%{stroke-dashoffset:0;opacity:1} 88%,100%{stroke-dashoffset:-38;opacity:.18} }
        @keyframes header-icon-reveal { 0%{clip-path:inset(0 100% 0 0);opacity:.25} 28%{clip-path:inset(0 0 0 0);opacity:1} 62%{clip-path:inset(0 0 0 0);opacity:1} 88%,100%{clip-path:inset(0 0 0 100%);opacity:.2} }
        @keyframes seva-build { 0%,100%{transform:scale(1);opacity:1} 45%{transform:scale(.78);opacity:.68} 65%{transform:scale(1.08);opacity:1} }
        @keyframes guide-page { 0%,100%{transform:perspective(30px) rotateY(0)} 35%{transform:perspective(30px) rotateY(-32deg)} 65%{transform:perspective(30px) rotateY(8deg)} }
        @keyframes academy-lift { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-2px)} }
        @keyframes header-arrow-drift { 0%,100%{transform:translateX(0)} 50%{transform:translateX(3px)} }
        @media (prefers-reduced-motion: reduce) { .header-shortcut-icon,.header-arrow-motion,.header-draw-icon,.header-draw-icon path,.header-draw-icon circle,.header-draw-icon rect,.header-draw-icon polyline,.header-draw-icon line { animation:none !important; stroke-dashoffset:0 !important; } }
      `}</style>
      <header className="relative overflow-visible border-b border-[#D4B66F]/45 bg-[linear-gradient(110deg,#071426_0%,#10253D_48%,#09182B_100%)] text-white shadow-[0_12px_34px_rgba(3,10,22,.28)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F3D58F]/80 to-transparent" />
        <div className="mx-auto flex min-h-[68px] max-w-[1600px] items-center justify-between gap-1 px-2 py-1.5 sm:min-h-[74px] sm:gap-3 sm:px-5 sm:py-2 lg:px-7 2xl:px-8">
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="group flex min-w-0 shrink-0 items-center gap-2 text-left sm:gap-3"
            aria-label="Tanshu Online home"
          >
            <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full border-2 border-[#D8B96D] bg-[#13243A] shadow-[0_0_0_3px_rgba(216,185,109,.12),0_5px_15px_rgba(0,0,0,.25)] sm:h-10 sm:w-10">
              <img
                data-visual-editor-key="brand.header.image"
                src={media['brand.header']?.imageUrl || homepageBrand.profilePhoto || TANSHU_PROFILE_PHOTO}
                alt="Tanshu Online Founder & Instructor"
                className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                loading="eager"
              />
            </span>
            <span className="flex min-w-0 flex-col justify-center">
              <span style={{fontFamily:"'Plus Jakarta Sans', Arial, sans-serif",fontStyle:"normal",fontWeight:800,letterSpacing:"normal"}} className="inline-flex items-baseline whitespace-nowrap text-[13px] font-extrabold text-white sm:text-[17px]">
                <span>TANSHU</span><span className="ml-[0.32em] text-[#E7C77F]">ONLINE</span>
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

          <nav className="hidden shrink-0 items-center gap-1 2xl:flex" aria-label="Main navigation">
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
            {socialLinks.map(({ label, labelHi, href, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                aria-label={isHindi ? labelHi : label} title={isHindi ? labelHi : label}
                className={`header-social-link grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-white/[.045] text-[#DCE7F1] transition-all duration-150 hover:-translate-y-0.5 ${socialLinks.find(item => item.label === label)?.hoverClass || ''}`}>
                <Icon className="header-draw-icon header-social-icon h-3.5 w-3.5" />
              </a>
            ))}
            <span className="mx-1 h-6 w-px bg-white/15" />
            {headerShortcuts.map(({ label, href, Icon, tone }) => (
              <a key={href} href={href} aria-label={label} title={label}
                className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-full border px-2 text-[9px] font-extrabold whitespace-nowrap transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.035] ${tone}`}>
                <Icon className="header-shortcut-icon header-draw-icon h-3.5 w-3.5 shrink-0" /><span>{label}</span>
              </a>
            ))}
          </nav>

          <div className="flex min-w-0 shrink-0 items-center justify-end gap-1 sm:gap-2.5">
            <div
              className="inline-flex h-8 w-[82px] shrink-0 items-center gap-0.5 rounded-full border border-[#D6B66C]/70 bg-[#081629] p-0.5 shadow-[inset_0_1px_4px_rgba(0,0,0,.35)] sm:w-[86px]"
              title="भाषा बदलें / Switch Language"
              aria-label="Language selection"
            >
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                aria-pressed={language === 'hi'}
                className={`flex h-7 w-[39px] shrink-0 items-center justify-center rounded-full px-1 text-[10px] font-extrabold leading-none transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C979] sm:w-[41px] ${
                  language === 'hi' ? 'bg-gradient-to-b from-[#F8E5B2] to-[#D6AD58] text-[#142238] shadow-sm' : 'text-[#E7D9B8] hover:bg-white/10'
                }`}
              >हिंदी</button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={`flex h-7 w-[35px] shrink-0 items-center justify-center rounded-full px-1 text-[10px] font-extrabold leading-none transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C979] sm:w-[37px] ${
                  language === 'en' ? 'bg-gradient-to-b from-[#D9F1FF] to-[#8DCDF0] text-[#12334D] shadow-sm' : 'text-[#D8EAF5] hover:bg-white/10'
                }`}
              >EN</button>
            </div>

            {onOpenCustomerAuth && (
              <button
                type="button"
                onClick={onOpenCustomerAuth}
                title="Admin access"
                className="inline-flex h-8 w-[90px] shrink-0 items-center justify-center gap-1 rounded-full border border-[#E1C47C] bg-gradient-to-b from-[#F3D995] to-[#C99C45] px-2 text-[#17263A] shadow-[0_4px_14px_rgba(0,0,0,.2)] transition-all duration-150 hover:-translate-y-0.5 hover:scale-[1.04] hover:brightness-105 hover:shadow-[0_0_14px_rgba(243,217,149,.42)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4D995]"
              >
                <User className="header-draw-icon header-admin-icon h-4 w-4 shrink-0" />
                <span className="hidden whitespace-nowrap text-[11px] font-extrabold sm:inline">{customerLabel}</span>
              </button>
            )}

            <a
              href="https://tanshu-digital-tools.pages.dev"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open TANSHU DIGITAL TOOLS in a new tab"
              title="TANSHU DIGITAL TOOLS"
              className="hidden h-8 w-[84px] shrink-0 items-center justify-center gap-1 rounded-full border border-[#E4B5A0]/65 bg-gradient-to-r from-[#8D3441] to-[#632B3D] px-2 text-[10px] font-extrabold text-[#FFF2E8] shadow-[0_4px_13px_rgba(0,0,0,.18)] transition-all duration-150 hover:-translate-y-0.5 hover:scale-[1.04] hover:brightness-110 hover:shadow-[0_0_14px_rgba(180,72,88,.45)] 2xl:inline-flex"
            ><Wrench className="header-draw-icon h-3.5 w-3.5 shrink-0" /><span className="header-tools-label"><span>CSC</span><span>Tools</span></span><ArrowRight className="header-arrow-motion h-3.5 w-3.5 shrink-0" /></a>

            <a
              href="https://portal.sarkaritalk.workers.dev/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Sarkari Talk in a new tab"
              title="Sarkari Talk"
              className="hidden h-8 w-[88px] shrink-0 items-center justify-center rounded-full border border-[#55D6B5] bg-[#063B35] px-2 text-[10px] font-extrabold text-white [text-shadow:0_1px_3px_rgba(0,0,0,.95)] shadow-[0_3px_10px_rgba(0,0,0,.28)] transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.04] hover:border-[#9AF2D9] hover:bg-[#075B50] hover:shadow-[0_0_14px_rgba(57,220,177,.38)] 2xl:inline-flex"
            ><ScrollText className="header-draw-icon h-3.5 w-3.5 shrink-0" /><span className="header-sarkari-label"><span>Sarkari</span><span>Talk</span></span><ArrowRight className="header-arrow-motion h-3.5 w-3.5 shrink-0" /></a>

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

              <div className="grid grid-cols-3 gap-2">
                {socialLinks.map(({ label, labelHi, shortLabel, href, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                    aria-label={isHindi ? labelHi : label} title={isHindi ? labelHi : label}
                    className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/[.045] px-1.5 py-2.5 text-[10px] font-bold text-[#E0EAF3] transition-colors ${socialLinks.find(item => item.label === label)?.hoverClass || ''}`}>
                    <Icon className="header-draw-icon header-social-icon h-4 w-4 shrink-0" /><span className="truncate">{shortLabel}</span>
                  </a>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {headerShortcuts.map(({ label, href, Icon, tone }) => (
                  <a key={href} href={href} className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-extrabold transition-all ${tone}`}>
                    <Icon className="header-shortcut-icon header-draw-icon h-4 w-4 shrink-0" /><span className="truncate">{label}</span>
                  </a>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <a
                  href="https://tanshu-digital-tools.pages.dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#D68B82]/60 bg-gradient-to-r from-[#8D3441] to-[#632B3D] px-3 py-3 text-sm font-extrabold text-[#FFF2E8] shadow-sm transition-all hover:brightness-110"
                ><Wrench className="header-draw-icon h-4 w-4" /><span className="header-tools-label"><span>CSC</span><span>Tools</span></span><ArrowRight className="header-arrow-motion h-4 w-4" /></a>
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

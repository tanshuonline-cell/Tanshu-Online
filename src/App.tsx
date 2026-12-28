import React, { useState, useEffect } from 'react';
import { SiteMediaProvider, useSiteMedia } from './context/SiteMediaContext';
import { AdvancedPhotoStudioShell } from './components/tools/AdvancedPhotoStudioShell';
import { Header, TANSHU_PROFILE_PHOTO } from './components/Header';
import { CscToolkitSeoPage } from './components/CscToolkitSeoPage';
import { Hero } from './components/Hero';
import { HomepageCustomSections } from './components/HomepageCustomSections';
import { BusinessServicesShowcase } from './features/business-services/BusinessServicesShowcase';
import ExpandedGovernmentServices from './components/ExpandedGovernmentServices';
import { HomepageFeatureHighlights, HomepageServiceShortcuts, HomepageIntroOverview } from './components/HomepageServiceShortcuts';
import { HomepagePremiumGuidesSection } from './components/HomepagePremiumGuidesSection';
import { HomepageOpeningExperience } from './components/HomepageOpeningExperience';
import { LiveActivityWidget } from './components/LiveActivityWidget';
import { SarkariTalkFloatingBadge } from './components/SarkariTalkFloatingBadge';
import { DigitalToolsFloatingBadge } from './components/DigitalToolsFloatingBadge';
import { TotalVisitorsCounter } from './components/TotalVisitorsCounter';
import { ReadyToUseTools } from './components/ReadyToUseTools';
import { MembershipPlansSection } from './components/MembershipPlansSection';
import { LatestVideos } from './components/LatestVideos';
import { AcademyHomePromos, AcademyPage } from './components/academy/AcademyExperience';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { LegalInformationPage, LEGAL_PAGE_PATHS } from './components/LegalInformationPage';
import { UniversalToolModal } from './components/tools/UniversalToolModal';
import { WhatsAppSelfiePassportTool } from './components/tools/WhatsAppSelfiePassportTool';
import { InstantMultiCustomerPhotoMaker } from './components/tools/InstantMultiCustomerPhotoMaker';
import { VideoLearningCenter } from './components/video/VideoLearningCenter';
import { CompleteVideoCatalog } from './components/video/CompleteVideoCatalog';
import { VideoDetailPage } from './components/video/VideoDetailPage';
import { VideoPaymentReceipt, VideoPaymentReceiptData } from './components/video/VideoPaymentReceipt';
import DigitalSevaPage from './features/digital-seva/DigitalSevaPage';
import DigitalSevaAdminPage from './features/digital-seva/DigitalSevaAdminPage';
import PremiumGuidesRoute from './features/premium-guides/PremiumGuidesRoute';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CustomerAuthModal } from './components/auth/CustomerAuthModal';
import { CustomerContactGate } from './components/auth/CustomerContactGate';
import { CspToolAccess } from './components/auth/CspToolAccess';
import { ToolItem, GovernmentService, GovernmentScheme, VideoGuide, AdminUser } from './types';
import { LATEST_VIDEOS } from './data/videosData';

const ACTIVE_CSC_TOOL_IDS = new Set([
  'advanced-passport-photo-studio',
  'pdf-to-pvc-card-auto-cropper',
  'whatsapp-selfie-to-passport-photo',
  'instant-multi-customer-photo-maker',
  'photo-signature-resizer',
  'auto-document-cropper',
  'photo-background-remover',
]);

const HIDDEN_PREMIUM_VIDEO_IDS = new Set(['video_1793576406875', 'video_1793570249064', 'video_1793569224346']);
const PUBLIC_FALLBACK_VIDEOS = LATEST_VIDEOS.filter((video) => !HIDDEN_PREMIUM_VIDEO_IDS.has(video.id));

function AppContent() {
  const { media } = useSiteMedia();
  const [currentPage, setCurrentPage] = useState<'home' | 'videos' | 'video-detail' | 'academy' | 'admin'>('home');
  // Apply one gentle, page-wide reveal to homepage sections while preserving each section's own card animations.
  useEffect(() => {
    if (currentPage !== 'home') return;
    const main = document.querySelector('main');
    if (!main) return;
    const sections = Array.from(main.querySelectorAll<HTMLElement>(':scope > *:not(:first-child):not([aria-hidden="true"])')).filter(section => !section.matches('#business-services'));
    // Keep Video Learning Center in the same slow, premium scroll-reveal sequence even when nested inside a homepage wrapper.
    const videoLearningSection = main.querySelector<HTMLElement>('#video-learning-center');
    if (videoLearningSection && !sections.includes(videoLearningSection)) sections.push(videoLearningSection);
    if (!sections.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const style = document.createElement('style');
    style.setAttribute('data-homepage-reveal-style', 'true');
    style.textContent = '.home-page-reveal{opacity:0;transform:translate3d(0,22px,0);transition:opacity 1.05s cubic-bezier(.2,.75,.25,1),transform 1.05s cubic-bezier(.2,.75,.25,1)}.home-page-reveal.is-page-visible{opacity:1;transform:translate3d(0,0,0)}.home-page-reveal.is-page-visible svg{animation:homepage-icon-arrive .68s cubic-bezier(.2,.8,.2,1) both}.home-page-reveal .tanshu-cta-arrow{transition:transform .28s ease}.home-page-reveal a:hover .tanshu-cta-arrow,.home-page-reveal button:hover .tanshu-cta-arrow{transform:translateX(4px)}@keyframes homepage-icon-arrive{0%{opacity:0;transform:translateY(7px) scale(.72) rotate(-10deg)}70%{opacity:1;transform:translateY(-1px) scale(1.08) rotate(2deg)}100%{opacity:1;transform:translateY(0) scale(1) rotate(0)}}.homepage-divider-glint{animation:homepage-divider-glint 3.8s ease-in-out infinite}@keyframes homepage-divider-glint{0%,100%{opacity:.35;transform:scaleX(.72)}50%{opacity:1;transform:scaleX(1.25)}}@media(prefers-reduced-motion:reduce){.home-page-reveal{opacity:1;transform:none;transition:none}.home-page-reveal.is-page-visible svg,.home-page-reveal .tanshu-cta-arrow,.homepage-divider-glint{animation:none;transition:none;transform:none}}';
    document.head.appendChild(style);
    sections.forEach(section => section.classList.add('home-page-reveal'));
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-page-visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    sections.forEach(section => observer.observe(section));
    return () => {
      observer.disconnect();
      sections.forEach(section => section.classList.remove('home-page-reveal', 'is-page-visible'));
      style.remove();
    };
  }, [currentPage]);

  const [selectedDetailVideo, setSelectedDetailVideo] = useState<VideoGuide | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [adminCopyAllowed, setAdminCopyAllowed] = useState(false);
  const [paymentReturnNotice, setPaymentReturnNotice] = useState<{ type: 'success' | 'warning'; message: string } | null>(null);
  const [paymentReturnReceipt, setPaymentReturnReceipt] = useState<VideoPaymentReceiptData | null>(null);

  // Confirm the HttpOnly admin session with the server before allowing copy access.
  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth/check', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active) setAdminCopyAllowed(Boolean(data?.authenticated && data?.user?.role));
      })
      .catch(() => {
        if (active) setAdminCopyAllowed(false);
      });
    return () => { active = false; };
  }, []);

  // Deter ordinary copy attempts while preserving text selection and tool workspaces.
  useEffect(() => {
    const handleCopy = (event: ClipboardEvent) => {
      if (adminCopyAllowed) return;
      const selection = window.getSelection();
      const anchorNode = selection?.anchorNode;
      const element = anchorNode instanceof Element ? anchorNode : anchorNode?.parentElement;
      if (element?.closest('input, textarea, select, [contenteditable="true"], [data-copy-allowed], pre, code')) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"], [data-copy-allowed], pre, code')) return;
      event.preventDefault();
    };
    document.addEventListener('copy', handleCopy);
    return () => document.removeEventListener('copy', handleCopy);
  }, [adminCopyAllowed]);
  const [catalogVideos, setCatalogVideos] = useState<VideoGuide[]>(PUBLIC_FALLBACK_VIDEOS);
  const [freeIntroVideo, setFreeIntroVideo] = useState<any>(null);
  useEffect(() => { let active = true; fetch('/api/video/intro', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => { if (active && d?.success) setFreeIntroVideo(d.video || null); }).catch(() => { if (active) setFreeIntroVideo(null); }); return () => { active = false; }; }, []);
  const applyVideoMedia = (video: VideoGuide): VideoGuide => ({ ...video, title: media['video:'+video.id]?.title || video.title, hindiTitle: media['video:'+video.id]?.hindiTitle || video.hindiTitle, thumbnailUrl: media['video:'+video.id]?.imageUrl || video.thumbnailUrl || (video as any).thumbnail_url });
  const displayVideos = catalogVideos.map(applyVideoMedia);
  const [customerAuthOpen, setCustomerAuthOpen] = useState(false);
  const [quickGovernmentServicesOpen, setQuickGovernmentServicesOpen] = useState(false);
  const [restoreFlowOpen, setRestoreFlowOpen] = useState(false);

  useEffect(() => {
    if (new URL(window.location.href).searchParams.has('quickService')) setQuickGovernmentServicesOpen(true);
  }, []);

  const openQuickGovernmentServiceFlow = (url: string) => {
    const target = new URL(url, window.location.origin);
    window.history.pushState({}, '', `${target.pathname}${target.search}${target.hash}`);
    setQuickGovernmentServicesOpen(true);
  };

  const closeQuickGovernmentServiceFlow = () => {
    window.history.replaceState({}, '', '/#quick-aadhaar-pan');
    setQuickGovernmentServicesOpen(false);
  };
  
  // Keep browser metadata aligned with the actual public route.
  useEffect(() => {
    const siteUrl = 'https://tanshu-online.pages.dev';
    const pathname = window.location.pathname;
    if (LEGAL_PAGE_PATHS.includes(pathname)) return;
    const isPremiumGuides = pathname === '/premium-guides';
    const isVideoCatalog = pathname === '/videos';
    const isAcademy = pathname === '/academy';
    const isVideoDetail = pathname.startsWith('/video/');
    const isDigitalSevaAdmin = pathname === '/digital-seva-admin';
    const isDigitalSeva = pathname === '/digital-seva' || isDigitalSevaAdmin;
    const cscToolkitTitles: Record<string, string> = { '/csc-cyber-cafe-toolkits':'CSC & Cyber Cafe Toolkits | TANSHU ONLINE','/instant-passport-photo-studio':'Instant Passport Photo Studio Online | TANSHU ONLINE','/instant-pvc-card-maker':'Instant PVC Card Maker & Print Layout | TANSHU ONLINE','/whatsapp-selfie-to-passport-photo':'WhatsApp Selfie to Passport Photo Maker | TANSHU ONLINE','/instant-multi-customer-photo-maker':'Multi Customer Passport Photo Maker | TANSHU ONLINE','/photo-signature-resizer':'Photo & Signature Resizer in KB | TANSHU ONLINE','/auto-document-cropper':'Auto Document Cropper Online | TANSHU ONLINE','/photo-background-remover':'Photo Background Remover Online | TANSHU ONLINE' };
    const cscToolkitDescriptions: Record<string, string> = { '/csc-cyber-cafe-toolkits':'Explore seven useful CSC and cyber cafe tools for passport photos, PVC cards, photo resizing, document cropping and background removal. हिंदी और English में।','/instant-passport-photo-studio':'Create passport-size photos with smart crop, signature editing and 4x6 or A4 print sheets. पासपोर्ट फोटो ऑनलाइन तैयार करें।','/instant-pvc-card-maker':'Arrange front and back ID card sides and prepare PVC card print layouts. PVC कार्ड प्रिंट लेआउट तैयार करें।','/whatsapp-selfie-to-passport-photo':'Turn a selfie into a passport-style photo with guided crop, face alignment and print options. सेल्फी से पासपोर्ट फोटो बनाएं।','/instant-multi-customer-photo-maker':'Edit multiple customer photos in one workspace and prepare batch print layouts. कई ग्राहकों की फोटो एक साथ तैयार करें।','/photo-signature-resizer':'Resize application photos and signatures to required dimensions and KB limits with JPG or PNG downloads. फोटो और सिग्नेचर रिसाइज करें।','/auto-document-cropper':'Detect document edges, crop and straighten document photos, then download PNG or PDF. डॉक्यूमेंट ऑटो क्रॉप करें।','/photo-background-remover':'Remove photo backgrounds and export transparent PNG or custom-colour images. फोटो का बैकग्राउंड हटाएं।' };
    const video = isVideoDetail
      ? (displayVideos.find((item) => item.id === pathname.replace('/video/', '')) ||
         LATEST_VIDEOS.find((item) => item.id === pathname.replace('/video/', '')))
      : null;

    const title = isPremiumGuides
      ? 'TANSHU ONLINE Premium Guides | Aadhaar & Document Guidance'
      : isDigitalSeva
      ? 'Digital Seva Center | TANSHU ONLINE'
      : isAcademy
        ? 'सीखो और कमाओ | Online Courses & Digital Skills Academy | TANSHU ONLINE'
      : isVideoCatalog
        ? 'Video Learning Center | TANSHU ONLINE'
        : video
        ? `${video.title} | TANSHU ONLINE`
        : cscToolkitTitles[pathname] || 'TANSHU ONLINE | CSC & Cyber Cafe Tools, Digital Seva & Photo Studio';
    const description = isPremiumGuides
      ? 'TANSHU ONLINE Premium Guides: detailed Hindi and English written guidance for Aadhaar DOB, name, surname and important document updates.'
      : isDigitalSeva
      ? 'TANSHU ONLINE Digital Seva Center: explore government service assistance, document services and PDF tools.'
      : isAcademy
        ? 'सीखो और कमाओ: YouTube channel creation, video creation, KineMaster, CapCut, AI website, app and software learning courses.'
      : isVideoCatalog
        ? 'TANSHU ONLINE के वीडियो लर्निंग सेंटर में ऑनलाइन सेवाओं, दस्तावेज़ों, डिजिटल टूल्स और उपयोगी प्रक्रियाओं की वीडियो गाइड देखें।'
        : video
        ? (video.description || video.title).slice(0, 300)
        : cscToolkitDescriptions[pathname] || 'TANSHU ONLINE पर CSC और Cyber Cafe Tools, Digital Seva Utilities, Passport Photo Maker, Photo Studio, PVC Card Print, PDF और Document Tools एक ही जगह पाएँ।';
    const canonicalUrl = `${siteUrl}${pathname === '/' ? '/' : pathname}`;

    document.title = title;
    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.content = value;
    };
    setMeta('meta[name="description"]', 'name', 'description', description);
    // Keep video catalog/detail pages out of Google Search while leaving playback available on the site.
    const isVideoPage = isVideoCatalog || isVideoDetail;
    const robotsDirective = isDigitalSevaAdmin
      ? 'noindex, nofollow'
      : isVideoPage
        ? 'noindex, follow'
        : 'index, follow';
    setMeta('meta[name="robots"]', 'name', 'robots', robotsDirective);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
  }, [displayVideos]);


  // Existing Homepage State
  const [activeSection, setActiveSection] = useState<string>('home');
  const [activeTool, setActiveTool] = useState<ToolItem | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [selectedScheme, setSelectedScheme] = useState<GovernmentScheme | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<VideoGuide | null>(null);

  // Hide the floating live pill whenever the visitor leaves the idle homepage
  // or opens any tool, video, service, scheme, or account workspace.
  useEffect(() => {
    const workspaceLabel = activeTool?.name
      || (selectedVideo ? 'Video Player' : '')
      || (selectedScheme ? 'Government Scheme' : '')
      || (selectedServiceId ? 'Government Service' : '')
      || (customerAuthOpen ? 'Customer Login' : '')
      || (currentPage !== 'home' ? (currentPage === 'admin' ? 'Admin Dashboard' : currentPage === 'videos' ? 'Video Learning Center' : currentPage === 'academy' ? 'Learning Academy' : 'Video Masterclass') : '');

    if (workspaceLabel) {
      document.documentElement.dataset.tanshuActiveTool = workspaceLabel;
    } else {
      delete document.documentElement.dataset.tanshuActiveTool;
    }

    return () => {
      if (document.documentElement.dataset.tanshuActiveTool === workspaceLabel) {
        delete document.documentElement.dataset.tanshuActiveTool;
      }
    };
  }, [activeTool, selectedVideo, selectedScheme, selectedServiceId, customerAuthOpen, currentPage]);

  // Load public dynamic catalog updates if available
  useEffect(() => {
    fetch('/api/video/catalog')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.success && Array.isArray(data.videos) && data.videos.length > 0) {
          const merged: VideoGuide[] = data.videos.filter((video: VideoGuide) => !HIDDEN_PREMIUM_VIDEO_IDS.has(video.id));
          for (const lv of PUBLIC_FALLBACK_VIDEOS) {
            if (!merged.some((m) => m.id === lv.id)) {
              merged.push(lv);
            }
          }
          setCatalogVideos(merged);
        }
      })
      .catch(() => {});
  }, []);

  // URL Path & History Routing Handler (handles /admin, /videos, /video/:id)
  useEffect(() => {
    const handleUrlRouting = () => {
      const pathname = window.location.pathname;
      const hash = window.location.hash;

      if (pathname === '/admin' || hash === '#admin') {
        setCurrentPage('admin');
      } else if (pathname === '/videos' || hash === '#videos') {
        setCurrentPage('videos');
      } else if (pathname === '/academy') {
        setCurrentPage('academy');
      } else if (pathname.startsWith('/video/') || hash.startsWith('#video/')) {
        const id = pathname.startsWith('/video/')
          ? pathname.replace('/video/', '')
          : hash.replace('#video/', '');
        // Public video detail routes are restricted to active paid masterclasses.
        const isPaidActive = (video: VideoGuide) =>
          video.isActive !== false && (video.isPremium || video.accessType === 'premium');
        const found = catalogVideos.find((v) => v.id === id && isPaidActive(v)) ||
          LATEST_VIDEOS.find((v) => v.id === id && isPaidActive(v));
        if (found) {
          setSelectedDetailVideo(found);
          setCurrentPage('video-detail');
        } else {
          setCurrentPage('videos');
        }
      } else {
        setCurrentPage('home');
      }
    };

    handleUrlRouting();
    window.addEventListener('popstate', handleUrlRouting);
    return () => window.removeEventListener('popstate', handleUrlRouting);
  }, [catalogVideos]);

  // Verify Cashfree's return URL from the server-created order record.
  // Never trust query-string payment status, customer phone, or video ID as proof of payment.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('order_id');
    if (!orderId) return;

    let active = true;
    const videoIdFromUrl = params.get('video_id') || '';

    fetch('/api/video/verify-payment', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId }),
    })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.success || !data.isPaid) {
          throw Object.assign(new Error(data.message || data.error || 'Payment is not confirmed yet.'), { paymentData: data });
        }
        return data;
      })
      .then(async (data) => {
        if (!active) return;
        const resolvedVideoId = String(data.videoId || videoIdFromUrl);
        // The payment return can arrive before the public dynamic catalogue finishes loading.
        // Refresh it from the server before deciding that the purchased video is missing.
        let video = catalogVideos.find((item) => item.id === resolvedVideoId)
          || LATEST_VIDEOS.find((item) => item.id === resolvedVideoId);
        if (!video) {
          try {
            const catalogResponse = await fetch('/api/video/catalog', { cache: 'no-store' });
            const catalogData = catalogResponse.ok ? await catalogResponse.json() : null;
            const refreshedVideos = Array.isArray(catalogData?.videos) ? catalogData.videos : [];
            video = refreshedVideos.find((item: VideoGuide) => item.id === resolvedVideoId)
              || LATEST_VIDEOS.find((item) => item.id === resolvedVideoId);
            if (refreshedVideos.length) {
              setCatalogVideos((current) => {
                const merged = [...refreshedVideos.filter((item: VideoGuide) => !HIDDEN_PREMIUM_VIDEO_IDS.has(item.id))];
                for (const fallback of PUBLIC_FALLBACK_VIDEOS) {
                  if (!merged.some((item) => item.id === fallback.id)) merged.push(fallback);
                }
                return merged;
              });
            }
          } catch (catalogError) {
            console.error('Could not refresh video catalogue after verified payment:', catalogError);
          }
        }
        if (!video || !data.customerPhone || !data.sessionToken) {
          throw new Error('Payment was confirmed, but the purchased course details could not be loaded yet. Your verified payment is recorded. Please use Restore Access or contact support with your order reference; do not pay again.');
        }

        try {
          const existing = JSON.parse(localStorage.getItem('tanshu_purchased_videos_v1') || '{}');
          existing[video.id] = {
            phone: data.customerPhone,
            sessionToken: data.sessionToken,
            unlockedAt: new Date().toISOString(),
          };
          localStorage.setItem('tanshu_purchased_videos_v1', JSON.stringify(existing));
        } catch {
          // The secure HttpOnly cookie remains available if local storage is disabled.
        }

        setPaymentReturnReceipt({
          customerName: String(data.customerName || 'Customer'),
          customerPhone: String(data.customerPhone),
          orderId: String(data.orderId || orderId),
          paymentDate: new Date(data.paymentDate || Date.now()).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
          amount: Number(data.orderAmount || video.price || 0),
          videoTitle: video.title,
          declarationAccepted: true,
        });
        setPaymentReturnNotice({
          type: 'success',
          message: 'Payment verified successfully. Your video is unlocked.',
        });
        setSelectedDetailVideo(applyVideoMedia(video));
        setCurrentPage('video-detail');
        window.history.replaceState({}, '', `/video/${video.id}`);
      })
      .catch((error: any) => {
        if (!active) return;
        const data = error?.paymentData || {};
        const resolvedVideoId = String(data.videoId || videoIdFromUrl);
        const video = LATEST_VIDEOS.find((item) => item.id === resolvedVideoId);
        setPaymentReturnNotice({
          type: 'warning',
          message: data.orderStatus
            ? `Payment status: ${data.orderStatus}. Your video will remain locked until Cashfree confirms payment. If money was deducted, please do not pay again; contact support with your order reference.`
            : (error?.message || 'We could not confirm this payment yet. If money was deducted, please do not pay again; contact support with your order reference.'),
        });
        if (video) {
          setSelectedDetailVideo(video);
          setCurrentPage('video-detail');
          window.history.replaceState({}, '', `/video/${video.id}?order_id=${encodeURIComponent(orderId)}&video_id=${encodeURIComponent(video.id)}`);
        } else {
          setCurrentPage('videos');
          window.history.replaceState({}, '', `/videos?order_id=${encodeURIComponent(orderId)}&video_id=${encodeURIComponent(resolvedVideoId)}`);
        }
      });

    return () => { active = false; };
  }, []);

  // Check existing admin session cookie on mount
  useEffect(() => {
    if (currentPage === 'admin' && !adminUser) {
      fetch('/api/admin/auth/check', { credentials: 'include' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.authenticated && data.user) {
            setAdminUser(data.user);
          }
        })
        .catch(() => {});
    }
  }, [currentPage, adminUser]);

  const navigateTo = (page: 'home' | 'videos' | 'academy' | 'admin', pushUrl?: string) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (pushUrl && window.location.pathname !== pushUrl) {
      window.history.pushState({}, '', pushUrl);
    }
  };

  const navigateToVideoDetail = (video: VideoGuide) => {
    setSelectedDetailVideo(video);
    setCurrentPage('video-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.history.pushState({}, '', `/video/${video.id}`);
  };

  const handleAdminLogout = async () => {
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {}
    setAdminUser(null);
    navigateTo('home', '/');
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    if (currentPage !== 'home') {
      navigateTo('home', '/');
      setTimeout(() => {
        const element = document.getElementById(sectionId);
        if (element) {
          const headerOffset = 80;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }
      }, 100);
      return;
    }

    const element = document.getElementById(sectionId);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const handleHeroSearch = (query: string) => {
    void query;
    scrollToSection('csc-toolkit');
  };

  const handleSelectServiceFromSearch = (service: GovernmentService) => {
    setSelectedServiceId(service.id);
    scrollToSection('services');
  };

  const handleSelectSchemeFromSearch = (scheme: GovernmentScheme) => {
    setSelectedScheme(scheme);
    scrollToSection('schemes');
  };

  const handleSelectVideoFromSearch = (video: VideoGuide) => {
    navigateToVideoDetail(video);
  };



  const handleOpenTool = (tool: ToolItem) => {
    if (!ACTIVE_CSC_TOOL_IDS.has(tool.id)) return;
    setActiveTool(tool);
  };

  const handleCloseTool = () => {
    setActiveTool(null);
  };

  // Dedicated legal and transparency pages; homepage and tool routes remain unchanged.
  if (LEGAL_PAGE_PATHS.includes(window.location.pathname)) {
    return <LegalInformationPage />;
  }

  // Premium Guides now opens as a first-party Tanshu Online route, using the existing guide source and same-origin catalogue API.
  if (window.location.pathname === '/premium-guides') {
    return <PremiumGuidesRoute />;
  }

  // ISOLATED DIGITAL SEVA ADMIN — separate route; uses the existing signed superadmin session.
  if (window.location.pathname === '/digital-seva-admin') {
    return <DigitalSevaAdminPage />;
  }

  // ISOLATED DIGITAL SEVA PREVIEW — does not alter existing homepage or legacy routes.
  if (window.location.pathname === '/digital-seva') {
    return <DigitalSevaPage />;
  }

  // Dedicated bilingual SEO landing pages for the seven active CSC & Cyber Cafe tools.
  const cscToolkitSlug = window.location.pathname.startsWith('/')
    ? window.location.pathname.slice(1)
    : window.location.pathname;
  if (
    window.location.pathname === '/csc-cyber-cafe-toolkits' ||
    ['instant-passport-photo-studio', 'instant-pvc-card-maker', 'whatsapp-selfie-to-passport-photo', 'instant-multi-customer-photo-maker', 'photo-signature-resizer', 'auto-document-cropper', 'photo-background-remover'].includes(cscToolkitSlug)
  ) {
    return <CscToolkitSeoPage slug={cscToolkitSlug} />;
  }

  // Dedicated customer workspace route and protected PVC iframe workspace.
  if (window.location.pathname === '/instant-multi-customer-photo-maker-studio') {
    return <CspToolAccess toolId="instant-multi-customer-photo-maker"><InstantMultiCustomerPhotoMaker /></CspToolAccess>;
  }
  if (window.location.pathname === '/csp-pvc-studio') {
    return <CspToolAccess toolId="pdf-to-pvc-card-auto-cropper"><iframe title="Instant PVC Card Maker" src="/id-pvc-studio/premium-desktop-preview.html" className="h-screen w-full border-0" /></CspToolAccess>;
  }

  // Dedicated Instant Passport Photo Studio preview route.
  if (window.location.pathname === '/advanced-photo-studio-preview') {
    return <CspToolAccess toolId="advanced-passport-photo-studio"><AdvancedPhotoStudioShell /></CspToolAccess>;
  }

  // Dedicated WhatsApp Selfie to Passport Photo Studio.
  if (window.location.pathname === '/whatsapp-selfie-passport-photo') {
    return <CspToolAccess toolId="whatsapp-selfie-to-passport-photo"><WhatsAppSelfiePassportTool /></CspToolAccess>;
  }

  // Dedicated Instant Multi Customer Photo Maker.
  if (window.location.pathname === '/instant-multi-customer-photo-maker') {
    return <CspToolAccess toolId="instant-multi-customer-photo-maker"><InstantMultiCustomerPhotoMaker /></CspToolAccess>;
  }

  // ROUTE 1: ADMIN PANEL
  if (currentPage === 'admin') {
    if (adminUser) {
      return (
        <AdminDashboard
          adminUser={adminUser}
          onLogout={handleAdminLogout}
          onBackToSite={() => navigateTo('home', '/')}
        />
      );
    }
    return (
      <AdminLogin
        onLoginSuccess={(user) => setAdminUser(user)}
        onBackToSite={() => navigateTo('home', '/')}
      />
    );
  }

  // ROUTE: ISOLATED LEARNING ACADEMY PREVIEW
  if (currentPage === 'academy') {
    return <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans antialiased"><Header onNavigate={scrollToSection} activeSection="academy" onOpenCustomerAuth={() => setCustomerAuthOpen(true)} /><main className="flex-1"><AcademyPage onBackToHome={() => navigateTo('home', '/')} /></main><Footer onNavigate={scrollToSection} /><CustomerAuthModal isOpen={customerAuthOpen} onClose={() => setCustomerAuthOpen(false)} onAdminNavigate={() => navigateTo('admin', '/admin')} /></div>;
  }

  // ROUTE 2: DEDICATED COMPLETE VIDEO CATALOG
  if (currentPage === 'videos') {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans antialiased">
        <Header
          onNavigate={scrollToSection}
          activeSection="videos"
          onOpenCustomerAuth={() => setCustomerAuthOpen(true)}
        />
        <main className="flex-1">
          <CompleteVideoCatalog
            introVideo={freeIntroVideo}
            videos={displayVideos}
            onSelectVideo={navigateToVideoDetail}
            onBackToHome={() => navigateTo('home', '/')}
          />
        </main>
        <Footer onNavigate={scrollToSection} />
        <CustomerAuthModal
          isOpen={customerAuthOpen}
          onClose={() => setCustomerAuthOpen(false)}
          onAdminNavigate={() => navigateTo('admin', '/admin')}
        />
      </div>
    );
  }

  // ROUTE 3: INDIVIDUAL VIDEO DETAIL PAGE
  if (currentPage === 'video-detail' && selectedDetailVideo) {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans antialiased">
        <Header
          onNavigate={scrollToSection}
          activeSection="videos"
          onOpenCustomerAuth={() => setCustomerAuthOpen(true)}
        />
        <main className="flex-1">
          <VideoDetailPage
            video={selectedDetailVideo}
            onBack={() => navigateTo('videos', '/videos')}
            onNavigateHome={() => navigateTo('home', '/')}
            paymentReturnNotice={paymentReturnNotice}
          />
          {paymentReturnReceipt && (
            <div className="fixed inset-0 z-[80] overflow-y-auto bg-slate-950/80 backdrop-blur-sm p-3 sm:p-4 flex items-center justify-center">
              <div className="w-full max-w-lg rounded-2xl bg-white p-4 sm:p-5 shadow-2xl">
                <VideoPaymentReceipt receipt={paymentReturnReceipt} onPlayNow={() => setPaymentReturnReceipt(null)} />
              </div>
            </div>
          )}
        </main>
        <Footer onNavigate={scrollToSection} />
        <CustomerAuthModal
          isOpen={customerAuthOpen}
          onClose={() => setCustomerAuthOpen(false)}
          onAdminNavigate={() => navigateTo('admin', '/admin')}
        />
      </div>
    );
  }

  // ROUTE 4: STANDARD HOMEPAGE
  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col font-sans antialiased selection:bg-blue-100 selection:text-blue-900">
      <HomepageOpeningExperience />
      {/* Social links are grouped with About and Digital Seva Center in the footer. */}
      {/* Existing profile photo, brand row, navigation actions and tricolor strip remain. */}
      <Header
        onNavigate={scrollToSection}
        activeSection={activeSection}
        onOpenCustomerAuth={() => setCustomerAuthOpen(true)}
      />

      <main className="flex-1">
        {/* 4, 5, 6: Large Hero Banner with Digital India Panorama, Central Bilingual Branding, Search & Action Buttons */}
        <Hero
          onSearch={handleHeroSearch}
          onSelectTool={handleOpenTool}
          onSelectService={handleSelectServiceFromSearch}
          onSelectScheme={handleSelectSchemeFromSearch}
          onSelectVideo={handleSelectVideoFromSearch}
        />

        {/* Clear white divider separates the hero banner from the compact feature showcase. */}
        <div aria-hidden="true" className="homepage-hero-divider relative flex h-8 w-full items-center justify-center overflow-hidden bg-white shadow-[0_3px_12px_rgba(15,23,42,.08)]"><span className="homepage-divider-glint h-[3px] w-24 rounded-full bg-gradient-to-r from-transparent via-amber-400 to-transparent" /></div>
        {/* Compact, display-only feature highlights; real service navigation begins in the overview below. */}
        <HomepageFeatureHighlights />
        <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-white to-transparent" />

        {/* Video Learning Center moved here: directly above Digital Services & Tools. Keep the same five catalog entries, thumbnails and verified purchase callbacks. */}
        <VideoLearningCenter
          introVideo={freeIntroVideo}
          videos={catalogVideos}
          onOpenCatalog={() => navigateTo('videos', '/videos')}
          onSelectVideo={navigateToVideoDetail}
        />

        {/* New expanded government services directory. Existing Quick Aadhaar/PAN component and its payment handlers remain unchanged below. */}
        <ExpandedGovernmentServices onContinue={openQuickGovernmentServiceFlow} onRestore={() => setRestoreFlowOpen(true)} />

        {/* Editorial overview begins with Digital Services & Tools; the original nine-image Core Services section remains immediately below it. */}
        <HomepageIntroOverview onOpenVideoLearning={() => navigateTo('videos', '/videos')} onOpenAcademy={() => navigateTo('academy', '/academy')} onOpenQuickGovernmentServices={() => document.getElementById('quick-aadhaar-pan')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />
        <HomepageServiceShortcuts onOpenVideoLearning={() => navigateTo('videos', '/videos')} onOpenAcademy={() => navigateTo('academy', '/academy')} />

        {/* Premium Guides is intentionally placed between Quick Government Services and Digital Seva Center. */}
        <HomepagePremiumGuidesSection />

        {/* Digital Seva entry card: immediately below Premium Guides */}
        <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8" aria-label="Digital Seva Center">
          <style>{`
            @property --digital-seva-angle {
              syntax: "<angle>";
              inherits: false;
              initial-value: 0deg;
            }
            @keyframes digital-seva-border-rotate {
              to { --digital-seva-angle: 360deg; }
            }
            .digital-seva-entry-card {
              position: relative;
              isolation: isolate;
              overflow: hidden;
              border: 1px solid #e5d5b5;
              box-shadow: 0 18px 34px -18px rgba(15,23,42,.34), 0 5px 12px rgba(167,124,52,.12);
              transition: box-shadow .25s ease, border-color .25s ease;
            }
            .digital-seva-entry-card::before {
              content: "";
              position: absolute;
              inset: 0;
              z-index: 0;
              padding: 2px;
              border-radius: inherit;
              background: conic-gradient(from var(--digital-seva-angle), transparent 0 62%, #c79a43 72%, #fff0b8 79%, #9c6b24 86%, transparent 96%);
              -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
              -webkit-mask-composite: xor;
              mask-composite: exclude;
              pointer-events: none;
              animation: digital-seva-border-rotate 4.4s linear infinite;
            }
            .digital-seva-entry-card > div,
            .digital-seva-entry-card > span { position: relative; z-index: 1; }
            .digital-seva-entry-card:hover {
              border-color: #c79a43;
              box-shadow: 0 22px 40px -17px rgba(15,23,42,.38), 0 7px 18px rgba(167,124,52,.18);
            }
            @media (prefers-reduced-motion: reduce) {
              .digital-seva-entry-card::before { animation: none; }
              .digital-seva-entry-card { transition: none; }
            }
          `}</style>
          <div className="digital-seva-entry-card group flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-rose-50 via-white to-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div className="flex items-start gap-4">
              <img src={media['brand.digital-seva']?.imageUrl || TANSHU_PROFILE_PHOTO} alt="TANSHU ONLINE" className="h-14 w-14 shrink-0 rounded-full border-2 border-amber-300 object-cover object-center shadow-md" />
              <div>
                <span className="mb-1 inline-block text-xs font-bold uppercase tracking-widest text-rose-800">Independent Digital Assistance</span>
                <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">Digital Seva Center</h2>
                <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">Get government service and document work done through our assistance. Choose a service, submit your request and required documents, and our team will guide the process.</p>
                <p className="mt-1 text-sm font-medium text-slate-500">सरकारी सेवा या दस्तावेज़ संबंधी काम करवाने के लिए सेवा चुनें और अनुरोध के साथ ज़रूरी दस्तावेज़ जमा करें। हमारी टीम आगे की प्रक्रिया में आपकी सहायता करेगी।</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-2 self-start sm:self-center">
              <a href="/digital-seva" className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-900 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-rose-800">Explore Digital Seva <span aria-hidden="true">→</span></a>
              <a href="/digital-seva?restore=1" onClick={(event) => { event.preventDefault(); setRestoreFlowOpen(true); }} className="restore-resume-link inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 shadow-sm transition-colors hover:border-amber-500 hover:bg-amber-50">Restore / Resume Form <span className="text-xs font-semibold text-slate-500">फॉर्म वापस पाएँ</span><span aria-hidden="true" className="restore-arrow-motion inline-flex">→</span></a>
            </div>
          </div>
        </section>

        <HomepageCustomSections />

        {/* Restored business services showcase: exact historical position between Digital Seva and CSC Toolkit. */}
        <BusinessServicesShowcase />

        {/* New academy entry immediately above the existing CSC toolkit. */}
        <AcademyHomePromos placement="primary" onOpen={() => navigateTo('academy', '/academy')} />

        {/* Ready-to-use studios and active tools appear immediately after the hero. */}
        <ReadyToUseTools onOpenTool={handleOpenTool} />

        {/* Membership follows the complete dynamic CSC & Cyber Cafe Toolkit. */}
        <MembershipPlansSection />


        {/* Latest Videos & Tutorials Hub */}
        <LatestVideos
          selectedVideoModal={selectedVideo}
          onCloseModal={() => setSelectedVideo(null)}
        />


        {/* About TANSHU ONLINE & Privacy Mission */}
        <AboutSection />
      </main>

      {/* Footer */}
      <Footer onNavigate={scrollToSection} />

      {/* Universal Interactive Tool Workspace Modal */}
      {activeTool && (
        ['advanced-passport-photo-studio', 'pdf-to-pvc-card-auto-cropper', 'instant-multi-customer-photo-maker', 'whatsapp-selfie-to-passport-photo'].includes(activeTool.id)
          ? <CspToolAccess toolId={activeTool.id}><UniversalToolModal tool={activeTool} onClose={handleCloseTool} /></CspToolAccess>
          : <UniversalToolModal tool={activeTool} onClose={handleCloseTool} />
      )}

      {/* Customer Access / Login Modal */}
      <CustomerAuthModal
        isOpen={customerAuthOpen}
        onClose={() => setCustomerAuthOpen(false)}
        onAdminNavigate={() => navigateTo('admin', '/admin')}
      />

      {restoreFlowOpen && (
        <div className="fixed inset-0 z-[110] overflow-y-auto bg-white">
          <DigitalSevaPage openRestoreOnMount onExit={() => setRestoreFlowOpen(false)} />
        </div>
      )}

      {quickGovernmentServicesOpen && (
        <div className="fixed inset-0 z-[100] overflow-y-auto bg-white">
          <DigitalSevaPage onExit={closeQuickGovernmentServiceFlow} />
        </div>
      )}
    </div>
  );
}


export default function App() { return <SiteMediaProvider><AppContent /><CustomerContactGate /><LiveActivityWidget /><SarkariTalkFloatingBadge /><DigitalToolsFloatingBadge /><TotalVisitorsCounter trackerOnly /></SiteMediaProvider>; }

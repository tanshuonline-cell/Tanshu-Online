import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Video,
  PlusCircle,
  Users,
  MessageCircle,
  LogOut,
  Sparkles,
  Shield,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  Search,
  ExternalLink,
  DollarSign,
  Save,
  X,
  Play,
  Lock,
  ArrowRight,
  Eye,
  BookOpen,
  GraduationCap,
  Home,
  Image as ImageIcon
} from 'lucide-react';
import { VideoGuide, AdminUser, CustomerPurchaseRecord } from '../../types';
import { LATEST_VIDEOS } from '../../data/videosData';
import { HomepageEditor } from './HomepageEditor';
import { MediaStudio } from './MediaStudio';
import { LiveWebsiteVisualEditor } from './LiveWebsiteVisualEditor';
import { AcademyFinancePreview } from './AcademyFinancePreview';
import { ContactAccessManager } from './ContactAccessManager';
import { FreeIntroVideoManager } from './FreeIntroVideoManager';
import { AadhaarGuidesIntroManager } from './AadhaarGuidesIntroManager';
import { PremiumGuidesManager } from './PremiumGuidesManager';
import { useSiteMedia } from '../../context/SiteMediaContext';

interface Props {
  adminUser: AdminUser;
  onLogout: () => void;
  onBackToSite: () => void;
}

export const AdminDashboard: React.FC<Props> = ({ adminUser, onLogout, onBackToSite }) => {
  const { media } = useSiteMedia();
  useEffect(() => {
    const previousHtmlOverflow = document.documentElement.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.body.style.overflow = previousBodyOverflow;
    };
  }, []);

  const [activeTab, setActiveTab] = useState<'overview' | 'manage' | 'add' | 'purchases' | 'csp-customers' | 'homepage' | 'media' | 'academy-finance' | 'contact-access' | 'free-intro' | 'premium-guides' | 'learning-content' | 'visual-editor'>('overview');
  const [mediaSectionShortcut, setMediaSectionShortcut] = useState('');
  const [mediaCategoryShortcut, setMediaCategoryShortcut] = useState('all');
  const [videos, setVideos] = useState<VideoGuide[]>(LATEST_VIDEOS);
  const [purchases, setPurchases] = useState<CustomerPurchaseRecord[]>([]);
  const [cspCustomers, setCspCustomers] = useState<any[]>([]);
  const [cspPayments, setCspPayments] = useState<any[]>([]);
  const [cspPlans, setCspPlans] = useState<any[]>([]);
  const [cspTools, setCspTools] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form State for Adding / Editing Videos
  const [editingVideo, setEditingVideo] = useState<VideoGuide | null>(null);
  const [formTitle, setFormTitle] = useState<string>('');
  const [formDescription, setFormDescription] = useState<string>('');
  const [formInstructor, setFormInstructor] = useState<string>('');
  const [formThumbnail, setFormThumbnail] = useState<string>('');
  const [formDuration, setFormDuration] = useState<string>('');
  const [formCategory, setFormCategory] = useState<string>('CSC & Banking Kiosk');
  const [formIsPremium, setFormIsPremium] = useState<boolean>(true);
  const [formPrice, setFormPrice] = useState<number>(99);
  const [formYoutubeUrl, setFormYoutubeUrl] = useState<string>('');
  const [formStreamVideoId, setFormStreamVideoId] = useState<string>('');
  const [formGoogleDriveUrl, setFormGoogleDriveUrl] = useState<string>('');
  const [formVideoSource, setFormVideoSource] = useState<'cloudflare' | 'youtube' | 'google-drive'>('google-drive');
  const [formIsActive, setFormIsActive] = useState<boolean>(true);
  const [formTopics, setFormTopics] = useState<string>('');
  const [formAboutHi, setFormAboutHi] = useState<string>('');
  const [formAboutEn, setFormAboutEn] = useState<string>('');
  const [formLevel, setFormLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [formHindiTitle, setFormHindiTitle] = useState<string>('');
  const [formTargetAudience, setFormTargetAudience] = useState<string>('');
  const [showPreviewModal, setShowPreviewModal] = useState<boolean>(false);
  const [previewTabLang, setPreviewTabLang] = useState<'hi' | 'en'>('hi');

  // Suggested pricing presets
  const pricingPresets = [
    { label: 'Basic Tutorial', amount: 49 },
    { label: 'Standard Tutorial', amount: 99 },
    { label: 'Advanced Tutorial', amount: 299 },
    { label: 'Complete Masterclass', amount: 399 },
  ];

  // Fetch videos from backend
  const fetchVideos = async () => {
    try {
      const resp = await fetch('/api/admin/videos', {
        credentials: 'include',
        cache: 'no-store',
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.success && Array.isArray(data.videos)) {
          setVideos(data.videos);
        }
      }
    } catch (e) {
      console.warn('Error fetching admin videos:', e);
    }
  };

  // Fetch purchases from backend
  const fetchPurchases = async () => {
    try {
      const resp = await fetch('/api/admin/purchases', {
        credentials: 'include',
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.success && Array.isArray(data.purchases)) {
          setPurchases(data.purchases);
        }
      }
    } catch (e) {
      console.warn('Error fetching admin purchases:', e);
    }
  };

  useEffect(() => {
    fetchVideos();
    fetchPurchases();
  }, []);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchCspCustomers = async () => {
    try {
      const response = await fetch('/api/admin/csp-customers', { credentials: 'include', cache: 'no-store' });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Unable to load CSP customers.');
      setCspCustomers(Array.isArray(data.customers) ? data.customers : []);
      setCspPayments(Array.isArray(data.payments) ? data.payments : []);
      setCspPlans(Array.isArray(data.plans) ? data.plans : []);
      const toolResponse = await fetch('/api/admin/csp-tools', { credentials: 'include', cache: 'no-store' });
      const toolData = await toolResponse.json();
      if (toolResponse.ok && toolData.success) setCspTools(Array.isArray(toolData.tools) ? toolData.tools : []);
    } catch (error) {
      showNotification('error', error instanceof Error ? error.message : 'Unable to load CSP customers.');
    }
  };

  const manageCspCustomer = async (customerId: string, action: string, planCode?: string) => {
    let paymentId = '';
    if (action === 'activate') {
      const matching = cspPayments.filter(payment =>
        payment.customer_id === customerId &&
        payment.status === 'pending' &&
        payment.reference === 'Membership request: ' + planCode
      );
      if (!matching.length) {
        showNotification('error', 'No pending payment request exists for this customer and selected plan.');
        return;
      }
      const choices = matching.map((payment, index) =>
        (index + 1) + '. ₹' + payment.amount_inr + ' · ' + new Date(payment.created_at).toLocaleString() + ' · ID ' + payment.id
      ).join('\n');
      const selection = matching.length === 1 ? '1' : window.prompt('Select the exact pending payment entry to verify:\n' + choices, '1');
      if (selection === null) return;
      const selectedIndex = Number(selection) - 1;
      if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= matching.length) {
        showNotification('error', 'Invalid payment entry selection. No changes were made.');
        return;
      }
      paymentId = matching[selectedIndex].id;
      if (!window.confirm('Only continue after independently checking that the full ₹' + matching[selectedIndex].amount_inr + ' payment has actually been received for this exact request. A membership request or OTP verification is NOT payment. Continue?')) return;
    }
    const reference = action === 'activate' ? (window.prompt('Enter the independently verified UTR, transaction ID, or cash receipt reference (required):') || '').trim() : '';
    if (action === 'activate' && !reference) {
      showNotification('error', 'Activation cancelled. A verified payment reference is required.');
      return;
    }
    try {
      const response = await fetch('/api/admin/csp-customers', {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerId, action, planCode, paymentId, reference })
      });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Update failed.');
      showNotification('success', data.message || 'Customer updated.');
      await fetchCspCustomers();
    } catch (error) {
      showNotification('error', error instanceof Error ? error.message : 'Update failed.');
    }
  };

  const saveCspPlanStatus = async (plan: any) => {
    try {
      const response = await fetch('/api/admin/csp-plans', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ planCode: plan.plan_code, isActive: Boolean(plan.is_active) }) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Could not update plan availability.');
      showNotification('success', data.message || 'Plan availability updated.');
      await fetchCspCustomers();
    } catch (error) { showNotification('error', error instanceof Error ? error.message : 'Could not update plan availability.'); }
  };

  const saveCspToolEnabled = async (toolId: string, enabled: boolean) => {
    try {
      const response = await fetch('/api/admin/csp-tools', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ toolId, enabled }) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.error || 'Could not update tool.');
      showNotification('success', data.message || 'Tool setting saved.');
      await fetchCspCustomers();
    } catch (error) { showNotification('error', error instanceof Error ? error.message : 'Could not update tool.'); }
  };


  const handleOpenAddVideo = () => {
    setEditingVideo(null);
    setFormTitle('');
    setFormHindiTitle('');
    setFormDescription('');
    setFormAboutHi('');
    setFormAboutEn('');
    setFormLevel('Beginner');
    setFormTargetAudience('साइबर कैफ़े संचालक, CSC VLEs और सभी नागरिक');
    setFormInstructor('Tanshu Senior Trainer');
    setFormThumbnail('');
    setFormDuration('35:00');
    setFormCategory('CSC & Banking Kiosk');
    setFormIsPremium(true);
    setFormPrice(99);
    setFormYoutubeUrl('');
    setFormStreamVideoId('');
    setFormGoogleDriveUrl('');
    setFormVideoSource('google-drive');
    setFormIsActive(true);
    setFormTopics('Portal registration\nDocument upload\nTroubleshooting errors');
    setActiveTab('add');
  };

  const handleOpenEditVideo = (video: VideoGuide) => {
    setEditingVideo(video);
    setFormTitle(video.title);
    setFormHindiTitle(video.hindiTitle || '');
    setFormDescription(video.description);
    setFormAboutHi(video.aboutHi || video.hindiDescription || '');
    setFormAboutEn(video.aboutEn || '');
    setFormLevel(video.level || 'Beginner');
    setFormTargetAudience(video.hindiTargetAudience || video.targetAudience || '');
    setFormInstructor(video.instructor);
    setFormThumbnail(video.thumbnailUrl || '');
    setFormDuration(video.duration);
    setFormCategory(video.category);
    setFormIsPremium(Boolean(video.isPremium || video.accessType === 'premium'));
    setFormPrice(video.price || 99);
    setFormYoutubeUrl(video.youtubeUrl || '');
    setFormStreamVideoId(video.streamVideoId || '');
    setFormGoogleDriveUrl(video.googleDriveUrl || '');
    setFormVideoSource(video.googleDriveUrl ? 'google-drive' : video.streamVideoId ? 'cloudflare' : 'youtube');
    setFormIsActive(video.isActive !== false);
    setFormTopics(video.topics ? video.topics.join('\n') : '');
    setActiveTab('add');
  };

  const handleSaveVideo = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formTitle.trim() || !formInstructor.trim()) {
      showNotification('error', 'Please fill in video title and instructor name.');
      return;
    }

    // Validate only the selected source for active Premium videos.
    if (formIsPremium && formIsActive) {
      const cleanStreamId = formStreamVideoId.trim();
      const cleanYoutubeUrl = formYoutubeUrl.trim();
      const cleanDriveUrl = formGoogleDriveUrl.trim();
      if (formVideoSource === 'cloudflare') {
        const validStreamId = Boolean(cleanStreamId) && !cleanStreamId.startsWith('cf_stream_') && !cleanStreamId.startsWith('mock_') && !cleanStreamId.startsWith('stream-');
        if (!validStreamId) {
          showNotification('error', 'Enter a genuine Cloudflare Stream Video UID.');
          return;
        }
      } else if (formVideoSource === 'youtube') {
        let validYoutubeUrl = false;
        try {
          const parsed = new URL(cleanYoutubeUrl);
          const host = parsed.hostname.toLowerCase().replace('www.', '');
          const parts = parsed.pathname.split('/').filter(Boolean);
          const id = host === 'youtu.be' ? parts[0] : (parsed.searchParams.get('v') || parts[parts.length - 1]);
          validYoutubeUrl = ['youtube.com', 'youtube-nocookie.com', 'youtu.be'].includes(host) && typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id);
        } catch { validYoutubeUrl = false; }
        if (!validYoutubeUrl) {
          showNotification('error', 'Enter a valid YouTube video URL, including an Unlisted link.');
          return;
        }
      } else {
        let validDriveUrl = false;
        try {
          const parsed = new URL(cleanDriveUrl);
          const host = parsed.hostname.toLowerCase().replace('www.', '');
          const parts = parsed.pathname.split('/').filter(Boolean);
          validDriveUrl = host === 'drive.google.com' && parts[0] === 'file' && parts[1] === 'd' && /^[A-Za-z0-9_-]+$/.test(parts[2] || '');
        } catch { validDriveUrl = false; }
        if (!validDriveUrl) {
          showNotification('error', 'Enter a Google Drive file link in the format drive.google.com/file/d/FILE_ID/view.');
          return;
        }
      }
    }

    setLoading(true);

    const videoId = editingVideo ? editingVideo.id : `video_${Date.now()}`;
    const topicsArray = formTopics
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean);

    const videoPayload: VideoGuide = {
      id: videoId,
      videoId: videoId,
      title: formTitle.trim(),
      hindiTitle: formHindiTitle.trim() || undefined,
      description: formDescription.trim(),
      aboutHi: formAboutHi.trim() || undefined,
      aboutEn: formAboutEn.trim() || undefined,
      level: formLevel,
      targetAudience: formTargetAudience.trim() || undefined,
      instructor: formInstructor.trim(),
      thumbnailUrl: formThumbnail.trim() || undefined,
      duration: formDuration.trim() || '20:00',
      category: formCategory,
      isPremium: formIsPremium,
      accessType: formIsPremium ? 'premium' : 'free',
      price: formIsPremium ? Math.max(0, Math.floor(formPrice)) : 0,
      currency: 'INR',
      youtubeUrl: formIsPremium ? (formVideoSource === 'youtube' ? formYoutubeUrl.trim() : undefined) : (formYoutubeUrl.trim() || undefined),
      streamVideoId: formIsPremium && formVideoSource === 'cloudflare' ? formStreamVideoId.trim() : undefined,
      googleDriveUrl: formIsPremium && formVideoSource === 'google-drive' ? formGoogleDriveUrl.trim() : undefined,
      isActive: formIsActive,
      topics: topicsArray,
    };

    try {
      const response = await fetch('/api/admin/videos', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(videoPayload),
      });

      const data = await response.json();

      if (response.ok && data.success && data.verified === true) {
        // Confirm the saved record through a fresh, uncached read before leaving the editor.
        const verifyResponse = await fetch('/api/admin/videos', {
          credentials: 'include',
          cache: 'no-store',
        });
        const verifyData = await verifyResponse.json();
        const savedVideo = verifyResponse.ok && verifyData.success && Array.isArray(verifyData.videos)
          ? verifyData.videos.find((item: any) => item.id === videoId)
          : null;
        const expectedDriveId = formIsPremium && formVideoSource === 'google-drive'
          ? (formGoogleDriveUrl.match(/\/file\/d\/([A-Za-z0-9_-]+)/)?.[1] || null)
          : null;
        const savedDriveId = typeof savedVideo?.googleDriveUrl === 'string'
          ? (savedVideo.googleDriveUrl.match(/\/file\/d\/([A-Za-z0-9_-]+)/)?.[1] || null)
          : null;
        if (!savedVideo || savedDriveId !== expectedDriveId) {
          throw new Error('Database read-back did not match the video source just submitted. The form remains open; no further action is needed.');
        }
        setVideos(verifyData.videos);
        showNotification('success', editingVideo ? 'Video updated and verified successfully!' : 'New video added and verified!');
        setActiveTab('manage');
      } else {
        showNotification('error', data.error || 'Video save could not be verified. The form remains open.');
      }
    } catch (err: any) {
      showNotification('error', err.message || 'Network error saving video.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVideo = async (videoId: string, title: string) => {
    const confirmDelete = window.confirm(`Are you sure you want to deactivate and remove "${title}" from the video catalog?`);
    if (!confirmDelete) return;

    try {
      const response = await fetch(`/api/admin/videos/${videoId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        showNotification('success', `Video "${title}" deactivated successfully.`);
        setVideos((prev) => prev.map((v) => (v.id === videoId ? { ...v, isActive: false } : v)));
      } else {
        showNotification('error', 'Could not deactivate video.');
      }
    } catch (e: any) {
      showNotification('error', e.message || 'Error communicating with server.');
    }
  };

  const handleRevokeAccess = async (accessId: string, isRevokedNow: boolean) => {
    const actionText = isRevokedNow ? 'restore' : 'revoke';
    const confirmRevoke = window.confirm(`Are you sure you want to ${actionText} access for this purchase record?`);
    if (!confirmRevoke) return;

    try {
      const response = await fetch('/api/admin/revoke-access', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessId, revoke: !isRevokedNow }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        showNotification('success', data.message);
        setPurchases((prev) =>
          prev.map((p) => (p.id === accessId ? { ...p, isRevoked: !isRevokedNow } : p))
        );
      } else {
        showNotification('error', data.error || 'Failed to update access state.');
      }
    } catch (e: any) {
      showNotification('error', e.message || 'Error updating access.');
    }
  };

  // Metrics Calculations
  const totalVideosCount = videos.length;
  const activeVideosCount = videos.filter((v) => v.isActive !== false).length;
  const freeVideosCount = videos.filter((v) => !v.isPremium && v.accessType !== 'premium').length;
  const premiumVideosCount = videos.filter((v) => v.isPremium || v.accessType === 'premium').length;
  const totalVerifiedPurchases = purchases.filter((p) => p.paymentStatus === 'PAID').length;
  const getCspPlanAdminLabel = (code: string) => {
    const plan = cspPlans.find(item => item.plan_code === code);
    const name = code === 'advanced' ? 'ADVANCED' : code === 'premium' ? 'PREMIUM' : 'BASIC';
    const fixedPrice = code === 'advanced' ? 199 : code === 'premium' ? 299 : 99;
    return plan ? `${name} ₹${fixedPrice} · 30 DAYS` : name;
  };

  return (
    <div className="admin-dashboard-shell fixed inset-0 z-[80] min-h-0 overflow-hidden bg-slate-900 text-slate-100 flex flex-col md:flex-row">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl border shadow-xl flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top-2 duration-200 ${
            notification.type === 'success'
              ? 'bg-emerald-950 border-emerald-500 text-emerald-200'
              : 'bg-red-950 border-red-500 text-red-200'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Sidebar */}
      <aside className="admin-dashboard-sidebar w-full max-h-[34dvh] md:max-h-none md:h-auto md:w-64 min-h-0 bg-slate-950 border-r border-slate-800 flex flex-col justify-between shrink-0 overflow-y-auto overscroll-contain">
        <div>
          {/* Logo / Header */}
          <div className="sticky top-0 z-30 bg-slate-950 p-5 border-b border-slate-800 shadow-lg">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black shadow-md shadow-blue-900/30 overflow-hidden">{media['logo.admin.dashboard']?.imageUrl ? <img src={media['logo.admin.dashboard'].imageUrl} alt="Admin logo" className="h-full w-full object-contain bg-white p-1" /> : 'T'}</div>
              <div>
                <h1 className="text-sm font-extrabold text-white">Tanshu Admin</h1>
                <div className="text-[10px] text-emerald-400 font-mono font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Logged in as {adminUser.username}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('manage')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'manage'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Video className="w-4 h-4" />
              <span>Manage Videos ({videos.length})</span>
            </button>

            <button onClick={() => setActiveTab('free-intro')} className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'free-intro' ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}>
              <Play className="w-4 h-4" /><span>Manage Free Intro Video</span>
            </button>

            <button
              onClick={handleOpenAddVideo}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'add'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add New Video</span>
            </button>

            <button
              onClick={() => setActiveTab('purchases')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === 'purchases'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Customer Purchases</span>
            </button>
            <button
              onClick={() => { setActiveTab('csp-customers'); void fetchCspCustomers(); }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'csp-customers' ? 'bg-rose-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
            >
              <Users className="w-4 h-4" />
              <span>CSP &amp; Travel Cafe Members</span>
            </button>
            <button
              onClick={() => setActiveTab('contact-access')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'contact-access' ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
            >
              <MessageCircle className="w-4 h-4" />
              <span>Website Contact Access</span>
            </button>
            <button
              onClick={() => setActiveTab('premium-guides')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'premium-guides' ? 'bg-amber-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Premium Guides</span>
            </button>
            <button
              onClick={() => { setMediaSectionShortcut(''); setActiveTab('media'); window.requestAnimationFrame(() => { const main = document.getElementById('admin-main-content'); if (main) main.scrollTo({ top: 0, behavior: 'smooth' }); }); }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'media' ? 'bg-violet-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Media Studio</span>
            </button>
            {activeTab === 'media' && <section className="mx-1 my-3 rounded-xl border border-violet-500/70 bg-gradient-to-b from-slate-900 via-slate-950 to-violet-950/40 p-2.5 shadow-inner">
              <div className="mb-2 flex items-center justify-between gap-2 px-1"><span className="text-[9px] font-black tracking-[0.16em] text-violet-200">MEDIA QUICK NAV</span><span className="rounded bg-violet-950 px-1.5 py-0.5 text-[8px] font-bold text-violet-200">SCROLL</span></div>
              <div className="max-h-[42dvh] space-y-1 overflow-y-auto overscroll-contain pr-1">
                {[['all','All Media'],['Logos','Logo'],['Brand Photos','Brand Photos'],['Homepage','Homepage'],['Video Learning Center','Video Learning Center'],['Academy','Academy'],['Premium Guides','Premium Guides'],['Featured Tools','Featured Tools'],['CSC & Cyber Cafe Toolkit','CSC & Cyber Cafe Toolkit'],['Tools','Tools'],['Government Services','Government Services'],['Government Schemes','Government Schemes'],['Government Services Guide','Government Services Guide']].map(([value,label])=><button key={value} type="button" onClick={()=>{setMediaCategoryShortcut(value);setMediaSectionShortcut('');setActiveTab('media');window.requestAnimationFrame(()=>{const main=document.getElementById('admin-main-content');if(main)main.scrollTo({top:0,behavior:'smooth'});});}} className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-[10px] font-bold transition ${mediaCategoryShortcut===value?'border-amber-500/70 bg-amber-900/70 text-amber-50 shadow-md':'border-slate-700/70 bg-slate-900/70 text-slate-200 hover:border-amber-700/60 hover:bg-slate-800 hover:text-amber-100'}`}><span>{label}</span><span className="text-[9px] opacity-70">↗</span></button>)}
              </div>
              <div className="my-2 border-t border-violet-800/70 pt-2"><p className="mb-2 inline-flex rounded-md border border-cyan-800/70 bg-cyan-950/60 px-2 py-1 text-[8px] font-black tracking-[0.14em] text-cyan-100/90">WEBSITE CONTENT MANAGERS</p>
                {[
                  ['media-manager-vlc.document-library','Tanshu Online Library'],
                  ['media-manager-academy.pricing','Academy Course Pricing'],
                  ['media-manager-academy.course-content','Academy Paid Lessons'],
                  ['media-manager-academy.public-intros','Academy Intro Videos'],
                  ['media-manager-homepage.government-services-guides','Government Services Guide'],
                  ['media-manager-homepage.document-learning-showcase','Document & Learning'],
                  ['media-manager-homepage.government-video-slots','Government Video Slots'],
                  ['media-manager-business-app-solutions','App & Software Posters'],
                  ['media-manager-academy.homepage-free-preview','Homepage Free Intro Preview'],
                  ['media-manager-video-thumbnails','Video Thumbnails & Titles']
                ].map(([target,label])=><button key={target} type="button" onClick={()=>{setMediaCategoryShortcut('all');setMediaSectionShortcut(target);setActiveTab('media');window.requestAnimationFrame(()=>{const main=document.getElementById('admin-main-content');if(main)main.scrollTo({top:0,behavior:'smooth'});});}} className="flex w-full items-center justify-between gap-2 rounded-lg border border-cyan-900/50 bg-slate-900/70 px-2.5 py-2 text-left text-[10px] font-bold text-cyan-100/90 transition hover:border-cyan-700 hover:bg-cyan-950/60 hover:text-cyan-50"><span>{label}</span><span className="text-[9px] opacity-70">↗</span></button>)}
              </div>
            </section>}

            <button
              onClick={() => setActiveTab('learning-content')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'learning-content' ? 'bg-cyan-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Learning Content</span>
            </button>

            <button
              onClick={() => setActiveTab('visual-editor')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'visual-editor' ? 'bg-amber-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
            >
              <Eye className="w-4 h-4" />
              <span>Live Website Visual Editor</span>
            </button>

            <button
              onClick={() => setActiveTab('academy-finance')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'academy-finance' ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
            >
              <DollarSign className="w-4 h-4" />
              <span>Academy Finance</span>
            </button>

            <button
              onClick={() => setActiveTab('homepage')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'homepage' ? 'bg-cyan-700 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-900'}`}
            >
              <Home className="w-4 h-4" />
              <span>Homepage Editor</span>
            </button>
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <button
            onClick={onBackToSite}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Site</span>
          </button>
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-red-950/60 hover:bg-red-900/80 text-red-300 rounded-xl text-xs font-semibold transition-colors cursor-pointer border border-red-800/40"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main id="admin-main-content" className={`admin-dashboard-main flex-1 min-w-0 min-h-0 overflow-y-auto overscroll-contain ${activeTab === 'media' ? 'p-0' : 'p-4 sm:p-6 lg:p-8'}`}>
        {activeTab === 'homepage' && <HomepageEditor />}
        {activeTab === 'visual-editor' && <LiveWebsiteVisualEditor onOpenManager={(tab) => {
          if (tab === 'free-practical-preview') { setMediaSectionShortcut('media-manager-academy-public-intros'); setActiveTab('media'); return; }
          if (tab === 'academy-all-courses') { setMediaSectionShortcut('media-manager-academy-course-content'); setActiveTab('media'); return; }
          setActiveTab(tab);
        }} />}
        {activeTab === 'media' && <MediaStudio initialSection={mediaSectionShortcut} initialCategory={mediaCategoryShortcut} onCategoryChange={setMediaCategoryShortcut} onOpenFreeIntroManager={(target)=>{setActiveTab('free-intro');window.setTimeout(()=>{const id=target==='digital-skills'?'admin-digital-skills-free-intro':'admin-video-learning-center-free-intro';const element=document.getElementById(id);if(element){element.scrollIntoView({behavior:'smooth',block:'start'});element.classList.add('ring-2','ring-amber-400');window.setTimeout(()=>element.classList.remove('ring-2','ring-amber-400'),1800);}},180);}} />}
        {activeTab === 'academy-finance' && <AcademyFinancePreview />}
        {activeTab === 'free-intro' && <div className="space-y-6"><FreeIntroVideoManager /><AadhaarGuidesIntroManager /></div>}

        {activeTab === 'learning-content' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white">Homepage &amp; Academy Learning Content</h2>
              <p className="mt-1 max-w-3xl text-xs leading-5 text-slate-400">इन shortcuts से homepage के दो Free Practical Video slots, All Course Complete Pass content और Find Your Government Service की अलग background setting खोलें। Save Preview और Publish controls संबंधित manager में ही रहेंगे।</p>
            </div>
            <div className="grid gap-4 xl:grid-cols-3">
              <button type="button" onClick={() => { setMediaSectionShortcut('media-manager-academy-public-intros'); setActiveTab('media'); }} className="rounded-2xl border border-cyan-700/70 bg-slate-950 p-5 text-left transition hover:-translate-y-0.5 hover:border-cyan-400 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300">
                <span className="inline-flex rounded-lg bg-cyan-950 p-2 text-cyan-200"><Video className="h-5 w-5"/></span>
                <strong className="mt-3 block text-sm font-extrabold text-white">Free Practical Video Preview</strong>
                <span className="mt-1 block text-[11px] leading-5 text-slate-400">दो अलग video sources, titles, descriptions और thumbnails manage करें।</span>
                <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-cyan-200">Open Manager <ArrowRight className="h-3 w-3"/></span>
              </button>
              <button type="button" onClick={() => { setMediaSectionShortcut('media-manager-academy-course-content'); setActiveTab('media'); }} className="rounded-2xl border border-violet-700/70 bg-slate-950 p-5 text-left transition hover:-translate-y-0.5 hover:border-violet-400 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300">
                <span className="inline-flex rounded-lg bg-violet-950 p-2 text-violet-200"><GraduationCap className="h-5 w-5"/></span>
                <strong className="mt-3 block text-sm font-extrabold text-white">All Course Complete Pass</strong>
                <span className="mt-1 block text-[11px] leading-5 text-slate-400">Title, subtitle, description, learning topics/tags और thumbnail edit करें—price और access rules अलग रहेंगे।</span>
                <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-violet-200">Open Manager <ArrowRight className="h-3 w-3"/></span>
              </button>
              <button type="button" onClick={() => { setMediaSectionShortcut('media-item-quick-government.find-service.background'); setActiveTab('media'); }} className="rounded-2xl border border-amber-700/70 bg-slate-950 p-5 text-left transition hover:-translate-y-0.5 hover:border-amber-400 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">
                <span className="inline-flex rounded-lg bg-amber-950 p-2 text-amber-200"><ImageIcon className="h-5 w-5"/></span>
                <strong className="mt-3 block text-sm font-extrabold text-white">Government Finder Background</strong>
                <span className="mt-1 block text-[11px] leading-5 text-slate-400">Find Your Government Service panel के लिए अलग image, scale और opacity controls खोलें।</span>
                <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-amber-200">Open Settings <ArrowRight className="h-3 w-3"/></span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: OVERVIEW METRICS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-white">System Dashboard</h2>
              <p className="text-xs text-slate-400">
                Catalog health metrics, monetization overview, and recent activity.
              </p>
            </div>

            {/* Metrics 5-Card Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Total Videos
                </div>
                <div className="text-2xl font-black text-white">{totalVideosCount}</div>
                <div className="text-[10px] text-slate-500 mt-1">Free + Premium catalog</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Active Videos
                </div>
                <div className="text-2xl font-black text-emerald-400">{activeVideosCount}</div>
                <div className="text-[10px] text-slate-500 mt-1">Published to customers</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Free Tutorials
                </div>
                <div className="text-2xl font-black text-blue-400">{freeVideosCount}</div>
                <div className="text-[10px] text-slate-500 mt-1">YouTube links active</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Premium Courses
                </div>
                <div className="text-2xl font-black text-amber-400">{premiumVideosCount}</div>
                <div className="text-[10px] text-slate-500 mt-1">Paid Cloudflare Stream</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 col-span-2 lg:col-span-1">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Verified Purchases
                </div>
                <div className="text-2xl font-black text-purple-400">{totalVerifiedPurchases}</div>
                <div className="text-[10px] text-slate-500 mt-1">Server confirmed PAID</div>
              </div>
            </div>

            {/* Quick Actions Card */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Ready to add a new tutorial?</h3>
                <p className="text-xs text-slate-400">
                  Easily publish free YouTube guides or set up a paid masterclass with custom pricing and Cloudflare Stream.
                </p>
              </div>
              <button
                onClick={handleOpenAddVideo}
                className="py-2.5 px-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-2 cursor-pointer shrink-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create New Video</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: MANAGE VIDEOS TABLE */}
        {activeTab === 'manage' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-white">Manage Video Catalog</h2>
                <p className="text-xs text-slate-400">
                  Edit prices, update descriptions, toggle active status, or remove videos.
                </p>
              </div>
              <button
                onClick={handleOpenAddVideo}
                className="py-2 px-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm shrink-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Video</span>
              </button>
            </div>

            {/* Video List Table */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Video Details</th>
                      <th className="py-3 px-4">Type & Price</th>
                      <th className="py-3 px-4">Hosting / ID</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {videos.map((v) => {
                      const isPrem = v.isPremium || v.accessType === 'premium';
                      const isActive = v.isActive !== false;

                      return (
                        <tr key={v.id} className="hover:bg-slate-900/50 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white text-xs max-w-xs sm:max-w-md line-clamp-1">
                              {v.title}
                            </div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                              <span>By {v.instructor}</span>
                              <span>•</span>
                              <span>{v.duration}</span>
                              <span>•</span>
                              <span className="text-slate-500">{v.category}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            {isPrem ? (
                              <div className="flex items-center gap-1.5 font-bold text-amber-400">
                                <Lock className="w-3 h-3 text-amber-500" />
                                <span>₹{v.price || 99} INR</span>
                              </div>
                            ) : (
                              <div className="text-emerald-400 font-bold flex items-center gap-1">
                                <Play className="w-3 h-3" />
                                <span>Free</span>
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-[11px] text-slate-400">
                            {isPrem ? (
                              v.streamVideoId ? (
                                <span className="text-slate-300 truncate max-w-xs block">
                                  Stream: {v.streamVideoId.slice(0, 16)}...
                                </span>
                              ) : (
                                <span className="text-red-400 italic">No Stream UID</span>
                              )
                            ) : (
                              <span className="text-blue-400 truncate max-w-xs block">
                                YouTube: {v.videoId}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            {isActive ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800/60">
                                ACTIVE
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                                INACTIVE
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-2">
                            <button
                              onClick={() => handleOpenEditVideo(v)}
                              className="p-1.5 hover:bg-slate-800 text-blue-400 hover:text-blue-300 rounded-lg transition-colors cursor-pointer"
                              title="Edit Video & Pricing"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteVideo(v.id, v.title)}
                              className="p-1.5 hover:bg-slate-800 text-red-400 hover:text-red-300 rounded-lg transition-colors cursor-pointer"
                              title="Deactivate Video"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ADD / EDIT VIDEO FORM */}
        {activeTab === 'add' && (
          <div className="space-y-6 max-w-3xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-white">
                  {editingVideo ? `Edit Video: ${editingVideo.title}` : 'Add New Video Tutorial'}
                </h2>
                <p className="text-xs text-slate-400">
                  Configure tutorial title, pricing, instructor, and media hosting.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('manage')}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVideo} className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Video Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Masterclass: PVC Smart Card Alignment & Printing"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Hindi Title / हिंदी शीर्षक (वैकल्पिक)
                  </label>
                  <input
                    type="text"
                    value={formHindiTitle}
                    onChange={(e) => setFormHindiTitle(e.target.value)}
                    placeholder="उदा. PVC स्मार्ट कार्ड अलाइनमेंट व प्रिंटिंग मास्टरक्लास"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Difficulty Level / स्तर
                  </label>
                  <select
                    value={formLevel}
                    onChange={(e: any) => setFormLevel(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-hidden cursor-pointer"
                  >
                    <option value="Beginner">Beginner (शुरुआती)</option>
                    <option value="Intermediate">Intermediate (मध्यम)</option>
                    <option value="Advanced">Advanced (उन्नत)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Instructor Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formInstructor}
                    onChange={(e) => setFormInstructor(e.target.value)}
                    placeholder="e.g. Tanshu Senior VLE Expert"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-hidden cursor-pointer"
                  >
                    <option value="CSC & Banking Kiosk">CSC & Banking Kiosk</option>
                    <option value="Hardware & Printing">Hardware & Printing</option>
                    <option value="Government Services">Government Services</option>
                    <option value="Business & Accounts">Business & Accounts</option>
                    <option value="Cyber Cafe Hacks">Cyber Cafe Hacks</option>
                  </select>
                </div>
              </div>

              {/* Bilingual Video About Section */}
              <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-blue-400">
                  <BookOpen className="w-4 h-4" />
                  <span>Customer About Description (Bilingual / गैर-सुलभ विवरण)</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Explain what customer will learn, key guidance, and who it is for without revealing the complete tutorial or full steps.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-amber-400 mb-1">
                      About Video (Hindi) / इस वीडियो के बारे में:
                    </label>
                    <textarea
                      rows={3}
                      value={formAboutHi}
                      onChange={(e) => setFormAboutHi(e.target.value)}
                      placeholder="उदा. इस वीडियो में आपको आधार कार्ड में पिता के नाम से जुड़ी समस्याओं, मुख्य नियमों और सुधार से पहले ध्यान रखने योग्य महत्वपूर्ण बातों की पूरी जानकारी मिलेगी..."
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl text-xs text-white outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-blue-400 mb-1">
                      About Video (English) / About this Video:
                    </label>
                    <textarea
                      rows={3}
                      value={formAboutEn}
                      onChange={(e) => setFormAboutEn(e.target.value)}
                      placeholder="e.g. This video provides essential guidance on common issues, key rules, and important things to know before updating..."
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      Target Audience / किसके लिए उपयोगी है:
                    </label>
                    <input
                      type="text"
                      value={formTargetAudience}
                      onChange={(e) => setFormTargetAudience(e.target.value)}
                      placeholder="उदा. साइबर कैफ़े संचालक, CSC VLEs और आवेदक"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-hidden"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Detailed curriculum, prerequisites, and learning outcomes..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Duration (e.g. 45:30)
                  </label>
                  <input
                    type="text"
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    placeholder="30:00"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Thumbnail Image URL
                  </label>
                  <input
                    type="url"
                    value={formThumbnail}
                    onChange={(e) => setFormThumbnail(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-hidden"
                  />
                </div>
              </div>

              {/* Video Type: Free vs Premium */}
              <div className="pt-2 border-t border-slate-800 space-y-3">
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-white">
                    <input
                      type="radio"
                      name="videoType"
                      checked={formIsPremium}
                      onChange={() => setFormIsPremium(true)}
                      className="text-amber-500"
                    />
                    <span>Premium Masterclass (Paid)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-white">
                    <input
                      type="radio"
                      name="videoType"
                      checked={!formIsPremium}
                      onChange={() => setFormIsPremium(false)}
                      className="text-emerald-500"
                    />
                    <span>Free Tutorial (YouTube)</span>
                  </label>
                </div>

                {formIsPremium ? (
                  <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-amber-400">
                        Custom Price in INR (₹)
                      </label>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] text-slate-500">Suggested Presets:</span>
                        {pricingPresets.map((p) => (
                          <button
                            key={p.amount}
                            type="button"
                            onClick={() => setFormPrice(p.amount)}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                              formPrice === p.amount
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            ₹{p.amount}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center font-bold text-xs text-slate-400">
                        ₹
                      </span>
                      <input
                        type="number"
                        min={0}
                        required={formIsPremium}
                        value={formPrice}
                        onChange={(e) => setFormPrice(Number(e.target.value))}
                        placeholder="99"
                        className="w-full pl-8 pr-3 py-2 bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl text-xs font-mono font-bold text-white outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-amber-300 mb-2">Video Source</label>
                      <select
                        value={formVideoSource}
                        onChange={(e) => setFormVideoSource(e.target.value as 'cloudflare' | 'youtube' | 'google-drive')}
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 focus:border-amber-500 rounded-xl text-xs text-white outline-hidden"
                      >
                        <option value="google-drive">Google Drive Video</option>
                        <option value="youtube">YouTube (Public / Unlisted)</option>
                        <option value="cloudflare">Cloudflare Stream</option>
                      </select>
                    </div>
                    {formVideoSource === 'google-drive' ? (
                      <div>
                        <label className="block text-xs font-bold text-amber-300 mb-1">Google Drive Video URL <span className="text-red-400">*</span></label>
                        <input type="url" value={formGoogleDriveUrl} onChange={(e) => setFormGoogleDriveUrl(e.target.value)} placeholder="https://drive.google.com/file/d/FILE_ID/view" className="w-full px-3 py-2 bg-slate-950 border border-amber-800/70 focus:border-amber-500 rounded-xl text-xs text-white outline-hidden" />
                        <p className="text-[10px] text-slate-400 mt-1">Google Drive में Share → General access → Anyone with the link → Viewer करें। लिंक केवल खरीद सत्यापन के बाद player को दिया जाएगा।</p>
                      </div>
                    ) : formVideoSource === 'youtube' ? (
                      <div>
                        <label className="block text-xs font-bold text-amber-300 mb-1">Premium YouTube Video URL <span className="text-red-400">*</span></label>
                        <input type="url" value={formYoutubeUrl} onChange={(e) => setFormYoutubeUrl(e.target.value)} placeholder="https://youtu.be/XXXXXXXXXXX" className="w-full px-3 py-2 bg-slate-950 border border-amber-800/70 focus:border-amber-500 rounded-xl text-xs text-white outline-hidden" />
                        <p className="text-[10px] text-slate-400 mt-1">YouTube Unlisted link भी स्वीकार है। लिंक साझा होने पर वेबसाइट के बाहर भी खुल सकता है।</p>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-bold text-slate-300 mb-1">Cloudflare Stream Video UID <span className="text-red-400">*</span></label>
                        <input type="text" value={formStreamVideoId} onChange={(e) => setFormStreamVideoId(e.target.value)} placeholder="Enter genuine Stream UID" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white font-mono outline-hidden" />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-2">
                    <label className="block text-xs font-bold text-emerald-400">
                      YouTube Video URL or Video ID
                    </label>
                    <input
                      type="text"
                      value={formYoutubeUrl}
                      onChange={(e) => setFormYoutubeUrl(e.target.value)}
                      placeholder="e.g. https://www.youtube.com/watch?v=... or ID"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-hidden"
                    />
                  </div>
                )}
              </div>

              {/* Topics / Curriculum */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Topics / Chapters Covered (one per line)
                </label>
                <textarea
                  rows={3}
                  value={formTopics}
                  onChange={(e) => setFormTopics(e.target.value)}
                  placeholder="Step 1: Document setup&#10;Step 2: Fingerprint scanner driver install&#10;Step 3: Portal submission"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 focus:border-blue-500 rounded-xl text-xs text-white outline-hidden"
                />
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActiveCheck"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-0 cursor-pointer"
                />
                <label htmlFor="isActiveCheck" className="text-xs font-bold text-slate-300 cursor-pointer">
                  Activate Video (Make visible to customers on website)
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowPreviewModal(true)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Eye className="w-4 h-4 text-amber-400" />
                  <span>Preview Customer View</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('manage')}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>Save Video & Publish</span>
                </button>
              </div>
            </form>

            {/* LIVE CUSTOMER VIEW PREVIEW MODAL */}
            {showPreviewModal && (
              <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
                <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
                  {/* Modal Header */}
                  <div className="p-4 px-6 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-white">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-amber-400" />
                      <span className="font-bold text-sm">Customer View Preview • ग्राहक पूर्वावलोकन</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPreviewModal(false)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Customer Card Preview */}
                  <div className="p-6 overflow-y-auto space-y-5 bg-slate-50 text-slate-900">
                    {/* Video Header Strip */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                            {formCategory}
                          </span>
                          <span className="text-xs font-semibold text-slate-500">
                            Level: <strong className="text-slate-800">{formLevel}</strong>
                          </span>
                          {formIsPremium ? (
                            <span className="text-xs font-bold px-2 py-0.5 bg-amber-100 text-amber-900 rounded">
                              Premium (₹{formPrice})
                            </span>
                          ) : (
                            <span className="text-xs font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                              Free Tutorial
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">
                          Duration: {formDuration || '20:00'}
                        </div>
                      </div>

                      <h3 className="text-lg font-extrabold text-slate-900">
                        {previewTabLang === 'hi' && formHindiTitle ? formHindiTitle : formTitle || 'Untitled Video Tutorial'}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {formDescription || 'No description provided.'}
                      </p>
                    </div>

                    {/* About This Video Box Preview */}
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-sm font-extrabold text-slate-900">
                              {previewTabLang === 'hi' ? 'इस वीडियो के बारे में' : 'About this Video'}
                            </h4>
                            <p className="text-[11px] text-slate-500">
                              {previewTabLang === 'hi' ? 'विषय, उपयोगी मार्गदर्शन और मुख्य बिंदु' : 'Guidance, topics covered & learning outcomes'}
                            </p>
                          </div>
                        </div>

                        {/* Interactive Language Switcher in Preview */}
                        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                          <button
                            type="button"
                            onClick={() => setPreviewTabLang('hi')}
                            className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                              previewTabLang === 'hi'
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            हिंदी
                          </button>
                          <button
                            type="button"
                            onClick={() => setPreviewTabLang('en')}
                            className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                              previewTabLang === 'en'
                                ? 'bg-blue-600 text-white shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            English
                          </button>
                        </div>
                      </div>

                      {/* Description Text */}
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {previewTabLang === 'hi'
                          ? (formAboutHi || 'हिंदी में "इस वीडियो के बारे में" विवरण दर्ज करें...')
                          : (formAboutEn || 'Enter "About this Video" guidance in English...')}
                      </div>

                      {/* 2 Takeaways */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100 text-xs space-y-1">
                          <div className="font-bold text-blue-900 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                            <span>{previewTabLang === 'hi' ? 'इस वीडियो से क्या सीखेंगे?' : 'What You Will Learn'}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-normal">
                            {previewTabLang === 'hi'
                              ? 'प्रक्रिया के मुख्य नियम, तकनीकी सेटिंग्स और सामान्य गलतियों से बचने की सही जानकारी।'
                              : 'Essential rules, configuration parameters, and proven methods to avoid common errors.'}
                          </p>
                        </div>

                        <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100 text-xs space-y-1">
                          <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{previewTabLang === 'hi' ? 'यह किसके लिए उपयोगी है?' : 'Who This Is Useful For'}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-normal">
                            {formTargetAudience || 'साइबर कैफ़े संचालक, CSC VLEs और सभी आवेदक।'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Topics Checklist */}
                    {formTopics.trim() && (
                      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                          Curriculum Chapters Covered:
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                          {formTopics.split('\n').filter(Boolean).map((t, idx) => (
                            <div key={idx} className="flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{t}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Modal Footer */}
                  <div className="p-3 px-6 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <span>This shows the live customer view prior to purchase or streaming.</span>
                    <button
                      type="button"
                      onClick={() => setShowPreviewModal(false)}
                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg cursor-pointer"
                    >
                      Back to Editor
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: CUSTOMER PURCHASES & REVOCATION */}
        {activeTab === 'purchases' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-white">Verified Customer Purchases</h2>
                <p className="text-xs text-slate-400">
                  Audit trail of server-verified Cashfree payments and customer access entitlements.
                </p>
              </div>
              <button
                onClick={fetchPurchases}
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Refresh List</span>
              </button>
            </div>

            <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/90 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Customer Phone</th>
                      <th className="py-3 px-4">Masterclass Purchased</th>
                      <th className="py-3 px-4">Order ID</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Purchased Date</th>
                      <th className="py-3 px-4 text-right">Access Management</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {purchases.length > 0 ? (
                      purchases.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-900/50 transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-white">
                            {p.customerPhone}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-200 max-w-xs truncate">
                            {p.videoTitle || p.videoId}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                            {p.orderId}
                          </td>
                          <td className="py-3 px-4 font-bold text-emerald-400 font-mono">
                            ₹{p.amountPaid}
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                              {p.paymentStatus}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-400 text-[11px]">
                            {new Date(p.grantedAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 text-right">
                            {p.isRevoked ? (
                              <button
                                onClick={() => handleRevokeAccess(p.id, true)}
                                className="px-2.5 py-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                              >
                                Restore Access
                              </button>
                            ) : (
                              <button
                                onClick={() => handleRevokeAccess(p.id, false)}
                                className="px-2.5 py-1 bg-red-950 hover:bg-red-900 text-red-300 border border-red-700/60 rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                              >
                                Revoke Access
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-slate-500">
                          No verified purchase records found in database.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'csp-customers' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="text-xl font-extrabold text-white">CSP &amp; Travel Cafe Customers</h2><p className="mt-1 text-xs text-slate-400">Gmail-verified accounts, Cashfree payments, memberships and expiry controls.</p></div>
              <button onClick={fetchCspCustomers} className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white">Refresh</button>
            </div>
            <section className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <h3 className="mb-1 text-sm font-extrabold text-white">Membership Plan Availability</h3>
              <p className="mb-3 text-[10px] leading-5 text-slate-500">Plan prices and 30-day validity are fixed to match Cashfree checkout. You can temporarily enable or disable each plan here.</p>
              <div className="grid gap-3 md:grid-cols-3">
                {cspPlans.map(plan => <div key={plan.plan_code} className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                  <div className="mb-2 text-xs font-black uppercase text-slate-300">{plan.plan_code === 'advanced' ? 'ADVANCED' : plan.plan_code === 'premium' ? 'PREMIUM' : 'BASIC'}</div>
                  <div className="text-2xl font-black text-white">₹{plan.plan_code === 'advanced' ? 199 : plan.plan_code === 'premium' ? 299 : 99}<span className="ml-1 text-[10px] font-semibold text-slate-400">/ 30 DAYS</span></div>
                  <label className="mt-3 flex items-center gap-2 text-[10px] text-slate-300"><input type="checkbox" checked={Boolean(plan.is_active)} onChange={event => { const isActive = event.target.checked; setCspPlans(current => current.map(item => item.plan_code === plan.plan_code ? { ...item, is_active: isActive ? 1 : 0 } : item)); void saveCspPlanStatus({ ...plan, is_active: isActive }); }} /> Plan available to customers</label>
                </div>)}
              </div>
            </section>
            <section className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
              <h3 className="mb-3 text-sm font-extrabold text-white">Per-tool Availability</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {cspTools.map(tool => <label key={tool.tool_id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3">
                  <span><span className="block text-xs font-bold text-slate-200">{tool.title}</span><span className="text-[10px] text-slate-500">{tool.access_type === 'paid' ? 'Paid membership' : 'Free Gmail signup'}</span></span>
                  <input type="checkbox" checked={Number(tool.enabled) === 1} onChange={event => { const enabled = event.target.checked; setCspTools(current => current.map(item => item.tool_id === tool.tool_id ? { ...item, enabled: enabled ? 1 : 0 } : item)); void saveCspToolEnabled(tool.tool_id, enabled); }} />
                </label>)}
              </div>
            </section>
            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950">
              <table className="w-full min-w-[850px] text-left text-xs">
                <thead className="bg-slate-900 text-[10px] uppercase text-slate-400"><tr><th className="p-3">Gmail ID</th><th className="p-3">Account</th><th className="p-3">Plan</th><th className="p-3">Expiry</th><th className="p-3">Manage</th></tr></thead>
                <tbody className="divide-y divide-slate-800">
                  {cspCustomers.length ? cspCustomers.map(customer => (
                    <tr key={customer.id}>
                      <td className="p-3 font-semibold text-white">{customer.email}</td>
                      <td className="p-3 text-slate-300">{customer.status} · Verified</td>
                      <td className="p-3 text-slate-300">{customer.plan_code ? (customer.plan_code === 'advanced' ? 'ADVANCED' : customer.plan_code === 'premium' ? 'PREMIUM' : 'BASIC') + ' · ₹' + customer.amount_inr : 'No active plan'}</td>
                      <td className="p-3 text-slate-300">{customer.expires_at ? new Date(customer.expires_at).toLocaleDateString() : '—'}</td>
                      <td className="p-3"><div className="flex flex-wrap gap-1.5">
                        <button disabled={!cspPlans.find(plan => plan.plan_code === 'basic' && Number(plan.is_active) === 1)} onClick={() => manageCspCustomer(customer.id, 'activate', 'basic')} className="rounded bg-blue-900 px-2 py-1 text-[10px] font-bold text-blue-100 disabled:cursor-not-allowed disabled:opacity-40">{getCspPlanAdminLabel('basic')}</button>
                        <button disabled={!cspPlans.find(plan => plan.plan_code === 'advanced' && Number(plan.is_active) === 1)} onClick={() => manageCspCustomer(customer.id, 'activate', 'advanced')} className="rounded bg-violet-900 px-2 py-1 text-[10px] font-bold text-violet-100 disabled:cursor-not-allowed disabled:opacity-40">{getCspPlanAdminLabel('advanced')}</button>
                        <button disabled={!cspPlans.find(plan => plan.plan_code === 'premium' && Number(plan.is_active) === 1)} onClick={() => manageCspCustomer(customer.id, 'activate', 'premium')} className="rounded bg-amber-900 px-2 py-1 text-[10px] font-bold text-amber-100 disabled:cursor-not-allowed disabled:opacity-40">{getCspPlanAdminLabel('premium')}</button>
                        {customer.status === 'active' ? <button onClick={() => manageCspCustomer(customer.id, 'suspend')} className="rounded bg-red-950 px-2 py-1 text-[10px] font-bold text-red-200">Suspend</button> : <button onClick={() => manageCspCustomer(customer.id, 'restore')} className="rounded bg-emerald-950 px-2 py-1 text-[10px] font-bold text-emerald-200">Restore</button>}
                        <button onClick={() => manageCspCustomer(customer.id, 'expire')} className="rounded bg-slate-800 px-2 py-1 text-[10px] font-bold text-slate-200">Expire</button>
                      </div></td>
                    </tr>
                  )) : <tr><td colSpan={5} className="p-8 text-center text-slate-500">No Gmail-verified CSP customers yet, or the database migration is pending.</td></tr>}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] leading-5 text-slate-500">Cashfree memberships activate automatically only after server-side order and payment verification. Legacy manual requests still require independent receipt/UTR verification. Prices and validity shown above come from current plan settings. No auto-renewal is configured.</p>
            <section className="space-y-3">
              <h3 className="text-base font-extrabold text-white">CSP Payment History</h3>
              <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950">
                <table className="w-full min-w-[1050px] text-left text-xs">
                  <thead className="bg-slate-900 text-[10px] uppercase text-slate-400"><tr><th className="p-3">Gmail ID</th><th className="p-3">Amount</th><th className="p-3">Method</th><th className="p-3">Reference</th><th className="p-3">Cashfree Order ID</th><th className="p-3">Cashfree Payment ID</th><th className="p-3">Status</th><th className="p-3">Verified By</th><th className="p-3">Date</th></tr></thead>
                  <tbody className="divide-y divide-slate-800">
                    {cspPayments.length ? cspPayments.map(payment => <tr key={payment.id}><td className="p-3 text-slate-200">{payment.email}</td><td className="p-3 font-bold text-emerald-300">₹{payment.amount_inr}</td><td className="p-3 text-slate-300">{payment.payment_method || '—'}</td><td className="p-3 text-slate-300">{payment.reference === 'Membership request: premium' ? 'Membership request: Premium' : payment.reference || '—'}</td><td className="p-3 font-mono text-slate-300">{payment.cashfree_order_id || '—'}</td><td className="p-3 font-mono text-slate-300">{payment.cashfree_payment_id || '—'}</td><td className="p-3 text-slate-300">{payment.cashfree_order_status || payment.status}</td><td className="p-3 text-slate-300">{payment.verified_by || '—'}</td><td className="p-3 text-slate-400">{payment.verified_at ? new Date(payment.verified_at).toLocaleDateString() : new Date(payment.created_at).toLocaleDateString()}</td></tr>) : <tr><td colSpan={9} className="p-6 text-center text-slate-500">No CSP payments recorded yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'contact-access' && <ContactAccessManager />}
        {activeTab === 'premium-guides' && <PremiumGuidesManager />}
      </main>
    </div>
  );
};

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Building2, 
  MapPin, 
  Filter, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  Search, 
  Layers, 
  Heart, 
  ArrowUpDown, 
  PlusCircle, 
  Calendar, 
  Calculator, 
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  Building,
  Home,
  Check,
  X,
  Phone,
  MessageSquare,
  FileCheck2,
  Stamp,
  Share2,
  Link2,
  Tag,
  Bell,
  BellRing,
  Gavel,
  Trash2,
  Lock
} from 'lucide-react';
import {
  Property,
  FilterState,
  User,
  ArvVideo,
  CustomerLead,
  LeadStatus,
  isAdminEmail,
  isVibOfficer,
  ChatThread,
  MessageSettings,
  DirectChatTarget,
  isThreadVisibleToUser,
  isThreadUnreadForUser,
  AuctionWatchSubscription,
  AuctionReminderNotification,
  LiquidationListingUpdatePayload,
} from './types';
import {
  SECTION_SLUG_TO_TAB,
  buildSectionUrl,
  buildPropertyShareUrl,
  buildVideoShareUrl,
  copyShareUrl,
  syncBrowserUrl,
  pushBrowserUrl,
} from './utils/shareLink';
import { updatePageSeo } from './utils/seo';
import {
  addDaysIso,
  evaluateAuctionReminders,
  formatAuctionDateVN,
  getDefaultAuctionScheduleForProperty,
  getDaysUntilAuction,
  isNotificationOwnedByUser,
  isSubscriptionOwnedByUser,
  shiftIsoDate,
  syncAuctionUpdateToFollowers,
} from './utils/auctionReminder';
import { INITIAL_PROPERTIES, POPULAR_LOCATIONS, INITIAL_LEADS, INITIAL_USERS, INITIAL_CHAT_THREADS } from './data/mockData';
import { INITIAL_VIDEOS } from './data/videoData';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PropertyCard } from './components/PropertyCard';
import { InteractiveMap } from './components/InteractiveMap';
import { AiToolsSection } from './components/AiToolsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { DirectoryNavigationAction } from './components/PropertyRelatedDirectory';
import { PostListingModal } from './components/PostListingModal';
import { ComparisonDrawer } from './components/ComparisonDrawer';
import { ScheduleModal } from './components/ScheduleModal';
import { ArvStandardModal } from './components/ArvStandardModal';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import {
  ZaloAuctionReminderModal,
  ZaloRegisteredReceipt,
} from './components/ZaloAuctionReminderModal';
import { ZaloAdminPanel } from './components/ZaloAdminPanel';
import { ArvVideoHub } from './components/ArvVideoHub';
import { HomeVideoSection } from './components/HomeVideoSection';
import { ShortsPlayerModal } from './components/ShortsPlayerModal';
import { LongVideoModal } from './components/LongVideoModal';
import { UploadVideoModal } from './components/UploadVideoModal';
import { PropertyManagementView } from './components/PropertyManagementView';
import { AuctionSimulatorView } from './components/AuctionSimulatorView';
import { InteractiveChatBox } from './components/InteractiveChatBox';
import { AdminDashboardView } from './components/AdminDashboardView';
import { VibLiquidationSection } from './components/VibLiquidationSection';
import { EditLiquidationListingModal } from './components/EditLiquidationListingModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { VIB_LEGACY_HCM_IDS, VIB_LIQUIDATION_CONTACT_PHONE } from './data/vibLiquidationData';

export default function App() {
  // Master Property List (Persisted in localStorage and merged with newly added INITIAL_PROPERTIES like VIB Thanh lý)
  const [properties, setProperties] = useState<Property[]>(() => {
    try {
      const saved = localStorage.getItem('arv_properties_list_v2');
      if (!saved) return INITIAL_PROPERTIES;
      const parsed: Property[] = JSON.parse(saved);
      const initialMap = new Map(INITIAL_PROPERTIES.map((p) => [p.id, p]));
      const filteredSaved = parsed.filter((p) => !VIB_LEGACY_HCM_IDS.has(p.id));
      const enriched = filteredSaved.map((p) => {
        const base = initialMap.get(p.id);
        const isLiquidation =
          p.tags?.some((t) => t.toLowerCase() === 'thanh lý') ||
          Boolean(base?.tags?.some((t) => t.toLowerCase() === 'thanh lý'));

        if (!base) {
          return isLiquidation
            ? {
                ...p,
                seller: {
                  ...p.seller,
                  phone: VIB_LIQUIDATION_CONTACT_PHONE,
                },
              }
            : p;
        }
        const mergedCert =
          base.certificateVerification && p.certificateVerification
            ? {
                ...base.certificateVerification,
                ...p.certificateVerification,
                bookEntryNumber: p.certificateVerification.bookEntryNumber || base.certificateVerification.bookEntryNumber,
                ownerName: p.certificateVerification.ownerName || base.certificateVerification.ownerName,
                landAddress: p.certificateVerification.landAddress || base.certificateVerification.landAddress,
                landAreaText: p.certificateVerification.landAreaText || base.certificateVerification.landAreaText,
                landPurpose: p.certificateVerification.landPurpose || base.certificateVerification.landPurpose,
                usageDuration: p.certificateVerification.usageDuration || base.certificateVerification.usageDuration,
                usageForm: p.certificateVerification.usageForm || base.certificateVerification.usageForm,
                assetAttached: p.certificateVerification.assetAttached || base.certificateVerification.assetAttached,
                mortgageStatus: p.certificateVerification.mortgageStatus || base.certificateVerification.mortgageStatus,
              }
            : p.certificateVerification || base.certificateVerification;

        return {
          ...p,
          images: base.vibCode && base.images.length > 0 ? base.images : p.images,
          sourceUrl: base.vibCode ? base.sourceUrl : p.sourceUrl,
          vibPage: base.vibPage ?? p.vibPage,
          vibCode: base.vibCode ?? p.vibCode,
          description: base.vibCode ? base.description : p.description,
          seller: isLiquidation
            ? {
                ...p.seller,
                phone: VIB_LIQUIDATION_CONTACT_PHONE,
              }
            : p.seller,
          certificateVerification: mergedCert,
        };
      });
      const existingIds = new Set(enriched.map((p) => p.id));
      const missingDefaults = INITIAL_PROPERTIES.filter((p) => !existingIds.has(p.id));
      return missingDefaults.length > 0 ? [...enriched, ...missingDefaults] : enriched;
    } catch {
      return INITIAL_PROPERTIES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('arv_properties_list_v2', JSON.stringify(properties));
    } catch (e) {
      console.error('Failed to save properties to localStorage', e);
    }
  }, [properties]);

  // Active Main Navigation Tab ('home' | 'sale' | 'rent' | 'projects' | 'map' | 'videos' | 'manage_properties' | 'auction' | 'admin')
  const [activeTab, setActiveTab] = useState<string>('home');

  // Share Link Toast Feedback
  const [shareToast, setShareToast] = useState<{ label: string; url: string } | null>(null);

  const handleShareLink = async (label: string, url: string) => {
    await copyShareUrl(url);
    setShareToast({ label, url });
    setTimeout(() => {
      setShareToast((prev) => (prev?.url === url ? null : prev));
    }, 4500);
  };

  // Search & Filters State
  const [filters, setFilters] = useState<FilterState>({
    purpose: 'sale',
    keyword: '',
    propertyType: 'all',
    city: 'all',
    district: 'all',
    ward: 'all',
    priceRange: 'all',
    areaRange: 'all',
    bedrooms: 'all',
    orientation: 'all',
    legal: 'all',
    verifiedOnly: false,
    verifiedCertificateOnly: false,
    liquidationOnly: false,
  });

  // Display Mode: Grid vs Interactive Map
  const [isMapView, setIsMapView] = useState<boolean>(false);

  // Sorting & Listings Pagination (max 20 items per page)
  const LISTINGS_PER_PAGE = 20;
  const VERIFIED_CERTS_PER_PAGE = 20;
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc' | 'arv_score'>('newest');
  const [listingsPage, setListingsPage] = useState<number>(1);
  const [verifiedCertPage, setVerifiedCertPage] = useState<number>(1);

  // Active Property Page & Interactive Modals/Drawers
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [mapPreviewProperty, setMapPreviewProperty] = useState<Property | null>(null);
  const [focusCertificateInModal, setFocusCertificateInModal] = useState<boolean>(false);
  const lastListScrollYRef = useRef<number>(0);
  const defaultDocTitleRef = useRef<string>(
    typeof document !== 'undefined' ? document.title : 'ARV Land'
  );
  const [scheduleViewingProp, setScheduleViewingProp] = useState<Property | null>(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState<boolean>(false);
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState<boolean>(false);
  const [loanCalcInitialPrice, setLoanCalcInitialPrice] = useState<number>(4.5);
  const [isArvInfoOpen, setIsArvInfoOpen] = useState<boolean>(false);
  const [aiToolInitialTab, setAiToolInitialTab] = useState<string>('post30s');

  // Master Platform Users State (Synced with localStorage & registered accounts)
  const [users, setUsers] = useState<User[]>(() => {
    try {
      const savedPlatformRaw = localStorage.getItem('arv_platform_users');
      const baseUsers: User[] = savedPlatformRaw ? JSON.parse(savedPlatformRaw) : INITIAL_USERS;
      const registeredRaw = localStorage.getItem('arv_registered_users');
      const registeredUsers: User[] = registeredRaw ? JSON.parse(registeredRaw) : [];

      const merged = [...baseUsers];
      INITIAL_USERS.forEach((iu) => {
        const exists = merged.some(
          u => u.id === iu.id || u.email.toLowerCase() === iu.email.toLowerCase()
        );
        if (!exists) {
          merged.push(iu);
        }
      });
      registeredUsers.forEach((ru) => {
        const { password: _, ...cleanUser } = ru as User & { password?: string };
        const exists = merged.some(
          u => u.id === cleanUser.id || u.email.toLowerCase() === cleanUser.email.toLowerCase()
        );
        if (!exists) {
          merged.unshift({ ...cleanUser, status: cleanUser.status || 'active' });
        }
      });
      return merged;
    } catch {
      return INITIAL_USERS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('arv_platform_users', JSON.stringify(users));
    } catch (e) {
      console.error('Failed to save users to localStorage', e);
    }
  }, [users]);

  // User Authentication State (Persisted in localStorage with phone number)
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('arv_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalReason, setAuthModalReason] = useState<string>('');

  const handleOpenAuthModal = (reason?: string) => {
    setAuthModalReason(reason || '');
    setIsAuthModalOpen(true);
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);
    // Ensure user exists in platform users list
    setUsers(prev => {
      const exists = prev.some(
        u => u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase()
      );
      if (exists) {
        return prev.map(u =>
          (u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase())
            ? { ...u, ...user, status: u.status || 'active' }
            : u
        );
      }
      return [{ ...user, status: user.status || 'active' }, ...prev];
    });

    if (isAdminEmail(user.email) && (authModalReason.includes('Admin') || authModalReason.includes('Quản Trị'))) {
      setActiveTab('admin');
      setIsMapView(false);
      return;
    }
    // If the user was trying to post a listing, open the post modal directly now!
    if (authModalReason.includes('đăng tin')) {
      setIsPostModalOpen(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('arv_current_user');
    setCurrentUser(null);
    setIsChatOpen(false);
    setIsFavoritesOpen(false);
    if (activeTab === 'manage_properties' || activeTab === 'admin') {
      setActiveTab('home');
    }
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    try {
      const regRaw = localStorage.getItem('arv_registered_users');
      if (regRaw) {
        const regList = JSON.parse(regRaw);
        const nextReg = regList.map((u: any) =>
          (u.id === updatedUser.id || u.email.toLowerCase() === updatedUser.email.toLowerCase())
            ? { ...u, role: updatedUser.role, status: updatedUser.status, name: updatedUser.name }
            : u
        );
        localStorage.setItem('arv_registered_users', JSON.stringify(nextReg));
      }
    } catch {}
    if (currentUser && currentUser.id === updatedUser.id) {
      if (updatedUser.status === 'locked') {
        handleLogout();
      } else {
        setCurrentUser(updatedUser);
        localStorage.setItem('arv_current_user', JSON.stringify(updatedUser));
      }
    }
  };

  const handleDeleteUser = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (target && isAdminEmail(target.email)) return;
    setUsers(prev => prev.filter(u => u.id !== userId));
    try {
      const regRaw = localStorage.getItem('arv_registered_users');
      if (regRaw) {
        const regList = JSON.parse(regRaw);
        const nextReg = regList.filter((u: any) => u.id !== userId && (!target || u.email.toLowerCase() !== target.email.toLowerCase()));
        localStorage.setItem('arv_registered_users', JSON.stringify(nextReg));
      }
    } catch {}
    if (currentUser && currentUser.id === userId) {
      handleLogout();
    }
  };

  const handleInitiatePost = () => {
    if (!currentUser) {
      handleOpenAuthModal('để thực hiện đăng tin bất động sản theo chuẩn ARV');
    } else {
      setIsPostModalOpen(true);
    }
  };

  // Customer Leads & Phone Reveal State (Persisted in localStorage)
  const [leads, setLeads] = useState<CustomerLead[]>(() => {
    try {
      const saved = localStorage.getItem('arv_customer_leads');
      return saved ? JSON.parse(saved) : INITIAL_LEADS;
    } catch {
      return INITIAL_LEADS;
    }
  });

  const [revealedPhonePropertyIds, setRevealedPhonePropertyIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('arv_revealed_phones');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeLeadToast, setActiveLeadToast] = useState<{
    buyerName: string;
    buyerPhone: string;
    propertyTitle: string;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('arv_customer_leads', JSON.stringify(leads));
    } catch (e) {
      console.error('Failed to save leads to localStorage', e);
    }
  }, [leads]);

  // When a logged-in user clicks "Xem số điện thoại" on a property
  const handlePhoneRevealed = (property: Property, buyer: User) => {
    if (!revealedPhonePropertyIds.includes(property.id)) {
      const updated = [...revealedPhonePropertyIds, property.id];
      setRevealedPhonePropertyIds(updated);
      try {
        localStorage.setItem('arv_revealed_phones', JSON.stringify(updated));
      } catch {}
    }

    const newLead: CustomerLead = {
      id: `lead-${Date.now().toString().slice(-5)}`,
      propertyId: property.id,
      propertyTitle: property.title,
      propertyPrice: `${property.price} ${property.priceUnit}`,
      propertyAddress: property.address,
      propertyType: property.type,
      propertyPurpose: property.purpose,
      buyerId: buyer.id,
      buyerName: buyer.name,
      buyerPhone: buyer.phone,
      buyerRole: buyer.role,
      buyerAvatar: buyer.avatar,
      revealedAt: `Vừa xong (${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })})`,
      timestamp: Date.now(),
      status: 'new',
      customerScore: 'hot',
      notes: [
        `Khách hàng ${buyer.name} vừa mở khóa xem số điện thoại chính chủ lúc ${new Date().toLocaleTimeString('vi-VN')}.`,
        `Đã xác thực số điện thoại và danh tính theo tiêu chuẩn ARV.`
      ],
      source: 'Xem số điện thoại',
      lastFollowUp: 'Vừa bấm xem SĐT - Hãy gọi ngay trong 15 phút đầu!'
    };

    setLeads(prev => [newLead, ...prev]);

    setProperties(prev => prev.map(p => {
      if (p.id === property.id) {
        return {
          ...p,
          leadsCount: (p.leadsCount || 0) + 1
        };
      }
      return p;
    }));

    setActiveLeadToast({
      buyerName: buyer.name,
      buyerPhone: buyer.phone,
      propertyTitle: property.title
    });

    setTimeout(() => {
      setActiveLeadToast(null);
    }, 6000);
  };

  const handleUpdatePropertyStatus = (propertyId: string, status: 'active' | 'hidden' | 'sold' | 'rented') => {
    setProperties(prev => prev.map(p => p.id === propertyId ? { ...p, status } : p));
  };

  const handleUpdateProperty = (updatedProp: Property) => {
    setProperties(prev => prev.map(p => p.id === updatedProp.id ? updatedProp : p));
    setSelectedProperty(prev => (prev && prev.id === updatedProp.id ? updatedProp : prev));
    setLeads(prev => prev.map(l =>
      l.propertyId === updatedProp.id
        ? {
            ...l,
            propertyTitle: updatedProp.title,
            propertyPrice: `${updatedProp.price} ${updatedProp.priceUnit}`,
            propertyAddress: updatedProp.address,
            propertyType: updatedProp.type,
            propertyPurpose: updatedProp.purpose,
          }
        : l
    ));
  };

  const handleBoostProperty = (propertyId: string) => {
    setProperties(prev => {
      const target = prev.find(p => p.id === propertyId);
      if (!target) return prev;
      const rest = prev.filter(p => p.id !== propertyId);
      return [{ ...target, isHot: true, isFeatured: true, viewsCount: (target.viewsCount || 300) + 65 }, ...rest];
    });
  };

  const handleDeleteProperty = (propertyId: string) => {
    setProperties(prev => prev.filter(p => p.id !== propertyId));
    setLeads(prev => prev.filter(l => l.propertyId !== propertyId));
  };

  const handleUpdateLeadStatus = (leadId: string, status: LeadStatus) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status } : l));
  };

  const handleAddLeadNote = (leadId: string, note: string) => {
    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        return {
          ...l,
          notes: [...(l.notes || []), `${note} (${new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })})`]
        };
      }
      return l;
    }));
  };

  // Interactive Named Live Chat State (Strictly scoped to sender & recipient)
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(() => {
    try {
      const saved = localStorage.getItem('arv_chat_threads_v2');
      return saved ? JSON.parse(saved) : INITIAL_CHAT_THREADS;
    } catch {
      return INITIAL_CHAT_THREADS;
    }
  });

  const [messageSettings, setMessageSettings] = useState<MessageSettings>(() => {
    try {
      const saved = localStorage.getItem('arv_message_settings');
      return saved
        ? { ...saved ? JSON.parse(saved) : {}, strictNamedOnly: true }
        : {
            strictNamedOnly: true,
            showIdentityBadges: true,
            requireVerifiedPhone: true,
            notifyNamedMessages: true,
          };
    } catch {
      return {
        strictNamedOnly: true,
        showIdentityBadges: true,
        requireVerifiedPhone: true,
        notifyNamedMessages: true,
      };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('arv_chat_threads_v2', JSON.stringify(chatThreads));
    } catch (e) {
      console.error('Failed to save chat threads', e);
    }
  }, [chatThreads]);

  useEffect(() => {
    try {
      localStorage.setItem('arv_message_settings', JSON.stringify(messageSettings));
    } catch (e) {
      console.error('Failed to save message settings', e);
    }
  }, [messageSettings]);

  const userVisibleThreadsCount = useMemo(() => {
    if (!currentUser) return 0;
    return chatThreads.filter((t) => isThreadVisibleToUser(t, currentUser)).length;
  }, [chatThreads, currentUser]);

  const unreadChatCount = useMemo(() => {
    if (!currentUser || !messageSettings.notifyNamedMessages) return 0;
    return chatThreads.filter((t) => isThreadUnreadForUser(t, currentUser)).length;
  }, [chatThreads, currentUser, messageSettings.notifyNamedMessages]);

  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatInitialProperty, setChatInitialProperty] = useState<Property | null>(null);
  const [chatInitialTarget, setChatInitialTarget] = useState<DirectChatTarget | null>(null);

  const handleOpenChatWithProperty = (prop: Property) => {
    if (!currentUser) {
      handleOpenAuthModal('để nhắn tin đính danh với chủ bất động sản');
      return;
    }
    setChatInitialTarget(null);
    setChatInitialProperty(prop);
    setIsChatOpen(true);
  };

  const handleStartDirectChat = (target: DirectChatTarget) => {
    if (!currentUser) {
      handleOpenAuthModal('để nhắn tin đính danh với khách hàng');
      return;
    }
    setChatInitialProperty(null);
    setChatInitialTarget(target);
    setIsChatOpen(true);
  };

  // ARV Video & Shorts Master State
  const [videos, setVideos] = useState<ArvVideo[]>(INITIAL_VIDEOS);
  const [activeShortsId, setActiveShortsId] = useState<string | null>(null);
  const [activeLongVideo, setActiveLongVideo] = useState<ArvVideo | null>(null);
  const [isUploadVideoOpen, setIsUploadVideoOpen] = useState<boolean>(false);

  // Parse deep link query parameters on initial load (?muc=...&tin=...&video=...&congcu=...)
  const [didInitUrl, setDidInitUrl] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const mucSlug = params.get('muc');
    const tinId = params.get('tin');
    const videoId = params.get('video');
    const congcu = params.get('congcu');
    const searchQuery = params.get('q');

    if (searchQuery && searchQuery.trim()) {
      setFilters((prev) => ({ ...prev, keyword: searchQuery.trim() }));
    }

    if (mucSlug) {
      const mapped = SECTION_SLUG_TO_TAB[mucSlug] || mucSlug;
      if (mapped === 'verified_certificates') {
        setActiveTab('home');
        setFilters((prev) => ({ ...prev, verifiedCertificateOnly: true }));
        setTimeout(() => {
          document.getElementById('verified-certificates-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 250);
      } else if (mapped === 'ai_tools') {
        setActiveTab('home');
        if (congcu) setAiToolInitialTab(congcu);
        setTimeout(() => {
          document.getElementById('ai-suite-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 250);
      } else if (mapped === 'loan_calc') {
        setActiveTab('home');
        setAiToolInitialTab('loan');
        setTimeout(() => {
          document.getElementById('ai-suite-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 250);
      } else if (mapped === 'sale') {
        setActiveTab('sale');
        setFilters((prev) => ({ ...prev, purpose: 'sale' }));
      } else if (mapped === 'rent') {
        setActiveTab('rent');
        setFilters((prev) => ({ ...prev, purpose: 'rent' }));
      } else if (mapped === 'projects') {
        setActiveTab('projects');
        setFilters((prev) => ({ ...prev, purpose: 'project' }));
      } else if (mapped === 'map') {
        setActiveTab('map');
        setIsMapView(true);
      } else if (mapped === 'liquidation') {
        setActiveTab('liquidation');
      } else if (mapped === 'videos' || mapped === 'auction' || mapped === 'manage_properties' || mapped === 'admin') {
        setActiveTab(mapped);
      }
    }

    if (tinId) {
      const foundProp = properties.find((p) => p.id === tinId);
      if (foundProp) {
        setSelectedProperty(foundProp);
      }
    }

    if (videoId) {
      const foundVid = videos.find((v) => v.id === videoId);
      if (foundVid) {
        setActiveTab('videos');
        if (foundVid.format === 'vertical') {
          setActiveShortsId(foundVid.id);
        } else {
          setActiveLongVideo(foundVid);
        }
      }
    }

    setDidInitUrl(true);
  }, []);

  // Navigate to a dedicated in-browser Property Detail Page (with history pushState & scroll-to-top)
  const openPropertyPage = (
    prop: Property,
    options?: { focusCertificate?: boolean; pushHistory?: boolean }
  ) => {
    if (!selectedProperty && typeof window !== 'undefined') {
      lastListScrollYRef.current = window.scrollY;
    }
    setIsFavoritesOpen(false);
    setIsCompareOpen(false);
    setIsAuctionRemindersOpen(false);
    setActiveShortsId(null);
    setActiveLongVideo(null);
    setFocusCertificateInModal(Boolean(options?.focusCertificate));
    setSelectedProperty(prop);

    if (options?.pushHistory !== false) {
      pushBrowserUrl(buildPropertyShareUrl(prop.id, prop.purpose));
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const closePropertyPage = (options?: { fromPopState?: boolean }) => {
    setSelectedProperty(null);
    setFocusCertificateInModal(false);
    if (!options?.fromPopState) {
      pushBrowserUrl(buildSectionUrl(activeTab));
    }
    if (typeof window !== 'undefined') {
      const targetScroll = lastListScrollYRef.current || 0;
      requestAnimationFrame(() => {
        window.scrollTo({ top: targetScroll, behavior: 'auto' });
      });
    }
  };

  // Support native browser Back / Forward navigation between listing feed and property detail pages
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const tinId = params.get('tin');
      const mucSlug = params.get('muc');

      if (tinId) {
        const foundProp = properties.find((p) => p.id === tinId);
        if (foundProp) {
          setSelectedProperty(foundProp);
          setFocusCertificateInModal(false);
          window.scrollTo({ top: 0, behavior: 'auto' });
          return;
        }
      }

      setSelectedProperty(null);
      setFocusCertificateInModal(false);

      if (mucSlug) {
        const mapped = SECTION_SLUG_TO_TAB[mucSlug] || mucSlug;
        if (
          mapped === 'home' ||
          mapped === 'sale' ||
          mapped === 'rent' ||
          mapped === 'projects' ||
          mapped === 'map' ||
          mapped === 'videos' ||
          mapped === 'auction' ||
          mapped === 'manage_properties' ||
          mapped === 'admin' ||
          mapped === 'liquidation'
        ) {
          setActiveTab(mapped);
          setIsMapView(mapped === 'map');
        }
      } else {
        setActiveTab('home');
        setIsMapView(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [properties]);

  // Keep browser URL, page title, OpenGraph, canonical & JSON-LD synced with active view
  useEffect(() => {
    if (!didInitUrl) return;
    if (selectedProperty) {
      syncBrowserUrl(buildPropertyShareUrl(selectedProperty.id, selectedProperty.purpose));
    } else if (activeShortsId) {
      syncBrowserUrl(buildVideoShareUrl(activeShortsId));
    } else if (activeLongVideo) {
      syncBrowserUrl(buildVideoShareUrl(activeLongVideo.id));
    } else {
      syncBrowserUrl(buildSectionUrl(activeTab));
    }

    const activeVideo =
      activeLongVideo ||
      (activeShortsId ? videos.find((v) => v.id === activeShortsId) || null : null);

    updatePageSeo({
      activeTab,
      selectedProperty,
      activeVideo,
    });
  }, [didInitUrl, activeTab, selectedProperty, activeShortsId, activeLongVideo, videos]);

  const handleSelectVideo = (video: ArvVideo) => {
    if (video.format === 'vertical') {
      setActiveShortsId(video.id);
    } else {
      setActiveLongVideo(video);
    }
  };

  const handleOpenUploadVideo = () => {
    if (!currentUser) {
      handleOpenAuthModal('để đăng tải video review bất động sản theo chuẩn ARV');
    } else {
      setIsUploadVideoOpen(true);
    }
  };

  const handleVideoCreated = (newVid: ArvVideo) => {
    setVideos(prev => [newVid, ...prev]);
    setIsUploadVideoOpen(false);
    handleSelectVideo(newVid);
  };

  const handleOpenPropertyById = (propertyId: string) => {
    const found = properties.find(p => p.id === propertyId);
    if (found) {
      openPropertyPage(found);
    } else {
      const vid = videos.find(v => v.linkedPropertyId === propertyId || v.id === propertyId);
      if (vid) {
        openPropertyPage({
          id: propertyId,
          title: vid.propertySnippet.title,
          type: vid.propertySnippet.type,
          purpose: vid.propertySnippet.purpose,
          price: vid.propertySnippet.priceNum,
          priceUnit: vid.propertySnippet.price.includes('Triệu') ? 'Triệu/tháng' : 'Tỷ',
          area: vid.propertySnippet.area,
          bedrooms: vid.propertySnippet.bedrooms || 2,
          bathrooms: vid.propertySnippet.bathrooms || 2,
          orientation: 'Đông Nam',
          address: vid.propertySnippet.address,
          district: vid.propertySnippet.district,
          city: vid.propertySnippet.city,
          ward: vid.propertySnippet.ward,
          images: [vid.thumbnail, 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80'],
          verifiedARV: true,
          arvScore: vid.arvScore,
          verifiedDate: 'Hôm nay',
          aiValuation: {
            marketPrice: vid.propertySnippet.priceNum,
            priceStatus: 'good_deal',
            deviationPercent: -4.5,
          },
          legal: vid.propertySnippet.legal,
          furniture: 'full',
          furnitureText: 'Full nội thất cao cấp',
          description: vid.description,
          features: ['Sổ hồng riêng', 'Vị trí đắc địa', 'Có video quay thực tế 4K', 'An ninh 24/7'],
          seller: {
            name: vid.creator.name,
            role: vid.creator.role as any,
            phone: vid.creator.phone,
            avatar: vid.creator.avatar,
            verified: true,
            rating: 5.0,
            reviewCount: 15,
          },
          coordinates: { lat: 10.80, lng: 106.74 },
          createdAt: vid.createdAt,
        });
      }
    }
  };

  // Saved Favorites & Comparisons
  const [favorites, setFavorites] = useState<string[]>(['arv-001']);
  const [compareList, setCompareList] = useState<Property[]>([]);

  // Navigation tab switcher handler
  const handleNavTab = (tab: string) => {
    if (tab === 'manage_properties' && !currentUser) {
      handleOpenAuthModal('để quản lý tài sản & theo dõi khách hàng quan tâm (CRM)');
      return;
    }
    if (tab === 'admin' && !isAdminEmail(currentUser?.email)) {
      handleOpenAuthModal('bằng email Admin (mmo.minhtu@gmail.com) để truy cập Trang Quản Trị');
      return;
    }
    setSelectedProperty(null);
    setFocusCertificateInModal(false);
    setActiveTab(tab);
    pushBrowserUrl(buildSectionUrl(tab));
    if (tab === 'sale') {
      setFilters(prev => ({ ...prev, purpose: 'sale' }));
      setIsMapView(false);
    } else if (tab === 'rent') {
      setFilters(prev => ({ ...prev, purpose: 'rent' }));
      setIsMapView(false);
    } else if (tab === 'map') {
      setIsMapView(true);
    } else if (tab === 'projects') {
      setFilters(prev => ({ ...prev, purpose: 'project' }));
      setIsMapView(false);
    } else if (tab === 'videos') {
      setIsMapView(false);
    } else if (tab === 'manage_properties') {
      setIsMapView(false);
    } else if (tab === 'admin') {
      setIsMapView(false);
    } else if (tab === 'auction') {
      setIsMapView(false);
    } else if (tab === 'liquidation') {
      setIsMapView(false);
    } else if (tab === 'home') {
      setIsMapView(false);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Toggle Favorite
  const handleToggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Toggle Compare
  const handleToggleCompare = (property: Property) => {
    setCompareList(prev => {
      const exists = prev.some(p => p.id === property.id);
      if (exists) {
        return prev.filter(p => p.id !== property.id);
      }
      if (prev.length >= 3) {
        alert('Bạn chỉ có thể so sánh tối đa 3 bất động sản cùng lúc.');
        return prev;
      }
      return [...prev, property];
    });
  };

  // Adding new property from AI post modal
  const handleListingCreated = (newProp: Property) => {
    setProperties(prev => [newProp, ...prev]);
    setIsPostModalOpen(false);
    openPropertyPage(newProp);
  };

  const navigateToAiTool = (tool?: string) => {
    setSelectedProperty(null);
    setFocusCertificateInModal(false);
    if (tool) setAiToolInitialTab(tool);
    if (activeTab !== 'home' && activeTab !== 'sale' && activeTab !== 'rent') {
      setActiveTab('home');
      setIsMapView(false);
    }
    setTimeout(() => {
      document.getElementById('ai-suite-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  // Open Loan Calculator inside Công cụ AI preloaded with a property price
  const handleOpenLoanCalcForProperty = (priceInBillion: number) => {
    setLoanCalcInitialPrice(priceInBillion);
    setSelectedProperty(null);
    setFocusCertificateInModal(false);
    navigateToAiTool('loan');
  };

  // Filtered Properties Computation
  const filteredProperties = useMemo(() => {
    return properties.filter(p => {
      // Hide hidden listings from public marketplace
      if (p.status === 'hidden') {
        return false;
      }

      // Purpose check
      if (filters.purpose !== 'project' && p.purpose !== filters.purpose) {
        return false;
      }

      // Keyword search
      if (filters.keyword.trim()) {
        const kw = filters.keyword.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(kw);
        const matchAddress = p.address.toLowerCase().includes(kw);
        const matchDistrict = p.district.toLowerCase().includes(kw);
        const matchFeatures = p.features.some(f => f.toLowerCase().includes(kw));
        const matchTags = p.tags?.some(t => t.toLowerCase().includes(kw));
        if (!matchTitle && !matchAddress && !matchDistrict && !matchFeatures && !matchTags) {
          return false;
        }
      }

      // Property Type
      if (filters.propertyType !== 'all' && p.type !== filters.propertyType) {
        return false;
      }

      // City filter
      if (filters.city && filters.city !== 'all') {
        const targetCity = filters.city.toLowerCase().replace(/^(tp\.|tỉnh|thành phố)\s+/i, '').trim();
        const pCity = p.city.toLowerCase().replace(/^(tp\.|tỉnh|thành phố)\s+/i, '').trim();
        const pAddr = p.address.toLowerCase();
        if (!pCity.includes(targetCity) && !targetCity.includes(pCity) && !pAddr.includes(targetCity)) {
          return false;
        }
      }

      // District filter (handles both modern and historic/old districts)
      if (filters.district && filters.district !== 'all') {
        const targetDist = filters.district.toLowerCase();
        const pDist = p.district.toLowerCase();
        const pAddr = p.address.toLowerCase();
        const pWard = (p.ward || '').toLowerCase();

        // Exact or partial name match
        let isMatch = pDist.includes(targetDist) || targetDist.includes(pDist) || pAddr.includes(targetDist);

        // Old district smart associations:
        // 1. Quận 2 cũ (nay thuộc TP. Thủ Đức)
        if (!isMatch && (targetDist.includes('quận 2') || targetDist.includes('q.2') || targetDist.includes('q2'))) {
          const q2Keywords = ['quận 2', 'q.2', 'q2', 'thảo điền', 'an phú', 'thủ thiêm', 'an khánh', 'bình an', 'bình trưng', 'thạnh mỹ lợi', 'cát lái'];
          isMatch = q2Keywords.some(kw => pAddr.includes(kw) || pWard.includes(kw));
        }

        // 2. Quận 9 cũ (nay thuộc TP. Thủ Đức)
        if (!isMatch && (targetDist.includes('quận 9') || targetDist.includes('q.9') || targetDist.includes('q9'))) {
          const q9Keywords = ['quận 9', 'q.9', 'q9', 'long bình', 'long thạnh mỹ', 'hiệp phú', 'tăng nhơn phú', 'phước long', 'phú hữu', 'vinhomes grand park'];
          isMatch = q9Keywords.some(kw => pAddr.includes(kw) || pWard.includes(kw));
        }

        // 3. Quận Thủ Đức cũ (nay thuộc TP. Thủ Đức)
        if (!isMatch && (targetDist.includes('thủ đức cũ'))) {
          const tdKeywords = ['linh trung', 'linh tây', 'linh chiểu', 'trường thọ', 'tam phú', 'tam bình', 'hiệp bình chánh', 'hiệp bình phước'];
          isMatch = tdKeywords.some(kw => pAddr.includes(kw) || pWard.includes(kw));
        }

        // 4. Huyện Từ Liêm cũ (Nam Từ Liêm, Bắc Từ Liêm)
        if (!isMatch && (targetDist.includes('từ liêm'))) {
          const tlKeywords = ['từ liêm', 'mỹ đình', 'mễ trì', 'tây mỗ', 'đại mỗ', 'phú đô', 'cầu diễn', 'xuân phương', 'xuân đỉnh', 'cổ nhuế', 'đông ngạc'];
          isMatch = tlKeywords.some(kw => pAddr.includes(kw) || pDist.includes(kw) || pWard.includes(kw));
        }

        // 5. Hà Đông cũ
        if (!isMatch && targetDist.includes('hà đông')) {
          isMatch = pDist.includes('hà đông') || pAddr.includes('hà đông') || pAddr.includes('mộ lao') || pAddr.includes('văn quán');
        }

        if (!isMatch) {
          return false;
        }
      }

      // Ward filter (Phường / Xã mới)
      if (filters.ward && filters.ward !== 'all') {
        const cleanTarget = filters.ward.toLowerCase().replace(/^(phường|xã|thị trấn)\s+/i, '').trim();
        const cleanWard = (p.ward || '').toLowerCase().replace(/^(phường|xã|thị trấn)\s+/i, '').trim();
        const pAddr = p.address.toLowerCase();

        const wardMatches = cleanWard.includes(cleanTarget) || cleanTarget.includes(cleanWard) || pAddr.includes(cleanTarget);
        if (!wardMatches) {
          return false;
        }
      }

      // Price Range
      if (filters.priceRange !== 'all') {
        if (p.purpose === 'sale') {
          if (filters.priceRange === 'under3' && p.price >= 3) return false;
          if (filters.priceRange === '3to6' && (p.price < 3 || p.price > 6)) return false;
          if (filters.priceRange === '6to12' && (p.price < 6 || p.price > 12)) return false;
          if (filters.priceRange === '12to25' && (p.price < 12 || p.price > 25)) return false;
          if (filters.priceRange === 'over25' && p.price <= 25) return false;
        } else {
          // Rent
          if (filters.priceRange === 'under15' && p.price >= 15) return false;
          if (filters.priceRange === '15to30' && (p.price < 15 || p.price > 30)) return false;
          if (filters.priceRange === '30to60' && (p.price < 30 || p.price > 60)) return false;
          if (filters.priceRange === 'over60' && p.price <= 60) return false;
        }
      }

      // Area Range
      if (filters.areaRange !== 'all') {
        if (filters.areaRange === 'under50' && p.area >= 50) return false;
        if (filters.areaRange === '50to80' && (p.area < 50 || p.area > 80)) return false;
        if (filters.areaRange === '80to120' && (p.area < 80 || p.area > 120)) return false;
        if (filters.areaRange === 'over120' && p.area <= 120) return false;
      }

      // Bedrooms
      if (filters.bedrooms !== 'all') {
        if (filters.bedrooms === '4+' && p.bedrooms < 4) return false;
        if (filters.bedrooms !== '4+' && p.bedrooms !== parseInt(filters.bedrooms)) return false;
      }

      // Orientation
      if (filters.orientation !== 'all' && !p.orientation.includes(filters.orientation)) {
        return false;
      }

      // Legal
      if (filters.legal !== 'all') {
        if (filters.legal === 'verified_certificate' && !p.certificateVerification?.verified) return false;
        if (filters.legal === 'pink_book' && !p.legal.toLowerCase().includes('sổ')) return false;
        if (filters.legal === 'contract' && !p.legal.toLowerCase().includes('hợp đồng') && !p.legal.toLowerCase().includes('hđmb')) return false;
      }

      // Quick Sổ đã xác minh toggle
      if (filters.verifiedCertificateOnly && !p.certificateVerification?.verified) {
        return false;
      }

      // Quick Tag: Thanh lý toggle
      if (filters.liquidationOnly && !p.tags?.some(t => t.toLowerCase() === 'thanh lý')) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'arv_score') return b.arvScore - a.arvScore;
      return 0; // default newest
    });
  }, [properties, filters, sortBy]);

  useEffect(() => {
    setListingsPage(1);
  }, [filters, sortBy]);

  const totalListingPages = Math.max(1, Math.ceil(filteredProperties.length / LISTINGS_PER_PAGE));
  const safeListingsPage = Math.min(listingsPage, totalListingPages);

  const paginatedProperties = useMemo(() => {
    const startIdx = (safeListingsPage - 1) * LISTINGS_PER_PAGE;
    return filteredProperties.slice(startIdx, startIdx + LISTINGS_PER_PAGE);
  }, [filteredProperties, safeListingsPage]);

  const listingPageNumbers = useMemo<Array<number | 'ellipsis'>>(() => {
    if (totalListingPages <= 7) {
      return Array.from({ length: totalListingPages }, (_, i) => i + 1);
    }
    if (safeListingsPage <= 4) {
      return [1, 2, 3, 4, 5, 'ellipsis', totalListingPages];
    }
    if (safeListingsPage >= totalListingPages - 3) {
      return [
        1,
        'ellipsis',
        totalListingPages - 4,
        totalListingPages - 3,
        totalListingPages - 2,
        totalListingPages - 1,
        totalListingPages,
      ];
    }
    return [
      1,
      'ellipsis',
      safeListingsPage - 1,
      safeListingsPage,
      safeListingsPage + 1,
      'ellipsis',
      totalListingPages,
    ];
  }, [safeListingsPage, totalListingPages]);

  const handleChangeListingsPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(nextPage, totalListingPages));
    setListingsPage(clamped);
    document.getElementById('listings-container')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const verifiedCertificateProperties = useMemo(() => {
    return properties.filter(p => p.status !== 'hidden' && p.certificateVerification?.verified);
  }, [properties]);

  const totalVerifiedCertPages = Math.max(
    1,
    Math.ceil(verifiedCertificateProperties.length / VERIFIED_CERTS_PER_PAGE)
  );
  const safeVerifiedCertPage = Math.min(verifiedCertPage, totalVerifiedCertPages);

  const paginatedVerifiedCertificateProperties = useMemo(() => {
    const startIdx = (safeVerifiedCertPage - 1) * VERIFIED_CERTS_PER_PAGE;
    return verifiedCertificateProperties.slice(startIdx, startIdx + VERIFIED_CERTS_PER_PAGE);
  }, [verifiedCertificateProperties, safeVerifiedCertPage]);

  const verifiedCertPageNumbers = useMemo<Array<number | 'ellipsis'>>(() => {
    if (totalVerifiedCertPages <= 7) {
      return Array.from({ length: totalVerifiedCertPages }, (_, i) => i + 1);
    }
    if (safeVerifiedCertPage <= 4) {
      return [1, 2, 3, 4, 5, 'ellipsis', totalVerifiedCertPages];
    }
    if (safeVerifiedCertPage >= totalVerifiedCertPages - 3) {
      return [
        1,
        'ellipsis',
        totalVerifiedCertPages - 4,
        totalVerifiedCertPages - 3,
        totalVerifiedCertPages - 2,
        totalVerifiedCertPages - 1,
        totalVerifiedCertPages,
      ];
    }
    return [
      1,
      'ellipsis',
      safeVerifiedCertPage - 1,
      safeVerifiedCertPage,
      safeVerifiedCertPage + 1,
      'ellipsis',
      totalVerifiedCertPages,
    ];
  }, [safeVerifiedCertPage, totalVerifiedCertPages]);

  const handleChangeVerifiedCertPage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(nextPage, totalVerifiedCertPages));
    setVerifiedCertPage(clamped);
    document.getElementById('verified-certificates-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const liquidationPropertiesCount = useMemo(() => {
    return properties.filter(p => p.status !== 'hidden' && p.tags?.some(t => t.toLowerCase() === 'thanh lý')).length;
  }, [properties]);

  const handleImportVibProperties = (newProps: Property[]) => {
    setProperties(prev => {
      const existingIds = new Set(prev.map(p => p.id));
      const fresh = newProps.filter(p => !existingIds.has(p.id));
      return [...fresh, ...prev];
    });
  };

  // Auction Schedule Watch Subscriptions & Automatic Reminders (Persisted per account)
  const [auctionSubscriptions, setAuctionSubscriptions] = useState<AuctionWatchSubscription[]>(() => {
    try {
      const saved = localStorage.getItem('arv_auction_watches_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [auctionNotifications, setAuctionNotifications] = useState<AuctionReminderNotification[]>(() => {
    try {
      const saved = localStorage.getItem('arv_auction_notifications_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isAuctionRemindersOpen, setIsAuctionRemindersOpen] = useState<boolean>(false);
  const [auctionToast, setAuctionToast] = useState<{ title: string; message: string; tone?: 'emerald' | 'amber' | 'rose' } | null>(null);

  const showAuctionToast = (title: string, message: string, tone: 'emerald' | 'amber' | 'rose' = 'amber') => {
    setAuctionToast({ title, message, tone });
    setTimeout(() => {
      setAuctionToast((prev) => (prev?.message === message ? null : prev));
    }, 6000);
  };

  useEffect(() => {
    try {
      localStorage.setItem('arv_auction_watches_v1', JSON.stringify(auctionSubscriptions));
    } catch (e) {
      console.error('Failed to save auction subscriptions', e);
    }
  }, [auctionSubscriptions]);

  useEffect(() => {
    try {
      localStorage.setItem('arv_auction_notifications_v1', JSON.stringify(auctionNotifications));
    } catch (e) {
      console.error('Failed to save auction notifications', e);
    }
  }, [auctionNotifications]);

  // Evaluate automatic reminders:
  // 1) Khi có lịch đấu giá mới (1 lần/lịch mới)
  // 2) 1 lần khi cách 3 ngày đấu giá
  // 3) 1 lần khi còn 2 ngày đấu giá
  useEffect(() => {
    if (!currentUser) return;

    const runCheck = () => {
      const { updatedSubscriptions, newNotifications, hasChanges } = evaluateAuctionReminders(
        auctionSubscriptions,
        properties,
        currentUser
      );
      if (hasChanges) {
        setAuctionSubscriptions(updatedSubscriptions);
      }
      if (newNotifications.length > 0) {
        setAuctionNotifications((prev) => [...newNotifications, ...prev]);
        const latest = newNotifications[0];
        showAuctionToast(
          latest.title,
          latest.message,
          latest.type === 'two_days_left'
            ? 'rose'
            : latest.type === 'three_days_left' || latest.type === 'dossier_deadline'
            ? 'amber'
            : 'emerald'
        );
      }
    };

    runCheck();
    const timer = setInterval(runCheck, 60000);
    return () => clearInterval(timer);
  }, [currentUser, properties, auctionSubscriptions]);

  const [editingLiquidationProp, setEditingLiquidationProp] = useState<Property | null>(null);

  const userAuctionSubscriptions = useMemo(() => {
    return auctionSubscriptions.filter((s) => isSubscriptionOwnedByUser(s, currentUser));
  }, [auctionSubscriptions, currentUser]);

  const userAuctionNotifications = useMemo(() => {
    return auctionNotifications.filter((n) => isNotificationOwnedByUser(n, currentUser));
  }, [auctionNotifications, currentUser]);

  const unreadAuctionRemindersCount = useMemo(() => {
    return userAuctionNotifications.filter((n) => !n.read).length;
  }, [userAuctionNotifications]);

  const watchedAuctionPropertyIds = useMemo(() => {
    return new Set(userAuctionSubscriptions.map((s) => s.propertyId));
  }, [userAuctionSubscriptions]);

  // Zalo OA / ZNS Auction Reminders state (auth tokens kept strictly in React memory)
  const [zaloReminderProp, setZaloReminderProp] = useState<Property | null>(null);
  const [zaloReceiptsByPropId, setZaloReceiptsByPropId] = useState<Record<string, ZaloRegisteredReceipt>>({});
  const [isZaloAdminOpen, setIsZaloAdminOpen] = useState<boolean>(false);
  const [zaloAdminToken, setZaloAdminToken] = useState<string | null>(null);

  const zaloRegisteredPropertyIds = useMemo(
    () => new Set(Object.keys(zaloReceiptsByPropId)),
    [zaloReceiptsByPropId]
  );

  const canManageZaloAdmin = Boolean(
    currentUser && (isVibOfficer(currentUser) || isAdminEmail(currentUser.email))
  );

  const handleZaloReminderRegistered = (receipt: ZaloRegisteredReceipt, property: Property) => {
    setZaloReceiptsByPropId((prev) => ({ ...prev, [property.id]: receipt }));

    // If user is logged in and not yet watching in-app, automatically add to their in-app watchlist too
    if (currentUser) {
      const exists = auctionSubscriptions.some(
        (s) => s.propertyId === property.id && isSubscriptionOwnedByUser(s, currentUser)
      );
      if (!exists) {
        const schedule = property.auctionSchedule || getDefaultAuctionScheduleForProperty(property);
        const currentVersion = schedule?.status === 'scheduled' ? schedule.scheduleVersion : 0;
        const newSub: AuctionWatchSubscription = {
          id: `auc-watch-${property.id}-${currentUser.id}-${Date.now()}`,
          userId: currentUser.id,
          userEmail: currentUser.email,
          propertyId: property.id,
          propertyTitle: property.title,
          followedAt: new Date().toLocaleString('vi-VN'),
          lastKnownScheduleVersion: currentVersion,
          lastKnownAuctionDate: schedule?.auctionDate,
          lastKnownDossierDeadline: schedule?.dossierPurchaseDeadline,
          remindedNewScheduleVersion: currentVersion,
        };
        setAuctionSubscriptions((prev) => [newSub, ...prev]);
      }
    }

    showAuctionToast(
      receipt.znsStatus === 'sent'
        ? 'Đã gửi xác nhận & bật nhắc Zalo ZNS ✓'
        : 'Đã đăng ký nhắc lịch đấu giá qua Zalo ✓',
      `Hệ thống sẽ tự động nhắn Zalo tới ${receipt.phoneMasked} về hạn mua hồ sơ, trước 3 ngày và trước 2 ngày đấu giá "${property.title}".`,
      'emerald'
    );
  };

  const handleZaloReminderUnsubscribed = (propertyId: string) => {
    setZaloReceiptsByPropId((prev) => {
      const next = { ...prev };
      delete next[propertyId];
      return next;
    });
    showAuctionToast(
      'Đã hủy nhắc lịch Zalo',
      'Số điện thoại của bạn sẽ ngừng nhận tin nhắn nhắc đấu giá cho tài sản này.',
      'amber'
    );
  };

  const handleToggleWatchAuction = (property: Property) => {
    if (!currentUser) {
      handleOpenAuthModal('để theo dõi lịch đấu giá tài sản thanh lý và nhận nhắc lịch tự động');
      return;
    }

    const existing = auctionSubscriptions.find(
      (s) => s.propertyId === property.id && isSubscriptionOwnedByUser(s, currentUser)
    );

    if (existing) {
      setAuctionSubscriptions((prev) => prev.filter((s) => s.id !== existing.id));
      showAuctionToast(
        'Đã hủy theo dõi lịch đấu giá',
        `Tài khoản của bạn đã ngừng nhận nhắc lịch đấu giá cho "${property.title}".`,
        'rose'
      );
      return;
    }

    const schedule = property.auctionSchedule || getDefaultAuctionScheduleForProperty(property);
    const currentVersion = schedule?.status === 'scheduled' ? schedule.scheduleVersion : 0;

    const newSub: AuctionWatchSubscription = {
      id: `auc-watch-${property.id}-${currentUser.id}-${Date.now()}`,
      userId: currentUser.id,
      userEmail: currentUser.email,
      propertyId: property.id,
      propertyTitle: property.title,
      followedAt: new Date().toLocaleString('vi-VN'),
      lastKnownScheduleVersion: currentVersion,
      lastKnownAuctionDate: schedule?.auctionDate,
      lastKnownDossierDeadline: schedule?.dossierPurchaseDeadline,
      remindedNewScheduleVersion: currentVersion,
    };

    setAuctionSubscriptions((prev) => [newSub, ...prev]);

    const daysLeft = schedule?.status === 'scheduled' ? getDaysUntilAuction(schedule.auctionDate) : null;
    const daysToDossier =
      schedule?.status === 'scheduled' && schedule.dossierPurchaseDeadline
        ? getDaysUntilAuction(schedule.dossierPurchaseDeadline)
        : null;
    const willTriggerImmediately =
      daysLeft === 3 ||
      daysLeft === 2 ||
      (daysToDossier !== null && daysToDossier >= 0 && daysToDossier <= 2);

    if (!willTriggerImmediately) {
      showAuctionToast(
        'Đã bật theo dõi lịch đấu giá ✓',
        `Hệ thống sẽ đồng bộ nhắc tài khoản bạn khi có lịch mới, nhắc hạn cuối mua hồ sơ, nhắc 1 lần cách 3 ngày và 1 lần còn 2 ngày đấu giá "${property.title}".`,
        'emerald'
      );
    }
  };

  const handleMarkAuctionNotificationRead = (notificationId: string) => {
    setAuctionNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllAuctionNotificationsRead = () => {
    setAuctionNotifications((prev) =>
      prev.map((n) => (isNotificationOwnedByUser(n, currentUser) ? { ...n, read: true } : n))
    );
  };

  const handleOpenEditLiquidation = (property: Property) => {
    if (!currentUser) {
      handleOpenAuthModal('bằng tài khoản cấp level Cán bộ VIB để sửa tin thanh lý & đồng bộ lịch đấu giá');
      return;
    }
    if (!isVibOfficer(currentUser)) {
      showAuctionToast(
        'Yêu cầu tài khoản cấp level Cán bộ VIB',
        'Chỉ tài khoản cấp level Cán bộ VIB mới có quyền sửa tin thanh lý, nhập ngày đấu giá, hạn cuối mua hồ sơ và đồng bộ thông báo tới khách hàng.',
        'amber'
      );
      return;
    }
    setEditingLiquidationProp(property);
  };

  const handleSaveLiquidationUpdate = (payload: LiquidationListingUpdatePayload) => {
    if (!isVibOfficer(currentUser)) {
      showAuctionToast(
        'Không có quyền sửa tin thanh lý',
        'Chỉ tài khoản cấp level Cán bộ VIB mới có quyền sửa tin thanh lý và đồng bộ lịch đấu giá.',
        'rose'
      );
      return;
    }

    const {
      propertyId,
      title,
      price,
      address,
      description,
      status: nextStatus,
      auctionDate: newDate,
      auctionTime: newTime,
      dossierPurchaseDeadline,
      dossierPurchaseDeadlineTime,
      auctionLocation: location,
      depositDeadline: customDepositDeadline,
      syncNotifyCustomers = true,
    } = payload;

    const existingProp = properties.find((p) => p.id === propertyId);
    if (!existingProp) return;

    const daysLeft = nextStatus === 'scheduled' ? getDaysUntilAuction(newDate) : null;
    const depositIso = daysLeft !== null ? addDaysIso(Math.max(0, daysLeft - 1)) : newDate;
    const resolvedDossierDate =
      nextStatus === 'scheduled'
        ? dossierPurchaseDeadline || shiftIsoDate(newDate, -2)
        : undefined;
    const resolvedDossierTime =
      nextStatus === 'scheduled' ? dossierPurchaseDeadlineTime || '17:00' : undefined;
    const nowLabel = new Date().toLocaleString('vi-VN');
    const updatedByLabel = `${currentUser!.name}`;

    const buildUpdatedProperty = (p: Property): Property => {
      const prevSchedule = p.auctionSchedule || getDefaultAuctionScheduleForProperty(p);
      const nextVersion =
        nextStatus === 'scheduled'
          ? (prevSchedule?.scheduleVersion || 0) + 1
          : prevSchedule?.scheduleVersion || 0;
      const nextPrice = price !== undefined && price > 0 ? price : p.price;
      const nextPricePerM2 =
        p.area > 0 && p.priceUnit.toLowerCase().includes('tỷ')
          ? Math.round((nextPrice * 1000) / p.area)
          : p.pricePerM2;

      const updatedSchedule =
        nextStatus === 'pending'
          ? {
              status: 'pending' as const,
              auctionLocation:
                location || prevSchedule?.auctionLocation || 'Trung tâm Thanh lý Tài sản VIB',
              depositDeadline: customDepositDeadline || 'Cập nhật ngay khi công bố lịch mới',
              startingPriceText: `${nextPrice} ${p.priceUnit}`,
              scheduleVersion: nextVersion,
              updatedAt: nowLabel,
              updatedBy: updatedByLabel,
            }
          : {
              status: 'scheduled' as const,
              auctionDate: newDate,
              auctionTime: newTime || '09:00',
              dossierPurchaseDeadline: resolvedDossierDate,
              dossierPurchaseDeadlineTime: resolvedDossierTime,
              auctionLocation:
                location || prevSchedule?.auctionLocation || 'Trung tâm Thanh lý Tài sản VIB',
              depositDeadline:
                customDepositDeadline || `Trước 17:00 ngày ${formatAuctionDateVN(depositIso)}`,
              startingPriceText: `${nextPrice} ${p.priceUnit}`,
              scheduleVersion: nextVersion,
              updatedAt: nowLabel,
              updatedBy: updatedByLabel,
            };

      return {
        ...p,
        title: title?.trim() ? title.trim() : p.title,
        price: nextPrice,
        pricePerM2: nextPricePerM2,
        address: address?.trim() ? address.trim() : p.address,
        description: description?.trim() ? description.trim() : p.description,
        auctionSchedule: updatedSchedule,
      };
    };

    const updatedProp = buildUpdatedProperty(existingProp);

    setProperties((prev) =>
      prev.map((p) => (p.id === propertyId ? updatedProp : p))
    );

    setSelectedProperty((prev) => {
      if (!prev || prev.id !== propertyId) return prev;
      return updatedProp;
    });

    // Đồng bộ thông báo ngay lập tức tới toàn bộ khách hàng đang theo dõi tài sản này
    if (syncNotifyCustomers && updatedProp.auctionSchedule?.status === 'scheduled') {
      const { updatedSubscriptions, syncedNotifications, notifiedCustomerCount } =
        syncAuctionUpdateToFollowers(
          updatedProp,
          updatedProp.auctionSchedule,
          auctionSubscriptions,
          currentUser!.name
        );

      if (notifiedCustomerCount > 0) {
        setAuctionSubscriptions(updatedSubscriptions);
        if (syncedNotifications.length > 0) {
          setAuctionNotifications((prev) => [...syncedNotifications, ...prev]);
        }
      }

      // Also push Zalo ZNS schedule update if staff has unlocked Zalo Admin session in memory
      if (zaloAdminToken && updatedProp.auctionSchedule?.auctionDate) {
        void fetch('/api/zalo-reminders/admin/sync-schedule', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${zaloAdminToken}`,
          },
          body: JSON.stringify({
            propertyId: updatedProp.id,
            propertyTitle: updatedProp.title,
            auctionDate: updatedProp.auctionSchedule.auctionDate,
            auctionTime: updatedProp.auctionSchedule.auctionTime || '09:00',
            dossierPurchaseDeadline: updatedProp.auctionSchedule.dossierPurchaseDeadline,
            dossierPurchaseDeadlineTime:
              updatedProp.auctionSchedule.dossierPurchaseDeadlineTime || '17:00',
            auctionLocation: updatedProp.auctionSchedule.auctionLocation || '',
          }),
        }).catch(() => {
          // Non-blocking background ZNS sync
        });
      }

      const dossierText = resolvedDossierDate
        ? ` • Hạn mua hồ sơ: ${resolvedDossierTime} ngày ${formatAuctionDateVN(resolvedDossierDate)}`
        : '';

      showAuctionToast(
        'Đã sửa tin & đồng bộ nhắc lịch khách hàng ✓',
        `Cập nhật đấu giá ${newTime || '09:00'} ngày ${formatAuctionDateVN(newDate)}${dossierText}. ${
          notifiedCustomerCount > 0
            ? `Đã đồng bộ gửi thông báo tới ${notifiedCustomerCount} khách hàng đang theo dõi!`
            : 'Đã kích hoạt đồng bộ tự động ngay khi có khách hàng bấm theo dõi.'
        }`,
        'emerald'
      );
    } else {
      showAuctionToast(
        'Đã cập nhật tin tài sản thanh lý ✓',
        `Thông tin bài đăng "${updatedProp.title}" đã được lưu thành công.`,
        'emerald'
      );
    }
  };

  const handleDirectoryNavigate = (action: DirectoryNavigationAction) => {
    setSelectedProperty(null);
    setFocusCertificateInModal(false);

    if (action.aiTool) {
      navigateToAiTool(action.aiTool);
      return;
    }

    if (action.tab === 'liquidation') {
      handleNavTab('liquidation');
      return;
    }

    if (action.tab) {
      handleNavTab(action.tab);
    }

    if (action.filters) {
      setFilters((prev) => ({
        ...prev,
        purpose: action.filters?.purpose ?? prev.purpose,
        keyword: action.filters?.keyword ?? '',
        propertyType: action.filters?.propertyType ?? 'all',
        city: action.filters?.city ?? 'all',
        district: action.filters?.district ?? 'all',
        ward: 'all',
        verifiedCertificateOnly: action.filters?.verifiedCertificateOnly ?? false,
        liquidationOnly: action.filters?.liquidationOnly ?? false,
      }));
    }

    if (action.scrollToId) {
      setTimeout(() => {
        document.getElementById(action.scrollToId!)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const favoriteProperties = useMemo(() => {
    return properties.filter(p => favorites.includes(p.id));
  }, [properties, favorites]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-orange-500 selection:text-white">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={handleNavTab}
        favoritesCount={favorites.length}
        compareCount={compareList.length}
        leadsCount={leads.length}
        currentUser={currentUser}
        onOpenAuthModal={handleOpenAuthModal}
        onLogout={handleLogout}
        onOpenPostModal={handleInitiatePost}
        onOpenCompare={() => setIsCompareOpen(true)}
        onOpenFavorites={() => setIsFavoritesOpen(true)}
        onOpenAiTools={(tool) => navigateToAiTool(tool)}
        onOpenLoanCalc={() => navigateToAiTool('loan')}
        onOpenArvInfo={() => setIsArvInfoOpen(true)}
        onOpenChat={() => {
          setChatInitialProperty(null);
          setChatInitialTarget(null);
          setIsChatOpen(true);
        }}
        unreadChatCount={unreadChatCount}
        unreadAuctionRemindersCount={unreadAuctionRemindersCount}
        onOpenAuctionReminders={() => setIsAuctionRemindersOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {selectedProperty ? (
          <PropertyDetailModal
            property={selectedProperty}
            onClose={() => closePropertyPage()}
            isFavorite={favorites.includes(selectedProperty.id)}
            isCompared={compareList.some(p => p.id === selectedProperty.id)}
            auctionSubscription={
              userAuctionSubscriptions.find((s) => s.propertyId === selectedProperty.id) || null
            }
            isZaloRegistered={zaloRegisteredPropertyIds.has(selectedProperty.id)}
            followerCount={
              auctionSubscriptions.filter((s) => s.propertyId === selectedProperty.id).length
            }
            onToggleFavorite={handleToggleFavorite}
            onToggleCompare={handleToggleCompare}
            onToggleWatchAuction={handleToggleWatchAuction}
            onOpenZaloReminder={(p) => setZaloReminderProp(p)}
            onSaveLiquidationUpdate={handleSaveLiquidationUpdate}
            onEditLiquidation={handleOpenEditLiquidation}
            onScheduleViewing={(p) => setScheduleViewingProp(p)}
            onOpenLoanCalcForProperty={handleOpenLoanCalcForProperty}
            currentUser={currentUser}
            onRequireLogin={handleOpenAuthModal}
            onPhoneRevealed={handlePhoneRevealed}
            revealedPhonePropertyIds={revealedPhonePropertyIds}
            onOpenChat={handleOpenChatWithProperty}
            onShareProperty={(p, url) => handleShareLink(`Bài đăng "${p.title}"`, url)}
            onDirectoryNavigate={handleDirectoryNavigate}
            initialFocusCertificate={focusCertificateInModal}
          />
        ) : activeTab === 'admin' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => handleShareLink('Trang Quản Trị Admin', buildSectionUrl('admin'))}
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-700 border border-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Share2 className="w-3.5 h-3.5 text-orange-500" />
                <span>Copy link mục Quản trị Admin</span>
              </button>
            </div>
            <AdminDashboardView
              currentUser={currentUser}
              properties={properties}
              users={users}
              leads={leads}
              onRequireAdminLogin={() => handleOpenAuthModal('bằng email Admin (mmo.minhtu@gmail.com) để truy cập Trang Quản Trị')}
              onOpenPropertyDetail={(prop) => openPropertyPage(prop)}
              onUpdateProperty={handleUpdateProperty}
              onUpdatePropertyStatus={handleUpdatePropertyStatus}
              onDeleteProperty={handleDeleteProperty}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
            />
          </div>
        ) : activeTab === 'auction' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => handleShareLink('Sàn Đấu Giá Bất Động Sản AI', buildSectionUrl('auction'))}
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-700 border border-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Share2 className="w-3.5 h-3.5 text-orange-500" />
                <span>Chia sẻ link mục Đấu giá BĐS</span>
              </button>
            </div>
            <AuctionSimulatorView
              properties={properties}
              currentUser={currentUser}
              onRequireLogin={(reason) => handleOpenAuthModal(reason)}
              onOpenPropertyDetail={(prop) => openPropertyPage(prop)}
            />
          </div>
        ) : activeTab === 'manage_properties' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => handleShareLink('Quản lý tài sản & Khách CRM', buildSectionUrl('manage_properties'))}
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-700 border border-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Share2 className="w-3.5 h-3.5 text-orange-500" />
                <span>Copy link mục Quản lý tài sản</span>
              </button>
            </div>
            <PropertyManagementView
              properties={properties}
              leads={leads}
              currentUser={currentUser}
              onOpenPostModal={handleInitiatePost}
              onOpenPropertyDetail={(prop) => openPropertyPage(prop)}
              onUpdateProperty={handleUpdateProperty}
              onUpdatePropertyStatus={handleUpdatePropertyStatus}
              onBoostProperty={handleBoostProperty}
              onDeleteProperty={handleDeleteProperty}
              onUpdateLeadStatus={handleUpdateLeadStatus}
              onAddLeadNote={handleAddLeadNote}
              onRequireLogin={(reason) => handleOpenAuthModal(reason)}
              onStartDirectChat={handleStartDirectChat}
            />
          </div>
        ) : activeTab === 'videos' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => handleShareLink('Mục ARV Video & Shorts', buildSectionUrl('videos'))}
                className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-700 border border-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Share2 className="w-3.5 h-3.5 text-orange-500" />
                <span>Chia sẻ link mục ARV Video</span>
              </button>
            </div>
            <ArvVideoHub
              videos={videos}
              onSelectVideo={handleSelectVideo}
              onOpenUpload={handleOpenUploadVideo}
              onOpenPropertyDetails={handleOpenPropertyById}
            />
          </div>
        ) : activeTab === 'liquidation' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <VibLiquidationSection
              properties={properties}
              favorites={favorites}
              compareList={compareList}
              currentUser={currentUser}
              auctionSubscriptions={userAuctionSubscriptions}
              allAuctionSubscriptions={auctionSubscriptions}
              auctionNotifications={userAuctionNotifications}
              onRequireLogin={handleOpenAuthModal}
              onToggleFavorite={handleToggleFavorite}
              onToggleCompare={handleToggleCompare}
              onToggleWatchAuction={handleToggleWatchAuction}
              zaloRegisteredPropertyIds={zaloRegisteredPropertyIds}
              onOpenZaloReminder={(p) => setZaloReminderProp(p)}
              canManageZaloAdmin={canManageZaloAdmin}
              onOpenZaloAdmin={() => setIsZaloAdminOpen(true)}
              onEditLiquidationProperty={handleOpenEditLiquidation}
              onMarkNotificationRead={handleMarkAuctionNotificationRead}
              onMarkAllNotificationsRead={handleMarkAllAuctionNotificationsRead}
              onSaveLiquidationUpdate={handleSaveLiquidationUpdate}
              onSelectProperty={(p) => openPropertyPage(p)}
              onScheduleViewing={(p) => setScheduleViewingProp(p)}
              onShareSection={handleShareLink}
              onShareProperty={(p, url) => handleShareLink(`Bài đăng "${p.title}"`, url)}
              onImportProperties={handleImportVibProperties}
            />
          </div>
        ) : (
          <>
            {/* Hero Section */}
            {activeTab !== 'projects' && (
              <Hero
                filters={filters}
                setFilters={setFilters}
                onSearch={() => {
                  const listElem = document.getElementById('listings-container');
                  if (listElem) listElem.scrollIntoView({ behavior: 'smooth' });
                }}
                isMapView={isMapView}
                setIsMapView={setIsMapView}
                onOpenAiTools={() => {
                  const aiElement = document.getElementById('ai-suite-section');
                  if (aiElement) aiElement.scrollIntoView({ behavior: 'smooth' });
                }}
              />
            )}

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
          {/* Popular Location Highlights (ARV Real Estate Markets) */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Khu Vực Bất Động Sản Sôi Động Nhất
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Khám phá các tọa độ có giao dịch thật và thanh khoản cao
                </p>
              </div>
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-3 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 lg:grid-cols-5 sm:gap-3.5">
              {POPULAR_LOCATIONS.map((loc, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setFilters(prev => ({ ...prev, keyword: loc.name }));
                    const listElem = document.getElementById('listings-container');
                    if (listElem) listElem.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="group relative w-[44vw] min-w-[158px] shrink-0 snap-start sm:w-auto sm:min-w-0 h-28 sm:h-36 rounded-2xl overflow-hidden cursor-pointer shadow-xs hover:shadow-lg transition-all"
                >
                  <img
                    src={loc.image}
                    alt={loc.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  <div className="absolute bottom-3 left-3 text-white">
                    <div className="text-sm font-black group-hover:text-orange-400 transition-colors">
                      {loc.name}
                    </div>
                    <div className="text-[11px] text-slate-300 font-medium tabular-nums">
                      {loc.count} tin chuẩn ARV
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Core Listings Section (or Map View) */}
          <section id="listings-container" className="space-y-6 scroll-mt-24">
            {/* Filter & Controls Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  {filters.purpose === 'sale' ? 'Bất Động Sản Bán' : 'Bất Động Sản Cho Thuê'}
                </h2>
                <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-black">
                  {filteredProperties.length} tin thật
                </span>
                {!isMapView && totalListingPages > 1 && (
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold">
                    Trang {safeListingsPage}/{totalListingPages}
                  </span>
                )}
              </div>

              {/* View & Sort Controls */}
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Verified Certificate Quick Toggle ("Sổ đã xác minh") */}
                <button
                  type="button"
                  onClick={() => setFilters(prev => ({ ...prev, verifiedCertificateOnly: !prev.verifiedCertificateOnly }))}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                    filters.verifiedCertificateOnly
                      ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                      : 'bg-teal-50 border-teal-200 text-teal-800 hover:bg-teal-100'
                  }`}
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  <span>Sổ đã xác minh ({verifiedCertificateProperties.length})</span>
                </button>

                {/* Liquidation Tag Quick Toggle ("Tag: Thanh lý") */}
                <button
                  type="button"
                  onClick={() => setFilters(prev => ({ ...prev, liquidationOnly: !prev.liquidationOnly }))}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                    filters.liquidationOnly
                      ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                      : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                  }`}
                >
                  <Tag className="w-3.5 h-3.5" />
                  <span>Tag: Thanh lý ({liquidationPropertiesCount})</span>
                </button>

                {/* Sort selector */}
                <div className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 shadow-xs">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                  <span className="hidden sm:inline text-slate-500">Sắp xếp:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-transparent font-bold text-slate-900 focus:outline-hidden cursor-pointer"
                  >
                    <option value="newest">Mới nhất 2026</option>
                    <option value="arv_score">Điểm ARV cao nhất</option>
                    <option value="price_asc">Giá thấp đến cao</option>
                    <option value="price_desc">Giá cao đến thấp</option>
                  </select>
                </div>

                {/* View Switch Button */}
                <button
                  onClick={() => setIsMapView(!isMapView)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                    isMapView
                      ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{isMapView ? 'Xem Danh Sách Lưới' : 'Xem Bản Đồ Trực Quan'}</span>
                </button>

                {/* Share Section Link */}
                <button
                  type="button"
                  onClick={() =>
                    handleShareLink(
                      isMapView
                        ? 'Bản đồ số bất động sản'
                        : filters.purpose === 'rent'
                        ? 'Mục Cho thuê bất động sản'
                        : 'Mục Mua bán bất động sản',
                      buildSectionUrl(isMapView ? 'map' : filters.purpose === 'rent' ? 'rent' : 'sale')
                    )
                  }
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-orange-200 bg-orange-50 hover:bg-orange-100 text-orange-700 transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Sao chép link riêng để chia sẻ mục này"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Chia sẻ mục</span>
                </button>
              </div>
            </div>

            {/* If Map View is toggled */}
            {isMapView ? (
              <InteractiveMap
                properties={filteredProperties}
                selectedProperty={mapPreviewProperty}
                onSelectProperty={(p) => setMapPreviewProperty(p)}
                onOpenDetails={(p) => openPropertyPage(p)}
              />
            ) : (
              /* Grid View */
              filteredProperties.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mx-auto">
                    <Search className="w-8 h-8" />
                  </div>
                  <h4 className="text-lg font-bold text-slate-900">
                    Không tìm thấy bất động sản phù hợp với bộ lọc
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Thử bỏ bớt các tiêu chí lọc như khoảng giá hoặc loại hình để có nhiều kết quả nhà đất thật hơn.
                  </p>
                  <button
                    onClick={() => setFilters({
                      purpose: 'sale',
                      keyword: '',
                      propertyType: 'all',
                      city: 'all',
                      district: 'all',
                      ward: 'all',
                      priceRange: 'all',
                      areaRange: 'all',
                      bedrooms: 'all',
                      orientation: 'all',
                      legal: 'all',
                      verifiedOnly: false,
                      verifiedCertificateOnly: false,
                      liquidationOnly: false,
                    })}
                    className="px-5 py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Đặt lại bộ lọc
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {paginatedProperties.map((property) => (
                      <PropertyCard
                        key={property.id}
                        property={property}
                        isFavorite={favorites.includes(property.id)}
                        isCompared={compareList.some(p => p.id === property.id)}
                        isWatchingAuction={watchedAuctionPropertyIds.has(property.id)}
                        isZaloRegistered={zaloRegisteredPropertyIds.has(property.id)}
                        canEditLiquidation={isVibOfficer(currentUser)}
                        onToggleFavorite={handleToggleFavorite}
                        onToggleCompare={handleToggleCompare}
                        onToggleWatchAuction={handleToggleWatchAuction}
                        onOpenZaloReminder={(p) => setZaloReminderProp(p)}
                        onEditLiquidation={
                          isVibOfficer(currentUser) ? handleOpenEditLiquidation : undefined
                        }
                        onSelectProperty={(p) => openPropertyPage(p)}
                        onScheduleViewing={(p) => setScheduleViewingProp(p)}
                        onShareProperty={(p, url) => handleShareLink(`Bài đăng "${p.title}"`, url)}
                      />
                    ))}
                  </div>

                  {totalListingPages > 1 && (
                    <nav
                      aria-label="Phân trang danh sách bất động sản"
                      className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-slate-200"
                    >
                      <p className="text-xs font-semibold text-slate-500">
                        Hiển thị{' '}
                        <span className="font-bold text-slate-900">
                          {(safeListingsPage - 1) * LISTINGS_PER_PAGE + 1}–
                          {Math.min(safeListingsPage * LISTINGS_PER_PAGE, filteredProperties.length)}
                        </span>{' '}
                        trong tổng số{' '}
                        <span className="font-bold text-slate-900">{filteredProperties.length}</span> tin
                        {' '}(tối đa {LISTINGS_PER_PAGE} tin/trang)
                      </p>

                      <div className="flex flex-wrap items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleChangeListingsPage(safeListingsPage - 1)}
                          disabled={safeListingsPage <= 1}
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>Trước</span>
                        </button>

                        {listingPageNumbers.map((item, idx) =>
                          item === 'ellipsis' ? (
                            <span
                              key={`ellipsis-${idx}`}
                              className="px-2 py-1 text-xs font-bold text-slate-400 select-none"
                            >
                              ...
                            </span>
                          ) : (
                            <button
                              key={item}
                              type="button"
                              onClick={() => handleChangeListingsPage(item)}
                              aria-current={item === safeListingsPage ? 'page' : undefined}
                              className={`min-w-9 h-9 px-2.5 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                                item === safeListingsPage
                                  ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-orange-300 hover:text-orange-600 hover:bg-orange-50'
                              }`}
                            >
                              {item}
                            </button>
                          )
                        )}

                        <button
                          type="button"
                          onClick={() => handleChangeListingsPage(safeListingsPage + 1)}
                          disabled={safeListingsPage >= totalListingPages}
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <span>Sau</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </nav>
                  )}
                </div>
              )
            )}
          </section>

          {/* AI Suite Showcase Section (Flagship Feature of DAUGIA.CLICK) */}
          <section id="ai-suite-section" className="scroll-mt-24 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Bộ Công Cụ ARV AI 3.0
              </span>
              <button
                type="button"
                onClick={() => handleShareLink('Mục Công cụ ARV AI 3.0', buildSectionUrl('ai_tools'))}
                className="px-3 py-1 rounded-xl bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-700 border border-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-orange-500" />
                <span>Chia sẻ mục Công cụ AI</span>
              </button>
            </div>
            <AiToolsSection
              initialTab={aiToolInitialTab}
              initialLoanPrice={loanCalcInitialPrice}
              onPublishGeneratedListing={handleListingCreated}
              onOpenPostModal={handleInitiatePost}
            />
          </section>

          {/* Featured Real Estate Projects Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-end">
              <button
                type="button"
                onClick={() => handleShareLink('Mục Dự Án Mới 2026', buildSectionUrl('projects'))}
                className="px-3 py-1 rounded-xl bg-white hover:bg-orange-50 text-slate-700 hover:text-orange-700 border border-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-orange-500" />
                <span>Chia sẻ mục Dự án mới</span>
              </button>
            </div>
            <ProjectsSection />
          </section>

          {/* ARV Video & Shorts Showcase on Homepage */}
          {activeTab === 'home' && (
            <HomeVideoSection
              videos={videos}
              onSelectVideo={handleSelectVideo}
              onViewAllVideos={() => setActiveTab('videos')}
            />
          )}

          {/* Dedicated Section: Sổ Đã Xác Minh */}
          <section id="verified-certificates-section" className="space-y-5 scroll-mt-24">
            <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 rounded-3xl p-5 sm:p-7 text-white border border-teal-800/70 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
                    <Stamp className="w-3.5 h-3.5" />
                    <span>MỤC PHÁP LÝ MINH BẠCH ARV</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2">
                      <FileCheck2 className="w-6 h-6 text-emerald-400 shrink-0" />
                      <span>Sổ Đã Xác Minh ({verifiedCertificateProperties.length} tài sản)</span>
                    </h2>
                    {totalVerifiedCertPages > 1 && (
                      <span className="px-2.5 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-bold border border-white/15">
                        Trang {safeVerifiedCertPage}/{totalVerifiedCertPages}
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
                    Danh sách bất động sản đã hoàn tất đối soát Sổ hồng / Sổ đỏ / Giấy chứng nhận QSDĐ trực tiếp khi đăng bài, đảm bảo khớp chính chủ và an toàn giao dịch.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleShareLink('Mục Sổ Đã Xác Minh', buildSectionUrl('verified_certificates'))}
                    className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer border border-white/20 transition-colors"
                    title="Sao chép link riêng của mục Sổ Đã Xác Minh"
                  >
                    <Share2 className="w-4 h-4 text-emerald-300" />
                    <span>Chia sẻ mục</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleInitiatePost}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors shadow-lg"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Đăng bài & Xác minh sổ ngay</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-5">
                {paginatedVerifiedCertificateProperties.map((prop) => {
                  const cert = prop.certificateVerification;
                  return (
                    <div
                      key={prop.id}
                      onClick={() => openPropertyPage(prop, { focusCertificate: true })}
                      className="bg-white/5 hover:bg-white/10 border border-white/15 hover:border-emerald-400/60 rounded-2xl p-4 transition-all cursor-pointer flex flex-col gap-3 group"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={prop.images[0]}
                          alt={prop.title}
                          referrerPolicy="no-referrer"
                          className="w-20 h-20 rounded-xl object-cover shrink-0 border border-white/15"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="inline-flex items-center gap-1 bg-emerald-500 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-md">
                              <FileCheck2 className="w-3 h-3" />
                              <span>Sổ đã xác minh</span>
                            </span>
                            <span className="text-xs font-black text-amber-400">
                              {prop.price} {prop.priceUnit}
                            </span>
                          </div>
                          <h3 className="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 line-clamp-2 leading-snug transition-colors">
                            {prop.title}
                          </h3>
                          <div className="text-[11px] text-slate-300 leading-snug">
                            {cert?.landAddress || prop.address}
                          </div>
                        </div>
                      </div>

                      {cert && (
                        <div className="bg-slate-950/70 rounded-xl p-3.5 border border-emerald-500/25 text-[11px] space-y-2 flex-1 flex flex-col justify-between">
                          <div className="relative rounded-lg overflow-hidden">
                            <div
                              aria-hidden="true"
                              className="space-y-1.5 select-none pointer-events-none blur-[4px] opacity-45"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-slate-400 shrink-0">Loại GCN:</span>
                                <span className="font-bold text-emerald-300 text-right">••••••••••••••</span>
                              </div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-slate-400 shrink-0">Số phát hành (Seri):</span>
                                <span className="font-mono font-bold text-white text-right">•• ••••••</span>
                              </div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-slate-400 shrink-0">Số vào sổ cấp GCN:</span>
                                <span className="font-mono font-semibold text-teal-200 text-right">•• •••••</span>
                              </div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-slate-400 shrink-0">Thửa đất / Tờ BĐ:</span>
                                <span className="font-semibold text-slate-100 text-right">Thửa ••• • Tờ ••</span>
                              </div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-slate-400 shrink-0">Ngày cấp / Cơ quan:</span>
                                <span className="font-medium text-slate-200 text-right">••/••/•••• • •••••••••</span>
                              </div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-slate-400 shrink-0">Diện tích & Mục đích:</span>
                                <span className="font-medium text-slate-200 text-right">••• m² • •••••••</span>
                              </div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-slate-400 shrink-0">Chủ sở hữu:</span>
                                <span className="font-semibold text-white text-right">•••••• ••• ••••</span>
                              </div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-slate-400 shrink-0">Tình trạng thế chấp:</span>
                                <span className="font-semibold text-emerald-300 text-right">••••••••••••</span>
                              </div>
                            </div>

                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center bg-slate-950/55 backdrop-blur-[1.5px] px-3 py-4 rounded-lg border border-emerald-500/20">
                              <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mb-2">
                                <Lock className="w-4 h-4 text-emerald-300" />
                              </div>
                              <span className="text-xs font-bold text-white leading-snug">
                                Nội dung thông tin sổ đã được che
                              </span>
                              <span className="text-[10px] text-emerald-300/90 mt-0.5 leading-snug">
                                Đã xác minh sổ gốc bởi ARV • Ẩn chi tiết để bảo mật
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 mt-1 border-t border-white/10">
                            <span className="text-emerald-400 font-semibold">
                              ✓ Đã xác minh sổ
                            </span>
                            <span className="text-orange-400 font-bold group-hover:underline shrink-0">
                              Xem chi tiết tin →
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {totalVerifiedCertPages > 1 && (
                <nav
                  aria-label="Phân trang mục Sổ Đã Xác Minh"
                  className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 mt-6 border-t border-white/15"
                >
                  <p className="text-xs font-semibold text-slate-300">
                    Hiển thị{' '}
                    <span className="font-bold text-white">
                      {(safeVerifiedCertPage - 1) * VERIFIED_CERTS_PER_PAGE + 1}–
                      {Math.min(
                        safeVerifiedCertPage * VERIFIED_CERTS_PER_PAGE,
                        verifiedCertificateProperties.length
                      )}
                    </span>{' '}
                    trong tổng số{' '}
                    <span className="font-bold text-white">{verifiedCertificateProperties.length}</span> tin
                    {' '}(tối đa {VERIFIED_CERTS_PER_PAGE} tin/trang)
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleChangeVerifiedCertPage(safeVerifiedCertPage - 1)}
                      disabled={safeVerifiedCertPage <= 1}
                      className="px-3 py-2 rounded-xl border border-white/15 bg-white/10 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Trước</span>
                    </button>

                    {verifiedCertPageNumbers.map((item, idx) =>
                      item === 'ellipsis' ? (
                        <span
                          key={`cert-ellipsis-${idx}`}
                          className="px-2 py-1 text-xs font-bold text-slate-400 select-none"
                        >
                          ...
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => handleChangeVerifiedCertPage(item)}
                          aria-current={item === safeVerifiedCertPage ? 'page' : undefined}
                          className={`min-w-9 h-9 px-2.5 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                            item === safeVerifiedCertPage
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                              : 'bg-white/10 text-white border-white/15 hover:border-emerald-400/60 hover:text-emerald-200 hover:bg-emerald-500/20'
                          }`}
                        >
                          {item}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      onClick={() => handleChangeVerifiedCertPage(safeVerifiedCertPage + 1)}
                      disabled={safeVerifiedCertPage >= totalVerifiedCertPages}
                      className="px-3 py-2 rounded-xl border border-white/15 bg-white/10 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <span>Sau</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </nav>
              )}
            </div>
          </section>

          {/* Dedicated Section: Tài sản Thanh lý thế chấp VIB (Tag: Thanh lý) */}
          <VibLiquidationSection
            properties={properties}
            favorites={favorites}
            compareList={compareList}
            currentUser={currentUser}
            auctionSubscriptions={userAuctionSubscriptions}
            allAuctionSubscriptions={auctionSubscriptions}
            auctionNotifications={userAuctionNotifications}
            onRequireLogin={handleOpenAuthModal}
            onToggleFavorite={handleToggleFavorite}
            onToggleCompare={handleToggleCompare}
            onToggleWatchAuction={handleToggleWatchAuction}
            zaloRegisteredPropertyIds={zaloRegisteredPropertyIds}
            onOpenZaloReminder={(p) => setZaloReminderProp(p)}
            canManageZaloAdmin={canManageZaloAdmin}
            onOpenZaloAdmin={() => setIsZaloAdminOpen(true)}
            onEditLiquidationProperty={handleOpenEditLiquidation}
            onMarkNotificationRead={handleMarkAuctionNotificationRead}
            onMarkAllNotificationsRead={handleMarkAllAuctionNotificationsRead}
            onSaveLiquidationUpdate={handleSaveLiquidationUpdate}
            onSelectProperty={(p) => openPropertyPage(p)}
            onScheduleViewing={(p) => setScheduleViewingProp(p)}
            onShareSection={handleShareLink}
            onShareProperty={(p, url) => handleShareLink(`Bài đăng "${p.title}"`, url)}
            onImportProperties={handleImportVibProperties}
          />
        </div>
        </>
        )}
      </main>

      {/* Footer */}
      <Footer
        onOpenArvInfo={() => setIsArvInfoOpen(true)}
        onOpenLoanCalc={() => navigateToAiTool('loan')}
        onOpenAiTools={() => navigateToAiTool()}
        onSelectTab={handleNavTab}
      />

      {/* Edit Liquidation Listing Modal (Cán bộ VIB) */}
      {editingLiquidationProp && isVibOfficer(currentUser) && (
        <EditLiquidationListingModal
          property={editingLiquidationProp}
          followerCount={
            auctionSubscriptions.filter((s) => s.propertyId === editingLiquidationProp.id).length
          }
          onClose={() => setEditingLiquidationProp(null)}
          onSave={handleSaveLiquidationUpdate}
        />
      )}

      {/* Post Listing 30s Modal (Gated by Auth) */}
      {isPostModalOpen && (
        <PostListingModal
          currentUser={currentUser}
          onClose={() => setIsPostModalOpen(false)}
          onListingCreated={handleListingCreated}
          onRequireLogin={() => {
            setIsPostModalOpen(false);
            handleOpenAuthModal('để tiếp tục hoàn tất đăng tin bất động sản');
          }}
        />
      )}

      {/* User Authentication Modal (Register / Login with Phone) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        actionReason={authModalReason}
        platformUsers={users}
      />

      {/* Comparison Drawer */}
      <ComparisonDrawer
        isOpen={isCompareOpen}
        compareList={compareList}
        onClose={() => setIsCompareOpen(false)}
        onRemove={(id) => setCompareList(prev => prev.filter(p => p.id !== id))}
        onClear={() => setCompareList([])}
        onSelectProperty={(p) => openPropertyPage(p)}
      />

      {/* Schedule Viewing Modal */}
      {scheduleViewingProp && (
        <ScheduleModal
          property={scheduleViewingProp}
          onClose={() => setScheduleViewingProp(null)}
        />
      )}

      {/* ARV Standard Informational Modal */}
      {isArvInfoOpen && (
        <ArvStandardModal onClose={() => setIsArvInfoOpen(false)} />
      )}

      {/* Favorites Modal */}
      {isFavoritesOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-600 fill-rose-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Danh Sách Tin Đã Lưu ({favoriteProperties.length})
                </h3>
              </div>
              <button
                onClick={() => setIsFavoritesOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 space-y-3 flex-1">
              {favoriteProperties.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">
                  Bạn chưa lưu tin bất động sản nào. Nhấn biểu tượng trái tim để lưu lại xem sau.
                </div>
              ) : (
                favoriteProperties.map(p => (
                  <div
                    key={p.id}
                    onClick={() => openPropertyPage(p)}
                    className="flex gap-3 p-3 rounded-2xl border border-slate-200 hover:border-orange-400 hover:bg-orange-50/30 transition-all cursor-pointer items-center"
                  >
                    <img
                      src={p.images[0]}
                      alt={p.title}
                      className="w-20 h-20 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 overflow-hidden">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-600">ARV {p.arvScore}/100</span>
                        <span className="text-sm font-black text-orange-600">{p.price} {p.priceUnit}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-1 mt-0.5">{p.title}</h4>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">{p.address}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Floating Compare Action Pill (when items are in compare list) */}
      {compareList.length > 0 && !isCompareOpen && (
        <div className="fixed bottom-6 right-6 z-40 animate-in slide-in-from-bottom-3">
          <button
            onClick={() => setIsCompareOpen(true)}
            className="flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-2xl shadow-blue-600/40 cursor-pointer transform hover:scale-105 transition-all"
          >
            <Layers className="w-4 h-4" />
            <span>So sánh {compareList.length} bất động sản</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          </button>
        </div>
      )}

      {/* ARV Shorts Player Modal (TikTok / Reels 9:16) */}
      {activeShortsId && (
        <ShortsPlayerModal
          videos={videos}
          initialVideoId={activeShortsId}
          onClose={() => setActiveShortsId(null)}
          onOpenPropertyDetails={handleOpenPropertyById}
          onScheduleViewing={(snippet) => {
            const mockProp: Property = {
              id: `prop-snippet-${Date.now()}`,
              title: snippet.title,
              type: snippet.type,
              purpose: snippet.purpose,
              price: snippet.priceNum,
              priceUnit: snippet.price.includes('Triệu') ? 'Triệu/tháng' : 'Tỷ',
              area: snippet.area,
              bedrooms: snippet.bedrooms || 2,
              bathrooms: snippet.bathrooms || 2,
              orientation: 'Đông Nam',
              address: snippet.address,
              district: snippet.district,
              city: snippet.city,
              ward: snippet.ward,
              images: ['https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80'],
              verifiedARV: true,
              arvScore: 98,
              verifiedDate: 'Hôm nay',
              aiValuation: { marketPrice: snippet.priceNum, priceStatus: 'fair_market', deviationPercent: 0 },
              legal: snippet.legal,
              furniture: 'full',
              furnitureText: 'Full nội thất',
              description: snippet.title,
              features: ['Video quay thật 100%'],
              seller: { name: 'Môi giới xác thực ARV', role: 'Môi giới xác thực', phone: '0908 123 456', avatar: '', verified: true, rating: 5, reviewCount: 1 },
              coordinates: { lat: 10.8, lng: 106.7 },
              createdAt: 'Vừa đăng'
            };
            setScheduleViewingProp(mockProp);
          }}
        />
      )}

      {/* ARV 4K Theater / Long-form Video Modal */}
      {activeLongVideo && (
        <LongVideoModal
          video={activeLongVideo}
          onClose={() => setActiveLongVideo(null)}
          onOpenPropertyDetails={handleOpenPropertyById}
          onScheduleViewing={(snippet) => {
            const mockProp: Property = {
              id: `prop-snippet-${Date.now()}`,
              title: snippet.title,
              type: snippet.type,
              purpose: snippet.purpose,
              price: snippet.priceNum,
              priceUnit: snippet.price.includes('Triệu') ? 'Triệu/tháng' : 'Tỷ',
              area: snippet.area,
              bedrooms: snippet.bedrooms || 2,
              bathrooms: snippet.bathrooms || 2,
              orientation: 'Đông Nam',
              address: snippet.address,
              district: snippet.district,
              city: snippet.city,
              ward: snippet.ward,
              images: [activeLongVideo.thumbnail],
              verifiedARV: true,
              arvScore: 99,
              verifiedDate: 'Hôm nay',
              aiValuation: { marketPrice: snippet.priceNum, priceStatus: 'fair_market', deviationPercent: 0 },
              legal: snippet.legal,
              furniture: 'full',
              furnitureText: 'Full nội thất',
              description: snippet.title,
              features: ['Video flycam tiến độ thật 100%'],
              seller: { name: activeLongVideo.creator.name, role: activeLongVideo.creator.role as any, phone: activeLongVideo.creator.phone, avatar: activeLongVideo.creator.avatar, verified: true, rating: 5, reviewCount: 1 },
              coordinates: { lat: 10.8, lng: 106.7 },
              createdAt: 'Vừa đăng'
            };
            setScheduleViewingProp(mockProp);
          }}
        />
      )}

      {/* ARV Upload Video Review Modal */}
      {isUploadVideoOpen && (
        <UploadVideoModal
          currentUser={currentUser}
          onClose={() => setIsUploadVideoOpen(false)}
          onVideoCreated={handleVideoCreated}
          onRequireLogin={() => {
            setIsUploadVideoOpen(false);
            handleOpenAuthModal('để đăng tải video review bất động sản');
          }}
        />
      )}

      {/* Real-time Lead Notification Toast */}
      {activeLeadToast && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 max-w-sm sm:max-w-md bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-orange-500/60 animate-in slide-in-from-top-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5 animate-bounce" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-orange-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Khách Vừa Xem Số Điện Thoại!</span>
              </span>
              <button 
                type="button"
                onClick={() => setActiveLeadToast(null)} 
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs font-semibold text-slate-100 mt-1 line-clamp-2">
              <strong className="text-orange-400">{activeLeadToast.buyerName}</strong> ({activeLeadToast.buyerPhone}) vừa mở khóa SĐT tin "{activeLeadToast.propertyTitle}".
            </p>
            <div className="flex items-center gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveLeadToast(null);
                  handleNavTab('manage_properties');
                }}
                className="text-[11px] bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-xs"
              >
                Mở CRM Khách Hàng
              </button>
              <button
                type="button"
                onClick={() => setActiveLeadToast(null)}
                className="text-[11px] text-slate-400 hover:text-slate-200 px-2 py-1"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auction Schedule Reminders Modal (Opened from Header Bell) */}
      {isAuctionRemindersOpen && currentUser && (
        <div
          className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setIsAuctionRemindersOpen(false)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-900 text-white">
              <div className="flex items-center gap-2.5">
                <BellRing className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm sm:text-base font-black">
                    Nhắc Lịch Đấu Giá Tài Sản Thanh Lý ({unreadAuctionRemindersCount} mới)
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Đồng bộ nhắc lịch mới • Hạn cuối mua hồ sơ • 1 lần cách 3 ngày • 1 lần còn 2 ngày đấu giá
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {canManageZaloAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsAuctionRemindersOpen(false);
                      setIsZaloAdminOpen(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#0068FF] hover:bg-blue-500 text-white text-xs font-black cursor-pointer"
                  >
                    Quản trị Zalo ZNS
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsAuctionRemindersOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-5 space-y-4 flex-1">
              {userAuctionNotifications.length > 0 && unreadAuctionRemindersCount > 0 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleMarkAllAuctionNotificationsRead}
                    className="text-xs font-bold text-orange-600 hover:text-orange-700 underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Đánh dấu tất cả đã đọc</span>
                  </button>
                </div>
              )}

              {userAuctionNotifications.length === 0 ? (
                <div className="text-center py-8 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <Bell className="w-8 h-8 text-slate-400 mx-auto" />
                  <div className="text-sm font-bold text-slate-700">
                    Chưa có thông báo nhắc lịch đấu giá
                  </div>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Hãy mở mục <strong>Thanh lý</strong> và nhấn <strong>Theo dõi đấu giá</strong> trên các tài sản quan tâm để nhận nhắc lịch đấu giá và hạn cuối mua hồ sơ tự động.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {userAuctionNotifications.map((notif) => {
                    const targetProp = properties.find((p) => p.id === notif.propertyId);
                    const badgeClass =
                      notif.type === 'two_days_left'
                        ? 'bg-red-600 text-white'
                        : notif.type === 'three_days_left'
                        ? 'bg-amber-400 text-slate-950'
                        : notif.type === 'dossier_deadline'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-emerald-600 text-white';
                    const badgeLabel =
                      notif.type === 'two_days_left'
                        ? 'Còn 2 ngày (1 lần)'
                        : notif.type === 'three_days_left'
                        ? 'Cách 3 ngày (1 lần)'
                        : notif.type === 'dossier_deadline'
                        ? 'Hạn cuối mua hồ sơ'
                        : 'Lịch & Hồ sơ mới';

                    return (
                      <div
                        key={notif.id}
                        onClick={() => {
                          handleMarkAuctionNotificationRead(notif.id);
                          if (targetProp) {
                            openPropertyPage(targetProp);
                          }
                        }}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          notif.read
                            ? 'bg-white border-slate-200 hover:border-orange-300'
                            : 'bg-amber-50/70 border-amber-300 hover:bg-amber-50'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black ${badgeClass}`}>
                              {badgeLabel}
                            </span>
                            <span className="text-xs font-bold text-slate-900">{notif.title}</span>
                          </div>
                          <span className="text-[10px] text-slate-500">{notif.createdAt}</span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">{notif.message}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Watched liquidation properties summary */}
              {userAuctionSubscriptions.length > 0 && (
                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    <Gavel className="w-4 h-4 text-rose-600" />
                    <span>Tài sản thanh lý đang theo dõi ({userAuctionSubscriptions.length})</span>
                  </div>
                  <div className="space-y-2">
                    {userAuctionSubscriptions.map((sub) => {
                      const prop = properties.find((p) => p.id === sub.propertyId);
                      const schedule = prop
                        ? prop.auctionSchedule || getDefaultAuctionScheduleForProperty(prop)
                        : undefined;
                      return (
                        <div
                          key={sub.id}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                        >
                          <div
                            className="min-w-0 flex-1 cursor-pointer"
                            onClick={() => {
                              if (prop) {
                                openPropertyPage(prop);
                              }
                            }}
                          >
                            <div className="font-bold text-slate-900 truncate hover:text-orange-600">
                              {prop?.title || sub.propertyTitle}
                            </div>
                            <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-2">
                              {schedule?.status === 'scheduled' && schedule.auctionDate ? (
                                <>
                                  <span>
                                    Đấu giá: <strong>{schedule.auctionTime || '09:00'} • {formatAuctionDateVN(schedule.auctionDate)}</strong>
                                  </span>
                                  {schedule.dossierPurchaseDeadline && (
                                    <span className="text-indigo-700 font-semibold">
                                      • Hạn mua HS: {schedule.dossierPurchaseDeadlineTime || '17:00'} {formatAuctionDateVN(schedule.dossierPurchaseDeadline)}
                                    </span>
                                  )}
                                </>
                              ) : (
                                <span>Đang chờ công bố lịch mới</span>
                              )}
                            </div>
                          </div>
                          {prop && (
                            <button
                              type="button"
                              onClick={() => handleToggleWatchAuction(prop)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="Hủy theo dõi"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Auction Reminder Live Toast */}
      {auctionToast && (
        <div
          className={`fixed top-20 right-4 sm:right-6 z-50 max-w-sm sm:max-w-md bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border animate-in slide-in-from-top-3 flex items-start gap-3 ${
            auctionToast.tone === 'rose'
              ? 'border-rose-500/80'
              : auctionToast.tone === 'emerald'
              ? 'border-emerald-500/80'
              : 'border-amber-400/80'
          }`}
        >
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              auctionToast.tone === 'rose'
                ? 'bg-rose-600 text-white'
                : auctionToast.tone === 'emerald'
                ? 'bg-emerald-600 text-white'
                : 'bg-amber-400 text-slate-950'
            }`}
          >
            <BellRing className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-amber-300">{auctionToast.title}</span>
              <button
                type="button"
                onClick={() => setAuctionToast(null)}
                className="text-slate-400 hover:text-white p-0.5 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-slate-200 leading-relaxed mt-1">{auctionToast.message}</p>
          </div>
        </div>
      )}

      {/* Share Link Copied Toast */}
      {shareToast && (
        <div className="fixed bottom-20 left-3 right-3 sm:right-auto sm:left-6 lg:bottom-6 z-50 max-w-sm sm:max-w-md bg-slate-900 text-white p-3.5 rounded-2xl shadow-2xl border border-emerald-500/60 animate-in slide-in-from-bottom-4 flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Link2 className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-emerald-400">
                Đã sao chép link chia sẻ!
              </span>
              <button
                type="button"
                onClick={() => setShareToast(null)}
                className="text-slate-400 hover:text-white p-0.5 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-[11px] font-bold text-slate-200 truncate mt-0.5">
              {shareToast.label}
            </div>
            <div className="text-[10px] font-mono text-slate-300 bg-slate-800 px-2 py-1 rounded-lg mt-1.5 truncate border border-slate-700">
              {shareToast.url}
            </div>
          </div>
        </div>
      )}

      {/* Floating Interactive Live Chat Widget Trigger (Chỉ hiển thị khi đã đăng nhập) */}
      {currentUser && !isChatOpen && (
        <div className="fixed bottom-20 right-3.5 lg:bottom-6 lg:right-6 z-40 animate-in slide-in-from-bottom-4">
          <button
            type="button"
            onClick={() => {
              setChatInitialProperty(null);
              setChatInitialTarget(null);
              setIsChatOpen(true);
            }}
            className="group flex items-center gap-2 px-3.5 sm:px-5 py-2.5 sm:py-3 min-h-[44px] rounded-2xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-xs sm:text-sm shadow-2xl shadow-orange-600/40 transition-all cursor-pointer transform hover:-translate-y-1 active:scale-95"
          >
            <div className="relative">
              <MessageSquare className="w-5 h-5" />
              {unreadChatCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              )}
            </div>
            <span className="hidden sm:inline">Tin nhắn đính danh</span>
            <span className="sm:hidden">Tin nhắn</span>
            {(unreadChatCount > 0 || userVisibleThreadsCount > 0) && (
              <span className="bg-white/20 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                {unreadChatCount > 0 ? `${unreadChatCount} mới` : userVisibleThreadsCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Fixed Thumb-Zone Mobile Bottom Navigation (Ẩn khi đang xem chi tiết BĐS hoặc Shorts toàn màn hình) */}
      {!selectedProperty && !activeShortsId && (
        <MobileBottomNav
          activeTab={activeTab}
          onSelectTab={handleNavTab}
        />
      )}

      {/* Interactive Chat Box Modal / Drawer */}
      <InteractiveChatBox
        isOpen={isChatOpen}
        onClose={() => {
          setIsChatOpen(false);
          setChatInitialProperty(null);
          setChatInitialTarget(null);
        }}
        currentUser={currentUser}
        onRequireLogin={handleOpenAuthModal}
        threads={chatThreads}
        setThreads={setChatThreads}
        messageSettings={messageSettings}
        setMessageSettings={setMessageSettings}
        platformUsers={users}
        leads={leads}
        initialProperty={chatInitialProperty}
        initialTarget={chatInitialTarget}
      />
      {/* Zalo OA / ZNS Customer Registration Modal */}
      <ZaloAuctionReminderModal
        isOpen={Boolean(zaloReminderProp)}
        property={zaloReminderProp}
        currentUser={currentUser}
        existingReceipt={zaloReminderProp ? zaloReceiptsByPropId[zaloReminderProp.id] || null : null}
        onClose={() => setZaloReminderProp(null)}
        onRegistered={handleZaloReminderRegistered}
        onUnsubscribed={handleZaloReminderUnsubscribed}
      />

      {/* Zalo OA / ZNS Admin Management Panel */}
      <ZaloAdminPanel
        isOpen={isZaloAdminOpen}
        adminToken={zaloAdminToken}
        onSetAdminToken={setZaloAdminToken}
        onClose={() => setIsZaloAdminOpen(false)}
      />
    </div>
  );
}

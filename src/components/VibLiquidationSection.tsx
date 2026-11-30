import React, { useState, useMemo } from 'react';
import {
  Tag,
  Landmark,
  ExternalLink,
  Share2,
  PlusCircle,
  Search,
  CheckCircle2,
  X,
  Upload,
  AlertCircle,
  Lock,
  Bell,
  BellRing,
  CalendarClock,
  Gavel,
  Check,
  Trash2,
  Edit3,
  FileText,
  ChevronLeft,
  ChevronRight,
  Phone,
} from 'lucide-react';
import {
  AuctionReminderNotification,
  AuctionWatchSubscription,
  LiquidationListingUpdatePayload,
  Property,
  User,
  isVibOfficer,
} from '../types';
import { PropertyCard } from './PropertyCard';
import {
  VIB_LIQUIDATION_URL,
  VIB_LIQUIDATION_HCM_URL,
  VIB_LIQUIDATION_HCM_PAGE2_URL,
  VIB_LIQUIDATION_BD_URL,
  VIB_LIQUIDATION_BD_PAGE2_URL,
  VIB_LIQUIDATION_BRVT_URL,
  VIB_LIQUIDATION_BRVT_PAGE2_URL,
  VIB_LIQUIDATION_DN_URL,
  VIB_LIQUIDATION_DN_PAGE2_URL,
  VIB_LIQUIDATION_LD_URL,
  VIB_LIQUIDATION_LD_PAGE2_URL,
  VIB_LIQUIDATION_TN_URL,
  VIB_LIQUIDATION_TN_PAGE2_URL,
  VIB_LIQUIDATION_BP_URL,
  VIB_LIQUIDATION_BP_PAGE2_URL,
  VIB_LIQUIDATION_KH_URL,
  VIB_LIQUIDATION_KH_PAGE2_URL,
  VIB_HCM_MAX_PAGE,
  VIB_BD_MAX_PAGE,
  VIB_BRVT_MAX_PAGE,
  VIB_DN_MAX_PAGE,
  VIB_LD_MAX_PAGE,
  VIB_TN_MAX_PAGE,
  VIB_BP_MAX_PAGE,
  VIB_KH_MAX_PAGE,
  VIB_LIQUIDATION_CONTACT_PHONE,
  parseVibImportText,
} from '../data/vibLiquidationData';
import { buildSectionUrl } from '../utils/shareLink';
import {
  addDaysIso,
  formatAuctionDateVN,
  getDefaultAuctionScheduleForProperty,
  getDaysUntilAuction,
  shiftIsoDate,
} from '../utils/auctionReminder';

interface VibLiquidationSectionProps {
  properties: Property[];
  favorites: string[];
  compareList: Property[];
  currentUser: User | null;
  auctionSubscriptions: AuctionWatchSubscription[];
  allAuctionSubscriptions?: AuctionWatchSubscription[];
  auctionNotifications: AuctionReminderNotification[];
  onRequireLogin: (reason?: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (property: Property) => void;
  onToggleWatchAuction: (property: Property) => void;
  zaloRegisteredPropertyIds?: Set<string>;
  onOpenZaloReminder?: (property: Property) => void;
  canManageZaloAdmin?: boolean;
  onOpenZaloAdmin?: () => void;
  onEditLiquidationProperty?: (property: Property) => void;
  onMarkNotificationRead: (notificationId: string) => void;
  onMarkAllNotificationsRead: () => void;
  onSaveLiquidationUpdate: (payload: LiquidationListingUpdatePayload) => void;
  onSelectProperty: (property: Property) => void;
  onScheduleViewing: (property: Property) => void;
  onShareSection: (label: string, url: string) => void;
  onShareProperty: (property: Property, url: string) => void;
  onImportProperties: (newProps: Property[]) => void;
}

export const VibLiquidationSection: React.FC<VibLiquidationSectionProps> = ({
  properties,
  favorites,
  compareList,
  currentUser,
  auctionSubscriptions,
  allAuctionSubscriptions = [],
  auctionNotifications,
  onRequireLogin,
  onToggleFavorite,
  onToggleCompare,
  onToggleWatchAuction,
  zaloRegisteredPropertyIds,
  onOpenZaloReminder,
  canManageZaloAdmin = false,
  onOpenZaloAdmin,
  onEditLiquidationProperty,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onSaveLiquidationUpdate,
  onSelectProperty,
  onScheduleViewing,
  onShareSection,
  onShareProperty,
  onImportProperties,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('Tỉnh Lâm Đồng');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [vibPageFilter, setVibPageFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 20;
  const [showImportPanel, setShowImportPanel] = useState(false);
  const [showWatchPanel, setShowWatchPanel] = useState(false);
  const [watchTab, setWatchTab] = useState<'notifications' | 'watching' | 'schedule_update'>('notifications');
  const canEditAuctionSchedule = isVibOfficer(currentUser);
  const [importText, setImportText] = useState('');
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Edit Listing & Publish New Auction Schedule + Dossier Deadline form state
  const [selectedSchedulePropId, setSelectedSchedulePropId] = useState<string>('');
  const [editTitle, setEditTitle] = useState<string>('');
  const [editPrice, setEditPrice] = useState<string>('');
  const [newAuctionDate, setNewAuctionDate] = useState<string>(addDaysIso(3));
  const [newAuctionTime, setNewAuctionTime] = useState<string>('09:00');
  const [newDossierDeadline, setNewDossierDeadline] = useState<string>(addDaysIso(1));
  const [newDossierDeadlineTime, setNewDossierDeadlineTime] = useState<string>('17:00');
  const [newAuctionLocation, setNewAuctionLocation] = useState<string>(
    'Trung tâm Dịch vụ Đấu giá Tài sản TP.HCM • Ngân hàng VIB'
  );
  const [syncNotifyCustomers, setSyncNotifyCustomers] = useState<boolean>(true);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [scheduleSavedMsg, setScheduleSavedMsg] = useState<string | null>(null);

  const liquidationProperties = useMemo(() => {
    return properties.filter(
      (p) =>
        p.status !== 'hidden' &&
        p.tags?.some((t) => t.toLowerCase() === 'thanh lý')
    );
  }, [properties]);

  const watchedPropertyIds = useMemo(() => {
    return new Set(auctionSubscriptions.map((s) => s.propertyId));
  }, [auctionSubscriptions]);

  const unreadNotificationsCount = useMemo(() => {
    return auctionNotifications.filter((n) => !n.read).length;
  }, [auctionNotifications]);

  const availableCities = useMemo(() => {
    return Array.from(new Set(liquidationProperties.map((p) => p.city))).filter(Boolean);
  }, [liquidationProperties]);

  const availableDistricts = useMemo(() => {
    const scoped =
      cityFilter === 'all'
        ? liquidationProperties
        : liquidationProperties.filter((p) => p.city === cityFilter);
    return Array.from(new Set(scoped.map((p) => p.district))).filter(Boolean);
  }, [liquidationProperties, cityFilter]);

  const availableVibPages = useMemo(() => {
    const pages = new Set<number>();
    liquidationProperties.forEach((p) => {
      if (p.vibPage && (cityFilter === 'all' || p.city === cityFilter)) {
        pages.add(p.vibPage);
      }
    });
    return Array.from(pages).sort((a, b) => a - b);
  }, [liquidationProperties, cityFilter]);

  const filteredLiquidation = useMemo(() => {
    return liquidationProperties.filter((p) => {
      if (cityFilter !== 'all' && p.city !== cityFilter) return false;
      if (districtFilter !== 'all' && p.district !== districtFilter) return false;
      if (vibPageFilter !== 'all' && String(p.vibPage || '') !== vibPageFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          (p.vibCode && p.vibCode.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [liquidationProperties, cityFilter, districtFilter, vibPageFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredLiquidation.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedLiquidation = useMemo(() => {
    const start = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredLiquidation.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredLiquidation, safeCurrentPage]);

  const pageNumbers = useMemo<Array<number | 'ellipsis'>>(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (safeCurrentPage <= 4) {
      return [1, 2, 3, 4, 5, 'ellipsis', totalPages];
    }
    if (safeCurrentPage >= totalPages - 3) {
      return [
        1,
        'ellipsis',
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    }
    return [
      1,
      'ellipsis',
      safeCurrentPage - 1,
      safeCurrentPage,
      safeCurrentPage + 1,
      'ellipsis',
      totalPages,
    ];
  }, [safeCurrentPage, totalPages]);

  const handleChangePage = (nextPage: number) => {
    const clamped = Math.max(1, Math.min(nextPage, totalPages));
    setCurrentPage(clamped);
    document.getElementById('liquidation-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filteredTotalImages = useMemo(() => {
    return filteredLiquidation.reduce((sum, p) => sum + (p.images?.length || 0), 0);
  }, [filteredLiquidation]);

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setImportError(null);
    setImportFeedback(null);

    const parsed = parseVibImportText(importText);
    if (parsed.length === 0) {
      setImportError(
        'Vui lòng dán nội dung danh sách bài đăng VIB (mỗi dòng 1 bất động sản hoặc mảng JSON).'
      );
      return;
    }

    onImportProperties(parsed);
    setImportText('');
    setImportFeedback(`Đã nhập thành công ${parsed.length} bài đăng mới và gắn Tag "Thanh lý"!`);
    setTimeout(() => {
      setImportFeedback(null);
      setShowImportPanel(false);
    }, 3000);
  };

  const activeEditPropId = selectedSchedulePropId || liquidationProperties[0]?.id || '';
  const activeEditProp = useMemo(
    () => liquidationProperties.find((p) => p.id === activeEditPropId) || null,
    [liquidationProperties, activeEditPropId]
  );

  const loadPropertyIntoEditForm = (prop: Property | undefined) => {
    if (!prop) return;
    const sched = prop.auctionSchedule || getDefaultAuctionScheduleForProperty(prop);
    const aucDate = sched?.auctionDate || addDaysIso(3);
    setEditTitle(prop.title);
    setEditPrice(String(prop.price));
    setNewAuctionDate(aucDate);
    setNewAuctionTime(sched?.auctionTime || '09:00');
    setNewDossierDeadline(sched?.dossierPurchaseDeadline || shiftIsoDate(aucDate, -2));
    setNewDossierDeadlineTime(sched?.dossierPurchaseDeadlineTime || '17:00');
    setNewAuctionLocation(
      sched?.auctionLocation || 'Trung tâm Dịch vụ Đấu giá Tài sản TP.HCM • Ngân hàng VIB'
    );
    setScheduleError(null);
  };

  React.useEffect(() => {
    if (activeEditProp && !editTitle) {
      loadPropertyIntoEditForm(activeEditProp);
    }
  }, [activeEditProp?.id]);

  const activeFollowerCount = useMemo(() => {
    if (!activeEditPropId) return 0;
    const source = allAuctionSubscriptions.length > 0 ? allAuctionSubscriptions : auctionSubscriptions;
    return source.filter((s) => s.propertyId === activeEditPropId).length;
  }, [allAuctionSubscriptions, auctionSubscriptions, activeEditPropId]);

  const handlePublishScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setScheduleError(null);
    const targetId = activeEditPropId;
    if (!targetId || !newAuctionDate) return;

    if (newDossierDeadline && newDossierDeadline > newAuctionDate) {
      setScheduleError('Hạn cuối mua hồ sơ phải trước hoặc bằng ngày đấu giá.');
      return;
    }

    const parsedPrice = Number(editPrice);
    onSaveLiquidationUpdate({
      propertyId: targetId,
      title: editTitle.trim() || undefined,
      price: !Number.isNaN(parsedPrice) && parsedPrice > 0 ? parsedPrice : undefined,
      status: 'scheduled',
      auctionDate: newAuctionDate,
      auctionTime: newAuctionTime || '09:00',
      dossierPurchaseDeadline: newDossierDeadline || shiftIsoDate(newAuctionDate, -2),
      dossierPurchaseDeadlineTime: newDossierDeadlineTime || '17:00',
      auctionLocation: newAuctionLocation.trim(),
      syncNotifyCustomers,
    });
    const targetProp = liquidationProperties.find((p) => p.id === targetId);
    setScheduleSavedMsg(
      `Đã lưu sửa tin & đồng bộ lịch đấu giá (${newAuctionTime} ngày ${formatAuctionDateVN(newAuctionDate)}), hạn mua hồ sơ (${newDossierDeadlineTime} ngày ${formatAuctionDateVN(newDossierDeadline)}) cho "${editTitle.trim() || targetProp?.title || targetId}" tới ${activeFollowerCount} khách hàng đang theo dõi!`
    );
    setTimeout(() => setScheduleSavedMsg(null), 6000);
  };

  return (
    <section id="liquidation-section" className="space-y-6 scroll-mt-24">
      <div className="bg-gradient-to-br from-rose-950 via-slate-900 to-slate-950 rounded-3xl p-5 sm:p-7 text-white border border-rose-800/50 shadow-2xl space-y-5 overflow-hidden">
        <div className="space-y-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 text-xs font-black border border-rose-400/30">
                <Landmark className="w-3.5 h-3.5 shrink-0" />
                <span>NGUỒN NGÂN HÀNG VIB • TAG: THANH LÝ</span>
              </div>
              {totalPages > 1 && (
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-rose-200 text-xs font-bold border border-white/15">
                  Trang {safeCurrentPage}/{totalPages}
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-3xl font-black tracking-tight flex items-center gap-2.5">
              <Tag className="w-6 h-6 sm:w-7 sm:h-7 text-rose-400 shrink-0" />
              <span>Bất Động Sản Thanh Lý Thế Chấp ({liquidationProperties.length} tin)</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-4xl leading-relaxed">
              Đồng bộ đầy đủ bài đăng & toàn bộ bộ ảnh thực tế từ VIB khu vực <strong className="text-amber-300">Lâm Đồng</strong> ({VIB_LD_MAX_PAGE} tr.), <strong className="text-amber-300">Tây Ninh</strong> ({VIB_TN_MAX_PAGE} tr.), <strong className="text-amber-300">Bình Phước</strong> ({VIB_BP_MAX_PAGE} tr.), <strong className="text-amber-300">Khánh Hòa</strong> ({VIB_KH_MAX_PAGE} tr.), <strong className="text-amber-300">Đồng Nai</strong> ({VIB_DN_MAX_PAGE} tr.), <strong className="text-amber-300">BR-VT</strong> ({VIB_BRVT_MAX_PAGE} tr.), <strong className="text-amber-300">Bình Dương</strong> ({VIB_BD_MAX_PAGE} tr.) & <strong className="text-amber-300">TP.HCM</strong> ({VIB_HCM_MAX_PAGE} tr.). Nhấn <strong className="text-emerald-300">Theo dõi đấu giá</strong> để nhận thông báo <strong className="text-white">lịch đấu giá mới</strong>, <strong className="text-indigo-300">hạn cuối mua hồ sơ</strong>, nhắc <strong className="text-amber-300">1 lần cách 3 ngày</strong> và <strong className="text-rose-300">1 lần còn 2 ngày</strong>.
              {canEditAuctionSchedule && (
                <>
                  {' '}Cán bộ VIB có thể bấm <strong className="text-amber-300">Sửa tin</strong> để cập nhật & đồng bộ nhắc khách hàng ngay lập tức.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
            {currentUser ? (
              <a
                href={`tel:${VIB_LIQUIDATION_CONTACT_PHONE}`}
                className="px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 shadow-lg transition-colors whitespace-nowrap"
                title={`Gọi ngay hotline mục Thanh lý: ${VIB_LIQUIDATION_CONTACT_PHONE}`}
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span>Hotline: {VIB_LIQUIDATION_CONTACT_PHONE}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onRequireLogin('để xem số điện thoại liên hệ mục Bất động sản Thanh lý')
                }
                className="px-3.5 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 font-black text-xs inline-flex items-center gap-1.5 shadow-lg cursor-pointer transition-colors whitespace-nowrap"
                title="Đăng nhập để xem số điện thoại liên hệ mục Thanh lý"
              >
                <Lock className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>Hotline: 0978 ••• •••</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-400/20 text-emerald-100 text-[10px] font-bold">
                  Đăng nhập xem SĐT
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  onRequireLogin('để theo dõi & nhận thông báo lịch đấu giá tài sản thanh lý');
                  return;
                }
                setShowWatchPanel((prev) => !prev);
              }}
              className={`relative px-3.5 py-2.5 rounded-xl font-black text-xs inline-flex items-center gap-1.5 cursor-pointer border transition-colors whitespace-nowrap ${
                showWatchPanel && currentUser
                  ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg'
                  : 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border-amber-400/40'
              }`}
              title={
                currentUser
                  ? 'Mở trung tâm theo dõi & nhắc lịch đấu giá'
                  : 'Đăng nhập để bật thông báo & theo dõi lịch đấu giá'
              }
            >
              {!currentUser ? (
                <>
                  <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <Bell className="w-4 h-4 shrink-0" />
                  <span>Thông báo đấu giá</span>
                  <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-100 text-[10px] font-bold">
                    Đăng nhập
                  </span>
                </>
              ) : (
                <>
                  {unreadNotificationsCount > 0 ? (
                    <BellRing className="w-4 h-4 animate-bounce shrink-0" />
                  ) : (
                    <Bell className="w-4 h-4 shrink-0" />
                  )}
                  <span>Theo dõi đấu giá ({auctionSubscriptions.length})</span>
                  {unreadNotificationsCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black leading-none">
                      {unreadNotificationsCount} mới
                    </span>
                  )}
                </>
              )}
            </button>

            {canManageZaloAdmin && onOpenZaloAdmin && (
              <button
                type="button"
                onClick={onOpenZaloAdmin}
                className="px-3.5 py-2.5 rounded-xl bg-[#0068FF] hover:bg-blue-500 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-lg transition-colors whitespace-nowrap"
                title="Quản lý danh sách khách đăng ký nhắc lịch đấu giá qua Zalo ZNS"
              >
                <span className="px-1.5 py-0.5 rounded bg-white/20 text-[10px] font-black leading-none">
                  ZNS
                </span>
                <span>Quản trị Zalo ZNS</span>
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                onShareSection('Mục Bất động sản Thanh lý VIB (Tag: Thanh lý)', buildSectionUrl('liquidation'))
              }
              className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer border border-white/20 transition-colors whitespace-nowrap"
            >
              <Share2 className="w-4 h-4 text-rose-300 shrink-0" />
              <span>Chia sẻ mục</span>
            </button>

            <button
              type="button"
              onClick={() => setShowImportPanel((prev) => !prev)}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-lg transition-colors whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span>Nhập thêm VIB</span>
            </button>

            <a
              href={
                cityFilter === 'Tỉnh Lâm Đồng'
                  ? vibPageFilter === '2' || safeCurrentPage === 2
                    ? VIB_LIQUIDATION_LD_PAGE2_URL
                    : `${VIB_LIQUIDATION_LD_URL}&pageNumber=${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'Tỉnh Tây Ninh'
                  ? vibPageFilter === '2' || safeCurrentPage === 2
                    ? VIB_LIQUIDATION_TN_PAGE2_URL
                    : `${VIB_LIQUIDATION_TN_URL}&pageNumber=${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'Tỉnh Bình Phước'
                  ? vibPageFilter === '2' || safeCurrentPage === 2
                    ? VIB_LIQUIDATION_BP_PAGE2_URL
                    : `${VIB_LIQUIDATION_BP_URL}&pageNumber=${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'Tỉnh Khánh Hòa'
                  ? vibPageFilter === '2' || safeCurrentPage === 2
                    ? VIB_LIQUIDATION_KH_PAGE2_URL
                    : `${VIB_LIQUIDATION_KH_URL}&pageNumber=${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'Tỉnh Đồng Nai'
                  ? vibPageFilter === '2' || safeCurrentPage === 2
                    ? VIB_LIQUIDATION_DN_PAGE2_URL
                    : `${VIB_LIQUIDATION_DN_URL}&pageNumber=${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'Tỉnh Bà Rịa - Vũng Tàu'
                  ? vibPageFilter === '2' || safeCurrentPage === 2
                    ? VIB_LIQUIDATION_BRVT_PAGE2_URL
                    : `${VIB_LIQUIDATION_BRVT_URL}&pageNumber=${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'Tỉnh Bình Dương'
                  ? vibPageFilter === '2' || safeCurrentPage === 2
                    ? VIB_LIQUIDATION_BD_PAGE2_URL
                    : `${VIB_LIQUIDATION_BD_URL}&pageNumber=${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'TP. Hồ Chí Minh'
                  ? vibPageFilter === '2' || safeCurrentPage === 2
                    ? VIB_LIQUIDATION_HCM_PAGE2_URL
                    : `${VIB_LIQUIDATION_HCM_URL}&pageNumber=${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : VIB_LIQUIDATION_URL
              }
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>
                {cityFilter === 'Tỉnh Lâm Đồng'
                  ? `VIB Lâm Đồng • Tr.${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'Tỉnh Tây Ninh'
                  ? `VIB Tây Ninh • Tr.${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'Tỉnh Bình Phước'
                  ? `VIB Bình Phước • Tr.${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'Tỉnh Khánh Hòa'
                  ? `VIB Khánh Hòa • Tr.${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'Tỉnh Đồng Nai'
                  ? `VIB Đồng Nai • Tr.${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'Tỉnh Bà Rịa - Vũng Tàu'
                  ? `VIB BR-VT • Tr.${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'Tỉnh Bình Dương'
                  ? `VIB Bình Dương • Tr.${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : cityFilter === 'TP. Hồ Chí Minh'
                  ? `VIB TP.HCM • Tr.${vibPageFilter !== 'all' ? vibPageFilter : safeCurrentPage}`
                  : 'Trang gốc VIB'}
              </span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>
        </div>

        {/* Auction Watch & Reminder Center Panel */}
        {showWatchPanel && currentUser && (
          <div className="bg-slate-950/90 border border-amber-400/35 rounded-2xl p-4 sm:p-5 space-y-4 animate-in fade-in">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-black text-white">
                    Trung Tâm Theo Dõi & Nhắc Lịch Đấu Giá ({currentUser.name})
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Đồng bộ thông báo: Lịch mới • Hạn cuối mua hồ sơ • 1 lần cách 3 ngày • 1 lần còn 2 ngày đấu giá
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowWatchPanel(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sub-tabs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setWatchTab('notifications')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${
                  watchTab === 'notifications'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-white/10 text-slate-300 hover:bg-white/15'
                }`}
              >
                <BellRing className="w-3.5 h-3.5" />
                <span>Lịch nhắc của tài khoản ({auctionNotifications.length})</span>
                {unreadNotificationsCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setWatchTab('watching')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${
                  watchTab === 'watching'
                    ? 'bg-emerald-400 text-slate-950'
                    : 'bg-white/10 text-slate-300 hover:bg-white/15'
                }`}
              >
                <Gavel className="w-3.5 h-3.5" />
                <span>Tài sản đang theo dõi ({auctionSubscriptions.length})</span>
              </button>

              {canEditAuctionSchedule && (
                <button
                  type="button"
                  onClick={() => {
                    setWatchTab('schedule_update');
                    if (activeEditProp) loadPropertyIntoEditForm(activeEditProp);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${
                    watchTab === 'schedule_update'
                      ? 'bg-rose-500 text-white'
                      : 'bg-white/10 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Sửa tin & Lịch đấu giá (Cán bộ VIB)</span>
                </button>
              )}
            </div>

            {/* Tab 1: Notifications */}
            {watchTab === 'notifications' && (
              <div className="space-y-2.5">
                {auctionNotifications.length > 0 && unreadNotificationsCount > 0 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={onMarkAllNotificationsRead}
                      className="text-[11px] font-bold text-amber-300 hover:text-amber-200 underline cursor-pointer inline-flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Đánh dấu tất cả đã đọc</span>
                    </button>
                  </div>
                )}

                {auctionNotifications.length === 0 ? (
                  <div className="text-center py-6 bg-white/5 rounded-xl border border-white/10 text-xs text-slate-400">
                    Chưa có thông báo nhắc lịch đấu giá nào. Hãy nhấn{' '}
                    <strong className="text-white">"Theo dõi lịch đấu giá"</strong> trên các bất động sản thanh lý bên dưới để nhận nhắc lịch tự động!
                  </div>
                ) : (
                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {auctionNotifications.map((notif) => {
                      const targetProp = properties.find((p) => p.id === notif.propertyId);
                      const badgeStyle =
                        notif.type === 'two_days_left'
                          ? 'bg-red-600 text-white'
                          : notif.type === 'three_days_left'
                          ? 'bg-amber-400 text-slate-950'
                          : notif.type === 'dossier_deadline'
                          ? 'bg-indigo-500 text-white'
                          : 'bg-emerald-500 text-slate-950';
                      const badgeText =
                        notif.type === 'two_days_left'
                          ? 'Còn 2 ngày (Nhắc 1 lần)'
                          : notif.type === 'three_days_left'
                          ? 'Cách 3 ngày (Nhắc 1 lần)'
                          : notif.type === 'dossier_deadline'
                          ? 'Hạn cuối mua hồ sơ'
                          : 'Lịch & Hồ sơ mới';

                      return (
                        <div
                          key={notif.id}
                          onClick={() => {
                            onMarkNotificationRead(notif.id);
                            if (targetProp) onSelectProperty(targetProp);
                          }}
                          className={`p-3 rounded-xl border transition-all cursor-pointer ${
                            notif.read
                              ? 'bg-white/5 border-white/10 hover:bg-white/10'
                              : 'bg-amber-500/10 border-amber-400/40 hover:bg-amber-500/15'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-black ${badgeStyle}`}>
                                {badgeText}
                              </span>
                              {!notif.read && (
                                <span className="w-2 h-2 rounded-full bg-amber-400" />
                              )}
                              <span className="text-xs font-bold text-white">{notif.title}</span>
                            </div>
                            <span className="text-[10px] text-slate-400">{notif.createdAt}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">{notif.message}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Watched Properties */}
            {watchTab === 'watching' && (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {auctionSubscriptions.length === 0 ? (
                  <div className="text-center py-6 bg-white/5 rounded-xl border border-white/10 text-xs text-slate-400">
                    Bạn chưa theo dõi lịch đấu giá tài sản thanh lý nào.
                  </div>
                ) : (
                  auctionSubscriptions.map((sub) => {
                    const prop = properties.find((p) => p.id === sub.propertyId);
                    const schedule = prop
                      ? prop.auctionSchedule || getDefaultAuctionScheduleForProperty(prop)
                      : undefined;
                    const daysLeft =
                      schedule?.status === 'scheduled'
                        ? getDaysUntilAuction(schedule.auctionDate)
                        : null;

                    return (
                      <div
                        key={sub.id}
                        className="p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div
                          className="space-y-1 flex-1 min-w-0 cursor-pointer"
                          onClick={() => prop && onSelectProperty(prop)}
                        >
                          <div className="text-xs font-bold text-white hover:text-amber-300 transition-colors line-clamp-1">
                            {prop?.title || sub.propertyTitle}
                          </div>
                          <div className="text-[11px] text-slate-300 flex flex-wrap items-center gap-x-3 gap-y-1">
                            {schedule?.status === 'scheduled' && schedule.auctionDate ? (
                              <>
                                <span className="text-amber-300 font-bold">
                                  Phiên đấu giá: {schedule.auctionTime || '09:00'} • {formatAuctionDateVN(schedule.auctionDate)}
                                  {daysLeft !== null && daysLeft >= 0 ? ` (Còn ${daysLeft} ngày)` : ''}
                                </span>
                                {schedule.dossierPurchaseDeadline && (
                                  <span className="text-indigo-300 font-semibold inline-flex items-center gap-1">
                                    <FileText className="w-3 h-3" />
                                    <span>
                                      Hạn mua HS: {schedule.dossierPurchaseDeadlineTime || '17:00'} •{' '}
                                      {formatAuctionDateVN(schedule.dossierPurchaseDeadline)}
                                    </span>
                                  </span>
                                )}
                              </>
                            ) : (
                              <span className="text-slate-400">Đang chờ công bố lịch đấu giá mới</span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-0.5 text-[10px]">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 font-semibold">
                              ✓ Báo khi có lịch mới
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded border font-semibold ${
                                sub.remindedDossierDeadlineForDate &&
                                sub.remindedDossierDeadlineForDate === schedule?.dossierPurchaseDeadline
                                  ? 'bg-indigo-500/25 text-indigo-200 border-indigo-400/40'
                                  : 'bg-white/5 text-slate-300 border-white/10'
                              }`}
                            >
                              {sub.remindedDossierDeadlineForDate &&
                              sub.remindedDossierDeadlineForDate === schedule?.dossierPurchaseDeadline
                                ? '✓ Đã nhắc hạn mua hồ sơ'
                                : 'Chờ nhắc hạn mua HS'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded border font-semibold ${
                                sub.reminded3DaysForDate && sub.reminded3DaysForDate === schedule?.auctionDate
                                  ? 'bg-amber-400/25 text-amber-200 border-amber-400/40'
                                  : 'bg-white/5 text-slate-300 border-white/10'
                              }`}
                            >
                              {sub.reminded3DaysForDate && sub.reminded3DaysForDate === schedule?.auctionDate
                                ? '✓ Đã nhắc 1 lần (3 ngày)'
                                : 'Chờ nhắc mốc 3 ngày'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded border font-semibold ${
                                sub.reminded2DaysForDate && sub.reminded2DaysForDate === schedule?.auctionDate
                                  ? 'bg-rose-500/25 text-rose-200 border-rose-400/40'
                                  : 'bg-white/5 text-slate-300 border-white/10'
                              }`}
                            >
                              {sub.reminded2DaysForDate && sub.reminded2DaysForDate === schedule?.auctionDate
                                ? '✓ Đã nhắc 1 lần (2 ngày)'
                                : 'Chờ nhắc mốc 2 ngày'}
                            </span>
                          </div>
                        </div>

                        {prop && (
                          <button
                            type="button"
                            onClick={() => onToggleWatchAuction(prop)}
                            className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0 border border-rose-400/30"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hủy theo dõi</span>
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Tab 3: Edit Listing, Auction Date, Dossier Deadline & Sync Notifications (Chỉ dành cho Cán bộ VIB) */}
            {watchTab === 'schedule_update' && canEditAuctionSchedule && (
              <form onSubmit={handlePublishScheduleSubmit} className="space-y-3 bg-white/5 p-4 rounded-xl border border-white/10">
                <div className="text-xs text-slate-300 leading-relaxed flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/40 font-black text-[10px] mr-1.5">
                      CÁN BỘ VIB
                    </span>
                    Sửa thông tin tin thanh lý, nhập <strong className="text-amber-300">ngày đấu giá</strong> &{' '}
                    <strong className="text-indigo-300">hạn cuối mua hồ sơ</strong> để đồng bộ thông báo tới tất cả khách hàng theo dõi.
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold">
                    {activeFollowerCount} khách hàng đang theo dõi tài sản này
                  </span>
                </div>

                {scheduleError && (
                  <div className="flex items-center gap-2 text-xs text-rose-200 bg-rose-950/70 border border-rose-500/40 rounded-xl p-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{scheduleError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Chọn tài sản thanh lý cần sửa tin
                    </label>
                    <select
                      value={activeEditPropId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setSelectedSchedulePropId(nextId);
                        loadPropertyIntoEditForm(liquidationProperties.find((p) => p.id === nextId));
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs text-white focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                    >
                      {liquidationProperties.map((p) => (
                        <option key={p.id} value={p.id}>
                          {watchedPropertyIds.has(p.id) ? '★ [Đang theo dõi] ' : ''}
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Tiêu đề tin thanh lý
                    </label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      placeholder="Tiêu đề tài sản thanh lý..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs text-white focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Giá khởi điểm ({activeEditProp?.priceUnit || 'Tỷ'})
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs font-bold text-amber-300 focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-amber-300 mb-1">
                      Ngày & Giờ đấu giá *
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="date"
                        value={newAuctionDate}
                        onChange={(e) => {
                          const nextDate = e.target.value;
                          setNewAuctionDate(nextDate);
                          if (nextDate && (!newDossierDeadline || newDossierDeadline > nextDate)) {
                            setNewDossierDeadline(shiftIsoDate(nextDate, -2));
                          }
                        }}
                        required
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-amber-400/40 text-xs text-white focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                      />
                      <input
                        type="time"
                        value={newAuctionTime}
                        onChange={(e) => setNewAuctionTime(e.target.value)}
                        className="w-28 px-2.5 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs text-white focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          const d = addDaysIso(3);
                          setNewAuctionDate(d);
                          setNewDossierDeadline(shiftIsoDate(d, -2));
                        }}
                        className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 text-[10px] font-bold cursor-pointer border border-amber-400/30"
                      >
                        Cách 3 ngày
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const d = addDaysIso(2);
                          setNewAuctionDate(d);
                          setNewDossierDeadline(shiftIsoDate(d, -1));
                        }}
                        className="px-2 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 text-[10px] font-bold cursor-pointer border border-rose-400/30"
                      >
                        Còn 2 ngày
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const d = addDaysIso(7);
                          setNewAuctionDate(d);
                          setNewDossierDeadline(shiftIsoDate(d, -2));
                        }}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 text-[10px] font-bold cursor-pointer"
                      >
                        +7 ngày
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-indigo-300 mb-1">
                      Hạn cuối mua hồ sơ (Ngày & Giờ chốt) *
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="date"
                        value={newDossierDeadline}
                        max={newAuctionDate || undefined}
                        onChange={(e) => setNewDossierDeadline(e.target.value)}
                        required
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-indigo-400/50 text-xs text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-400"
                      />
                      <input
                        type="time"
                        value={newDossierDeadlineTime}
                        onChange={(e) => setNewDossierDeadlineTime(e.target.value)}
                        className="w-28 px-2.5 py-2 rounded-xl bg-slate-900 border border-indigo-400/50 text-xs text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-400"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-1.5">
                      <button
                        type="button"
                        onClick={() => setNewDossierDeadline(shiftIsoDate(newAuctionDate, -2))}
                        className="px-2 py-0.5 rounded bg-indigo-500/20 hover:bg-indigo-500/35 text-indigo-200 text-[10px] font-bold cursor-pointer border border-indigo-400/30"
                      >
                        Trước đấu giá 2 ngày
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewDossierDeadline(shiftIsoDate(newAuctionDate, -1))}
                        className="px-2 py-0.5 rounded bg-indigo-500/20 hover:bg-indigo-500/35 text-indigo-200 text-[10px] font-bold cursor-pointer border border-indigo-400/30"
                      >
                        Trước đấu giá 1 ngày
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewDossierDeadline(addDaysIso(0))}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 text-[10px] font-bold cursor-pointer"
                      >
                        Hôm nay
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-300 mb-1">
                      Địa điểm / Tổ chức đấu giá *
                    </label>
                    <input
                      type="text"
                      required
                      value={newAuctionLocation}
                      onChange={(e) => setNewAuctionLocation(e.target.value)}
                      placeholder="Địa điểm tổ chức đấu giá..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs text-white focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer bg-emerald-500/10 border border-emerald-400/30 rounded-xl p-2.5 text-[11px]">
                  <input
                    type="checkbox"
                    checked={syncNotifyCustomers}
                    onChange={(e) => setSyncNotifyCustomers(e.target.checked)}
                    className="mt-0.5 w-3.5 h-3.5 accent-emerald-400 cursor-pointer"
                  />
                  <span className="text-emerald-100 leading-relaxed">
                    <strong className="text-emerald-300">Đồng bộ nhắc thông báo tới khách hàng ngay khi lưu</strong> — Gửi thông báo cập nhật ngày đấu giá & hạn cuối mua hồ sơ tới toàn bộ tài khoản đang theo dõi và kích hoạt lịch nhắc tự động.
                  </span>
                </label>

                {scheduleSavedMsg && (
                  <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 rounded-xl p-2.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{scheduleSavedMsg}</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>Lưu sửa tin & Đồng bộ nhắc khách hàng</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Search, City, District & VIB Source Page Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-white/10">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Tìm tài sản thanh lý VIB theo tên đường, quận, mã bds-..., số thửa..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-slate-400 text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <select
            value={cityFilter}
            onChange={(e) => {
              setCityFilter(e.target.value);
              setDistrictFilter('all');
              setVibPageFilter('all');
              setCurrentPage(1);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-rose-500 cursor-pointer"
          >
            <option value="all">Tất cả tỉnh/thành ({liquidationProperties.length})</option>
            {availableCities.map((c) => {
              const count = liquidationProperties.filter((p) => p.city === c).length;
              return (
                <option key={c} value={c}>
                  {c} ({count})
                </option>
              );
            })}
          </select>

          <select
            value={districtFilter}
            onChange={(e) => {
              setDistrictFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-rose-500 cursor-pointer"
          >
            <option value="all">Tất cả quận/huyện ({availableDistricts.length})</option>
            {availableDistricts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={vibPageFilter}
            onChange={(e) => {
              setVibPageFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-amber-400/35 text-amber-200 text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-amber-400 cursor-pointer"
          >
            <option value="all">Tất cả trang VIB ({availableVibPages.length} trang)</option>
            {availableVibPages.map((pg) => {
              const cnt = liquidationProperties.filter(
                (p) => p.vibPage === pg && (cityFilter === 'all' || p.city === cityFilter)
              ).length;
              return (
                <option key={pg} value={String(pg)}>
                  Trang {pg} VIB ({cnt} tin{pg === 2 ? ' • pageNumber=2' : ''})
                </option>
              );
            })}
          </select>
        </div>

        {/* Quick Province Tabs + VIB Page Switcher Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-[11px] font-bold text-slate-400 mr-1">Khu vực VIB:</span>
          {[
            { label: 'Tỉnh Lâm Đồng', value: 'Tỉnh Lâm Đồng' },
            { label: 'Tỉnh Tây Ninh', value: 'Tỉnh Tây Ninh' },
            { label: 'Tỉnh Bình Phước', value: 'Tỉnh Bình Phước' },
            { label: 'Tỉnh Khánh Hòa', value: 'Tỉnh Khánh Hòa' },
            { label: 'Tỉnh Đồng Nai', value: 'Tỉnh Đồng Nai' },
            { label: 'Tỉnh Bà Rịa - Vũng Tàu', value: 'Tỉnh Bà Rịa - Vũng Tàu' },
            { label: 'Tỉnh Bình Dương', value: 'Tỉnh Bình Dương' },
            { label: 'TP. Hồ Chí Minh', value: 'TP. Hồ Chí Minh' },
            { label: 'Tất cả tỉnh/thành', value: 'all' },
          ].map((tab) => {
            const cnt =
              tab.value === 'all'
                ? liquidationProperties.length
                : liquidationProperties.filter((p) => p.city === tab.value).length;
            const active = cityFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setCityFilter(tab.value);
                  setDistrictFilter('all');
                  setVibPageFilter('all');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black cursor-pointer transition-colors ${
                  active
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {tab.label} ({cnt})
              </button>
            );
          })}
        </div>

        {/* Quick VIB Page Switcher Bar (matching vib.com.vn #city=...&pageNumber=...) */}
        {availableVibPages.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-400 mr-1">
                Trang VIB {cityFilter === 'all' ? 'toàn bộ' : cityFilter}:
              </span>
              <button
                type="button"
                onClick={() => {
                  setVibPageFilter('all');
                  setCurrentPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                  vibPageFilter === 'all'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-white/10 text-slate-300 hover:bg-white/20'
                }`}
              >
                Tất cả ({filteredLiquidation.length})
              </button>
              {availableVibPages.map((pg) => (
                <button
                  key={pg}
                  type="button"
                  onClick={() => {
                    setVibPageFilter(String(pg));
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                    vibPageFilter === String(pg)
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : pg === 2
                      ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40 hover:bg-amber-500/35'
                      : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                >
                  Tr.{pg}
                </button>
              ))}
            </div>
            <div className="text-[11px] text-slate-300 font-semibold">
              Đang hiển thị{' '}
              <strong className="text-white">
                {filteredLiquidation.length === 0
                  ? '0'
                  : `${(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–${Math.min(
                      safeCurrentPage * ITEMS_PER_PAGE,
                      filteredLiquidation.length
                    )}`}
              </strong>{' '}
              / <strong className="text-amber-300">{filteredLiquidation.length}</strong> tin (tối đa {ITEMS_PER_PAGE} tin/trang • {filteredTotalImages.toLocaleString('vi-VN')} ảnh thực tế)
            </div>
          </div>
        )}

        {/* Top Sequential Page Switcher Bar (1 - 2 - 3 - 4 ..., max 20 items per page) */}
        {totalPages > 1 && (
          <nav
            aria-label="Chọn trang hiển thị mục Thanh lý"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-white/10"
          >
            <span className="text-xs font-semibold text-slate-300">
              Hiển thị{' '}
              <strong className="text-white">
                {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–
                {Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredLiquidation.length)}
              </strong>{' '}
              trong tổng số{' '}
              <strong className="text-amber-300">{filteredLiquidation.length}</strong> tin (tối đa {ITEMS_PER_PAGE} tin/trang)
            </span>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={safeCurrentPage <= 1}
                onClick={() => handleChangePage(safeCurrentPage - 1)}
                className="px-3 py-1.5 rounded-xl border border-white/15 bg-white/10 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Trước</span>
              </button>

              {pageNumbers.map((item, idx) =>
                item === 'ellipsis' ? (
                  <span
                    key={`top-liq-ellipsis-${idx}`}
                    className="px-1.5 py-1 text-xs font-bold text-slate-400 select-none"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handleChangePage(item)}
                    aria-current={item === safeCurrentPage ? 'page' : undefined}
                    className={`min-w-8 h-8 px-2.5 rounded-xl border text-xs font-black cursor-pointer transition-all ${
                      safeCurrentPage === item
                        ? 'bg-rose-600 text-white border-rose-500 shadow-sm'
                        : 'bg-white/10 text-white border-white/15 hover:bg-rose-500/25 hover:border-rose-400/50'
                    }`}
                  >
                    {item}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={safeCurrentPage >= totalPages}
                onClick={() => handleChangePage(safeCurrentPage + 1)}
                className="px-3 py-1.5 rounded-xl border border-white/15 bg-white/10 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1 transition-colors"
              >
                <span>Sau</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </nav>
        )}

        {/* Optional Bulk Import Drawer */}
        {showImportPanel && (
          <form
            onSubmit={handleImportSubmit}
            className="bg-slate-950/90 border border-rose-500/40 rounded-2xl p-4 sm:p-5 space-y-3 animate-in fade-in"
          >
            <div className="flex items-center justify-between">
              <div className="text-xs font-black text-rose-300 flex items-center gap-1.5">
                <Upload className="w-4 h-4" />
                <span>Đồng bộ / Dán thêm danh sách từ trang VIB (Tự động gắn Tag: Thanh lý)</span>
              </div>
              <button
                type="button"
                onClick={() => setShowImportPanel(false)}
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Do trang VIB sử dụng lớp bảo vệ Challenge Validation chống truy cập tự động từ máy chủ, bạn có thể mở trang VIB bằng trình duyệt, copy thêm các dòng tài sản và dán vào đây theo định dạng{' '}
              <code className="text-rose-300">Tiêu đề | Địa chỉ | Diện tích m2 | Giá (tỷ)</code> (mỗi dòng 1 tin) hoặc dán mảng JSON:
            </p>
            <textarea
              rows={4}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={`VD:\nNhà phố mặt tiền Q. Bình Thạnh | 120 Xô Viết Nghệ Tĩnh, P.21, Q. Bình Thạnh, TP.HCM | 72 m2 | 9.5 tỷ\nCăn hộ chung cư 2PN | P. Tây Mỗ, Nam Từ Liêm, Hà Nội | 65 m2 | 3.1 tỷ`}
              className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-500 font-mono focus:outline-hidden focus:ring-2 focus:ring-rose-500"
            />
            {importError && (
              <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-xl p-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{importError}</span>
              </div>
            )}
            {importFeedback && (
              <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 rounded-xl p-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{importFeedback}</span>
              </div>
            )}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowImportPanel(false)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black cursor-pointer flex items-center gap-1.5"
              >
                <Tag className="w-3.5 h-3.5" />
                <span>Nhập & Gắn Tag Thanh lý</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Grid of Thanh lý Properties */}
      {filteredLiquidation.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <div className="text-sm font-bold text-slate-800">
            Không có bất động sản Thanh lý phù hợp với từ khóa "{searchQuery}"
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCityFilter('all');
              setDistrictFilter('all');
              setVibPageFilter('all');
              setCurrentPage(1);
            }}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
          >
            Xem tất cả bài đăng Thanh lý
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {paginatedLiquidation.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                isFavorite={favorites.includes(property.id)}
                isCompared={compareList.some((p) => p.id === property.id)}
                isWatchingAuction={watchedPropertyIds.has(property.id)}
                isZaloRegistered={zaloRegisteredPropertyIds?.has(property.id) || false}
                canEditLiquidation={canEditAuctionSchedule}
                onToggleFavorite={onToggleFavorite}
                onToggleCompare={onToggleCompare}
                onToggleWatchAuction={onToggleWatchAuction}
                onOpenZaloReminder={onOpenZaloReminder}
                onEditLiquidation={canEditAuctionSchedule ? onEditLiquidationProperty : undefined}
                onSelectProperty={onSelectProperty}
                onScheduleViewing={onScheduleViewing}
                onShareProperty={onShareProperty}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Phân trang danh sách bất động sản thanh lý"
              className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 px-4 py-3.5 shadow-xs"
            >
              <div className="text-xs text-slate-600 font-medium">
                Trang <strong className="text-slate-900">{safeCurrentPage}</strong> / {totalPages} • Hiển thị{' '}
                <strong className="text-slate-900">
                  {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–
                  {Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredLiquidation.length)}
                </strong>{' '}
                trong tổng số <strong className="text-rose-700">{filteredLiquidation.length}</strong> tin thanh lý (tối đa {ITEMS_PER_PAGE} tin/trang)
              </div>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  disabled={safeCurrentPage <= 1}
                  onClick={() => handleChangePage(safeCurrentPage - 1)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1 transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Trước</span>
                </button>

                {pageNumbers.map((item, idx) =>
                  item === 'ellipsis' ? (
                    <span
                      key={`bottom-liq-ellipsis-${idx}`}
                      className="px-2 py-1 text-xs font-bold text-slate-400 select-none"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleChangePage(item)}
                      aria-current={item === safeCurrentPage ? 'page' : undefined}
                      className={`min-w-9 h-9 px-2.5 rounded-xl border text-xs font-black cursor-pointer transition-all ${
                        safeCurrentPage === item
                          ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-rose-300 hover:text-rose-600 hover:bg-rose-50'
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={safeCurrentPage >= totalPages}
                  onClick={() => handleChangePage(safeCurrentPage + 1)}
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer inline-flex items-center gap-1 transition-colors"
                >
                  <span>Sau</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </nav>
          )}
        </div>
      )}
    </section>
  );
};

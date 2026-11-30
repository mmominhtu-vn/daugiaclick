import React, { useState } from 'react';
import { 
  ArrowLeft,
  X,
  MapPin, 
  ShieldCheck, 
  Bed, 
  Bath, 
  Maximize, 
  Compass, 
  FileText, 
  Layers, 
  Sparkles, 
  PhoneCall, 
  MessageSquare, 
  Calendar, 
  Heart, 
  CheckCircle2, 
  Share2, 
  Calculator,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  FileCheck2,
  Stamp,
  Link2,
  Check,
  Tag,
  Landmark,
  Bell,
  BellRing,
  Gavel,
  Clock,
  Edit3,
  Save
} from 'lucide-react';
import {
  AuctionWatchSubscription,
  LiquidationListingUpdatePayload,
  Property,
  User,
  isVibOfficer,
} from '../types';
import { buildPropertyShareUrl, copyShareUrl } from '../utils/shareLink';
import {
  addDaysIso,
  formatAuctionDateVN,
  getDefaultAuctionScheduleForProperty,
  getDaysUntilAuction,
  isLiquidationProperty,
  shiftIsoDate,
} from '../utils/auctionReminder';
import {
  DirectoryNavigationAction,
  PropertyRelatedDirectory,
} from './PropertyRelatedDirectory';

interface PropertyDetailModalProps {
  property: Property | null;
  onClose: () => void;
  isFavorite: boolean;
  isCompared: boolean;
  auctionSubscription?: AuctionWatchSubscription | null;
  isZaloRegistered?: boolean;
  followerCount?: number;
  onToggleFavorite: (id: string) => void;
  onToggleCompare: (property: Property) => void;
  onToggleWatchAuction?: (property: Property) => void;
  onOpenZaloReminder?: (property: Property) => void;
  onSaveLiquidationUpdate?: (payload: LiquidationListingUpdatePayload) => void;
  onEditLiquidation?: (property: Property) => void;
  onScheduleViewing: (property: Property) => void;
  onOpenLoanCalcForProperty: (priceInBillion: number) => void;
  currentUser: User | null;
  onRequireLogin: (reason?: string) => void;
  onPhoneRevealed: (property: Property, buyer: User) => void;
  revealedPhonePropertyIds: string[];
  onOpenChat?: (property: Property) => void;
  onShareProperty?: (property: Property, url: string) => void;
  onDirectoryNavigate?: (action: DirectoryNavigationAction) => void;
  initialFocusCertificate?: boolean;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  onClose,
  isFavorite,
  isCompared,
  auctionSubscription = null,
  isZaloRegistered = false,
  followerCount = 0,
  onToggleFavorite,
  onToggleCompare,
  onToggleWatchAuction,
  onOpenZaloReminder,
  onSaveLiquidationUpdate,
  onEditLiquidation,
  onScheduleViewing,
  onOpenLoanCalcForProperty,
  currentUser,
  onRequireLogin,
  onPhoneRevealed,
  revealedPhonePropertyIds,
  onOpenChat,
  onShareProperty,
  onDirectoryNavigate,
  initialFocusCertificate = false,
}) => {
  if (!property) return null;

  const isLiquidation = isLiquidationProperty(property);
  const auctionSchedule = isLiquidation
    ? property.auctionSchedule || getDefaultAuctionScheduleForProperty(property)
    : undefined;
  const daysLeft = auctionSchedule?.status === 'scheduled'
    ? getDaysUntilAuction(auctionSchedule.auctionDate)
    : null;
  const daysToDossier =
    auctionSchedule?.status === 'scheduled' && auctionSchedule.dossierPurchaseDeadline
      ? getDaysUntilAuction(auctionSchedule.dossierPurchaseDeadline)
      : null;
  const isWatchingAuction = Boolean(auctionSubscription);
  const canEditAuctionSchedule = isVibOfficer(currentUser);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [copiedShare, setCopiedShare] = useState(false);
  const [showFallbackCertPanel, setShowFallbackCertPanel] = useState<boolean>(false);

  // Inline Cán bộ VIB Listing & Auction Schedule Editor state
  const [isEditingAuction, setIsEditingAuction] = useState<boolean>(false);
  const [editListingTitle, setEditListingTitle] = useState<string>(property.title);
  const [editListingPrice, setEditListingPrice] = useState<string>(String(property.price));
  const [editAuctionStatus, setEditAuctionStatus] = useState<'scheduled' | 'pending'>(
    auctionSchedule?.status || 'scheduled'
  );
  const [editAuctionDate, setEditAuctionDate] = useState<string>(
    auctionSchedule?.auctionDate || addDaysIso(3)
  );
  const [editAuctionTime, setEditAuctionTime] = useState<string>(
    auctionSchedule?.auctionTime || '09:00'
  );
  const [editDossierDeadline, setEditDossierDeadline] = useState<string>(
    auctionSchedule?.dossierPurchaseDeadline ||
      shiftIsoDate(auctionSchedule?.auctionDate || addDaysIso(3), -2)
  );
  const [editDossierDeadlineTime, setEditDossierDeadlineTime] = useState<string>(
    auctionSchedule?.dossierPurchaseDeadlineTime || '17:00'
  );
  const [editAuctionLocation, setEditAuctionLocation] = useState<string>(
    auctionSchedule?.auctionLocation || 'Trung tâm Dịch vụ Đấu giá Tài sản • Ngân hàng VIB'
  );
  const [editDepositDeadline, setEditDepositDeadline] = useState<string>(
    auctionSchedule?.depositDeadline || ''
  );
  const [editSyncNotify, setEditSyncNotify] = useState<boolean>(true);
  const [auctionEditError, setAuctionEditError] = useState<string | null>(null);
  const [auctionEditSavedMsg, setAuctionEditSavedMsg] = useState<string | null>(null);

  React.useEffect(() => {
    setActiveImageIdx(0);
    setShowFallbackCertPanel(false);
    setIsEditingAuction(false);
    setAuctionEditSavedMsg(null);
    setAuctionEditError(null);
    const nextSched = isLiquidation
      ? property.auctionSchedule || getDefaultAuctionScheduleForProperty(property)
      : undefined;
    const nextAucDate = nextSched?.auctionDate || addDaysIso(3);
    setEditListingTitle(property.title);
    setEditListingPrice(String(property.price));
    setEditAuctionStatus(nextSched?.status || 'scheduled');
    setEditAuctionDate(nextAucDate);
    setEditAuctionTime(nextSched?.auctionTime || '09:00');
    setEditDossierDeadline(
      nextSched?.dossierPurchaseDeadline || shiftIsoDate(nextAucDate, -2)
    );
    setEditDossierDeadlineTime(nextSched?.dossierPurchaseDeadlineTime || '17:00');
    setEditAuctionLocation(
      nextSched?.auctionLocation || 'Trung tâm Dịch vụ Đấu giá Tài sản • Ngân hàng VIB'
    );
    setEditDepositDeadline(nextSched?.depositDeadline || '');
    setEditSyncNotify(true);
    if (initialFocusCertificate) {
      setTimeout(() => {
        document.getElementById('verified-certificate-full-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  }, [property.id, initialFocusCertificate]);

  const handleSaveVibAuctionEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditAuctionSchedule || !onSaveLiquidationUpdate) return;
    setAuctionEditError(null);

    if (editAuctionStatus === 'scheduled' && editDossierDeadline && editAuctionDate && editDossierDeadline > editAuctionDate) {
      setAuctionEditError('Hạn cuối mua hồ sơ phải trước hoặc bằng ngày đấu giá.');
      return;
    }

    const parsedPrice = Number(editListingPrice);
    onSaveLiquidationUpdate({
      propertyId: property.id,
      title: editListingTitle.trim() || property.title,
      price: !Number.isNaN(parsedPrice) && parsedPrice > 0 ? parsedPrice : property.price,
      status: editAuctionStatus,
      auctionDate: editAuctionDate,
      auctionTime: editAuctionTime || '09:00',
      dossierPurchaseDeadline: editAuctionStatus === 'scheduled' ? editDossierDeadline : undefined,
      dossierPurchaseDeadlineTime:
        editAuctionStatus === 'scheduled' ? editDossierDeadlineTime || '17:00' : undefined,
      auctionLocation: editAuctionLocation.trim(),
      depositDeadline: editDepositDeadline.trim() || undefined,
      syncNotifyCustomers: editSyncNotify,
    });
    setIsEditingAuction(false);
    setAuctionEditSavedMsg(
      editAuctionStatus === 'scheduled'
        ? `Đã lưu sửa tin & đồng bộ lịch đấu giá (${editAuctionTime} ngày ${formatAuctionDateVN(editAuctionDate)}), hạn cuối mua hồ sơ (${editDossierDeadlineTime} ngày ${formatAuctionDateVN(editDossierDeadline)}) tới hệ thống thông báo khách hàng!`
        : 'Đã cập nhật trạng thái về Đang chờ công bố lịch mới.'
    );
    setTimeout(() => setAuctionEditSavedMsg(null), 6000);
  };

  const handleViewCertificate = () => {
    if (property.certificateVerification?.verified) {
      setTimeout(() => {
        document.getElementById('verified-certificate-full-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } else {
      setShowFallbackCertPanel(true);
      setTimeout(() => {
        document.getElementById('liquidation-certificate-fallback')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  };

  const shareUrl = buildPropertyShareUrl(property.id, property.purpose);

  const handleShare = async () => {
    await copyShareUrl(shareUrl);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
    onShareProperty?.(property, shareUrl);
  };

  const isMobilePhoneRevealed =
    Boolean(currentUser) && revealedPhonePropertyIds.includes(property.id);

  const handleMobilePhoneAction = () => {
    if (!currentUser) {
      onRequireLogin(
        isLiquidation
          ? 'để xem số điện thoại liên hệ tài sản thanh lý'
          : 'để xem số điện thoại chính chủ/môi giới và được bảo vệ quyền lợi giao dịch'
      );
      return;
    }
    onPhoneRevealed(property, currentUser);
  };

  return (
    <article className="max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-8 pb-24 md:pb-8 space-y-5 animate-in fade-in duration-200">
      {/* Top Page Navigation & Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 min-h-[40px] rounded-xl bg-white hover:bg-orange-50 text-slate-800 hover:text-orange-700 border border-slate-200 hover:border-orange-300 text-xs font-black shadow-2xs transition-all cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại</span>
            <span className="hidden sm:inline">danh sách</span>
          </button>

          <nav
            aria-label="Đường dẫn trang tài sản"
            className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 min-w-0"
          >
            <button
              type="button"
              onClick={onClose}
              className="hover:text-orange-600 font-semibold cursor-pointer transition-colors"
            >
              Trang chủ
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-semibold text-slate-600 shrink-0">
              {isLiquidation
                ? 'Thanh lý VIB'
                : property.purpose === 'rent'
                ? 'Cho thuê'
                : 'Mua bán'}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-semibold text-slate-600 shrink-0">{property.city}</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-bold text-slate-900 truncate max-w-[200px]">{property.district}</span>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleShare}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-orange-700 hover:border-orange-300 hover:bg-orange-50 transition-colors cursor-pointer text-xs flex items-center gap-1.5 font-bold shadow-2xs"
          >
            <Share2 className="w-4 h-4" />
            <span>{copiedShare ? 'Đã copy link' : 'Chia sẻ'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(property.id)}
            className={`px-3 py-2 rounded-xl border transition-colors cursor-pointer text-xs font-bold flex items-center gap-1.5 shadow-2xs ${
              isFavorite
                ? 'text-rose-600 bg-rose-50 border-rose-200'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
            title="Lưu tin yêu thích"
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-600' : ''}`} />
            <span className="hidden sm:inline">{isFavorite ? 'Đã lưu' : 'Lưu tin'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleCompare(property)}
            className={`px-3 py-2 rounded-xl border transition-colors cursor-pointer text-xs font-bold flex items-center gap-1.5 shadow-2xs ${
              isCompared
                ? 'text-blue-600 bg-blue-50 border-blue-200'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
            title="So sánh bất động sản"
          >
            <Layers className="w-4 h-4" />
            <span className="hidden sm:inline">{isCompared ? 'Đang so sánh' : 'So sánh'}</span>
          </button>
        </div>
      </div>

      {/* Main Property Detail Page Card */}
      <div className="bg-white rounded-3xl w-full overflow-hidden shadow-sm border border-slate-200 flex flex-col">
        {/* Listing Metadata & Verification Status Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 sm:px-7 py-3.5 border-b border-slate-200 bg-slate-50/90">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Mã tin: {property.id}
            </span>
            <span className="text-slate-300">•</span>
            <div className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded text-xs font-bold border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Đạt chuẩn ARV ({property.arvScore}/100)
            </div>
            {property.certificateVerification?.verified && (
              <div className="inline-flex items-center gap-1 text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded text-xs font-bold border border-teal-200">
                <FileCheck2 className="w-3.5 h-3.5" />
                Sổ đã xác minh
              </div>
            )}
            {property.tags?.map((tag) => (
              <div
                key={tag}
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-black border ${
                  tag.toLowerCase() === 'thanh lý'
                    ? 'text-rose-700 bg-rose-50 border-rose-200'
                    : 'text-indigo-700 bg-indigo-50 border-indigo-200'
                }`}
              >
                <Tag className="w-3 h-3" />
                <span>{tag}</span>
              </div>
            ))}
          </div>

          <span className="text-[11px] font-semibold text-slate-500">
            Cập nhật: {property.verifiedDate || property.createdAt}
          </span>
        </div>

        {/* Shareable Permalink Bar */}
        <div className="px-5 sm:px-7 py-2.5 bg-orange-50/70 border-b border-orange-100 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Link2 className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span className="text-[11px] font-bold text-slate-600 shrink-0">Link trang tài sản:</span>
            <span className="font-mono text-[11px] text-slate-800 bg-white px-2 py-0.5 rounded-md border border-orange-200 truncate">
              {shareUrl}
            </span>
          </div>
          <button
            type="button"
            onClick={handleShare}
            className="px-2.5 py-1 rounded-lg bg-orange-600 hover:bg-orange-500 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
          >
            {copiedShare ? <Check className="w-3 h-3" /> : <Share2 className="w-3 h-3" />}
            <span>{copiedShare ? 'Đã sao chép' : 'Copy link'}</span>
          </button>
        </div>

        {/* Full-Page Body Content */}
        <div className="p-5 sm:p-8 space-y-6">
          {/* Main Photo Gallery */}
          <div className="space-y-2">
            <div className="relative aspect-16/9 sm:aspect-21/9 rounded-2xl overflow-hidden bg-slate-900 group">
              <img
                src={property.images[activeImageIdx] || property.images[0]}
                alt={property.title}
                className="w-full h-full object-cover transition-all duration-300"
              />
              
              {property.images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImageIdx(prev => (prev === 0 ? property.images.length - 1 : prev - 1))}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setActiveImageIdx(prev => (prev === property.images.length - 1 ? 0 : prev + 1))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-md text-white text-xs px-2.5 py-1 rounded-lg">
                Ảnh {activeImageIdx + 1} / {property.images.length}
              </div>
            </div>

            {/* Thumbnail Row */}
            {property.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {property.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative w-20 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      activeImageIdx === idx ? 'border-orange-500 scale-95 ring-2 ring-orange-500/30' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Pricing & Title Header */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-black text-orange-600 tracking-tight">
                  {property.price > 0 ? `${property.price} ${property.priceUnit}` : 'Thương lượng'}
                </span>
                {property.price > 0 && property.pricePerM2 && (
                  <span className="text-sm font-semibold text-slate-500">
                    (~{property.pricePerM2} triệu/m²)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-3 py-1 rounded-lg bg-orange-100 text-orange-800">
                  {property.purpose === 'sale' ? 'Đang Mở Bán' : 'Đang Cho Thuê'}
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                  {property.type === 'apartment' ? 'Căn hộ chung cư' : property.type === 'house' ? 'Nhà phố' : property.type === 'villa' ? 'Biệt thự' : 'Đất nền'}
                </span>
              </div>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
              {property.title}
            </h1>

            {/* Exact Verified Address */}
            <div className="flex items-center gap-2 text-sm text-slate-700 bg-amber-50/70 p-3 rounded-xl border border-amber-200">
              <MapPin className="w-5 h-5 text-orange-600 shrink-0" />
              <div className="font-semibold">
                <span className="text-slate-500 text-xs font-normal block">Địa chỉ chuẩn ARV:</span>
                {property.address}
              </div>
            </div>

            {property.sourceUrl && (
              <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2 text-rose-900 font-semibold">
                  <Landmark className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>
                    Nguồn tài sản: <strong>{property.sourceBank || 'Ngân hàng VIB'}</strong> • Tag: <span className="font-black text-rose-700">Thanh lý</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleViewCertificate}
                  className="inline-flex items-center gap-1.5 font-bold text-rose-700 hover:text-rose-900 underline cursor-pointer"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  <span>Xem giấy chứng nhận</span>
                </button>
              </div>
            )}

            {/* Liquidation Auction Schedule & Watch Reminder Panel */}
            {isLiquidation && auctionSchedule && onToggleWatchAuction && (
              <div className="bg-gradient-to-br from-rose-950 via-slate-900 to-slate-950 text-white rounded-2xl p-4 sm:p-5 border border-rose-700/60 shadow-lg space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-black text-rose-300 uppercase tracking-wider">
                        <Gavel className="w-3.5 h-3.5 text-rose-400" />
                        <span>Lịch Đấu Giá Tài Sản Thanh Lý</span>
                      </div>
                      {canEditAuctionSchedule && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] font-black">
                          <Landmark className="w-3 h-3" />
                          <span>Cấp level: Cán bộ VIB</span>
                        </span>
                      )}
                    </div>
                    <div className="text-sm sm:text-base font-black text-white flex flex-wrap items-center gap-2">
                      {auctionSchedule.status === 'scheduled' && auctionSchedule.auctionDate ? (
                        <>
                          <span>
                            {auctionSchedule.auctionTime || '09:00'} • Ngày {formatAuctionDateVN(auctionSchedule.auctionDate)}
                          </span>
                          {daysLeft !== null && daysLeft >= 0 && (
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded-full font-black ${
                                daysLeft <= 2
                                  ? 'bg-red-600 text-white'
                                  : daysLeft === 3
                                  ? 'bg-amber-400 text-slate-950'
                                  : 'bg-rose-500/30 text-rose-200 border border-rose-400/40'
                              }`}
                            >
                              {daysLeft === 0 ? 'Đấu giá hôm nay' : `Còn ${daysLeft} ngày`}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-amber-300">Đang chờ công bố lịch đấu giá mới</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {canEditAuctionSchedule && onSaveLiquidationUpdate && (
                      <button
                        type="button"
                        onClick={() => {
                          const nextDate = auctionSchedule.auctionDate || addDaysIso(3);
                          setEditListingTitle(property.title);
                          setEditListingPrice(String(property.price));
                          setEditAuctionStatus(auctionSchedule.status || 'scheduled');
                          setEditAuctionDate(nextDate);
                          setEditAuctionTime(auctionSchedule.auctionTime || '09:00');
                          setEditDossierDeadline(
                            auctionSchedule.dossierPurchaseDeadline || shiftIsoDate(nextDate, -2)
                          );
                          setEditDossierDeadlineTime(
                            auctionSchedule.dossierPurchaseDeadlineTime || '17:00'
                          );
                          setEditAuctionLocation(
                            auctionSchedule.auctionLocation || 'Trung tâm Dịch vụ Đấu giá Tài sản • Ngân hàng VIB'
                          );
                          setEditDepositDeadline(auctionSchedule.depositDeadline || '');
                          setEditSyncNotify(true);
                          setAuctionEditError(null);
                          setIsEditingAuction((prev) => !prev);
                        }}
                        className={`px-3.5 py-2.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-md ${
                          isEditingAuction
                            ? 'bg-white text-slate-900'
                            : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        }`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{isEditingAuction ? 'Đóng sửa tin' : 'Sửa tin & Lịch đấu giá'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleWatchAuction(property)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md ${
                        isWatchingAuction && currentUser
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                          : 'bg-rose-600 hover:bg-rose-500 text-white'
                      }`}
                    >
                      {!currentUser ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <Bell className="w-4 h-4" />
                          <span>Đăng nhập nhận thông báo đấu giá</span>
                        </>
                      ) : isWatchingAuction ? (
                        <>
                          <BellRing className="w-4 h-4" />
                          <span>Đang theo dõi lịch đấu giá ✓</span>
                        </>
                      ) : (
                        <>
                          <Bell className="w-4 h-4" />
                          <span>Theo dõi lịch đấu giá</span>
                        </>
                      )}
                    </button>

                    {onOpenZaloReminder && (
                      <button
                        type="button"
                        onClick={() => onOpenZaloReminder(property)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-2 cursor-pointer transition-all shadow-md ${
                          isZaloRegistered
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                            : 'bg-[#0068FF] hover:bg-blue-500 text-white'
                        }`}
                      >
                        <span className="px-1.5 py-0.5 rounded bg-white/20 text-[10px] font-black leading-none">
                          ZNS
                        </span>
                        <span>
                          {isZaloRegistered
                            ? 'Đã bật nhắc lịch Zalo ✓'
                            : 'Đăng ký nhắc qua Zalo'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {auctionEditSavedMsg && (
                  <div className="flex items-center gap-2 text-xs text-emerald-200 bg-emerald-500/20 border border-emerald-400/40 rounded-xl px-3 py-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                    <span>{auctionEditSavedMsg}</span>
                  </div>
                )}

                {/* Inline Editor strictly for Cán bộ VIB */}
                {canEditAuctionSchedule && isEditingAuction && onSaveLiquidationUpdate && (
                  <form
                    onSubmit={handleSaveVibAuctionEdit}
                    className="bg-slate-950/95 border border-amber-400/50 rounded-xl p-4 space-y-3 animate-in fade-in"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                        <Landmark className="w-4 h-4" />
                        <span>Cán bộ VIB — Sửa tin, nhập ngày đấu giá & hạn cuối mua hồ sơ</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsEditingAuction(false)}
                        className="text-slate-400 hover:text-white p-1 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {auctionEditError && (
                      <div className="text-xs text-rose-200 bg-rose-950/80 border border-rose-500/50 rounded-lg px-3 py-2 font-semibold">
                        {auctionEditError}
                      </div>
                    )}

                    {/* Listing Title & Starting Price */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold text-slate-400 mb-1">
                          Tiêu đề tin thanh lý
                        </label>
                        <input
                          type="text"
                          required
                          value={editListingTitle}
                          onChange={(e) => setEditListingTitle(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/15 text-white text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1">
                          Giá khởi điểm ({property.priceUnit})
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          required
                          value={editListingPrice}
                          onChange={(e) => setEditListingPrice(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/15 text-amber-300 text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                        />
                      </div>
                    </div>

                    {/* Status + Auction Date + Auction Time */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1">
                          Trạng thái lịch đấu giá
                        </label>
                        <select
                          value={editAuctionStatus}
                          onChange={(e) => setEditAuctionStatus(e.target.value as 'scheduled' | 'pending')}
                          className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-white/15 text-white text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                        >
                          <option value="scheduled">Đã có lịch đấu giá</option>
                          <option value="pending">Đang chờ công bố lịch mới</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-amber-300 mb-1">
                          Ngày đấu giá *
                        </label>
                        <input
                          type="date"
                          value={editAuctionDate}
                          disabled={editAuctionStatus === 'pending'}
                          onChange={(e) => {
                            const nextDate = e.target.value;
                            setEditAuctionDate(nextDate);
                            if (nextDate && (!editDossierDeadline || editDossierDeadline > nextDate)) {
                              setEditDossierDeadline(shiftIsoDate(nextDate, -2));
                            }
                          }}
                          required={editAuctionStatus === 'scheduled'}
                          className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-amber-400/40 text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-400 disabled:opacity-50"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1">
                          Giờ mở phiên
                        </label>
                        <input
                          type="time"
                          value={editAuctionTime}
                          disabled={editAuctionStatus === 'pending'}
                          onChange={(e) => setEditAuctionTime(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-white/15 text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-400 disabled:opacity-50"
                        />
                      </div>
                    </div>

                    {/* Hạn cuối mua hồ sơ + Giờ chốt */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-bold text-indigo-300 mb-1">
                          Hạn cuối mua hồ sơ đấu giá *
                        </label>
                        <input
                          type="date"
                          value={editDossierDeadline}
                          disabled={editAuctionStatus === 'pending'}
                          max={editAuctionDate || undefined}
                          onChange={(e) => setEditDossierDeadline(e.target.value)}
                          required={editAuctionStatus === 'scheduled'}
                          className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-indigo-400/50 text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-400 disabled:opacity-50"
                        />
                        {editAuctionStatus === 'scheduled' && (
                          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                            <span className="text-[10px] text-slate-400">Chọn nhanh:</span>
                            <button
                              type="button"
                              onClick={() => {
                                const d = addDaysIso(3);
                                setEditAuctionDate(d);
                                setEditDossierDeadline(shiftIsoDate(d, -2));
                              }}
                              className="px-2 py-0.5 rounded bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 text-[10px] font-bold border border-amber-400/30 cursor-pointer"
                            >
                              Đấu giá cách 3 ngày
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const d = addDaysIso(2);
                                setEditAuctionDate(d);
                                setEditDossierDeadline(shiftIsoDate(d, -1));
                              }}
                              className="px-2 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/35 text-rose-200 text-[10px] font-bold border border-rose-400/30 cursor-pointer"
                            >
                              Đấu giá còn 2 ngày
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditDossierDeadline(shiftIsoDate(editAuctionDate, -2))}
                              className="px-2 py-0.5 rounded bg-indigo-500/20 hover:bg-indigo-500/35 text-indigo-200 text-[10px] font-bold border border-indigo-400/30 cursor-pointer"
                            >
                              Hạn HS trước 2 ngày
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditDossierDeadline(addDaysIso(0))}
                              className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 text-[10px] font-bold cursor-pointer"
                            >
                              Hạn HS hôm nay
                            </button>
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-indigo-300 mb-1">
                          Giờ chốt mua hồ sơ
                        </label>
                        <input
                          type="time"
                          value={editDossierDeadlineTime}
                          disabled={editAuctionStatus === 'pending'}
                          onChange={(e) => setEditDossierDeadlineTime(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-indigo-400/50 text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-400 disabled:opacity-50"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1">
                          Địa điểm / Tổ chức đấu giá *
                        </label>
                        <input
                          type="text"
                          required
                          value={editAuctionLocation}
                          onChange={(e) => setEditAuctionLocation(e.target.value)}
                          placeholder="Nhập địa chỉ hội trường / tổ chức đấu giá..."
                          className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/15 text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 mb-1">
                          Hạn nộp tiền đặt trước / Ký quỹ (tùy chọn)
                        </label>
                        <input
                          type="text"
                          value={editDepositDeadline}
                          onChange={(e) => setEditDepositDeadline(e.target.value)}
                          placeholder="Để trống để tự động tính trước 1 ngày đấu giá"
                          className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/15 text-white text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                        />
                      </div>
                    </div>

                    {/* Sync to Customers Checkbox */}
                    <label className="flex items-start gap-2.5 cursor-pointer bg-emerald-500/10 border border-emerald-400/30 rounded-lg p-2.5 text-[11px]">
                      <input
                        type="checkbox"
                        checked={editSyncNotify}
                        onChange={(e) => setEditSyncNotify(e.target.checked)}
                        className="mt-0.5 w-3.5 h-3.5 accent-emerald-400 cursor-pointer"
                      />
                      <span className="text-emerald-100 leading-relaxed">
                        <strong className="text-emerald-300">
                          Đồng bộ gửi thông báo tới khách hàng ({followerCount} người đang theo dõi)
                        </strong>{' '}
                        — Tự động gửi thông báo ngày đấu giá & hạn cuối mua hồ sơ mới, đồng thời đồng bộ lịch nhắc tự động.
                      </span>
                    </label>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsEditingAuction(false)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Lưu tin & Đồng bộ thông báo</span>
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="bg-indigo-500/15 rounded-xl p-2.5 border border-indigo-400/35">
                    <div className="text-[10px] text-indigo-200 flex items-center justify-between gap-1">
                      <span>Hạn cuối mua hồ sơ</span>
                      {daysToDossier !== null && daysToDossier >= 0 && daysToDossier <= 2 && (
                        <span className="px-1.5 py-0.5 rounded bg-indigo-500 text-white text-[9px] font-black">
                          {daysToDossier === 0 ? 'Hôm nay' : `Còn ${daysToDossier} ngày`}
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-white mt-0.5 leading-snug">
                      {auctionSchedule.status === 'scheduled' && auctionSchedule.dossierPurchaseDeadline
                        ? `${auctionSchedule.dossierPurchaseDeadlineTime || '17:00'} • Ngày ${formatAuctionDateVN(auctionSchedule.dossierPurchaseDeadline)}`
                        : 'Cập nhật ngay khi công bố lịch mới'}
                    </div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-2.5 border border-white/10">
                    <div className="text-[10px] text-slate-400">Địa điểm / Tổ chức đấu giá</div>
                    <div className="font-semibold text-slate-100 mt-0.5 leading-snug">
                      {auctionSchedule.auctionLocation || 'Trung tâm Thanh lý Tài sản Ngân hàng VIB'}
                    </div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-2.5 border border-white/10">
                    <div className="text-[10px] text-slate-400">Hạn nộp tiền đặt trước / Ký quỹ</div>
                    <div className="font-semibold text-amber-300 mt-0.5 leading-snug">
                      {auctionSchedule.depositDeadline || 'Cập nhật ngay khi công bố lịch mới'}
                    </div>
                  </div>
                </div>

                {/* 4 Reminder Rules Status */}
                <div className="bg-slate-950/60 rounded-xl p-3 border border-white/10 space-y-2">
                  <div className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-rose-400" />
                    <span>Chế độ đồng bộ nhắc lịch tự động cho khách hàng theo dõi:</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
                    <div className={`rounded-lg px-2.5 py-2 border ${
                      isWatchingAuction
                        ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}>
                      <div className="font-bold">1. Khi có lịch mới</div>
                      <div className="text-[10px] opacity-85 mt-0.5">
                        {isWatchingAuction ? '✓ Đồng bộ báo ngay khi cập nhật' : 'Bật theo dõi để nhận báo ngay'}
                      </div>
                    </div>
                    <div className={`rounded-lg px-2.5 py-2 border ${
                      auctionSubscription?.remindedDossierDeadlineForDate &&
                      auctionSubscription.remindedDossierDeadlineForDate === auctionSchedule.dossierPurchaseDeadline
                        ? 'bg-indigo-500/25 border-indigo-400/50 text-indigo-200'
                        : isWatchingAuction
                        ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}>
                      <div className="font-bold">2. Hạn mua hồ sơ</div>
                      <div className="text-[10px] opacity-85 mt-0.5">
                        {auctionSubscription?.remindedDossierDeadlineForDate &&
                        auctionSubscription.remindedDossierDeadlineForDate === auctionSchedule.dossierPurchaseDeadline
                          ? '✓ Đã nhắc hạn cuối mua hồ sơ'
                          : isWatchingAuction
                          ? 'Nhắc trước 0–2 ngày chốt hồ sơ'
                          : 'Nhắc khi sắp hết hạn mua hồ sơ'}
                      </div>
                    </div>
                    <div className={`rounded-lg px-2.5 py-2 border ${
                      auctionSubscription?.reminded3DaysForDate && auctionSubscription.reminded3DaysForDate === auctionSchedule.auctionDate
                        ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                        : isWatchingAuction
                        ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}>
                      <div className="font-bold">3. Cách 3 ngày (1 lần)</div>
                      <div className="text-[10px] opacity-85 mt-0.5">
                        {auctionSubscription?.reminded3DaysForDate && auctionSubscription.reminded3DaysForDate === auctionSchedule.auctionDate
                          ? '✓ Đã gửi nhắc lịch mốc 3 ngày'
                          : isWatchingAuction
                          ? 'Chờ nhắc 1 lần khi cách 3 ngày'
                          : 'Nhắc 1 lần trước 3 ngày'}
                      </div>
                    </div>
                    <div className={`rounded-lg px-2.5 py-2 border ${
                      auctionSubscription?.reminded2DaysForDate && auctionSubscription.reminded2DaysForDate === auctionSchedule.auctionDate
                        ? 'bg-rose-500/25 border-rose-400/50 text-rose-200'
                        : isWatchingAuction
                        ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200'
                        : 'bg-white/5 border-white/10 text-slate-300'
                    }`}>
                      <div className="font-bold">4. Còn 2 ngày (1 lần)</div>
                      <div className="text-[10px] opacity-85 mt-0.5">
                        {auctionSubscription?.reminded2DaysForDate && auctionSubscription.reminded2DaysForDate === auctionSchedule.auctionDate
                          ? '✓ Đã gửi nhắc lịch mốc 2 ngày'
                          : isWatchingAuction
                          ? 'Chờ nhắc 1 lần khi còn 2 ngày'
                          : 'Nhắc 1 lần khi còn 2 ngày'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Permission & Update Metadata Footer */}
                {(canEditAuctionSchedule || auctionSchedule.updatedBy) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[10px] text-slate-400 border-t border-white/10">
                    {canEditAuctionSchedule && (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>
                          Bạn đang đăng nhập cấp level Cán bộ VIB — Có quyền sửa tin, nhập ngày đấu giá, hạn cuối mua hồ sơ & đồng bộ thông báo.
                        </span>
                      </span>
                    )}
                    {auctionSchedule.updatedBy && (
                      <span className="text-emerald-300 font-semibold ml-auto">
                        Cập nhật: {auctionSchedule.updatedBy} ({auctionSchedule.updatedAt})
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Key Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
                <Maximize className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-medium">Diện tích</div>
                <div className="text-base font-bold text-slate-900">{property.area} m²</div>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-blue-100 text-blue-600">
                <Bed className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-medium">Phòng ngủ</div>
                <div className="text-base font-bold text-slate-900">{property.bedrooms} PN</div>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-cyan-100 text-cyan-600">
                <Bath className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-medium">Phòng tắm</div>
                <div className="text-base font-bold text-slate-900">{property.bathrooms} WC</div>
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-600">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-medium">Hướng nhà</div>
                <div className="text-base font-bold text-slate-900">{property.orientation}</div>
              </div>
            </div>
          </div>

          {/* AI Valuation Insight Card */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-5 rounded-2xl border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-orange-500/20 text-orange-400 shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white">Định Giá AI ARV</h4>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                    Khuyên Mua
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  Giá thị trường bình quân khu vực: <b>{property.aiValuation.marketPrice} {property.priceUnit}</b>.
                  Căn hộ này đang có mức giá 
                  <span className="text-emerald-400 font-bold"> tốt hơn {Math.abs(property.aiValuation.deviationPercent)}% </span> 
                  so với các giao dịch tương đồng.
                </p>
              </div>
            </div>

            <button
              onClick={() => onOpenLoanCalcForProperty(property.price)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shrink-0 cursor-pointer shadow-md"
            >
              <Calculator className="w-4 h-4" />
              <span>Tính gói vay góp ngân hàng</span>
            </button>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900">Mô tả chi tiết</h3>
            <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
              {currentUser
                ? property.description
                : property.description.replace(/(?:\+84|0)(?:[\s.-]?\d){8,10}\b/g, (match) => {
                    const digits = match.replace(/\D/g, '');
                    const prefix = digits.slice(0, 4) || '0978';
                    return `${prefix} ••• ••• (Đăng nhập để xem SĐT)`;
                  })}
            </div>
            {isLiquidation && !currentUser && (
              <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 text-xs text-amber-900">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Số điện thoại liên hệ & tính năng nhận thông báo đấu giá yêu cầu đăng nhập tài khoản.</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onRequireLogin('để xem số điện thoại liên hệ & bật thông báo đấu giá tài sản thanh lý')
                  }
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer transition-colors shrink-0"
                >
                  Đăng nhập ngay
                </button>
              </div>
            )}
          </div>

          {/* Features List */}
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900">Tiện ích & Điểm nổi bật</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {property.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs font-medium text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Legal and Furniture Specs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className={`p-3.5 rounded-2xl border flex items-center gap-3 ${
              property.certificateVerification?.verified
                ? 'bg-emerald-50/70 border-emerald-200'
                : 'bg-slate-50 border-slate-100'
            }`}>
              {property.certificateVerification?.verified ? (
                <FileCheck2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <FileText className="w-5 h-5 text-slate-400 shrink-0" />
              )}
              <div>
                <span className="text-slate-500 block">Tình trạng pháp lý:</span>
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <span>{property.legal}</span>
                  {property.certificateVerification?.verified && (
                    <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold">
                      Sổ đã xác minh
                    </span>
                  )}
                </span>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-slate-400" />
              <div>
                <span className="text-slate-500 block">Tình trạng nội thất:</span>
                <span className="font-bold text-slate-900">{property.furnitureText}</span>
              </div>
            </div>
          </div>

          {/* Dedicated Verified Certificate Card ("Đã xác minh sổ") */}
          {property.certificateVerification?.verified && (
            <div
              id="verified-certificate-full-panel"
              className="bg-gradient-to-br from-emerald-50 via-teal-50/60 to-white border-2 border-emerald-300 rounded-2xl p-4 sm:p-5 shadow-sm scroll-mt-20"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Stamp className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-black text-emerald-950 flex flex-wrap items-center gap-2">
                      <span>Đã xác minh sổ</span>
                      <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-600 text-white px-2.5 py-0.5 rounded-full font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Hợp lệ • Đạt chuẩn ARV</span>
                      </span>
                    </h4>
                    <p className="text-xs text-emerald-700 font-medium mt-0.5">
                      Giấy chứng nhận quyền sử dụng đất / quyền sở hữu tài sản đã được đối soát xác minh. Thông tin chi tiết sổ được bảo mật.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Fallback Certificate Summary when property has no verifiedCertificateVerification yet */}
          {!property.certificateVerification?.verified && showFallbackCertPanel && (
            <div
              id="liquidation-certificate-fallback"
              className="bg-gradient-to-br from-rose-50 via-white to-amber-50/40 border-2 border-rose-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm scroll-mt-20 animate-in fade-in"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-rose-200">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-rose-600 shrink-0" />
                  <div>
                    <h4 className="text-sm font-black text-rose-950">
                      Thông Tin Giấy Chứng Nhận (Hồ Sơ Tài Sản Thanh Lý)
                    </h4>
                    <p className="text-[11px] text-rose-700">
                      Hồ sơ pháp lý gốc do {property.sourceBank || 'Ngân hàng VIB'} lưu giữ & bàn giao khi sang tên
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFallbackCertPanel(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-rose-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="bg-white p-3 rounded-xl border border-rose-100">
                  <div className="text-[10px] text-slate-500 font-semibold">Loại giấy tờ pháp lý</div>
                  <div className="font-bold text-slate-900 mt-0.5">{property.legal}</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-rose-100">
                  <div className="text-[10px] text-slate-500 font-semibold">Đơn vị lưu giữ sổ gốc</div>
                  <div className="font-bold text-slate-900 mt-0.5">{property.sourceBank || 'Ngân hàng TMCP Quốc Tế VIB'}</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-rose-100 sm:col-span-2">
                  <div className="text-[10px] text-slate-500 font-semibold">Địa chỉ thửa đất / tài sản</div>
                  <div className="font-bold text-slate-900 mt-0.5">{property.address}</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-rose-100">
                  <div className="text-[10px] text-slate-500 font-semibold">Diện tích ghi nhận</div>
                  <div className="font-bold text-slate-900 mt-0.5">{property.area} m²</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-rose-100">
                  <div className="text-[10px] text-slate-500 font-semibold">Tình trạng giải chấp</div>
                  <div className="font-bold text-emerald-700 mt-0.5">Hỗ trợ giải chấp & công chứng sang tên ngay</div>
                </div>
              </div>
            </div>
          )}

          {/* Seller / Agent Box & Schedule CTA (Gated by Auth & ARV Lead Forwarding) */}
          {(() => {
            const isPhoneRevealed = Boolean(currentUser) && revealedPhonePropertyIds.includes(property.id);
            const maskedPhone = property.seller.phone ? (property.seller.phone.slice(0, 4) + ' ••• •••') : '09xx ••• •••';

            const handleRequestPhone = (e?: React.MouseEvent) => {
              if (e) e.preventDefault();
              if (!currentUser) {
                onRequireLogin(
                  isLiquidation
                    ? 'để xem số điện thoại liên hệ tài sản thanh lý'
                    : 'để xem số điện thoại chính chủ/môi giới và được bảo vệ quyền lợi giao dịch'
                );
                return;
              }
              onPhoneRevealed(property, currentUser);
            };

            return (
              <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <img
                      src={property.seller.avatar}
                      alt={property.seller.name}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-orange-500"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-base text-white">{property.seller.name}</h4>
                        <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 text-[10px] font-bold">
                          {property.seller.role}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        Đánh giá: ★ {property.seller.rating} ({property.seller.reviewCount} giao dịch thành công)
                      </div>

                      {/* Phone Reveal Area */}
                      <div className="flex items-center gap-2 mt-2">
                        {isPhoneRevealed ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs sm:text-sm font-mono font-black text-orange-400 bg-orange-950/70 px-2.5 py-1 rounded-lg border border-orange-500/40">
                              Hotline: {property.seller.phone}
                            </span>
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              <span>Đã mở khóa</span>
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-slate-300 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
                              Hotline: {maskedPhone}
                            </span>
                            <button
                              type="button"
                              onClick={handleRequestPhone}
                              className="px-3 py-1 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-orange-600/30 transition-all cursor-pointer animate-pulse"
                            >
                              {currentUser ? (
                                <>
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Bấm xem SĐT</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Đăng nhập xem SĐT</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap gap-2 w-full sm:w-auto">
                    {/* Call Button */}
                    {isPhoneRevealed ? (
                      <a
                        href={`tel:${property.seller.phone.replace(/\s+/g, '')}`}
                        className="flex-1 sm:flex-none px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                      >
                        <PhoneCall className="w-4 h-4" />
                        <span>Gọi điện</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={handleRequestPhone}
                        className="flex-1 sm:flex-none px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer border border-slate-700"
                      >
                        <PhoneCall className="w-4 h-4 text-orange-400" />
                        <span>Xem SĐT để gọi</span>
                      </button>
                    )}

                    {/* Interactive Website Chat Button */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentUser) {
                          onRequireLogin('để nhắn tin đính danh trực tiếp với chủ bất động sản');
                          return;
                        }
                        if (onOpenChat) {
                          onOpenChat(property);
                        }
                      }}
                      className="flex-1 sm:flex-none px-4 py-3 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Nhắn tin trực tiếp</span>
                    </button>

                    {/* Zalo Button */}
                    <button
                      type="button"
                      onClick={() => {
                        if (!isPhoneRevealed) {
                          handleRequestPhone();
                        } else {
                          alert(`Đã kết nối với Zalo của ${property.seller.name} (${property.seller.phone})`);
                        }
                      }}
                      className="flex-1 sm:flex-none px-4 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>{isPhoneRevealed ? 'Chat Zalo' : 'Xem SĐT để chat'}</span>
                    </button>

                    {/* Schedule Viewing */}
                    <button
                      type="button"
                      onClick={() => onScheduleViewing(property)}
                      className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-orange-600/30 transition-all cursor-pointer"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Đặt lịch xem nhà thật</span>
                    </button>
                  </div>
                </div>

                {/* Privacy & CRM Forwarding Notice Banner */}
                {isPhoneRevealed ? (
                  <div className="text-[11px] text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-3 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      Đã mở khóa số điện thoại chính chủ! Thông tin người quan tâm (<strong>{currentUser?.name}</strong> - <strong>{currentUser?.phone}</strong>) đã được chuyển tiếp an toàn đến mục Quản lý tài sản của chủ tin đăng theo tiêu chuẩn ARV CRM.
                    </span>
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 bg-slate-800/60 rounded-xl p-2.5 flex items-center gap-2 border border-slate-700/50">
                    <Lock className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                    <span>
                      Để chống tin rác và bảo vệ thông tin cá nhân, vui lòng đăng nhập để mở khóa số điện thoại. Số điện thoại của bạn sẽ được chuyển tiếp lại cho chủ nhà để phục vụ hỗ trợ tư vấn.
                    </span>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Related Real Estate Directory (8 Categories per Listing Post) */}
          <PropertyRelatedDirectory
            property={property}
            onNavigate={(action) => {
              onClose();
              onDirectoryNavigate?.(action);
            }}
          />
        </div>
      </div>

      {/* Sticky Mobile Bottom CTA Bar (Thumb-Zone Quick Contact & Schedule) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3.5 py-2.5 pb-safe shadow-[0_-6px_24px_rgba(15,23,42,0.1)]">
        <div className="flex items-center gap-2 max-w-xl mx-auto">
          <div className="min-w-0 pr-1">
            <div className="text-[10px] font-semibold text-slate-500 leading-none">Giá bán</div>
            <div className="text-sm font-black text-orange-600 tabular-nums whitespace-nowrap mt-0.5">
              {property.price} {property.priceUnit}
            </div>
          </div>

          {isMobilePhoneRevealed ? (
            <a
              href={`tel:${property.seller.phone.replace(/\s+/g, '')}`}
              className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-emerald-600 active:scale-[0.98] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span className="truncate">{property.seller.phone}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={handleMobilePhoneAction}
              className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-slate-900 active:scale-[0.98] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>Xem SĐT</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onScheduleViewing(property)}
            className="flex-1 min-h-[44px] px-3 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 active:scale-[0.98] text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-orange-600/25 cursor-pointer whitespace-nowrap"
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span>Đặt lịch xem</span>
          </button>
        </div>
      </div>
    </article>
  );
};

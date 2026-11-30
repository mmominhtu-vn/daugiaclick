import React from 'react';
import { 
  ShieldCheck, 
  MapPin, 
  Maximize, 
  Bed, 
  Bath, 
  Compass, 
  FileText, 
  Heart, 
  Layers, 
  TrendingDown, 
  PhoneCall, 
  Calendar,
  Sparkles,
  CheckCircle,
  ExternalLink,
  FileCheck2,
  Share2,
  Check,
  Tag,
  Landmark,
  Bell,
  BellRing,
  Gavel,
  Edit3,
  ChevronLeft,
  ChevronRight,
  Images
} from 'lucide-react';
import { Property } from '../types';
import { buildPropertyShareUrl, copyShareUrl } from '../utils/shareLink';
import {
  formatAuctionDateVN,
  getDefaultAuctionScheduleForProperty,
  getDaysUntilAuction,
  isLiquidationProperty,
} from '../utils/auctionReminder';

interface PropertyCardProps {
  property: Property;
  isFavorite: boolean;
  isCompared: boolean;
  isWatchingAuction?: boolean;
  isZaloRegistered?: boolean;
  canEditLiquidation?: boolean;
  onToggleFavorite: (propertyId: string) => void;
  onToggleCompare: (property: Property) => void;
  onToggleWatchAuction?: (property: Property) => void;
  onOpenZaloReminder?: (property: Property) => void;
  onEditLiquidation?: (property: Property) => void;
  onSelectProperty: (property: Property) => void;
  onScheduleViewing: (property: Property) => void;
  onShareProperty?: (property: Property, url: string) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  isFavorite,
  isCompared,
  isWatchingAuction = false,
  isZaloRegistered = false,
  canEditLiquidation = false,
  onToggleFavorite,
  onToggleCompare,
  onToggleWatchAuction,
  onOpenZaloReminder,
  onEditLiquidation,
  onSelectProperty,
  onScheduleViewing,
  onShareProperty,
}) => {
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [cardImgIdx, setCardImgIdx] = React.useState(0);
  const imageList = property.images && property.images.length > 0
    ? property.images
    : ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'];
  const safeImgIdx = cardImgIdx < imageList.length ? cardImgIdx : 0;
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

  const handleCopyPropertyLink = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = buildPropertyShareUrl(property.id, property.purpose);
    await copyShareUrl(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
    onShareProperty?.(property, url);
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-orange-300 transition-all duration-300 flex flex-col h-full">
      {/* Image Header Container */}
      <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
        <img
          src={imageList[safeImgIdx]}
          alt={`${property.title} - Ảnh ${safeImgIdx + 1}/${imageList.length}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 cursor-pointer"
          onClick={() => onSelectProperty(property)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

        {imageList.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Ảnh trước"
              onClick={(e) => {
                e.stopPropagation();
                setCardImgIdx((prev) => (prev === 0 ? imageList.length - 1 : prev - 1));
              }}
              title="Ảnh trước"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full bg-black/55 hover:bg-black/80 active:scale-95 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Ảnh tiếp theo"
              onClick={(e) => {
                e.stopPropagation();
                setCardImgIdx((prev) => (prev === imageList.length - 1 ? 0 : prev + 1));
              }}
              title="Ảnh tiếp theo"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full bg-black/55 hover:bg-black/80 active:scale-95 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
          {property.verifiedARV && (
            <div className="inline-flex items-center gap-1 bg-emerald-600/95 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>ARV Thật 100%</span>
            </div>
          )}

          {property.arvScore && (
            <div className="bg-slate-900/80 backdrop-blur-md text-amber-400 text-[11px] font-extrabold px-2 py-1 rounded-lg border border-amber-400/30">
              ARV {property.arvScore}/100
            </div>
          )}

          {property.certificateVerification?.verified && (
            <div
              className="inline-flex items-center gap-1 bg-teal-600/95 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-sm border border-teal-300/40"
              title={`${property.certificateVerification.certificateType} • Số: ${property.certificateVerification.certificateNumber}`}
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              <span>Sổ đã xác minh</span>
            </div>
          )}

          {property.tags && property.tags.map((tag) => (
            <div
              key={tag}
              className={`inline-flex items-center gap-1 backdrop-blur-md text-white text-[11px] font-black px-2.5 py-1 rounded-lg shadow-sm border ${
                tag.toLowerCase() === 'thanh lý'
                  ? 'bg-rose-600/95 border-rose-300/50'
                  : 'bg-indigo-600/95 border-indigo-300/40'
              }`}
            >
              {tag.toLowerCase() === 'thanh lý' ? (
                <Tag className="w-3 h-3" />
              ) : (
                <Landmark className="w-3 h-3" />
              )}
              <span>{tag}</span>
            </div>
          ))}
        </div>

        {/* Top Right Quick Action Buttons */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <button
            type="button"
            onClick={handleCopyPropertyLink}
            title="Chia sẻ link riêng của bài đăng này"
            className={`p-2 rounded-xl backdrop-blur-md transition-all cursor-pointer ${
              copiedLink
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-black/40 hover:bg-black/60 text-white'
            }`}
          >
            {copiedLink ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(property);
            }}
            title={isCompared ? 'Bỏ so sánh' : 'Thêm vào so sánh'}
            className={`p-2 rounded-xl backdrop-blur-md transition-all cursor-pointer ${
              isCompared
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-black/40 hover:bg-black/60 text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(property.id);
            }}
            title={isFavorite ? 'Bỏ lưu tin' : 'Lưu tin yêu thích'}
            className={`p-2 rounded-xl backdrop-blur-md transition-all cursor-pointer ${
              isFavorite
                ? 'bg-rose-600 text-white shadow-md'
                : 'bg-black/40 hover:bg-black/60 text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* AI Valuation Tag Bottom Left Overlay */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs z-10">
          {property.aiValuation && (
            <div className="inline-flex items-center gap-1 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md text-[11px] font-medium border border-white/10">
              <Sparkles className="w-3 h-3 text-amber-400" />
              {property.aiValuation.deviationPercent < 0 ? (
                <span className="text-emerald-300 font-semibold">
                  AI: Tốt hơn {Math.abs(property.aiValuation.deviationPercent)}% thị trường
                </span>
              ) : (
                <span className="text-slate-200">AI: Định giá chuẩn sàn</span>
              )}
            </div>
          )}

          <div className="flex items-center gap-1.5">
            {imageList.length > 1 && (
              <span className="inline-flex items-center gap-1 bg-black/65 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md border border-white/15">
                <Images className="w-3 h-3 text-amber-300" />
                <span>
                  {safeImgIdx + 1}/{imageList.length} ảnh
                </span>
              </span>
            )}
            <span className="text-[11px] text-white/85 font-medium">
              {property.createdAt}
            </span>
          </div>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        {/* Price & Unit Rate */}
        <div className="flex items-baseline justify-between mb-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-black text-orange-600 tracking-tight">
              {property.price > 0 ? `${property.price} ${property.priceUnit}` : 'Thương lượng'}
            </span>
            {property.price > 0 && property.pricePerM2 && (
              <span className="text-xs text-slate-500 font-medium">
                (~{property.pricePerM2} tr/m²)
              </span>
            )}
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
            {property.type === 'apartment' ? 'Căn hộ' : property.type === 'house' ? 'Nhà phố' : property.type === 'villa' ? 'Biệt thự' : property.type === 'land' ? 'Đất nền' : 'Mặt bằng'}
          </span>
        </div>

        {/* Title */}
        <h3 
          onClick={() => onSelectProperty(property)}
          className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-orange-600 transition-colors line-clamp-2 cursor-pointer mb-2.5 leading-snug"
        >
          {property.title}
        </h3>

        {/* Exact Address (ARV Core Promise) */}
        <div className="flex items-start gap-1.5 text-xs text-slate-600 mb-4 bg-slate-50 p-2 rounded-lg border border-slate-100">
          <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
          <span className="line-clamp-1 font-medium text-slate-700" title={property.address}>
            {property.address}
          </span>
        </div>

        {/* Core Specs Grid */}
        <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-slate-100 text-xs text-slate-600 mb-4">
          <div className="flex items-center gap-1.5">
            <Maximize className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-slate-800">{property.area} m²</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Bed className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-slate-800">{property.bedrooms} PN</span>
          </div>

          <div className="flex items-center gap-1.5" title={property.certificateVerification?.verified ? `Sổ đã xác minh: ${property.certificateVerification.certificateNumber}` : property.legal}>
            {property.certificateVerification?.verified ? (
              <FileCheck2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            ) : (
              <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            <span className={`font-semibold truncate ${property.certificateVerification?.verified ? 'text-emerald-700' : 'text-slate-800'}`}>
              {property.certificateVerification?.verified ? 'Sổ đã xác minh' : property.legal}
            </span>
          </div>
        </div>

        {/* Liquidation Auction Schedule, Dossier Deadline & Follow / Edit Buttons */}
        {isLiquidation && onToggleWatchAuction && (
          <div className="mb-3.5 rounded-xl bg-rose-50/90 border border-rose-200 p-2.5 space-y-2">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 font-bold text-rose-900">
                  <Gavel className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  {auctionSchedule?.status === 'scheduled' && auctionSchedule.auctionDate ? (
                    <span>
                      Đấu giá: <strong>{formatAuctionDateVN(auctionSchedule.auctionDate)}</strong>
                      {auctionSchedule.auctionTime ? ` (${auctionSchedule.auctionTime})` : ''}
                    </span>
                  ) : (
                    <span>Đang chờ lịch đấu giá mới</span>
                  )}
                </span>
                {daysLeft !== null && daysLeft >= 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-black shrink-0 ${
                      daysLeft <= 2
                        ? 'bg-red-600 text-white'
                        : daysLeft === 3
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {daysLeft === 0 ? 'Hôm nay' : `Còn ${daysLeft} ngày`}
                  </span>
                )}
              </div>

              {auctionSchedule?.status === 'scheduled' && auctionSchedule.dossierPurchaseDeadline && (
                <div className="flex items-center justify-between gap-2 text-[10px] bg-white/80 rounded-lg px-2 py-1 border border-rose-200/70">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                    <FileText className="w-3 h-3 text-indigo-600 shrink-0" />
                    <span>
                      Hạn mua hồ sơ:{' '}
                      <strong className="text-indigo-900">
                        {auctionSchedule.dossierPurchaseDeadlineTime || '17:00'} •{' '}
                        {formatAuctionDateVN(auctionSchedule.dossierPurchaseDeadline)}
                      </strong>
                    </span>
                  </span>
                  {daysToDossier !== null && daysToDossier >= 0 && daysToDossier <= 2 && (
                    <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[9px] font-black shrink-0">
                      {daysToDossier === 0 ? 'Hết hạn hôm nay' : `Còn ${daysToDossier} ngày`}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatchAuction(property);
                }}
                className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isWatchingAuction
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                    : 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                }`}
                title="Nhận thông báo khi có lịch mới, nhắc hạn mua hồ sơ, 1 lần khi cách 3 ngày và 1 lần khi còn 2 ngày"
              >
                {isWatchingAuction ? (
                  <>
                    <BellRing className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Đang theo dõi ✓</span>
                  </>
                ) : (
                  <>
                    <Bell className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Theo dõi</span>
                  </>
                )}
              </button>

              {onOpenZaloReminder && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenZaloReminder(property);
                  }}
                  className={`py-1.5 px-2.5 rounded-lg text-[11px] font-black flex items-center justify-center gap-1 transition-all cursor-pointer shrink-0 shadow-xs ${
                    isZaloRegistered
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-[#0068FF] hover:bg-blue-700 text-white'
                  }`}
                  title="Đăng ký nhận tin nhắn Zalo ZNS tự động nhắc lịch đấu giá"
                >
                  <span>{isZaloRegistered ? 'Zalo ✓' : 'Nhắc Zalo'}</span>
                </button>
              )}

              {canEditLiquidation && onEditLiquidation && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditLiquidation(property);
                  }}
                  title="Sửa tin thanh lý: nhập ngày đấu giá, hạn cuối mua hồ sơ & đồng bộ thông báo"
                  className="py-1.5 px-2.5 rounded-lg text-[11px] font-black flex items-center justify-center gap-1 transition-all cursor-pointer shrink-0 border bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-500/60 shadow-xs"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Sửa tin</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Seller Info Bar */}
        <div className="mt-auto pt-1 flex items-center justify-between border-t border-slate-100/60">
          <div className="flex items-center gap-2">
            <img
              src={property.seller.avatar}
              alt={property.seller.name}
              className="w-7 h-7 rounded-full object-cover border border-slate-200"
            />
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-slate-800 line-clamp-1">
                  {property.seller.name}
                </span>
                {property.seller.verified && (
                  <CheckCircle className="w-3 h-3 text-blue-500 fill-blue-50" />
                )}
              </div>
              <span className="text-[10px] text-slate-400">
                {property.seller.role} • ★ {property.seller.rating}
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectProperty(property)}
              className="text-[11px] font-bold text-slate-700 hover:text-orange-600 bg-slate-100 hover:bg-orange-50 px-2 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              title="Mở tin để xem số điện thoại chính chủ"
            >
              <PhoneCall className="w-3 h-3 text-orange-500" />
              <span>Xem SĐT</span>
            </button>

            <button
              type="button"
              onClick={() => onScheduleViewing(property)}
              className="text-[11px] font-bold text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Calendar className="w-3 h-3" />
              <span className="hidden sm:inline">Xem nhà</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

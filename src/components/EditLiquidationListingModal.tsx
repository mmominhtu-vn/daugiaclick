import React, { useState, useEffect } from 'react';
import {
  X,
  Edit3,
  Landmark,
  CalendarClock,
  FileText,
  BellRing,
  Save,
  MapPin,
  Users,
  CheckCircle2,
  AlertCircle,
  Gavel,
} from 'lucide-react';
import { LiquidationListingUpdatePayload, Property } from '../types';
import {
  addDaysIso,
  formatAuctionDateVN,
  getDefaultAuctionScheduleForProperty,
  shiftIsoDate,
} from '../utils/auctionReminder';

interface EditLiquidationListingModalProps {
  property: Property | null;
  followerCount: number;
  onClose: () => void;
  onSave: (payload: LiquidationListingUpdatePayload) => void;
}

export const EditLiquidationListingModal: React.FC<EditLiquidationListingModalProps> = ({
  property,
  followerCount,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'scheduled' | 'pending'>('scheduled');
  const [auctionDate, setAuctionDate] = useState(addDaysIso(3));
  const [auctionTime, setAuctionTime] = useState('09:00');
  const [dossierPurchaseDeadline, setDossierPurchaseDeadline] = useState(addDaysIso(1));
  const [dossierPurchaseDeadlineTime, setDossierPurchaseDeadlineTime] = useState('17:00');
  const [auctionLocation, setAuctionLocation] = useState('');
  const [depositDeadline, setDepositDeadline] = useState('');
  const [syncNotifyCustomers, setSyncNotifyCustomers] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!property) return;
    const sched = property.auctionSchedule || getDefaultAuctionScheduleForProperty(property);
    const defaultAuctionDate = sched?.auctionDate || addDaysIso(3);
    const defaultDossierDate =
      sched?.dossierPurchaseDeadline || shiftIsoDate(defaultAuctionDate, -2);

    setTitle(property.title);
    setPrice(String(property.price));
    setAddress(property.address);
    setDescription(property.description);
    setStatus(sched?.status || 'scheduled');
    setAuctionDate(defaultAuctionDate);
    setAuctionTime(sched?.auctionTime || '09:00');
    setDossierPurchaseDeadline(defaultDossierDate);
    setDossierPurchaseDeadlineTime(sched?.dossierPurchaseDeadlineTime || '17:00');
    setAuctionLocation(
      sched?.auctionLocation || 'Trung tâm Dịch vụ Đấu giá Tài sản • Ngân hàng VIB'
    );
    setDepositDeadline(sched?.depositDeadline || '');
    setSyncNotifyCustomers(true);
    setValidationError(null);
  }, [property]);

  if (!property) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!title.trim()) {
      setValidationError('Vui lòng nhập tiêu đề tài sản thanh lý.');
      return;
    }

    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setValidationError('Giá khởi điểm phải là số lớn hơn 0.');
      return;
    }

    if (status === 'scheduled') {
      if (!auctionDate) {
        setValidationError('Vui lòng chọn ngày đấu giá.');
        return;
      }
      if (!dossierPurchaseDeadline) {
        setValidationError('Vui lòng chọn hạn cuối mua hồ sơ đấu giá.');
        return;
      }
      if (dossierPurchaseDeadline > auctionDate) {
        setValidationError('Hạn cuối mua hồ sơ phải trước hoặc bằng ngày đấu giá.');
        return;
      }
    }

    if (!auctionLocation.trim()) {
      setValidationError('Vui lòng nhập địa điểm / tổ chức đấu giá.');
      return;
    }

    onSave({
      propertyId: property.id,
      title: title.trim(),
      price: parsedPrice,
      address: address.trim(),
      description: description.trim(),
      status,
      auctionDate,
      auctionTime: auctionTime || '09:00',
      dossierPurchaseDeadline: status === 'scheduled' ? dossierPurchaseDeadline : undefined,
      dossierPurchaseDeadlineTime:
        status === 'scheduled' ? dossierPurchaseDeadlineTime || '17:00' : undefined,
      auctionLocation: auctionLocation.trim(),
      depositDeadline: depositDeadline.trim() || undefined,
      syncNotifyCustomers,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-slate-950 text-white px-5 sm:px-6 py-4 flex items-center justify-between gap-3 border-b border-rose-800/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center shrink-0">
              <Edit3 className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-black">
                  Sửa Tin Tài Sản Thanh Lý
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] font-black">
                  <Landmark className="w-3 h-3" />
                  <span>Cán bộ VIB</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Nhập ngày đấu giá, hạn cuối mua hồ sơ & đồng bộ thông báo tới khách hàng
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6 space-y-5 flex-1">
          {validationError && (
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Section 1: Auction Schedule & Dossier Purchase Deadline */}
          <div className="bg-gradient-to-br from-rose-50 via-amber-50/40 to-white rounded-2xl p-4 border-2 border-rose-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-rose-200/80">
              <div className="flex items-center gap-2">
                <Gavel className="w-4 h-4 text-rose-600" />
                <h3 className="text-xs sm:text-sm font-black text-rose-950">
                  Lịch Đấu Giá & Hạn Cuối Mua Hồ Sơ
                </h3>
              </div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'scheduled' | 'pending')}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-rose-300 text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-rose-500 cursor-pointer"
              >
                <option value="scheduled">Đã có lịch đấu giá</option>
                <option value="pending">Đang chờ công bố lịch mới</option>
              </select>
            </div>

            {/* Ngày đấu giá + Giờ mở phiên */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-black text-slate-700 mb-1">
                  Ngày đấu giá *
                </label>
                <input
                  type="date"
                  value={auctionDate}
                  disabled={status === 'pending'}
                  onChange={(e) => {
                    const nextDate = e.target.value;
                    setAuctionDate(nextDate);
                    if (nextDate && (!dossierPurchaseDeadline || dossierPurchaseDeadline > nextDate)) {
                      setDossierPurchaseDeadline(shiftIsoDate(nextDate, -2));
                    }
                  }}
                  required={status === 'scheduled'}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
                />
                {status === 'scheduled' && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const d = addDaysIso(3);
                        setAuctionDate(d);
                        setDossierPurchaseDeadline(shiftIsoDate(d, -2));
                      }}
                      className="px-2 py-0.5 rounded-md bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold border border-amber-300 cursor-pointer"
                    >
                      Cách 3 ngày
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const d = addDaysIso(2);
                        setAuctionDate(d);
                        setDossierPurchaseDeadline(shiftIsoDate(d, -1));
                      }}
                      className="px-2 py-0.5 rounded-md bg-rose-100 hover:bg-rose-200 text-rose-900 text-[10px] font-bold border border-rose-300 cursor-pointer"
                    >
                      Còn 2 ngày
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const d = addDaysIso(7);
                        setAuctionDate(d);
                        setDossierPurchaseDeadline(shiftIsoDate(d, -2));
                      }}
                      className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold border border-slate-300 cursor-pointer"
                    >
                      +7 ngày
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-black text-slate-700 mb-1">
                  Giờ mở phiên
                </label>
                <input
                  type="time"
                  value={auctionTime}
                  disabled={status === 'pending'}
                  onChange={(e) => setAuctionTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Hạn cuối mua hồ sơ + Giờ chốt */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-black text-rose-900 mb-1 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-rose-600" />
                  <span>Hạn cuối mua hồ sơ đấu giá *</span>
                </label>
                <input
                  type="date"
                  value={dossierPurchaseDeadline}
                  disabled={status === 'pending'}
                  max={auctionDate || undefined}
                  onChange={(e) => setDossierPurchaseDeadline(e.target.value)}
                  required={status === 'scheduled'}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-rose-300 text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
                />
                {status === 'scheduled' && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    <button
                      type="button"
                      onClick={() => setDossierPurchaseDeadline(shiftIsoDate(auctionDate, -2))}
                      className="px-2 py-0.5 rounded-md bg-indigo-100 hover:bg-indigo-200 text-indigo-900 text-[10px] font-bold border border-indigo-300 cursor-pointer"
                    >
                      Trước đấu giá 2 ngày
                    </button>
                    <button
                      type="button"
                      onClick={() => setDossierPurchaseDeadline(shiftIsoDate(auctionDate, -1))}
                      className="px-2 py-0.5 rounded-md bg-indigo-100 hover:bg-indigo-200 text-indigo-900 text-[10px] font-bold border border-indigo-300 cursor-pointer"
                    >
                      Trước đấu giá 1 ngày
                    </button>
                    <button
                      type="button"
                      onClick={() => setDossierPurchaseDeadline(addDaysIso(0))}
                      className="px-2 py-0.5 rounded-md bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-bold border border-amber-300 cursor-pointer"
                    >
                      Hôm nay
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-black text-rose-900 mb-1">
                  Giờ chốt hồ sơ
                </label>
                <input
                  type="time"
                  value={dossierPurchaseDeadlineTime}
                  disabled={status === 'pending'}
                  onChange={(e) => setDossierPurchaseDeadlineTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-rose-300 text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Địa điểm & Hạn ký quỹ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Địa điểm / Tổ chức đấu giá *
                </label>
                <input
                  type="text"
                  required
                  value={auctionLocation}
                  onChange={(e) => setAuctionLocation(e.target.value)}
                  placeholder="Nhập địa chỉ tổ chức đấu giá..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Hạn nộp tiền đặt trước / Ký quỹ
                </label>
                <input
                  type="text"
                  value={depositDeadline}
                  onChange={(e) => setDepositDeadline(e.target.value)}
                  placeholder="Để trống để tự động tính trước 1 ngày đấu giá"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Sync Notification Box */}
          <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BellRing className="w-4 h-4 text-amber-400 shrink-0" />
                <span className="text-xs font-black text-white">
                  Đồng bộ thông báo nhắc lịch tới khách hàng
                </span>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold">
                <Users className="w-3 h-3" />
                <span>{followerCount} khách hàng đang theo dõi</span>
              </span>
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer bg-white/5 hover:bg-white/10 rounded-xl p-3 border border-white/10 transition-colors">
              <input
                type="checkbox"
                checked={syncNotifyCustomers}
                onChange={(e) => setSyncNotifyCustomers(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-amber-400 cursor-pointer"
              />
              <div className="text-[11px] leading-relaxed">
                <div className="font-bold text-amber-200">
                  Tự động đồng bộ & gửi thông báo ngay khi lưu tin
                </div>
                <div className="text-slate-300 mt-0.5">
                  {status === 'scheduled' ? (
                    <>
                      Gửi thông báo lịch đấu giá{' '}
                      <strong className="text-white">
                        {auctionTime || '09:00'} ngày {formatAuctionDateVN(auctionDate)}
                      </strong>{' '}
                      và hạn cuối mua hồ sơ{' '}
                      <strong className="text-amber-300">
                        {dossierPurchaseDeadlineTime || '17:00'} ngày{' '}
                        {formatAuctionDateVN(dossierPurchaseDeadline)}
                      </strong>{' '}
                      tới toàn bộ khách hàng đang theo dõi, đồng thời kích hoạt nhắc tự động trước hạn mua hồ sơ (0–2 ngày) và trước đấu giá (3 ngày & 2 ngày).
                    </>
                  ) : (
                    'Lưu trạng thái Đang chờ công bố lịch mới. Khi bạn cập nhật ngày đấu giá mới, khách hàng sẽ nhận thông báo tự động.'
                  )}
                </div>
              </div>
            </label>
          </div>

          {/* Section 3: Listing Content Info */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center gap-2 text-xs font-black text-slate-800">
              <CalendarClock className="w-4 h-4 text-slate-500" />
              <span>Nội dung bài đăng thanh lý</span>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Tiêu đề tin thanh lý *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Giá khởi điểm ({property.priceUnit}) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold text-orange-700 focus:outline-hidden focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  <span>Địa chỉ tài sản</span>
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Mô tả chi tiết tài sản
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-rose-500"
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
            <div className="inline-flex items-center gap-1.5 text-[11px] text-emerald-700 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Cập nhật đồng bộ trên thẻ tin, chi tiết & hệ thống nhắc lịch</span>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-md shadow-rose-600/25"
              >
                <Save className="w-4 h-4" />
                <span>Lưu tin & Đồng bộ thông báo</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

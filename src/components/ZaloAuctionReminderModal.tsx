import React, { useEffect, useState } from 'react';
import {
  X,
  BellRing,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  FileText,
  Phone,
  User as UserIcon,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Download,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { Property, User } from '../types';
import {
  formatAuctionDateVN,
  getDefaultAuctionScheduleForProperty,
} from '../utils/auctionReminder';

export interface ZaloRegisteredReceipt {
  subscriptionId: string;
  propertyId: string;
  customerName: string;
  phoneMasked: string;
  manageToken: string;
  znsStatus: 'sent' | 'queued_no_config' | 'failed';
  znsDetail: string;
  znsMsgId?: string;
}

interface ZaloStatusResponse {
  znsConfigured: boolean;
  oaId: string;
  znsMode: 'production' | 'development';
}

interface ZaloAuctionReminderModalProps {
  isOpen: boolean;
  property: Property | null;
  currentUser: User | null;
  existingReceipt?: ZaloRegisteredReceipt | null;
  onClose: () => void;
  onRegistered: (receipt: ZaloRegisteredReceipt, property: Property) => void;
  onUnsubscribed: (propertyId: string) => void;
}

function buildIcsContent(property: Property, auctionDate: string, auctionTime: string, location: string): string {
  const [y, m, d] = auctionDate.split('-');
  const [hh, mm] = (auctionTime || '09:00').split(':');
  const startStamp = `${y}${m}${d}T${hh || '09'}${mm || '00'}00`;
  const endHour = String(Math.min(23, Number(hh || 9) + 2)).padStart(2, '0');
  const endStamp = `${y}${m}${d}T${endHour}${mm || '00'}00`;
  const safeTitle = `Phiên đấu giá: ${property.title}`.replace(/[\r\n,;]/g, ' ');
  const safeLoc = (location || 'Theo thông báo VIB').replace(/[\r\n,;]/g, ' ');
  const safeDesc = `Tài sản: ${property.title} | Giá khởi điểm: ${property.price} ${property.priceUnit} | Daugia.click`.replace(
    /[\r\n,;]/g,
    ' '
  );

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Daugia.click//Auction Reminder//VI',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:auction-${property.id}-${y}${m}${d}@daugia.click`,
    `DTSTART;TZID=Asia/Ho_Chi_Minh:${startStamp}`,
    `DTEND;TZID=Asia/Ho_Chi_Minh:${endStamp}`,
    `SUMMARY:${safeTitle}`,
    `LOCATION:${safeLoc}`,
    `DESCRIPTION:${safeDesc}`,
    'BEGIN:VALARM',
    'TRIGGER:-P2D',
    'ACTION:DISPLAY',
    'DESCRIPTION:Còn 2 ngày nữa đến phiên đấu giá tài sản!',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export const ZaloAuctionReminderModal: React.FC<ZaloAuctionReminderModalProps> = ({
  isOpen,
  property,
  currentUser,
  existingReceipt = null,
  onClose,
  onRegistered,
  onUnsubscribed,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [unsubscribing, setUnsubscribing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ZaloRegisteredReceipt | null>(existingReceipt);
  const [zaloStatus, setZaloStatus] = useState<ZaloStatusResponse | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setReceipt(existingReceipt || null);
    setCustomerName(currentUser?.name || '');
    setPhone(currentUser?.phone || '');

    fetch('/api/zalo-reminders/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setZaloStatus(data as ZaloStatusResponse);
      })
      .catch(() => {
        // Silent fallback if API unavailable
      });
  }, [isOpen, property?.id, currentUser?.name, currentUser?.phone, existingReceipt]);

  if (!isOpen || !property) return null;

  const schedule = property.auctionSchedule || getDefaultAuctionScheduleForProperty(property);
  const auctionDateText =
    schedule?.status === 'scheduled' && schedule.auctionDate
      ? `${schedule.auctionTime || '09:00'} ngày ${formatAuctionDateVN(schedule.auctionDate)}`
      : 'Đang chờ công bố lịch mới';
  const dossierText =
    schedule?.status === 'scheduled' && schedule.dossierPurchaseDeadline
      ? `${schedule.dossierPurchaseDeadlineTime || '17:00'} ngày ${formatAuctionDateVN(schedule.dossierPurchaseDeadline)}`
      : 'Cập nhật ngay khi mở bán hồ sơ';
  const locationText = schedule?.auctionLocation || 'Trung tâm Dịch vụ Đấu giá Tài sản • Ngân hàng VIB';
  const propertyCode = property.vibCode || property.id.toUpperCase();

  const validateVnPhone = (val: string) => {
    const cleaned = val.replace(/[\s\-().+]/g, '');
    return /^(0|84)(3|5|7|8|9)[0-9]{8}$/.test(cleaned);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (customerName.trim().length < 2) {
      setErrorMsg('Vui lòng nhập họ và tên của bạn.');
      return;
    }
    if (!validateVnPhone(phone)) {
      setErrorMsg('Số điện thoại Zalo không hợp lệ (VD: 0912 345 678).');
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch('/api/zalo-reminders/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          userEmail: currentUser?.email || '',
          propertyId: property.id,
          propertyCode,
          propertyTitle: property.title,
          auctionDate: schedule?.status === 'scheduled' ? schedule.auctionDate : undefined,
          auctionTime: schedule?.auctionTime || '09:00',
          dossierPurchaseDeadline:
            schedule?.status === 'scheduled' ? schedule.dossierPurchaseDeadline : undefined,
          dossierPurchaseDeadlineTime: schedule?.dossierPurchaseDeadlineTime || '17:00',
          auctionLocation: locationText,
          startingPriceText: `${property.price} ${property.priceUnit}`,
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        setErrorMsg(data.error || 'Không thể đăng ký nhắc lịch Zalo. Vui lòng thử lại.');
        return;
      }

      const nextReceipt: ZaloRegisteredReceipt = {
        subscriptionId: data.subscription.id,
        propertyId: property.id,
        customerName: data.subscription.customerName,
        phoneMasked: data.subscription.phoneMasked,
        manageToken: data.manageToken,
        znsStatus: data.znsDispatch?.status || 'queued_no_config',
        znsDetail: data.znsDispatch?.detail || 'Đã đăng ký lịch nhắc Zalo thành công.',
        znsMsgId: data.znsDispatch?.msgId,
      };

      setReceipt(nextReceipt);
      onRegistered(nextReceipt, property);
    } catch {
      setErrorMsg('Không thể kết nối tới máy chủ nhắc lịch Zalo. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnsubscribe = async () => {
    if (!receipt) return;
    setUnsubscribing(true);
    setErrorMsg(null);
    try {
      const resp = await fetch('/api/zalo-reminders/unsubscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriptionId: receipt.subscriptionId,
          manageToken: receipt.manageToken,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setErrorMsg(data.error || 'Không thể hủy đăng ký lúc này.');
        return;
      }
      setReceipt(null);
      onUnsubscribed(property.id);
    } catch {
      setErrorMsg('Lỗi kết nối khi hủy đăng ký.');
    } finally {
      setUnsubscribing(false);
    }
  };

  const handleDownloadIcs = () => {
    if (!schedule?.auctionDate) return;
    const ics = buildIcsContent(
      property,
      schedule.auctionDate,
      schedule.auctionTime || '09:00',
      locationText
    );
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lich-dau-gia-${property.id}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const safeOaLink =
    zaloStatus?.oaId && /^\d{5,30}$/.test(zaloStatus.oaId)
      ? `https://zalo.me/${zaloStatus.oaId}`
      : null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0068FF] to-blue-700 px-5 py-4 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 font-black text-base tracking-tight">
              Zalo
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black leading-tight">
                Đăng Ký Nhắc Lịch Đấu Giá Qua Zalo ZNS
              </h3>
              <p className="text-[11px] text-blue-100 mt-0.5 truncate">
                Gửi thẳng tin nhắn nhắc lịch từ Zalo OA chính thức của Daugia.click
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Property Auction Summary */}
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="inline-block px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-black uppercase mb-1">
                  Mã tài sản: {propertyCode}
                </span>
                <h4 className="text-xs sm:text-sm font-black text-slate-900 line-clamp-2">
                  {property.title}
                </h4>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[10px] text-slate-500">Giá khởi điểm</div>
                <div className="text-sm font-black text-rose-600">
                  {property.price} {property.priceUnit}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-[#0068FF] shrink-0" />
                <span>
                  Đấu giá: <strong className="text-slate-900">{auctionDateText}</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700">
                <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>
                  Hạn hồ sơ: <strong className="text-indigo-900">{dossierText}</strong>
                </span>
              </div>
              <div className="sm:col-span-2 flex items-start gap-1.5 text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span className="line-clamp-1">{locationText}</span>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {receipt ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-emerald-800 font-black text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Đăng ký nhắc lịch Zalo thành công!</span>
                </div>
                <p className="text-xs text-emerald-900 leading-relaxed">
                  Tài khoản Zalo gắn với số <strong>{receipt.phoneMasked}</strong> ({receipt.customerName}) đã được đưa vào lịch tự động nhắc các mốc quan trọng của tài sản này.
                </p>
                <div className="rounded-xl bg-white border border-emerald-200/80 px-3 py-2 text-[11px] text-slate-700 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-800">Trạng thái gửi tin xác nhận ZNS:</span>
                    <span
                      className={`px-2 py-0.5 rounded font-black text-[10px] ${
                        receipt.znsStatus === 'sent'
                          ? 'bg-emerald-100 text-emerald-800'
                          : receipt.znsStatus === 'queued_no_config'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {receipt.znsStatus === 'sent'
                        ? 'Đã gửi qua Zalo ZNS'
                        : receipt.znsStatus === 'queued_no_config'
                        ? 'Đã lưu lịch (Chờ kích hoạt OA)'
                        : 'Lỗi gửi ZNS'}
                    </span>
                  </div>
                  <p className="text-slate-600">{receipt.znsDetail}</p>
                  {receipt.znsMsgId && (
                    <p className="text-[10px] text-slate-500 font-mono">
                      Mã tin ZNS: {receipt.znsMsgId}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {schedule?.status === 'scheduled' && schedule.auctionDate && (
                  <button
                    type="button"
                    onClick={handleDownloadIcs}
                    className="py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Download className="w-4 h-4 text-amber-400" />
                    <span>Thêm vào Lịch điện thoại (.ics)</span>
                  </button>
                )}

                {safeOaLink ? (
                  <a
                    href={safeOaLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-3.5 rounded-xl bg-[#0068FF] hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Mở trang Zalo OA</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="py-2.5 px-3.5 rounded-xl bg-[#0068FF] hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Hoàn tất</span>
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-[11px] text-slate-500">
                  Không còn quan tâm tài sản này?
                </span>
                <button
                  type="button"
                  disabled={unsubscribing}
                  onClick={handleUnsubscribe}
                  className="text-xs font-bold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{unsubscribing ? 'Đang hủy...' : 'Hủy nhận nhắc Zalo'}</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Họ và tên khách hàng *
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      maxLength={60}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="VD: Nguyễn Minh Anh"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-[#0068FF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Số điện thoại Zalo nhận tin *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#0068FF] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      maxLength={20}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="VD: 0912 345 678"
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 font-semibold focus:outline-hidden focus:ring-2 focus:ring-[#0068FF]"
                    />
                  </div>
                </div>
              </div>

              {/* 4 Automatic ZNS Milestones */}
              <div className="rounded-2xl bg-blue-50/70 border border-blue-200/80 p-3.5 space-y-2">
                <div className="text-xs font-black text-blue-950 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#0068FF]" />
                  <span>Lịch tự động gửi tin nhắn Zalo ZNS (miễn phí cho khách):</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-blue-900">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>1. Xác nhận đăng ký ngay lập tức</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>2. Nhắc hạn cuối mua hồ sơ (0–2 ngày)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>3. Nhắc lịch trước ngày đấu giá 3 ngày</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>4. Nhắc khẩn trước 2 ngày & khi đổi lịch</span>
                  </div>
                </div>
              </div>

              {/* ZNS Message Preview */}
              <div className="rounded-2xl border border-slate-200 bg-slate-900 text-slate-100 p-3.5 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between text-[10px] text-blue-300 font-bold">
                  <span>XEM TRƯỚC MẪU TIN ZALO OA ZNS</span>
                  <span>DAUGIA.CLICK OA ✓</span>
                </div>
                <div className="text-slate-200 leading-relaxed">
                  Xin chào <strong>{customerName.trim() || 'Quý khách'}</strong>, lịch đấu giá tài sản{' '}
                  <strong>{propertyCode}</strong> dự kiến vào{' '}
                  <strong className="text-amber-300">{auctionDateText}</strong>. Hạn mua hồ sơ:{' '}
                  <strong className="text-indigo-300">{dossierText}</strong>.
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Số điện thoại chỉ dùng để gửi thông báo lịch đấu giá từ Zalo OA chính thức, không chia sẻ cho bên thứ ba.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-[#0068FF] hover:bg-blue-700 text-white text-xs sm:text-sm font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-600/25 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang kết nối Zalo ZNS...</span>
                    </>
                  ) : (
                    <>
                      <BellRing className="w-4 h-4" />
                      <span>Đăng ký nhận nhắc lịch Zalo</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  ShieldCheck, 
  MapPin, 
  User, 
  PhoneCall,
  Car
} from 'lucide-react';
import { Property } from '../types';

interface ScheduleModalProps {
  property: Property | null;
  onClose: () => void;
}

export const ScheduleModal: React.FC<ScheduleModalProps> = ({
  property,
  onClose,
}) => {
  if (!property) return null;

  const [date, setDate] = useState('2026-11-15');
  const [timeSlot, setTimeSlot] = useState('09:30');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [needShuttle, setNeedShuttle] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const timeSlots = ['08:30 - 10:00', '10:30 - 12:00', '14:00 - 15:30', '16:00 - 17:30', '18:00 - 19:30'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    setIsSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div 
        className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-orange-600" />
            <h3 className="text-base font-bold text-slate-900">
              Đặt Lịch Hẹn Xem Nhà Thật
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h4 className="text-xl font-black text-slate-900">
              Đặt Lịch Thành Công!
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
              Cảm ơn anh/chị <b>{name}</b>. Chuyên viên <b>{property.seller.name}</b> sẽ liên hệ xác nhận cuộc hẹn qua số <b>{phone}</b> trong 15 phút.
            </p>
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-left text-xs space-y-1">
              <div><b>Bất động sản:</b> {property.title}</div>
              <div><b>Thời gian hẹn:</b> {timeSlot} ngày {date}</div>
              <div><b>Địa chỉ:</b> {property.address}</div>
            </div>
            <button
              onClick={onClose}
              className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm rounded-xl cursor-pointer"
            >
              Hoàn tất
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
            {/* Property Summary */}
            <div className="flex gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <img
                src={property.images[0]}
                alt={property.title}
                className="w-16 h-16 rounded-xl object-cover shrink-0"
              />
              <div className="overflow-hidden">
                <span className="text-xs font-bold text-orange-600">
                  {property.price} {property.priceUnit}
                </span>
                <h5 className="font-bold text-slate-900 text-xs line-clamp-1">
                  {property.title}
                </h5>
                <div className="text-[11px] text-slate-500 truncate flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-orange-500 shrink-0" />
                  <span>{property.address}</span>
                </div>
              </div>
            </div>

            {/* Date Selection */}
            <div>
              <label className="block font-bold text-slate-700 mb-1">Chọn ngày xem nhà</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-800"
              />
            </div>

            {/* Time Slot Selection */}
            <div>
              <label className="block font-bold text-slate-700 mb-1.5">Khung giờ thuận tiện</label>
              <div className="grid grid-cols-2 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    className={`py-2 px-2.5 rounded-xl border font-semibold text-center cursor-pointer transition-all ${
                      timeSlot === slot
                        ? 'border-orange-500 bg-orange-50 text-orange-700 ring-1 ring-orange-500/20'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* User Info */}
            <div className="space-y-2 pt-1">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Họ và tên của bạn</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Nguyễn Văn An"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Số điện thoại nhận lịch</label>
                <input
                  type="tel"
                  required
                  placeholder="VD: 0912 345 678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            {/* Shuttle Option */}
            <label className="flex items-center gap-2 p-3 bg-amber-50/70 border border-amber-200 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={needShuttle}
                onChange={(e) => setNeedShuttle(e.target.checked)}
                className="accent-orange-600 rounded"
              />
              <div className="text-[11px] text-amber-900 font-medium">
                Cần xe ô tô ARV Partner đưa đón tận nơi (Miễn phí 100%)
              </div>
            </label>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-black text-xs rounded-xl shadow-lg shadow-orange-500/20 transition-all cursor-pointer"
            >
              Xác Nhận Đặt Lịch Xem Nhà
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

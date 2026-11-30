import React from 'react';
import { 
  X, 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  MapPin, 
  DollarSign, 
  FileText,
  Building
} from 'lucide-react';

interface ArvStandardModalProps {
  onClose: () => void;
}

export const ArvStandardModal: React.FC<ArvStandardModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div 
        className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black tracking-tight text-white">
                Hệ Trục Chuẩn Dữ Liệu Tại DAUGIA.CLICK
              </h3>
              <span className="text-xs text-orange-400 font-semibold">
                Accurate • Real • Verified (Chính xác – Thật – Xác thực)
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto max-h-[80vh] text-xs sm:text-sm">
          {/* Mission statement */}
          <div className="bg-orange-50 border border-orange-200 p-4 rounded-2xl text-orange-950 leading-relaxed">
            <span className="font-extrabold text-orange-800 block mb-1 text-sm">
              Sứ mệnh "Nhà Đất Tốt - Giá Tốt - Chính Sách Vay Tốt"
            </span>
            Thị trường bất động sản trực tuyến lâu nay tràn ngập tin ảo, giá mập mờ và giấu số nhà. 
            ARV ra đời như một nền tảng PropTech AI độc lập, ứng dụng công nghệ làm sạch dữ liệu để người mua và thuê không còn bị mất thời gian.
          </div>

          {/* Comparison Table */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 text-sm">
              So Sánh Nền Tảng ARV Với Trang Bất Động Sản Rao Vặt Truyền Thống
            </h4>

            <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs">
              <div className="grid grid-cols-12 bg-slate-100 p-3 font-bold text-slate-700">
                <div className="col-span-4">Tiêu chí</div>
                <div className="col-span-4 text-rose-700">Rao vặt kiểu cũ</div>
                <div className="col-span-4 text-emerald-700">Nền tảng ARV</div>
              </div>

              <div className="grid grid-cols-12 p-3 items-center">
                <div className="col-span-4 font-semibold text-slate-800">Số nhà & Vị trí</div>
                <div className="col-span-4 text-slate-500 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span>Giấu số nhà, vị trí ảo</span>
                </div>
                <div className="col-span-4 text-slate-900 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>100% Số nhà công khai</span>
                </div>
              </div>

              <div className="grid grid-cols-12 p-3 items-center bg-slate-50/50">
                <div className="col-span-4 font-semibold text-slate-800">Mức giá niêm yết</div>
                <div className="col-span-4 text-slate-500 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span>Giá ảo câu khách, chênh giá</span>
                </div>
                <div className="col-span-4 text-slate-900 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Giá chốt chính xác, AI thẩm định</span>
                </div>
              </div>

              <div className="grid grid-cols-12 p-3 items-center">
                <div className="col-span-4 font-semibold text-slate-800">Hình ảnh & Hiện trạng</div>
                <div className="col-span-4 text-slate-500 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span>Ảnh mạng, ảnh 3D sai thực tế</span>
                </div>
                <div className="col-span-4 text-slate-900 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Ảnh chụp thực tế tại chỗ</span>
                </div>
              </div>

              <div className="grid grid-cols-12 p-3 items-center bg-slate-50/50">
                <div className="col-span-4 font-semibold text-slate-800">Kiểm duyệt công nghệ</div>
                <div className="col-span-4 text-slate-500 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span>Ai nạp tiền cũng đăng được</span>
                </div>
                <div className="col-span-4 text-slate-900 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>AI đối soát 4 lớp liên tục</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Pillars of ARV */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-xl font-black text-orange-600">A</span>
              <div className="font-bold text-slate-900 text-xs mt-1">Accurate (Chính xác)</div>
              <p className="text-[11px] text-slate-500 mt-1">
                Tọa độ GPS, số nhà và quy hoạch pháp lý được đồng bộ trực tiếp.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-xl font-black text-orange-600">R</span>
              <div className="font-bold text-slate-900 text-xs mt-1">Real (Thật)</div>
              <p className="text-[11px] text-slate-500 mt-1">
                Nhà thật có người ở hoặc sẵn sàng bàn giao, giá giao dịch có cơ sở thực tế.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-xl font-black text-orange-600">V</span>
              <div className="font-bold text-slate-900 text-xs mt-1">Verified (Xác thực)</div>
              <p className="text-[11px] text-slate-500 mt-1">
                Được kiểm định bởi hệ thống AI và mạng lưới ARV Partner tại từng địa bàn.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Đã Hiểu & Tiếp Tục Trải Nghiệm ARV
          </button>
        </div>
      </div>
    </div>
  );
};

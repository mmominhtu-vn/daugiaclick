import React from 'react';
import { 
  Building2, 
  MapPin, 
  PhoneCall, 
  Mail, 
  ShieldCheck, 
  Sparkles, 
  ArrowUp,
  ExternalLink
} from 'lucide-react';

interface FooterProps {
  onOpenArvInfo: () => void;
  onOpenLoanCalc: () => void;
  onOpenAiTools: () => void;
  onSelectTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenArvInfo,
  onOpenLoanCalc,
  onOpenAiTools,
  onSelectTab,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 text-slate-300 pt-12 sm:pt-16 pb-24 lg:pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-md">
                <Building2 className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black text-white tracking-tight">
                  DAUGIA<span className="text-orange-500">.CLICK</span>
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  Nhà Đất Tốt - Giá Tốt - Chính Sách Vay Tốt
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Nền tảng công nghệ bất động sản (AI PropTech) tiên phong tại Việt Nam áp dụng hệ trục chuẩn dữ liệu ARV (Accurate – Real – Verified). 
              Loại bỏ hoàn toàn tin ảo, bảo vệ quyền lợi người mua và hỗ trợ môi giới chuyên nghiệp.
            </p>

            <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold bg-emerald-950/60 p-2.5 rounded-xl border border-emerald-900/60 max-w-sm">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Chứng nhận kiểm định dữ liệu ARV 2026</span>
            </div>
          </div>

          {/* Quick Links Column */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Khám Phá
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onSelectTab('sale')} className="hover:text-orange-400 transition-colors cursor-pointer">
                  Mua bán căn hộ chung cư
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('sale')} className="hover:text-orange-400 transition-colors cursor-pointer">
                  Mua bán nhà phố mặt tiền
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('rent')} className="hover:text-orange-400 transition-colors cursor-pointer">
                  Cho thuê căn hộ dịch vụ
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('projects')} className="hover:text-orange-400 transition-colors cursor-pointer">
                  Dự án đại đô thị 2026
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('map')} className="hover:text-orange-400 transition-colors cursor-pointer">
                  Bản đồ số tương tác
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('liquidation')} className="hover:text-rose-400 transition-colors cursor-pointer text-rose-400 font-bold">
                  Bất động sản Thanh lý VIB (Tag: Thanh lý)
                </button>
              </li>
              <li>
                <button onClick={() => onSelectTab('videos')} className="hover:text-orange-400 transition-colors cursor-pointer text-amber-300 font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                  <span>ARV Video (Shorts & 4K Tour)</span>
                </button>
              </li>
            </ul>
          </div>

          {/* AI Tools & Standards Column */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Công Nghệ & Dịch Vụ
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={onOpenAiTools} className="hover:text-orange-400 transition-colors flex items-center gap-1 cursor-pointer">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>AI Đăng tin 30 giây</span>
                </button>
              </li>
              <li>
                <button onClick={onOpenAiTools} className="hover:text-orange-400 transition-colors cursor-pointer">
                  AI Định giá nhà đất tự động
                </button>
              </li>
              <li>
                <button onClick={onOpenAiTools} className="hover:text-orange-400 transition-colors cursor-pointer">
                  AI Quét tin ảo & pháp lý
                </button>
              </li>
              <li>
                <button onClick={onOpenLoanCalc} className="hover:text-orange-400 transition-colors cursor-pointer">
                  Tính lãi vay mua nhà (Loan Factory)
                </button>
              </li>
              <li>
                <button onClick={onOpenArvInfo} className="hover:text-orange-400 transition-colors cursor-pointer">
                  Hệ trục chuẩn ARV là gì?
                </button>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Hỗ Trợ & Trụ Sở
            </h4>
            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                <span>Trụ sở chính: Tòa ARV Tower, Mai Chí Thọ, P. An Phú, TP. Thủ Đức, TP.HCM</span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                <span>Chi nhánh HN: Tầng 18 Keangnam Landmark 72, Nam Từ Liêm, Hà Nội</span>
              </div>
              <div className="flex items-center gap-2 text-orange-400 font-bold pt-1">
                <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                <span>Tổng đài 24/7: 1900 888 999</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>hotro@daugia.click</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © 2026 DAUGIA.CLICK. Tất cả các quyền được bảo lưu. Giấy phép MXH & TMĐT số 03168899/GP-BTTTT.
          </div>

          <div className="flex items-center gap-4">
            <span className="hover:text-slate-300 cursor-pointer">Điều khoản sử dụng</span>
            <span>•</span>
            <span className="hover:text-slate-300 cursor-pointer">Chính sách bảo mật ARV</span>
            <span>•</span>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1 font-semibold"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>Lên đầu trang</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

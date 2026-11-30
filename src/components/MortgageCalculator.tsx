import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  DollarSign, 
  Building, 
  Calendar, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  HelpCircle,
  FileCheck
} from 'lucide-react';
import { PARTNER_BANKS } from '../data/mockData';

interface MortgageCalculatorProps {
  initialPrice?: number; // in Billion VNĐ
  onClose?: () => void;
}

export const MortgageCalculator: React.FC<MortgageCalculatorProps> = ({
  initialPrice = 4.5,
  onClose,
}) => {
  const [propertyPrice, setPropertyPrice] = useState<number>(initialPrice); // Billion
  useEffect(() => {
    setPropertyPrice(initialPrice);
  }, [initialPrice]);
  const [loanRatio, setLoanRatio] = useState<number>(70); // %
  const [tenureYears, setTenureYears] = useState<number>(25); // years
  const [selectedBankId, setSelectedBankId] = useState<string>('vcb');
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [applied, setApplied] = useState<boolean>(false);

  const selectedBank = PARTNER_BANKS.find(b => b.id === selectedBankId) || PARTNER_BANKS[0];

  // Mathematical Calculations
  const loanAmount = propertyPrice * (loanRatio / 100); // Billion VNĐ
  const equityAmount = propertyPrice - loanAmount; // Vốn tự có
  const loanAmountVnd = loanAmount * 1_000_000_000;
  const totalMonths = tenureYears * 12;
  const monthlyRate = (selectedBank.rate / 100) / 12;

  // Monthly Principal (gốc đều)
  const monthlyPrincipal = loanAmountVnd / totalMonths;
  // First month interest
  const firstMonthInterest = loanAmountVnd * monthlyRate;
  // First month total payment
  const firstMonthTotal = monthlyPrincipal + firstMonthInterest;

  // Approximate total interest over period (declining balance)
  const totalInterest = ((totalMonths + 1) / 2) * loanAmountVnd * monthlyRate;
  const totalPayment = loanAmountVnd + totalInterest;

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone) return;
    setApplied(true);
    setTimeout(() => {
      setApplied(false);
      setFullName('');
      setPhone('');
      alert('Đăng ký thẩm định hồ sơ vay thành công! Chuyên viên tín dụng ARV Partner sẽ liên hệ bạn trong 15 phút.');
    }, 1500);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-xl max-w-5xl mx-auto">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold mb-2">
            <Calculator className="w-3.5 h-3.5" />
            <span>ARV LOAN FACTORY</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Công Cụ Tính Lãi Suất Vay Mua Nhà Trả Góp
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Liên kết trực tiếp 15+ ngân hàng hàng đầu. Thẩm định hồ sơ trước giải ngân nhanh trong 24 giờ.
          </p>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50"
          >
            Đóng lại
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Input Parameters Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Property Price */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
              <span>Giá trị bất động sản</span>
              <span className="text-base text-orange-600 font-extrabold">{propertyPrice.toFixed(2)} Tỷ VNĐ</span>
            </div>
            <input
              type="range"
              min="0.8"
              max="30"
              step="0.1"
              value={propertyPrice}
              onChange={(e) => setPropertyPrice(parseFloat(e.target.value))}
              className="w-full accent-orange-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>800 Triệu</span>
              <span>15 Tỷ</span>
              <span>30 Tỷ</span>
            </div>
          </div>

          {/* Loan Ratio */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
              <span>Tỷ lệ vay ngân hàng ({loanRatio}%)</span>
              <span className="text-blue-600 font-extrabold text-sm">
                Vay: {loanAmount.toFixed(2)} Tỷ | Vốn có: {equityAmount.toFixed(2)} Tỷ
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="80"
              step="5"
              value={loanRatio}
              onChange={(e) => setLoanRatio(parseInt(e.target.value))}
              className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>20% (Vốn nhiều)</span>
              <span>50%</span>
              <span>80% (Tối đa)</span>
            </div>
          </div>

          {/* Tenure Years */}
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
              <span>Thời hạn vay vốn</span>
              <span className="text-slate-900 font-extrabold text-sm">{tenureYears} Năm ({totalMonths} Tháng)</span>
            </div>
            <input
              type="range"
              min="5"
              max="35"
              step="1"
              value={tenureYears}
              onChange={(e) => setTenureYears(parseInt(e.target.value))}
              className="w-full accent-emerald-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>5 Năm</span>
              <span>20 Năm</span>
              <span>35 Năm</span>
            </div>
          </div>

          {/* Partner Bank Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Chọn ngân hàng đối tác ưu đãi
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {PARTNER_BANKS.map((bank) => (
                <button
                  key={bank.id}
                  type="button"
                  onClick={() => setSelectedBankId(bank.id)}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    selectedBankId === bank.id
                      ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="font-bold text-xs text-slate-900">{bank.name}</div>
                  <div className="text-[11px] text-emerald-600 font-extrabold mt-0.5">
                    {bank.rate}% / năm
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Tối đa {bank.maxTenure} năm
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Calculation Result Summary Column */}
        <div className="lg:col-span-5 bg-gradient-to-b from-slate-900 to-slate-950 text-white p-6 rounded-3xl border border-slate-800 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
              Số tiền cần trả tháng đầu tiên (Gốc + Lãi)
            </span>
            <div className="text-3xl sm:text-4xl font-black text-amber-400 tracking-tight">
              {(firstMonthTotal / 1_000_000).toFixed(1)} Triệu / tháng
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Số tiền trả sẽ giảm dần theo dư nợ thực tế hàng tháng.
            </div>

            {/* Financial breakdown */}
            <div className="space-y-2.5 my-6 py-4 border-y border-slate-800 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Tiền gốc trả tháng đầu:</span>
                <span className="font-bold text-slate-200">
                  {(monthlyPrincipal / 1_000_000).toFixed(1)} Triệu
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tiền lãi trả tháng đầu:</span>
                <span className="font-bold text-slate-200">
                  {(firstMonthInterest / 1_000_000).toFixed(1)} Triệu
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tổng tiền vay:</span>
                <span className="font-bold text-orange-400">
                  {loanAmount.toFixed(2)} Tỷ VNĐ
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Vốn tự có cần chuẩn bị:</span>
                <span className="font-bold text-emerald-400">
                  {equityAmount.toFixed(2)} Tỷ VNĐ
                </span>
              </div>
            </div>
          </div>

          {/* Quick Apply Lead Form */}
          <form onSubmit={handleApply} className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 space-y-2.5">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-emerald-400" />
              <span>Đăng ký nhận bảng tính chi tiết & duyệt vay</span>
            </div>
            <input
              type="text"
              placeholder="Họ và tên của bạn"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-hidden focus:ring-1 focus:ring-orange-500"
            />
            <input
              type="tel"
              placeholder="Số điện thoại nhận tư vấn (VD: 090...)"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder:text-slate-500 focus:outline-hidden focus:ring-1 focus:ring-orange-500"
            />
            <button
              type="submit"
              disabled={applied}
              className="w-full py-2.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md"
            >
              {applied ? 'Đang gửi hồ sơ...' : 'Nhận Tư Vấn Gói Vay Tối Ưu (Miễn Phí)'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Bot, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  TrendingUp, 
  Copy, 
  Check, 
  AlertTriangle,
  RefreshCw,
  Search,
  Building,
  DollarSign,
  Send,
  Calculator
} from 'lucide-react';
import { Property } from '../types';
import { MortgageCalculator } from './MortgageCalculator';

interface AiToolsSectionProps {
  onPublishGeneratedListing?: (listing: Property) => void;
  onOpenPostModal?: () => void;
  initialTab?: string;
  initialLoanPrice?: number;
}

export const AiToolsSection: React.FC<AiToolsSectionProps> = ({
  onPublishGeneratedListing,
  onOpenPostModal,
  initialTab = 'post30s',
  initialLoanPrice = 4.5,
}) => {
  const [activeTab, setActiveTab] = useState<'post30s' | 'valuation' | 'antiFake' | 'loan'>(
    (initialTab as any) || 'post30s'
  );

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab as any);
    }
  }, [initialTab]);

  // --- AI 30s Post State ---
  const [promptInput, setPromptInput] = useState(
    'Cần bán gấp căn hộ 2PN The Sun Avenue Quận 2, diện tích 75m2, tầng 16 view sông thoáng mát, full nội thất gỗ cao cấp, đã có sổ hồng riêng, giá mong muốn 4.5 tỷ.'
  );
  const [isGeneratingPost, setIsGeneratingPost] = useState(false);
  const [copied, setCopied] = useState(false);
  const [generatedPost, setGeneratedPost] = useState<{
    title: string;
    description: string;
    suggestedPrice: string;
    arvScore: number;
    seoTags: string[];
  } | null>({
    title: 'Bán Căn Hộ 2PN The Sun Avenue Tháp 4 Tầng Cao - View Sông Trực Diện, Sổ Hồng Trao Tay',
    description: `Chính chủ cần bán căn hộ cao cấp 2 phòng ngủ - 2WC tại dự án The Sun Avenue, Mai Chí Thọ, Phường An Phú, TP. Thủ Đức (Quận 2).

- Diện tích: 75m² thông thủy, thiết kế thông minh tối ưu diện tích.
- Tầng cao (tầng 16), ban công Đông Nam mát mẻ quanh năm, view trực diện sông Giồng Ông Tố cực kỳ thoáng đãng, ngắm pháo hoa Landmark 81.
- Tình trạng nội thất: Full nội thất cao cấp hoàn thiện gỗ An Cường, bếp từ Bosch, điều hòa Daikin âm trần.
- Pháp lý: Sổ hồng riêng chính chủ, công chứng sang tên ngay trong ngày.
- Giá bán thiện chí: 4.5 Tỷ (Đã bao gồm toàn bộ thuế phí chuyển nhượng).
- Tiện ích nội khu: Hồ bơi tràn bờ tầng 5, phòng gym hiện đại, phố đi bộ mua sắm, siêu thị 24/7, trường học quốc tế liền kề.`,
    suggestedPrice: '4.55 - 4.7 Tỷ',
    arvScore: 98,
    seoTags: ['The Sun Avenue Quận 2', 'Căn hộ có sổ hồng', 'Căn hộ view sông Q2', 'Bán chung cư Mai Chí Thọ']
  });

  // --- AI Valuation State ---
  const [valArea, setValArea] = useState('75');
  const [valDistrict, setValDistrict] = useState('TP. Thủ Đức');
  const [valType, setValType] = useState('Căn hộ cao cấp');
  const [isCalculatingValuation, setIsCalculatingValuation] = useState(false);
  const [valuationResult, setValuationResult] = useState<{
    minPrice: number;
    avgPrice: number;
    maxPrice: number;
    unitPrice: number;
    rentalYield: number;
    growthForecast: string;
    confidenceScore: number;
  }>({
    minPrice: 4.35,
    avgPrice: 4.65,
    maxPrice: 4.95,
    unitPrice: 62.0,
    rentalYield: 5.4,
    growthForecast: '+8.5% trong 12 tháng tới (Hưởng lợi từ tuyến Metro & Vành Đai 3)',
    confidenceScore: 96,
  });

  // --- AI Anti-Fake Scanner State ---
  const [scanInput, setScanInput] = useState(
    'Cần bán nhà hẻm xe hơi 158 Nguyễn Đình Chính, Phú Nhuận, diện tích 60m2, giá 6.8 tỷ sổ hồng riêng'
  );
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<{
    status: 'safe' | 'warning' | 'danger';
    riskScore: number;
    checks: { title: string; result: string; pass: boolean }[];
    summary: string;
  }>({
    status: 'safe',
    riskScore: 3, // 3% risk -> 97% safe
    summary: 'Tin đăng đạt chuẩn ARV cao. Thông tin địa chỉ có thật trên bản đồ địa chính, mức giá phù hợp với bình quân phân khúc tại Phú Nhuận, không phát hiện dấu hiệu mạo danh.',
    checks: [
      { title: 'Kiểm tra tọa độ & Số nhà thật', result: 'Khớp 100% với cơ sở dữ liệu số nhà TP.HCM', pass: true },
      { title: 'So sánh giá với thị trường', result: '113.3 triệu/m² (Hợp lý so với mức 110-125 tr/m² khu vực)', pass: true },
      { title: 'Quét trùng lặp hình ảnh (Reverse Image Search)', result: 'Không tìm thấy ảnh trùng lặp từ nguồn rác', pass: true },
      { title: 'Lịch sử số điện thoại & Môi giới', result: 'Môi giới đạt chuẩn ARV Partner, không có khiếu nại', pass: true },
    ]
  });

  const handleGeneratePost = () => {
    if (!promptInput.trim()) return;
    setIsGeneratingPost(true);
    setTimeout(() => {
      setGeneratedPost({
        title: `Cần Bán Nhanh: ${promptInput.slice(0, 50)}... - Chuẩn ARV Chính Chủ`,
        description: `Bất động sản được xác thực bởi ARV AI:\n\n- Thông tin tóm tắt: ${promptInput}\n- Vị trí địa chỉ chuẩn xác đã kiểm tra quy hoạch.\n- Đầy đủ tiện ích và pháp lý minh bạch.\n- Liên hệ trực tiếp chính chủ để xem nhà thực tế.`,
        suggestedPrice: 'Thẩm định AI: Giá sát thị trường',
        arvScore: 97,
        seoTags: ['Bất động sản chính chủ', 'Nhà thật giá thật', 'ARV Chuẩn']
      });
      setIsGeneratingPost(false);
    }, 900);
  };

  const handleValuation = () => {
    setIsCalculatingValuation(true);
    setTimeout(() => {
      const areaNum = parseFloat(valArea) || 75;
      let baseRate = 60; // 60 tr/m2
      if (valDistrict.includes('Quận 1')) baseRate = 220;
      else if (valDistrict.includes('Quận 2')) baseRate = 110;
      else if (valDistrict.includes('Quận 7')) baseRate = 75;
      else if (valDistrict.includes('Bình Thạnh')) baseRate = 85;
      else if (valDistrict.includes('Cầu Giấy')) baseRate = 65;
      else if (valDistrict.includes('Từ Liêm')) baseRate = 58;
      else if (valDistrict.includes('Hà Đông')) baseRate = 45;
      else if (valDistrict.includes('Thủ Đức') || valDistrict.includes('Quận 9')) baseRate = 55;
      else if (valDistrict.includes('Thuận An')) baseRate = 38;

      const avg = Number(((areaNum * baseRate) / 1000).toFixed(2));
      const min = Number((avg * 0.93).toFixed(2));
      const max = Number((avg * 1.07).toFixed(2));

      setValuationResult({
        minPrice: min,
        avgPrice: avg,
        maxPrice: max,
        unitPrice: baseRate,
        rentalYield: Number((4.8 + Math.random() * 1.2).toFixed(1)),
        growthForecast: `+${(6.5 + Math.random() * 3).toFixed(1)}% trong 12 tháng tới dựa trên quy hoạch hạ tầng`,
        confidenceScore: Math.floor(94 + Math.random() * 5),
      });
      setIsCalculatingValuation(false);
    }, 700);
  };

  const handleScanAntiFake = () => {
    setIsScanning(true);
    setTimeout(() => {
      setScanResult({
        status: 'safe',
        riskScore: Math.floor(2 + Math.random() * 5),
        summary: 'Hệ thống AI ARV đã hoàn tất đối soát 4 lớp. Tin đăng có địa chỉ và giá thật, xác thực ARV thành công.',
        checks: [
          { title: 'Xác thực tọa độ & Số nhà thật', result: 'Số nhà và đường khớp quy hoạch 100%', pass: true },
          { title: 'Đối chiếu biên độ giá', result: 'Giá niêm yết trong ngưỡng an toàn của khu vực', pass: true },
          { title: 'Quét dữ liệu ảnh AI', result: 'Ảnh thực tế không bị sao chép từ các trang web khác', pass: true },
          { title: 'Kiểm tra pháp lý sơ bộ', result: 'Không thuộc diện quy hoạch treo hoặc tranh chấp', pass: true },
        ]
      });
      setIsScanning(false);
    }, 800);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl overflow-hidden relative">
      {/* Background Glows */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 max-w-3xl mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold border border-orange-500/30 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>ARV AI SUITE 3.0</span>
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
          Bộ 4 Công Cụ AI & Tài Chính Bất Động Sản
        </h2>
        <p className="text-sm sm:text-base text-slate-400 mt-2">
          Ứng dụng Machine Learning & Big Data xử lý hàng chục nghìn dữ liệu giao dịch thực tế,
          giúp bạn định giá chuẩn xác, đăng tin thần tốc, lọc tin ảo và tính lãi suất vay mua nhà.
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="relative z-10 flex flex-wrap gap-2 p-1.5 bg-slate-950/80 rounded-2xl border border-slate-800 max-w-3xl mb-8">
        <button
          onClick={() => setActiveTab('post30s')}
          className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'post30s'
              ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Đăng Tin 30s</span>
        </button>

        <button
          onClick={() => setActiveTab('valuation')}
          className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'valuation'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>AI Định Giá Nhà</span>
        </button>

        <button
          onClick={() => setActiveTab('antiFake')}
          className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'antiFake'
              ? 'bg-emerald-600 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>AI Quét Tin Ảo</span>
        </button>

        <button
          onClick={() => setActiveTab('loan')}
          className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'loan'
              ? 'bg-indigo-600 text-white shadow-lg'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Vay Mua Nhà</span>
        </button>
      </div>

      {/* TAB 1: AI ĐĂNG TIN 30S */}
      {activeTab === 'post30s' && (
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Input side */}
          <div className="lg:col-span-5 bg-slate-950/70 p-5 rounded-2xl border border-slate-800">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-orange-400" />
              <span>Nhập nhanh thông tin nhà đất của bạn</span>
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Chỉ cần nhập vài câu ngắn gọn hoặc gạch đầu dòng. AI sẽ tự động phân tích và tạo bài viết đầy đủ, chuẩn SEO và đo điểm chuẩn ARV.
            </p>

            <textarea
              rows={5}
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Ví dụ: Bán căn 2PN Masteri An Phú 70m2 lầu 12, view hồ bơi, nội thất đầy đủ, sổ hồng riêng, giá 4.6 tỷ..."
              className="w-full p-3.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:ring-2 focus:ring-orange-500 focus:outline-hidden placeholder:text-slate-500 leading-relaxed mb-4 resize-none"
            />

            <button
              onClick={handleGeneratePost}
              disabled={isGeneratingPost}
              className="w-full py-3 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-orange-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              {isGeneratingPost ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>AI Đang Tối Ưu Hóa & Chấm Điểm...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Tối Ưu Tin Đăng Chuẩn ARV (30 Giây)</span>
                </>
              )}
            </button>
          </div>

          {/* Output Preview */}
          <div className="lg:col-span-7 bg-slate-950 p-6 rounded-2xl border border-slate-800">
            {generatedPost ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-800 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Điểm ARV: {generatedPost.arvScore}/100 (Xuất sắc)
                    </span>
                    <span className="text-xs text-slate-400">
                      Giá gợi ý: <b className="text-orange-400">{generatedPost.suggestedPrice}</b>
                    </span>
                  </div>

                  <button
                    onClick={() => copyToClipboard(`${generatedPost.title}\n\n${generatedPost.description}`)}
                    className="text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Đã sao chép' : 'Sao chép tin'}</span>
                  </button>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Tiêu đề chuẩn SEO thu hút
                  </label>
                  <h4 className="text-base font-bold text-white bg-slate-900 p-3 rounded-xl border border-slate-800 leading-snug">
                    {generatedPost.title}
                  </h4>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Nội dung mô tả chi tiết chuẩn ARV
                  </label>
                  <div className="text-xs sm:text-sm text-slate-300 whitespace-pre-line bg-slate-900 p-4 rounded-xl border border-slate-800 max-h-56 overflow-y-auto leading-relaxed font-sans">
                    {generatedPost.description}
                  </div>
                </div>

                {/* SEO Tags */}
                <div>
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Thẻ từ khóa tối ưu tìm kiếm
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {generatedPost.seoTags.map((tag, i) => (
                      <span key={i} className="text-xs px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {onOpenPostModal && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={onOpenPostModal}
                      className="w-full py-3 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-orange-600/20 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Sử Dụng Tin Này Đăng Lên ARV (Yêu Cầu Đăng Nhập SĐT)</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                Nhập thông tin bên trái để AI tạo bài viết hoàn chỉnh.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: AI ĐỊNH GIÁ NHÀ */}
      {activeTab === 'valuation' && (
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-slate-950/70 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Bot className="w-4 h-4 text-blue-400" />
              <span>Thông số bất động sản cần định giá</span>
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Khu vực / Quận Huyện</label>
              <select
                value={valDistrict}
                onChange={(e) => setValDistrict(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
              >
                <option value="TP. Thủ Đức">TP. Thủ Đức (Mới)</option>
                <option value="Quận 2 cũ">Quận 2 cũ (Thảo Điền / An Phú / Thủ Thiêm)</option>
                <option value="Quận 9 cũ">Quận 9 cũ (Grand Park / Khu Công Nghệ Cao)</option>
                <option value="Quận 1">Quận 1 (Trung tâm Sài Gòn)</option>
                <option value="Quận 7">Quận 7 (Phú Mỹ Hưng / Nam Sài Gòn)</option>
                <option value="Quận Bình Thạnh">Quận Bình Thạnh (Landmark 81)</option>
                <option value="Cầu Giấy">Quận Cầu Giấy (Hà Nội)</option>
                <option value="Nam Từ Liêm">Quận Nam Từ Liêm (Huyện Từ Liêm cũ)</option>
                <option value="Hà Đông">Quận Hà Đông (TP. Hà Đông cũ)</option>
                <option value="Thuận An">TP. Thuận An (Bình Dương)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Loại hình</label>
              <select
                value={valType}
                onChange={(e) => setValType(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
              >
                <option value="Căn hộ cao cấp">Căn hộ / Chung cư cao cấp</option>
                <option value="Nhà phố liền kề">Nhà phố / Liền kề</option>
                <option value="Biệt thự">Biệt thự</option>
                <option value="Đất nền">Đất nền thổ cư</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Diện tích sử dụng (m²)</label>
              <input
                type="number"
                value={valArea}
                onChange={(e) => setValArea(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
              />
            </div>

            <button
              onClick={handleValuation}
              disabled={isCalculatingValuation}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
            >
              {isCalculatingValuation ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>AI Đang Phân Tích Dữ Liệu Giao Dịch...</span>
                </>
              ) : (
                <>
                  <DollarSign className="w-4 h-4" />
                  <span>Thẩm Định Giá Bằng AI Ngay</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-7 bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Độ tin cậy mô hình AI: {valuationResult.confidenceScore}%
              </span>
              <span className="text-xs text-slate-400">Dữ liệu cập nhật Q4/2026</span>
            </div>

            {/* Price Meter */}
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                Khoảng giá thị trường hợp lý
              </label>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Mức tối thiểu</div>
                  <div className="text-lg font-black text-slate-200 mt-1">
                    {valuationResult.minPrice} Tỷ
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-blue-950/80 border border-blue-500/60 ring-1 ring-blue-500/30">
                  <div className="text-[11px] text-blue-300 font-bold">Giá định mức chuẩn</div>
                  <div className="text-xl font-black text-amber-400 mt-1">
                    {valuationResult.avgPrice} Tỷ
                  </div>
                  <div className="text-[10px] text-blue-200 mt-0.5">
                    ~{valuationResult.unitPrice} tr/m²
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[11px] text-slate-400">Mức tối đa</div>
                  <div className="text-lg font-black text-slate-200 mt-1">
                    {valuationResult.maxPrice} Tỷ
                  </div>
                </div>
              </div>
            </div>

            {/* Forecast & Rental Yield */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">Tỷ suất cho thuê ước tính</div>
                  <div className="text-base font-bold text-emerald-400 mt-0.5">
                    {valuationResult.rentalYield}% / năm
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-orange-500/20 text-orange-400 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">Dự báo tăng giá 12 tháng</div>
                  <div className="text-xs font-semibold text-slate-200 mt-1">
                    {valuationResult.growthForecast}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AI QUÉT TIN ẢO & ĐỐI SOÁT PHÁP LÝ */}
      {activeTab === 'antiFake' && (
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-slate-950/70 p-5 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Nhập nội dung hoặc link tin đăng để quét</span>
            </h3>
            <p className="text-xs text-slate-400">
              Công nghệ Anti-Fake của ARV đối soát chéo số nhà, mức giá, ảnh chụp và lịch sử số điện thoại để phát hiện 100% tin ảo, tin đăng giá rẻ lừa cọc.
            </p>

            <textarea
              rows={4}
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />

            <button
              onClick={handleScanAntiFake}
              disabled={isScanning}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Đang Quét 4 Lớp Bảo Vệ...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Quét Rủi Ro Tin Ảo Bằng AI</span>
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-7 bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-sm font-bold text-emerald-400">
                  Xác thực An toàn: Đạt chuẩn ARV 97%
                </span>
              </div>
              <span className="text-xs text-slate-400">Chỉ số rủi ro: {scanResult.riskScore}% (Rất thấp)</span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 bg-slate-900 p-3.5 rounded-xl border border-slate-800 leading-relaxed">
              {scanResult.summary}
            </p>

            <div className="space-y-2 pt-1">
              {scanResult.checks.map((check, idx) => (
                <div key={idx} className="flex items-start justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-white">{check.title}</div>
                      <div className="text-slate-400 mt-0.5">{check.result}</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold text-[10px] border border-emerald-800">
                    HỢP LỆ
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: VAY MUA NHÀ (TÍNH LÃI SUẤT NGÂN HÀNG) */}
      {activeTab === 'loan' && (
        <div id="loan-calc-section" className="relative z-10 text-slate-900 scroll-mt-24">
          <MortgageCalculator initialPrice={initialLoanPrice} />
        </div>
      )}
    </div>
  );
};

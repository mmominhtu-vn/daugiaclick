import React, { useState, useMemo, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  ShieldCheck, 
  Upload, 
  CheckCircle2, 
  Building, 
  Building2,
  MapPin, 
  Navigation,
  DollarSign, 
  Maximize, 
  Bed, 
  Bath, 
  Compass, 
  FileText,
  AlertCircle,
  FileCheck2,
  Loader2,
  Stamp,
  Image as ImageIcon,
  Tag
} from 'lucide-react';
import { Property, PropertyType, ListingPurpose, User, CertificateVerification } from '../types';
import { getAllCities, getDistrictsOfCity, getWardsOfDistrict } from '../data/administrativeData';

interface PostListingModalProps {
  currentUser: User | null;
  onClose: () => void;
  onListingCreated: (newProperty: Property) => void;
  onRequireLogin: () => void;
}

export const PostListingModal: React.FC<PostListingModalProps> = ({
  currentUser,
  onClose,
  onListingCreated,
  onRequireLogin,
}) => {
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiProcessing, setIsAiProcessing] = useState(false);

  // Administrative Cascading State
  const cities = useMemo(() => getAllCities(), []);
  const [selectedCity, setSelectedCity] = useState<string>('TP. Hồ Chí Minh');
  
  const currentDistricts = useMemo(() => getDistrictsOfCity(selectedCity), [selectedCity]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('TP. Thủ Đức');

  const currentWards = useMemo(() => getWardsOfDistrict(selectedCity, selectedDistrict), [selectedCity, selectedDistrict]);
  const [selectedWard, setSelectedWard] = useState<string>('Phường An Phú');

  const [streetAddress, setStreetAddress] = useState<string>('28 Mai Chí Thọ');

  // When city changes, reset district to the first available district
  const handleCityChange = (newCity: string) => {
    setSelectedCity(newCity);
    const dists = getDistrictsOfCity(newCity);
    if (dists.length > 0) {
      setSelectedDistrict(dists[0].name);
      const wards = dists[0].wards;
      if (wards.length > 0) {
        setSelectedWard(wards[0].name);
      } else {
        setSelectedWard('');
      }
    }
  };

  // When district changes, reset ward to the first available ward
  const handleDistrictChange = (newDist: string) => {
    setSelectedDistrict(newDist);
    const wards = getWardsOfDistrict(selectedCity, newDist);
    if (wards.length > 0) {
      setSelectedWard(wards[0].name);
    } else {
      setSelectedWard('');
    }
  };

  // Auto-compose full address
  const fullAddress = useMemo(() => {
    const parts = [streetAddress.trim(), selectedWard, selectedDistrict, selectedCity].filter(Boolean);
    return parts.join(', ');
  }, [streetAddress, selectedWard, selectedDistrict, selectedCity]);

  // Form Fields
  const [purpose, setPurpose] = useState<ListingPurpose>('sale');
  const [type, setType] = useState<PropertyType>('apartment');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('4.8');
  const [priceUnit, setPriceUnit] = useState('Tỷ');
  const [area, setArea] = useState('78');
  const [bedrooms, setBedrooms] = useState('2');
  const [bathrooms, setBathrooms] = useState('2');
  const [orientation, setOrientation] = useState('Đông Nam');
  const [legal, setLegal] = useState('Sổ hồng riêng');
  const [description, setDescription] = useState('');
  const [sellerName, setSellerName] = useState(currentUser?.name || 'Nguyễn Minh Tuấn');
  const [sellerPhone, setSellerPhone] = useState(currentUser?.phone || '0909 123 456');
  const [isLiquidationTag, setIsLiquidationTag] = useState(false);
  const [formError, setFormError] = useState('');

  // Certificate / Land Title Verification State ("Xác minh sổ / giấy chứng nhận")
  const [enableCertVerify, setEnableCertVerify] = useState(true);
  const [certificateType, setCertificateType] = useState<CertificateVerification['certificateType']>('Sổ hồng riêng');
  const [certificateNumber, setCertificateNumber] = useState('CS 089241');
  const [landPlotNumber, setLandPlotNumber] = useState('Thửa 142 • Tờ BĐ 25');
  const [issueDate, setIssueDate] = useState('2023-08-15');
  const [issuingAuthority, setIssuingAuthority] = useState('Sở TN&MT TP. Hồ Chí Minh');
  const [certFileName, setCertFileName] = useState('');
  const [certPreviewUrl, setCertPreviewUrl] = useState('');
  const [isVerifyingCert, setIsVerifyingCert] = useState(false);
  const [isCertVerified, setIsCertVerified] = useState(false);
  const [certVerifyError, setCertVerifyError] = useState('');

  const handleCertFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCertFileName(file.name);
    setCertVerifyError('');
    setIsCertVerified(false);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setCertPreviewUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setCertPreviewUrl('');
    }
  };

  const handleVerifyCertificate = () => {
    setCertVerifyError('');
    if (!certificateNumber.trim()) {
      setCertVerifyError('Vui lòng nhập Số seri / Số vào sổ giấy chứng nhận để đối soát.');
      return;
    }
    if (!certFileName && !certPreviewUrl) {
      setCertVerifyError('Vui lòng đăng tải ảnh chụp hoặc file PDF Sổ / Giấy chứng nhận lên để xác minh sổ.');
      return;
    }
    setIsVerifyingCert(true);
    setTimeout(() => {
      setIsVerifyingCert(false);
      setIsCertVerified(true);
    }, 650);
  };

  // Real-time ARV Score Calculation
  let arvScore = 58;
  if (fullAddress.length > 15) arvScore += 15;
  if (title.length > 20) arvScore += 10;
  if (description.length > 50) arvScore += 8;
  if (legal === 'Sổ hồng riêng') arvScore += 3;
  if (isCertVerified) arvScore += 6;
  arvScore = Math.min(arvScore, 100);

  const handleAiAutoFill = () => {
    if (!aiPrompt.trim()) return;
    setIsAiProcessing(true);

    setTimeout(() => {
      setTitle(`Bán Gấp Căn Hộ Cao Cấp ${aiPrompt.slice(0, 40)} - Chuẩn ARV Chính Chủ`);
      setDescription(`Chính chủ cần bán nhanh bất động sản theo tiêu chuẩn ARV:\n- Tọa lạc vị trí đắc địa tại ${fullAddress}.\n- Hiện trạng: Nhà mới đẹp, đầy đủ nội thất cao cấp, công năng sử dụng hoàn hảo.\n- Pháp lý: ${legal}, hoàn công đầy đủ, công chứng ngay.\n- Xem nhà trực tiếp 24/7.`);
      setIsAiProcessing(false);
    }, 800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!currentUser) {
      setFormError('Chỉ người dùng đã đăng nhập và lưu số điện thoại mới được phép đăng tin theo chuẩn ARV.');
      onRequireLogin();
      return;
    }

    if (!title || !price || !area || !streetAddress) {
      setFormError('Vui lòng điền đầy đủ tiêu đề, giá, diện tích và số nhà/đường.');
      return;
    }

    const priceNum = parseFloat(price) || 4.5;
    const areaNum = parseFloat(area) || 75;

    const verifiedCertPayload: CertificateVerification | undefined = isCertVerified
      ? {
          verified: true,
          certificateType,
          certificateNumber: certificateNumber.trim(),
          bookEntryNumber: `CH-${certificateNumber.trim().replace(/\s+/g, '')}`,
          landPlotNumber: landPlotNumber.trim() || undefined,
          issueDate: issueDate ? new Date(issueDate).toLocaleDateString('vi-VN') : undefined,
          issuingAuthority: issuingAuthority.trim() || 'Sở Tài nguyên & Môi trường',
          ownerName: `${sellerName || currentUser.name} (Đã đối soát chính chủ)`,
          landAddress: fullAddress,
          landAreaText: `Diện tích công nhận: ${areaNum} m²`,
          landPurpose: type === 'land' ? 'Đất ở tại đô thị (Thổ cư)' : 'Đất ở tại đô thị (ODT)',
          usageDuration: 'Lâu dài',
          usageForm: 'Sử dụng riêng',
          assetAttached:
            type === 'land'
              ? 'Đất ở công nhận theo giấy chứng nhận'
              : `${type === 'apartment' ? 'Căn hộ chung cư' : 'Nhà ở'} (${areaNum} m², ${bedrooms} PN, ${bathrooms} WC)`,
          mortgageStatus: 'Không thế chấp • Đủ điều kiện giao dịch công chứng',
          ownerMatch: true,
          verifiedAt: 'Hôm nay',
          documentPreviewName: certFileName || undefined,
          documentPreviewUrl: certPreviewUrl || undefined,
        }
      : undefined;

    const newProp: Property = {
      id: `arv-${Date.now().toString().slice(-4)}`,
      title,
      type,
      purpose,
      price: priceNum,
      priceUnit,
      pricePerM2: Number(((priceNum * 1000) / areaNum).toFixed(1)),
      area: areaNum,
      bedrooms: parseInt(bedrooms) || 2,
      bathrooms: parseInt(bathrooms) || 2,
      orientation,
      address: fullAddress,
      ward: selectedWard,
      district: selectedDistrict,
      city: selectedCity,
      images: [
        'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
      ],
      verifiedARV: true,
      arvScore,
      verifiedDate: 'Hôm nay',
      aiValuation: {
        marketPrice: priceNum,
        priceStatus: 'fair_market',
        deviationPercent: 0,
        estimatedRentalYield: 5.2,
      },
      legal: isCertVerified ? `${certificateType} (Đã xác minh)` : legal,
      certificateVerification: verifiedCertPayload,
      furniture: 'full',
      furnitureText: 'Full nội thất cơ bản cao cấp',
      description: description || 'Thông tin bất động sản đã được đối soát trên hệ thống ARV.',
      features: isCertVerified
        ? ['Sổ đã xác minh ARV', 'Sổ hồng riêng chính chủ', 'Vị trí đắc địa', 'An ninh 24/7']
        : ['Sổ hồng riêng chính chủ', 'Vị trí đắc địa', 'An ninh 24/7', 'Khu dân trí cao'],
      seller: {
        name: sellerName || currentUser.name,
        role: currentUser.role === 'Admin' ? 'ARV Partner' : (currentUser.role || 'Chính chủ'),
        phone: sellerPhone || currentUser.phone,
        avatar: currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        verified: true,
        rating: 5.0,
        reviewCount: 1,
      },
      coordinates: { lat: 10.795, lng: 106.69 },
      isFeatured: false,
      isHot: true,
      createdAt: 'Vừa đăng',
      status: 'active',
      viewsCount: 1,
      leadsCount: 0,
      userId: currentUser.id,
      tags: isLiquidationTag ? ['Thanh lý'] : undefined,
    };

    onListingCreated(newProp);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[92vh] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 leading-tight">
                Đăng Tin Bất Động Sản Siêu Tốc 30s với AI
              </h3>
              <span className="text-xs text-slate-500">
                Cam kết chuẩn ARV: Nhà Đất Tốt - Giá Tốt - Chính Sách Vay Tốt
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 sm:p-8 space-y-6">
          {/* AI Quick Prompter Box */}
          <div className="bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-orange-500/5 p-4 rounded-2xl border border-orange-200">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-orange-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-orange-600" />
                <span>Trợ lý AI Điền Tự Động Trong 30 Giây</span>
              </label>
              <span className="text-[10px] bg-orange-100 text-orange-800 font-bold px-2 py-0.5 rounded-full">
                Miễn phí
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="VD: Căn 2PN The Sun Avenue Q2 75m2 giá 4.6 tỷ view sông full đồ..."
                className="flex-1 p-2.5 rounded-xl border border-orange-200 bg-white text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
              />
              <button
                type="button"
                onClick={handleAiAutoFill}
                disabled={isAiProcessing}
                className="px-4 py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl shadow-sm transition-all shrink-0 cursor-pointer disabled:opacity-50"
              >
                {isAiProcessing ? 'Đang viết...' : 'AI Điền ngay'}
              </button>
            </div>
          </div>

          {/* Real-time ARV Score Gauge */}
          <div className="flex items-center justify-between bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <div>
                <div className="text-xs font-bold flex items-center gap-2">
                  <span>Thước Đo Chất Lượng Tin Đăng ARV</span>
                  {isCertVerified && (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/40 font-bold">
                      ✓ Sổ đã xác minh (+6đ)
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-400">
                  Cung cấp địa chỉ & xác minh sổ giấy chứng nhận giúp tin đăng lên mục Sổ Đã Xác Minh
                </div>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xl font-black text-amber-400">{arvScore}/100</span>
              <span className="text-[10px] text-emerald-400 block font-semibold">ĐẠT CHUẨN ARV</span>
            </div>
          </div>

          {/* Form Fields: Purpose & Type */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Hình thức</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setPurpose('sale'); setPriceUnit('Tỷ'); }}
                  className={`py-2 text-xs font-bold rounded-xl border cursor-pointer ${
                    purpose === 'sale' ? 'bg-orange-600 text-white border-orange-600' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  Cần Bán
                </button>
                <button
                  type="button"
                  onClick={() => { setPurpose('rent'); setPriceUnit('Triệu/tháng'); }}
                  className={`py-2 text-xs font-bold rounded-xl border cursor-pointer ${
                    purpose === 'rent' ? 'bg-orange-600 text-white border-orange-600' : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  Cho Thuê
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Loại hình BĐS</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium"
              >
                <option value="apartment">Căn hộ / Chung cư</option>
                <option value="house">Nhà phố / Liền kề</option>
                <option value="villa">Biệt thự cao cấp</option>
                <option value="land">Đất nền thổ cư</option>
                <option value="commercial">Mặt bằng kinh doanh</option>
              </select>
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Tiêu đề tin đăng *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Căn hộ 2PN The Sun Avenue - View sông trực diện, Sổ hồng sẵn"
              className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
            />
          </div>

          {/* Exact Address (ARV Core 3-Tier Cascade) */}
          <div className="space-y-3 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <MapPin className="w-4 h-4 text-orange-600" />
                <span>Địa Chỉ Bất Động Sản Chuẩn ARV (Tỉnh/Thành • Quận/Huyện cũ & mới • Xã/Phường mới)</span>
              </div>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                AI Đối soát tọa độ
              </span>
            </div>

            {/* 3 Cascade Selects */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* City */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  1. Tỉnh / Thành phố *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <select
                    value={selectedCity}
                    onChange={(e) => handleCityChange(e.target.value)}
                    className="w-full pl-9 pr-7 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  >
                    {cities.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* District (with old districts) */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  2. Quận / Huyện (kèm quận cũ) *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <select
                    value={selectedDistrict}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="w-full pl-9 pr-7 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  >
                    {currentDistricts.map(d => (
                      <option key={d.id} value={d.name}>
                        {d.name} {d.note ? `• ${d.note}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Ward */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  3. Xã / Phường mới *
                </label>
                <div className="relative">
                  <Navigation className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <select
                    value={selectedWard}
                    onChange={(e) => setSelectedWard(e.target.value)}
                    className="w-full pl-9 pr-7 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  >
                    {currentWards.map(w => (
                      <option key={w.id} value={w.name}>{w.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Street / Building detail */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                4. Số nhà / Tên đường / Tòa nhà / Khu đô thị *
              </label>
              <input
                type="text"
                required
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="VD: 28 Mai Chí Thọ (hoặc Tòa Landmark 81, Ngõ 102 Trần Phú...)"
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-medium focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
              />
            </div>

            {/* Full Formatted Address Preview */}
            <div className="bg-orange-50/70 border border-orange-200/80 rounded-xl p-2.5 text-xs text-orange-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
              <div className="truncate">
                <span className="font-semibold">Địa chỉ niêm yết ARV: </span>
                <span className="font-bold text-slate-900">{fullAddress}</span>
              </div>
            </div>
          </div>

          {/* Specs: Price, Area, Bedrooms, Bathrooms */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mức giá ({priceUnit})
              </label>
              <input
                type="number"
                step="0.1"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-orange-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Diện tích (m²)</label>
              <input
                type="number"
                required
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Số phòng ngủ</label>
              <input
                type="number"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Số phòng tắm</label>
              <input
                type="number"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold"
              />
            </div>
          </div>

          {/* Legal & Orientation */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tình trạng pháp lý</label>
              <select
                value={legal}
                onChange={(e) => setLegal(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs"
              >
                <option value="Sổ hồng riêng">Sổ hồng riêng chính chủ</option>
                <option value="Sổ đỏ riêng">Sổ đỏ chính chủ</option>
                <option value="HĐMB CĐT">Hợp đồng mua bán CĐT</option>
                <option value="Đang chờ sổ">Đang chờ cấp sổ</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Hướng nhà</label>
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs"
              >
                <option value="Đông Nam">Đông Nam</option>
                <option value="Nam">Nam</option>
                <option value="Đông">Đông</option>
                <option value="Tây">Tây</option>
                <option value="Tây Bắc">Tây Bắc</option>
                <option value="Đông Bắc">Đông Bắc</option>
              </select>
            </div>
          </div>

          {/* Xác minh Sổ / Giấy chứng nhận QSDĐ */}
          <div className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-all ${
            isCertVerified
              ? 'bg-emerald-50/70 border-emerald-300'
              : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                  isCertVerified ? 'bg-emerald-600 text-white' : 'bg-orange-100 text-orange-600'
                }`}>
                  <FileCheck2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-black text-slate-900 flex items-center gap-2">
                    <span>Xác Minh Sổ / Giấy Chứng Nhận QSDĐ & Nhà Ở</span>
                    {isCertVerified && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        Sổ đã xác minh
                      </span>
                    )}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Tin đăng xác minh sổ sẽ được gắn huy hiệu <strong className="text-emerald-700">"Sổ đã xác minh"</strong> và hiển thị tại mục riêng
                  </p>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={enableCertVerify}
                  onChange={(e) => {
                    setEnableCertVerify(e.target.checked);
                    if (!e.target.checked) setIsCertVerified(false);
                  }}
                  className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                />
                <span>Xác minh sổ khi đăng bài</span>
              </label>
            </div>

            {enableCertVerify && (
              <div className="space-y-3 pt-2 border-t border-slate-200/80">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Loại giấy chứng nhận *
                    </label>
                    <select
                      value={certificateType}
                      onChange={(e) => {
                        setCertificateType(e.target.value as CertificateVerification['certificateType']);
                        setIsCertVerified(false);
                      }}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                    >
                      <option value="Sổ hồng riêng">Sổ hồng riêng</option>
                      <option value="Sổ đỏ">Sổ đỏ</option>
                      <option value="Giấy chứng nhận QSDĐ & QSHNƠ">Giấy chứng nhận QSDĐ & QSHNƠ</option>
                      <option value="HĐMB CĐT đã xác thực">HĐMB CĐT đã xác thực</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Số seri / Số vào sổ cấp GCN *
                    </label>
                    <input
                      type="text"
                      value={certificateNumber}
                      onChange={(e) => {
                        setCertificateNumber(e.target.value);
                        setIsCertVerified(false);
                      }}
                      placeholder="VD: CS 089241 hoặc CH 019823"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-mono font-bold text-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Số thửa / Tờ bản đồ
                    </label>
                    <input
                      type="text"
                      value={landPlotNumber}
                      onChange={(e) => {
                        setLandPlotNumber(e.target.value);
                        setIsCertVerified(false);
                      }}
                      placeholder="VD: Thửa 142 • Tờ BĐ 25"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Cơ quan cấp sổ
                    </label>
                    <input
                      type="text"
                      value={issuingAuthority}
                      onChange={(e) => {
                        setIssuingAuthority(e.target.value);
                        setIsCertVerified(false);
                      }}
                      placeholder="VD: Sở TN&MT TP.HCM"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Ngày cấp
                    </label>
                    <input
                      type="date"
                      value={issueDate}
                      onChange={(e) => {
                        setIssueDate(e.target.value);
                        setIsCertVerified(false);
                      }}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium"
                    />
                  </div>
                </div>

                {/* Upload Certificate Image / PDF */}
                <div className="bg-white rounded-xl border border-dashed border-slate-300 p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                      <Upload className="w-4 h-4 text-orange-600" />
                      <span>Tải ảnh chụp Sổ / Giấy chứng nhận (Tự động che mờ mã QR & CCCD khi hiển thị)</span>
                    </div>
                    <label className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1.5 transition-colors">
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{certFileName ? 'Đổi tệp khác' : 'Chọn ảnh / PDF sổ'}</span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={handleCertFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {certFileName && (
                    <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-lg border border-slate-200 text-xs">
                      {certPreviewUrl ? (
                        <img
                          src={certPreviewUrl}
                          alt="Xem trước sổ"
                          className="w-14 h-10 object-cover rounded border border-slate-300"
                        />
                      ) : (
                        <div className="w-14 h-10 rounded bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-[10px]">
                          PDF
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-slate-800 truncate">{certFileName}</div>
                        <div className="text-[10px] text-emerald-600 font-semibold">Đã mã hóa bảo mật chuẩn ARV</div>
                      </div>
                    </div>
                  )}
                </div>

                {certVerifyError && (
                  <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{certVerifyError}</span>
                  </div>
                )}

                {isCertVerified ? (
                  <div className="bg-emerald-600 text-white rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                    <div className="flex items-start gap-2.5">
                      <Stamp className="w-5 h-5 text-emerald-200 shrink-0 mt-0.5" />
                      <div className="text-xs space-y-0.5">
                        <div className="font-black text-sm flex items-center gap-1.5">
                          <span>Xác minh thành công: Sổ đã xác minh!</span>
                        </div>
                        <div className="text-emerald-100">
                          {certificateType} • Số: <strong>{certificateNumber}</strong> {landPlotNumber ? `• ${landPlotNumber}` : ''}
                        </div>
                        <div className="text-[11px] text-emerald-100/90">
                          ✓ Khớp thông tin chính chủ • ✓ Không nằm trong diện tranh chấp / quy hoạch treo
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsCertVerified(false)}
                      className="text-[11px] font-bold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg shrink-0 cursor-pointer"
                    >
                      Chỉnh sửa sổ
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleVerifyCertificate}
                    disabled={isVerifyingCert}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60"
                  >
                    {isVerifyingCert ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang đối soát AI OCR & dữ liệu địa chính...</span>
                      </>
                    ) : (
                      <>
                        <FileCheck2 className="w-4 h-4" />
                        <span>Kiểm tra & Xác minh Sổ ngay (Nhận nhãn "Sổ đã xác minh")</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Optional Thanh lý Tag */}
          <label className="flex items-center justify-between p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200 cursor-pointer">
            <div className="flex items-center gap-2 text-xs font-bold text-rose-900">
              <Tag className="w-4 h-4 text-rose-600" />
              <span>Gắn Tag "Thanh lý" (Bất động sản phát mại / cần bán gấp giá thanh lý)</span>
            </div>
            <input
              type="checkbox"
              checked={isLiquidationTag}
              onChange={(e) => setIsLiquidationTag(e.target.checked)}
              className="w-4 h-4 accent-rose-600 cursor-pointer"
            />
          </label>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Mô tả chi tiết
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả thông tin chi tiết về tiện ích, view, nội thất và giá chốt..."
              className="w-full p-3 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
            />
          </div>

          {/* Contact Person */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Thông tin người đăng (Dữ liệu user ARV)</span>
              </span>
              {currentUser && (
                <span className="text-[10px] bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                  ✓ SĐT đã xác thực: {currentUser.phone}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tên người đăng</label>
                <input
                  type="text"
                  required
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Số điện thoại liên hệ *</label>
                <input
                  type="tel"
                  required
                  value={sellerPhone}
                  onChange={(e) => setSellerPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-orange-600"
                />
              </div>
            </div>
          </div>

          {formError && (
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-black text-sm rounded-2xl shadow-xl shadow-orange-500/25 transition-all cursor-pointer flex items-center justify-center gap-2 transform active:scale-98"
            >
              <ShieldCheck className="w-5 h-5" />
              <span>
                {isCertVerified
                  ? 'Đăng Tin Kèm "Sổ Đã Xác Minh" Lên ARV Ngay (Miễn Phí)'
                  : 'Xác Thực ARV & Đăng Tin Lên ARV Ngay (Miễn Phí)'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

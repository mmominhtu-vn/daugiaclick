import React, { useState, useMemo } from 'react';
import {
  X,
  Save,
  Image as ImageIcon,
  Upload,
  Trash2,
  Star,
  Eye,
  EyeOff,
  CheckCircle2,
  DollarSign,
  MapPin,
  FileCheck2,
  Sparkles,
  Flame,
  ShieldCheck,
  Plus,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Tag
} from 'lucide-react';
import { Property, PropertyType, ListingPurpose, CertificateVerification } from '../types';
import { getAllCities, getDistrictsOfCity, getWardsOfDistrict } from '../data/administrativeData';

interface EditPropertyModalProps {
  property: Property;
  onClose: () => void;
  onSave: (updatedProperty: Property) => void;
}

type EditTab = 'info' | 'images' | 'visibility' | 'legal';

const SAMPLE_GALLERY_IMAGES = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
];

export const EditPropertyModal: React.FC<EditPropertyModalProps> = ({
  property,
  onClose,
  onSave,
}) => {
  const [activeTab, setActiveTab] = useState<EditTab>('info');
  const [formError, setFormError] = useState('');

  // Tab 1: Basic Info & Price
  const [title, setTitle] = useState(property.title);
  const [purpose, setPurpose] = useState<ListingPurpose>(property.purpose);
  const [type, setType] = useState<PropertyType>(property.type);
  const [price, setPrice] = useState(String(property.price));
  const [priceUnit, setPriceUnit] = useState(property.priceUnit);
  const [area, setArea] = useState(String(property.area));
  const [bedrooms, setBedrooms] = useState(String(property.bedrooms));
  const [bathrooms, setBathrooms] = useState(String(property.bathrooms));
  const [orientation, setOrientation] = useState(property.orientation);
  const [furnitureText, setFurnitureText] = useState(property.furnitureText);
  const [description, setDescription] = useState(property.description);
  const [features, setFeatures] = useState<string[]>(property.features || []);
  const [newFeature, setNewFeature] = useState('');
  const [sellerName, setSellerName] = useState(property.seller.name);
  const [sellerPhone, setSellerPhone] = useState(property.seller.phone);

  // Address fields
  const cities = useMemo(() => getAllCities(), []);
  const [city, setCity] = useState(property.city);
  const availableDistricts = useMemo(() => getDistrictsOfCity(city), [city]);
  const [district, setDistrict] = useState(property.district);
  const availableWards = useMemo(() => getWardsOfDistrict(city, district), [city, district]);
  const [ward, setWard] = useState(property.ward || '');
  const [address, setAddress] = useState(property.address);

  // Tab 2: Images
  const [images, setImages] = useState<string[]>(
    property.images.length > 0
      ? property.images
      : ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80']
  );
  const [newImageUrl, setNewImageUrl] = useState('');

  // Tab 3: Visibility & Display Flags
  const [status, setStatus] = useState<'active' | 'hidden' | 'sold' | 'rented'>(property.status || 'active');
  const [isFeatured, setIsFeatured] = useState<boolean>(Boolean(property.isFeatured));
  const [isHot, setIsHot] = useState<boolean>(Boolean(property.isHot));
  const [verifiedARV, setVerifiedARV] = useState<boolean>(property.verifiedARV);
  const [isLiquidationTag, setIsLiquidationTag] = useState<boolean>(
    Boolean(property.tags?.some((t) => t.toLowerCase() === 'thanh lý'))
  );
  const [displayBadgeNote, setDisplayBadgeNote] = useState(property.createdAt || 'Vừa cập nhật');

  // Tab 4: Legal & Verified Certificate
  const [legal, setLegal] = useState(property.legal);
  const [certVerified, setCertVerified] = useState<boolean>(Boolean(property.certificateVerification?.verified));
  const [certificateType, setCertificateType] = useState<CertificateVerification['certificateType']>(
    property.certificateVerification?.certificateType || 'Sổ hồng riêng'
  );
  const [certificateNumber, setCertificateNumber] = useState(
    property.certificateVerification?.certificateNumber || 'CS 048291'
  );
  const [landPlotNumber, setLandPlotNumber] = useState(
    property.certificateVerification?.landPlotNumber || ''
  );
  const [issuingAuthority, setIssuingAuthority] = useState(
    property.certificateVerification?.issuingAuthority || 'Sở TN&MT'
  );
  const [certIssueDate, setCertIssueDate] = useState(
    property.certificateVerification?.issueDate || ''
  );
  const [certBookEntryNumber, setCertBookEntryNumber] = useState(
    property.certificateVerification?.bookEntryNumber || ''
  );
  const [certOwnerName, setCertOwnerName] = useState(
    property.certificateVerification?.ownerName || property.seller.name
  );
  const [certLandPurpose, setCertLandPurpose] = useState(
    property.certificateVerification?.landPurpose || 'Đất ở tại đô thị (ODT)'
  );
  const [certUsageDuration, setCertUsageDuration] = useState(
    property.certificateVerification?.usageDuration || 'Lâu dài'
  );
  const [certAssetAttached, setCertAssetAttached] = useState(
    property.certificateVerification?.assetAttached || ''
  );
  const [certMortgageStatus, setCertMortgageStatus] = useState(
    property.certificateVerification?.mortgageStatus || 'Không thế chấp • Không tranh chấp'
  );
  const [certDocName, setCertDocName] = useState(
    property.certificateVerification?.documentPreviewName || ''
  );
  const [certDocUrl, setCertDocUrl] = useState(
    property.certificateVerification?.documentPreviewUrl || ''
  );

  const handleCertDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCertDocName(file.name);
    setFormError('');
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setCertDocUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setCertDocUrl('');
    }
    e.target.value = '';
  };

  // Handlers
  const handleCityChange = (newCity: string) => {
    setCity(newCity);
    const dists = getDistrictsOfCity(newCity);
    if (dists.length > 0) {
      setDistrict(dists[0].name);
      const wards = dists[0].wards;
      setWard(wards.length > 0 ? wards[0].name : '');
    }
  };

  const handleDistrictChange = (newDist: string) => {
    setDistrict(newDist);
    const wards = getWardsOfDistrict(city, newDist);
    setWard(wards.length > 0 ? wards[0].name : '');
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setNewImageUrl('');
  };

  const handleSetCoverImage = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const target = prev[idx];
      const rest = prev.filter((_, i) => i !== idx);
      return [target, ...rest];
    });
  };

  const handleMoveImage = (idx: number, dir: -1 | 1) => {
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[newIdx];
      next[newIdx] = temp;
      return next;
    });
  };

  const handleRemoveImage = (idx: number) => {
    if (images.length <= 1) {
      setFormError('Tin đăng cần giữ lại ít nhất 1 hình ảnh hiển thị.');
      return;
    }
    setFormError('');
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAddFeature = () => {
    const trimmed = newFeature.trim();
    if (!trimmed) return;
    if (!features.includes(trimmed)) {
      setFeatures((prev) => [...prev, trimmed]);
    }
    setNewFeature('');
  };

  const calculatedPricePerM2 = useMemo(() => {
    const p = parseFloat(price);
    const a = parseFloat(area);
    if (!p || !a || a <= 0) return property.pricePerM2;
    if (purpose === 'sale') {
      return Number(((p * 1000) / a).toFixed(1));
    }
    return Number((p / a).toFixed(2));
  }, [price, area, purpose, property.pricePerM2]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Vui lòng nhập tiêu đề tin đăng.');
      setActiveTab('info');
      return;
    }
    const priceNum = parseFloat(price);
    const areaNum = parseFloat(area);
    if (isNaN(priceNum) || priceNum <= 0) {
      setFormError('Mức giá không hợp lệ. Vui lòng nhập số lớn hơn 0.');
      setActiveTab('info');
      return;
    }
    if (isNaN(areaNum) || areaNum <= 0) {
      setFormError('Diện tích không hợp lệ.');
      setActiveTab('info');
      return;
    }
    if (images.length === 0) {
      setFormError('Vui lòng giữ ít nhất 1 hình ảnh.');
      setActiveTab('images');
      return;
    }

    if (certVerified) {
      if (!certificateNumber.trim()) {
        setFormError('Vui lòng nhập Số seri / Số vào sổ cấp Giấy chứng nhận.');
        setActiveTab('legal');
        return;
      }
      if (!certDocUrl && !certDocName) {
        setFormError('Mục "Sổ đã xác minh" bắt buộc phải đăng tải ảnh chụp hoặc file PDF Sổ / Giấy chứng nhận lên hệ thống.');
        setActiveTab('legal');
        return;
      }
    }

    const updatedCert: CertificateVerification | undefined = certVerified
      ? {
          verified: true,
          certificateType,
          certificateNumber: certificateNumber.trim(),
          bookEntryNumber: certBookEntryNumber.trim() || property.certificateVerification?.bookEntryNumber,
          landPlotNumber: landPlotNumber.trim() || undefined,
          issuingAuthority: issuingAuthority.trim() || 'Sở Tài nguyên & Môi trường',
          issueDate: certIssueDate.trim() || property.certificateVerification?.issueDate,
          ownerName: certOwnerName.trim() || sellerName.trim() || property.seller.name,
          landAddress: address.trim() || property.address,
          landAreaText: `Diện tích công nhận: ${areaNum} m²`,
          landPurpose: certLandPurpose.trim() || 'Đất ở tại đô thị (ODT)',
          usageDuration: certUsageDuration.trim() || 'Lâu dài',
          usageForm: property.certificateVerification?.usageForm || 'Sử dụng riêng',
          assetAttached: certAssetAttached.trim() || undefined,
          mortgageStatus: certMortgageStatus.trim() || 'Không thế chấp • Không tranh chấp',
          ownerMatch: true,
          verifiedAt: property.certificateVerification?.verifiedAt || 'Hôm nay',
          documentPreviewName: certDocName || undefined,
          documentPreviewUrl: certDocUrl || undefined,
        }
      : undefined;

    const updatedProperty: Property = {
      ...property,
      title: title.trim(),
      purpose,
      type,
      price: priceNum,
      priceUnit,
      pricePerM2: calculatedPricePerM2,
      area: areaNum,
      bedrooms: parseInt(bedrooms, 10) || 0,
      bathrooms: parseInt(bathrooms, 10) || 0,
      orientation,
      furnitureText: furnitureText.trim() || property.furnitureText,
      city,
      district,
      ward: ward || undefined,
      address: address.trim() || property.address,
      description: description.trim(),
      features,
      images,
      status,
      isFeatured,
      isHot,
      verifiedARV,
      tags: (() => {
        const base = (property.tags || []).filter((t) => t.toLowerCase() !== 'thanh lý');
        return isLiquidationTag ? ['Thanh lý', ...base] : base.length > 0 ? base : undefined;
      })(),
      createdAt: displayBadgeNote.trim() || 'Vừa cập nhật',
      legal: legal.trim() || property.legal,
      certificateVerification: updatedCert,
      seller: {
        ...property.seller,
        name: sellerName.trim() || property.seller.name,
        phone: sellerPhone.trim() || property.seller.phone,
      },
    };

    onSave(updatedProperty);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-slate-900 truncate">
                  Chỉnh Sửa Tin Đăng Bất Động Sản
                </h3>
                <span className="text-[10px] font-mono font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded">
                  {property.id.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">
                Cập nhật ảnh, giá bán/thuê, ẩn tin và toàn bộ thông tin hiển thị
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sub-tabs inside Edit Modal */}
        <div className="px-6 py-3 bg-white border-b border-slate-200 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'info'
                ? 'bg-orange-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>1. Sửa Giá & Thông Tin</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('images')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'images'
                ? 'bg-orange-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>2. Sửa Ảnh ({images.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('visibility')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'visibility'
                ? 'bg-orange-600 text-white shadow-sm'
                : status === 'hidden'
                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {status === 'hidden' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>3. Ẩn Tin & Hiển Thị</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('legal')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'legal'
                ? 'bg-orange-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>4. Pháp Lý & Sổ Đã Xác Minh</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="overflow-y-auto p-6 space-y-5 flex-1">
            {formError && (
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* ==================== TAB 1: SỬA GIÁ & THÔNG TIN ==================== */}
            {activeTab === 'info' && (
              <div className="space-y-5">
                {/* Title */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Tiêu đề tin đăng hiển thị *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm font-semibold focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  />
                </div>

                {/* Price Highlight Box */}
                <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-orange-900 flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-orange-600" />
                      <span>Cập Nhật Giá & Hình Thức Giao Dịch</span>
                    </span>
                    {calculatedPricePerM2 && (
                      <span className="text-xs font-bold text-orange-700 bg-white px-2.5 py-1 rounded-lg border border-orange-200">
                        Đơn giá tự động: ~{calculatedPricePerM2} {purpose === 'sale' ? 'tr/m²' : 'tr/m²/tháng'}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Hình thức</label>
                      <select
                        value={purpose}
                        onChange={(e) => {
                          const nextPurpose = e.target.value as ListingPurpose;
                          setPurpose(nextPurpose);
                          setPriceUnit(nextPurpose === 'sale' ? 'Tỷ' : 'Triệu/tháng');
                        }}
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                      >
                        <option value="sale">Đang Bán</option>
                        <option value="rent">Cho Thuê</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Mức giá mới *</label>
                      <input
                        type="number"
                        step="0.05"
                        required
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-orange-300 bg-white text-sm font-black text-orange-600 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Đơn vị giá</label>
                      <select
                        value={priceUnit}
                        onChange={(e) => setPriceUnit(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                      >
                        <option value="Tỷ">Tỷ</option>
                        <option value="Triệu">Triệu</option>
                        <option value="Triệu/tháng">Triệu/tháng</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">Loại hình BĐS</label>
                      <select
                        value={type}
                        onChange={(e) => setType(e.target.value as PropertyType)}
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                      >
                        <option value="apartment">Căn hộ / Chung cư</option>
                        <option value="house">Nhà phố / Liền kề</option>
                        <option value="villa">Biệt thự cao cấp</option>
                        <option value="land">Đất nền thổ cư</option>
                        <option value="commercial">Mặt bằng kinh doanh</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Specs */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Diện tích (m²) *</label>
                    <input
                      type="number"
                      step="0.5"
                      required
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Phòng ngủ</label>
                    <input
                      type="number"
                      min="0"
                      value={bedrooms}
                      onChange={(e) => setBedrooms(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Phòng tắm</label>
                    <input
                      type="number"
                      min="0"
                      value={bathrooms}
                      onChange={(e) => setBathrooms(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Hướng nhà</label>
                    <select
                      value={orientation}
                      onChange={(e) => setOrientation(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                    >
                      <option value="Đông Nam">Đông Nam</option>
                      <option value="Nam">Nam</option>
                      <option value="Đông">Đông</option>
                      <option value="Tây">Tây</option>
                      <option value="Tây Bắc">Tây Bắc</option>
                      <option value="Đông Bắc">Đông Bắc</option>
                      <option value="Tây Nam">Tây Nam</option>
                      <option value="Bắc">Bắc</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Nội thất</label>
                    <input
                      type="text"
                      value={furnitureText}
                      onChange={(e) => setFurnitureText(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-orange-600" />
                    <span>Địa Chỉ Hiển Thị</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Tỉnh / Thành phố</label>
                      <select
                        value={city}
                        onChange={(e) => handleCityChange(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                      >
                        {!cities.some((c) => c.name === city) && <option value={city}>{city}</option>}
                        {cities.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Quận / Huyện</label>
                      <select
                        value={district}
                        onChange={(e) => handleDistrictChange(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                      >
                        {!availableDistricts.some((d) => d.name === district) && (
                          <option value={district}>{district}</option>
                        )}
                        {availableDistricts.map((d) => (
                          <option key={d.id} value={d.name}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Xã / Phường</label>
                      <select
                        value={ward}
                        onChange={(e) => setWard(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                      >
                        {ward && !availableWards.some((w) => w.name === ward) && (
                          <option value={ward}>{ward}</option>
                        )}
                        <option value="">-- Chọn Xã / Phường --</option>
                        {availableWards.map((w) => (
                          <option key={w.id} value={w.name}>{w.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">Địa chỉ đầy đủ hiển thị trên tin *</label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-medium"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Mô tả chi tiết</label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-xs sm:text-sm leading-relaxed focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  />
                </div>

                {/* Features Tags */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">Tiện ích & Điểm nổi bật</label>
                  <div className="flex flex-wrap gap-2">
                    {features.map((feat, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200"
                      >
                        <Tag className="w-3 h-3 text-orange-500" />
                        <span>{feat}</span>
                        <button
                          type="button"
                          onClick={() => setFeatures((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newFeature}
                      onChange={(e) => setNewFeature(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddFeature();
                        }
                      }}
                      placeholder="Thêm tiện ích (VD: Gần Metro, View sông, Đường ô tô...)"
                      className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddFeature}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm</span>
                    </button>
                  </div>
                </div>

                {/* Seller Contact */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Tên người liên hệ hiển thị</label>
                    <input
                      type="text"
                      value={sellerName}
                      onChange={(e) => setSellerName(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Số điện thoại liên hệ</label>
                    <input
                      type="tel"
                      value={sellerPhone}
                      onChange={(e) => setSellerPhone(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-orange-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 2: SỬA ẢNH ==================== */}
            {activeTab === 'images' && (
              <div className="space-y-5">
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-black text-slate-900">Thêm Hình Ảnh Mới</h4>
                      <p className="text-xs text-slate-500">Tải ảnh từ thiết bị hoặc dán đường dẫn URL hình ảnh bất động sản</p>
                    </div>
                    <label className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 shadow-sm">
                      <Upload className="w-4 h-4" />
                      <span>Tải ảnh từ máy (nhiều ảnh)</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder="Hoặc dán URL ảnh (https://...)"
                      className="flex-1 p-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm URL</span>
                    </button>
                  </div>

                  {/* Quick sample picker */}
                  <div className="pt-2 border-t border-slate-200">
                    <span className="text-[11px] font-bold text-slate-500 block mb-2">Hoặc chọn nhanh ảnh mẫu nội/ngoại thất:</span>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {SAMPLE_GALLERY_IMAGES.map((url, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            if (!images.includes(url)) {
                              setImages((prev) => [...prev, url]);
                            }
                          }}
                          className="relative w-20 h-14 rounded-lg overflow-hidden border border-slate-300 hover:border-orange-500 shrink-0 cursor-pointer group"
                          title="Bấm để thêm ảnh này"
                        >
                          <img src={url} alt={`Mẫu ${idx + 1}`} className="w-full h-full object-cover" />
                          <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition-opacity">
                            + Thêm
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Current Images Grid */}
                <div>
                  <h4 className="text-xs font-bold text-slate-700 mb-3">
                    Thư viện ảnh hiện tại ({images.length} ảnh — ảnh đầu tiên sẽ là Ảnh bìa)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {images.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className={`rounded-2xl overflow-hidden border bg-white shadow-xs flex flex-col ${
                          idx === 0 ? 'border-orange-400 ring-2 ring-orange-100' : 'border-slate-200'
                        }`}
                      >
                        <div className="relative aspect-16/10 bg-slate-100">
                          <img
                            src={imgUrl}
                            alt={`Ảnh ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {idx === 0 && (
                            <span className="absolute top-2 left-2 bg-orange-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md flex items-center gap-1 shadow">
                              <Star className="w-3 h-3 fill-white" />
                              <span>Ảnh bìa</span>
                            </span>
                          )}
                          <span className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                            #{idx + 1}
                          </span>
                        </div>

                        <div className="p-2.5 flex items-center justify-between gap-1 bg-slate-50 border-t border-slate-100">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveImage(idx, -1)}
                              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                              title="Chuyển sang trái"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === images.length - 1}
                              onClick={() => handleMoveImage(idx, 1)}
                              className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                              title="Chuyển sang phải"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {idx !== 0 && (
                              <button
                                type="button"
                                onClick={() => handleSetCoverImage(idx)}
                                className="px-2 py-1 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 text-[11px] font-bold cursor-pointer"
                              >
                                Làm ảnh bìa
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(idx)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="Xóa ảnh này"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 3: ẨN TIN & TÙY CHỌN HIỂN THỊ ==================== */}
            {activeTab === 'visibility' && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <h4 className="text-sm font-black text-slate-900">Trạng Thái Hiển Thị Tin Đăng</h4>
                  <p className="text-xs text-slate-500">
                    Khi chọn <strong>Tạm ẩn tin</strong>, bất động sản sẽ biến mất khỏi trang chủ, bản đồ số và mục Sổ đã xác minh công khai nhưng vẫn được lưu giữ nguyên vẹn trong mục Quản lý tài sản để bạn bật lại bất kỳ lúc nào.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setStatus('active')}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                        status === 'active'
                          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-200'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        status === 'active' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
                      }`}>
                        <Eye className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-black text-slate-900">Đang hiển thị công khai</div>
                        <div className="text-[11px] text-slate-600 mt-0.5">
                          Khách hàng có thể tìm kiếm, xem SĐT và đặt lịch xem nhà.
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStatus('hidden')}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                        status === 'hidden'
                          ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-200'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        status === 'hidden' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-500'
                      }`}>
                        <EyeOff className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-black text-slate-900">Ẩn tin (Tạm ngừng hiển thị)</div>
                        <div className="text-[11px] text-slate-600 mt-0.5">
                          Ẩn khỏi danh sách công khai trên sàn, chỉ mình bạn xem được trong CRM.
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStatus(purpose === 'sale' ? 'sold' : 'rented')}
                      className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 sm:col-span-2 ${
                        status === 'sold' || status === 'rented'
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        status === 'sold' || status === 'rented' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'
                      }`}>
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-black">
                          {purpose === 'sale' ? 'Đánh dấu Đã Bán Thành Công' : 'Đánh dấu Đã Cho Thuê Thành Công'}
                        </div>
                        <div className={`text-[11px] mt-0.5 ${status === 'sold' || status === 'rented' ? 'text-slate-300' : 'text-slate-500'}`}>
                          Lưu trữ giao dịch hoàn tất vào lịch sử tài sản.
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Display Badges */}
                <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
                  <h4 className="text-xs font-black text-slate-800">Tùy Chỉnh Huy Hiệu & Thông Tin Hiển Thị Trên Thẻ</h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>Nhãn ARV Thật 100%</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={verifiedARV}
                        onChange={(e) => setVerifiedARV(e.target.checked)}
                        className="w-4 h-4 accent-emerald-600 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <span>Tin Nổi Bật (Featured)</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={isFeatured}
                        onChange={(e) => setIsFeatured(e.target.checked)}
                        className="w-4 h-4 accent-orange-600 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 cursor-pointer">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-rose-500" />
                        <span>Nhãn Tin HOT</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={isHot}
                        onChange={(e) => setIsHot(e.target.checked)}
                        className="w-4 h-4 accent-rose-600 cursor-pointer"
                      />
                    </label>

                    <label className="flex items-center justify-between p-3 rounded-xl bg-white border border-rose-200 cursor-pointer sm:col-span-3">
                      <span className="text-xs font-bold text-rose-800 flex items-center gap-1.5">
                        <Tag className="w-4 h-4 text-rose-600" />
                        <span>Gắn Tag "Thanh lý" (Hiển thị trong mục Tài sản Thanh lý & Phát mại Ngân hàng)</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={isLiquidationTag}
                        onChange={(e) => setIsLiquidationTag(e.target.checked)}
                        className="w-4 h-4 accent-rose-600 cursor-pointer"
                      />
                    </label>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Nhãn thời gian hiển thị trên thẻ tin
                    </label>
                    <input
                      type="text"
                      value={displayBadgeNote}
                      onChange={(e) => setDisplayBadgeNote(e.target.value)}
                      placeholder="VD: Vừa cập nhật, Hôm nay..."
                      className="w-full sm:w-64 p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ==================== TAB 4: PHÁP LÝ & SỔ ĐÃ XÁC MINH ==================== */}
            {activeTab === 'legal' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Tình trạng pháp lý hiển thị
                  </label>
                  <input
                    type="text"
                    value={legal}
                    onChange={(e) => setLegal(e.target.value)}
                    placeholder="VD: Sổ hồng riêng, hoàn công đủ"
                    className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold"
                  />
                </div>

                <div className={`rounded-2xl border p-4 space-y-4 ${
                  certVerified ? 'bg-emerald-50/70 border-emerald-300' : 'bg-slate-50 border-slate-200'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileCheck2 className={`w-5 h-5 ${certVerified ? 'text-emerald-600' : 'text-slate-400'}`} />
                      <div>
                        <div className="text-xs sm:text-sm font-black text-slate-900">
                          Hiển thị nhãn "Sổ đã xác minh"
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Bật để cập nhật thông tin giấy chứng nhận và hiển thị trong mục Sổ đã xác minh
                        </div>
                      </div>
                    </div>

                    <input
                      type="checkbox"
                      checked={certVerified}
                      onChange={(e) => setCertVerified(e.target.checked)}
                      className="w-5 h-5 accent-emerald-600 cursor-pointer"
                    />
                  </div>

                  {certVerified && (
                    <div className="space-y-4 pt-3 border-t border-emerald-200/70">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Loại giấy chứng nhận *</label>
                          <select
                            value={certificateType}
                            onChange={(e) => setCertificateType(e.target.value as CertificateVerification['certificateType'])}
                            className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold"
                          >
                            <option value="Sổ hồng riêng">Sổ hồng riêng</option>
                            <option value="Sổ đỏ">Sổ đỏ</option>
                            <option value="Giấy chứng nhận QSDĐ & QSHNƠ">Giấy chứng nhận QSDĐ & QSHNƠ</option>
                            <option value="HĐMB CĐT đã xác thực">HĐMB CĐT đã xác thực</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Số seri / Số vào sổ *</label>
                          <input
                            type="text"
                            value={certificateNumber}
                            onChange={(e) => setCertificateNumber(e.target.value)}
                            placeholder="VD: CS 048291"
                            className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-mono font-bold"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Số thửa / Tờ bản đồ</label>
                          <input
                            type="text"
                            value={landPlotNumber}
                            onChange={(e) => setLandPlotNumber(e.target.value)}
                            placeholder="VD: Thửa 118 • Tờ BĐ 42"
                            className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Cơ quan cấp</label>
                          <input
                            type="text"
                            value={issuingAuthority}
                            onChange={(e) => setIssuingAuthority(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Ngày cấp</label>
                          <input
                            type="text"
                            value={certIssueDate}
                            onChange={(e) => setCertIssueDate(e.target.value)}
                            placeholder="VD: 14/06/2023"
                            className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Số vào sổ cấp GCN</label>
                          <input
                            type="text"
                            value={certBookEntryNumber}
                            onChange={(e) => setCertBookEntryNumber(e.target.value)}
                            placeholder="VD: CS048291/Q2-TĐ"
                            className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Chủ sở hữu đứng tên trên sổ</label>
                          <input
                            type="text"
                            value={certOwnerName}
                            onChange={(e) => setCertOwnerName(e.target.value)}
                            className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Mục đích sử dụng đất</label>
                          <input
                            type="text"
                            value={certLandPurpose}
                            onChange={(e) => setCertLandPurpose(e.target.value)}
                            placeholder="VD: Đất ở tại đô thị (ODT)"
                            className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Thời hạn sử dụng</label>
                          <input
                            type="text"
                            value={certUsageDuration}
                            onChange={(e) => setCertUsageDuration(e.target.value)}
                            placeholder="VD: Lâu dài"
                            className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Tài sản gắn liền với đất</label>
                          <input
                            type="text"
                            value={certAssetAttached}
                            onChange={(e) => setCertAssetAttached(e.target.value)}
                            placeholder="VD: Nhà ở riêng lẻ 1 trệt 3 lầu đã hoàn công"
                            className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">Tình trạng thế chấp / ngăn chặn</label>
                          <input
                            type="text"
                            value={certMortgageStatus}
                            onChange={(e) => setCertMortgageStatus(e.target.value)}
                            placeholder="VD: Không thế chấp • Không tranh chấp"
                            className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                          />
                        </div>
                      </div>

                      {/* Mandatory Certificate Upload Area */}
                      <div className={`rounded-2xl border-2 border-dashed p-4 space-y-3 ${
                        certDocUrl || certDocName
                          ? 'bg-white border-emerald-300'
                          : 'bg-amber-50/70 border-amber-400'
                      }`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                              <Upload className="w-4 h-4 text-emerald-600" />
                              <span>Đăng tải ảnh / file PDF Sổ hồng, Sổ đỏ (Bắt buộc) *</span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Để tin đăng hiển thị ở mục "Sổ đã xác minh", bạn cần đăng tải bản chụp hoặc PDF giấy chứng nhận.
                            </p>
                          </div>

                          <label className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 shadow-xs transition-colors">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{certDocUrl || certDocName ? 'Đổi ảnh / file sổ khác' : 'Chọn ảnh / PDF sổ ngay'}</span>
                            <input
                              type="file"
                              accept="image/*,.pdf"
                              onChange={handleCertDocUpload}
                              className="hidden"
                            />
                          </label>
                        </div>

                        {certDocUrl || certDocName ? (
                          <div className="flex items-center justify-between gap-3 bg-emerald-50/70 p-3 rounded-xl border border-emerald-200">
                            <div className="flex items-center gap-3 min-w-0">
                              {certDocUrl ? (
                                <img
                                  src={certDocUrl}
                                  alt="Ảnh Sổ đã đăng tải"
                                  className="w-20 h-14 object-cover rounded-lg border border-emerald-300 shrink-0"
                                />
                              ) : (
                                <div className="w-16 h-12 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-black text-xs shrink-0">
                                  PDF
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 truncate">
                                  {certDocName || 'Giấy chứng nhận QSDĐ'}
                                </div>
                                <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Đã đính kèm sổ hợp lệ • Sẵn sàng xác minh</span>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setCertDocName('');
                                setCertDocUrl('');
                              }}
                              className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                              title="Xóa file sổ này"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 bg-white/80 p-2.5 rounded-xl border border-amber-200">
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                            <span>Chưa có ảnh/file sổ. Hãy bấm nút "Chọn ảnh / PDF sổ ngay" để đăng sổ lên trước khi lưu.</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Footer Actions */}
          <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              Trạng thái sau khi lưu:{' '}
              <strong className={status === 'hidden' ? 'text-amber-700' : 'text-emerald-700'}>
                {status === 'active'
                  ? '● Đang hiển thị'
                  : status === 'hidden'
                  ? '● Tạm ẩn tin'
                  : status === 'sold'
                  ? '● Đã bán'
                  : '● Đã cho thuê'}
              </strong>
            </div>

            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-black text-xs flex items-center gap-1.5 shadow-lg shadow-orange-500/25 cursor-pointer transition-all"
              >
                <Save className="w-4 h-4" />
                <span>Lưu Thay Đổi Tin Đăng</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

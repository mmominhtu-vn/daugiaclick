import React, { useState, useMemo } from 'react';
import { 
  Search, 
  MapPin, 
  Home, 
  DollarSign, 
  Maximize, 
  Filter, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  Compass, 
  Layers, 
  Map as MapIcon,
  ChevronDown,
  Building2,
  Navigation,
  Tag
} from 'lucide-react';
import { FilterState } from '../types';
import { getAllCities, getDistrictsOfCity, getWardsOfDistrict } from '../data/administrativeData';

interface HeroProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  onSearch: () => void;
  isMapView: boolean;
  setIsMapView: (val: boolean) => void;
  onOpenAiTools: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  filters,
  setFilters,
  onSearch,
  isMapView,
  setIsMapView,
  onOpenAiTools,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Administrative dynamic cascading lists
  const cities = useMemo(() => getAllCities(), []);
  const availableDistricts = useMemo(() => getDistrictsOfCity(filters.city), [filters.city]);
  const availableWards = useMemo(() => getWardsOfDistrict(filters.city, filters.district), [filters.city, filters.district]);

  const quickChips = [
    { label: 'TP. Thủ Đức', city: 'TP. Hồ Chí Minh', district: 'TP. Thủ Đức', ward: 'all' },
    { label: 'Q.2 cũ (Thảo Điền/An Phú)', city: 'TP. Hồ Chí Minh', district: 'Quận 2 cũ (nay thuộc TP. Thủ Đức)', ward: 'all' },
    { label: 'Q.9 cũ (Vinhomes Grand Park)', city: 'TP. Hồ Chí Minh', district: 'Quận 9 cũ (nay thuộc TP. Thủ Đức)', ward: 'all' },
    { label: 'Quận 1 Trung Tâm', city: 'TP. Hồ Chí Minh', district: 'Quận 1', ward: 'all' },
    { label: 'Nam Từ Liêm (Tây Mỗ/Lumi)', city: 'TP. Hà Nội', district: 'Quận Nam Từ Liêm', ward: 'Phường Tây Mỗ (Lumi / Smart City)' },
    { label: 'Cầu Giấy, Hà Nội', city: 'TP. Hà Nội', district: 'Quận Cầu Giấy', ward: 'all' },
    { label: 'Bình Thạnh (Vinhomes CP)', city: 'TP. Hồ Chí Minh', district: 'Quận Bình Thạnh', ward: 'all' },
  ];

  const handlePurposeChange = (purpose: 'sale' | 'rent' | 'project') => {
    setFilters(prev => ({ ...prev, purpose }));
  };

  const handleQuickChipSelect = (chip: typeof quickChips[0]) => {
    setFilters(prev => ({
      ...prev,
      city: chip.city,
      district: chip.district,
      ward: chip.ward,
      keyword: '',
    }));
    onSearch();
  };

  const handleCityChange = (newCity: string) => {
    setFilters(prev => ({
      ...prev,
      city: newCity,
      district: 'all',
      ward: 'all',
    }));
  };

  const handleDistrictChange = (newDistrict: string) => {
    setFilters(prev => ({
      ...prev,
      district: newDistrict,
      ward: 'all',
    }));
  };

  const handleWardChange = (newWard: string) => {
    setFilters(prev => ({
      ...prev,
      ward: newWard,
    }));
  };

  return (
    <div className="relative bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-white overflow-hidden py-7 sm:py-14 lg:py-20 px-3.5 sm:px-6 lg:px-8">
      {/* Background Subtle Modern Glow and Architectural Image */}
      <div 
        className="absolute inset-0 opacity-20 bg-cover bg-center mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=2000&q=80')`
        }}
      />
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-orange-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto text-center">
        {/* ARV Pill Badge */}
        <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-3 py-1.5 rounded-2xl sm:rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-orange-400 text-[11px] sm:text-sm font-semibold mb-4 sm:mb-6">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
            <span>CHUẨN DỮ LIỆU ARV</span>
          </span>
          <span className="hidden sm:inline text-white/40">•</span>
          <span className="text-white">AI ĐỐI SOÁT ĐỊA GIỚI 2026</span>
        </div>

        {/* Main Heading */}
        <h1 className="text-2xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white mb-3 sm:mb-4 leading-tight text-balance">
          Nhà Đất Tốt - Giá Tốt - <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500">Chính Sách Vay Tốt</span>
        </h1>

        {/* Subtitle */}
        <p className="max-w-3xl mx-auto text-sm sm:text-lg text-slate-300 mb-5 sm:mb-10 font-normal leading-relaxed">
          Nền tảng công nghệ bất động sản AI PropTech tiên phong loại bỏ 100% tin ảo.
          Tra cứu chính xác theo Tỉnh/Thành, Quận/Huyện (bao gồm cả quận cũ & mới sáp nhập) và Xã/Phường mới nhất.
        </p>

        {/* Search Engine Container */}
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-3 sm:p-5 shadow-2xl border border-white/20 text-slate-800 text-left transition-all">
          {/* Tabs: Mua Bán / Cho Thuê / Dự Án */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-200">
            <div className="grid grid-cols-3 sm:flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
              <button
                type="button"
                onClick={() => handlePurposeChange('sale')}
                className={`px-2 sm:px-6 py-2.5 sm:py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                  filters.purpose === 'sale'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span className="sm:hidden">Mua bán</span>
                <span className="hidden sm:inline">Mua bán nhà đất</span>
              </button>

              <button
                type="button"
                onClick={() => handlePurposeChange('rent')}
                className={`px-2 sm:px-6 py-2.5 sm:py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                  filters.purpose === 'rent'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Cho thuê
              </button>

              <button
                type="button"
                onClick={() => handlePurposeChange('project')}
                className={`px-2 sm:px-6 py-2.5 sm:py-2 min-h-[42px] sm:min-h-0 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                  filters.purpose === 'project'
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Dự án mới
              </button>
            </div>

            {/* Map vs List View Switch */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setIsMapView(!isMapView)}
                className={`w-full sm:w-auto justify-center flex items-center gap-1.5 px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 rounded-xl sm:rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  isMapView 
                    ? 'bg-orange-50 border-orange-300 text-orange-700' 
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {isMapView ? <Layers className="w-3.5 h-3.5 text-orange-600" /> : <MapIcon className="w-3.5 h-3.5 text-slate-500" />}
                <span>{isMapView ? 'Chuyển sang Danh sách' : 'Xem trên Bản đồ số'}</span>
              </button>
            </div>
          </div>

          {/* Row 1: Administrative Location Cascade (Tỉnh/Thành -> Quận/Huyện cũ & mới -> Xã/Phường mới) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3">
            {/* Tỉnh / Thành Phố */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1 flex items-center justify-between">
                <span>1. Tỉnh / Thành phố</span>
                {filters.city !== 'all' && (
                  <button 
                    type="button" 
                    onClick={() => handleCityChange('all')}
                    className="text-[10px] text-orange-600 hover:underline cursor-pointer lowercase"
                  >
                    (Bỏ chọn)
                  </button>
                )}
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-orange-500 absolute left-3 top-3.5 pointer-events-none" />
                <select
                  value={filters.city}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-slate-900 text-xs sm:text-sm font-semibold focus:ring-2 focus:ring-orange-500 focus:outline-hidden transition-all appearance-none cursor-pointer"
                >
                  <option value="all">Toàn quốc (Tất cả Tỉnh/Thành)</option>
                  {cities.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>

            {/* Quận / Huyện (kèm Quận cũ) */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1 flex items-center justify-between">
                <span>2. Quận / Huyện (Kèm quận cũ)</span>
                {filters.district !== 'all' && (
                  <button 
                    type="button" 
                    onClick={() => handleDistrictChange('all')}
                    className="text-[10px] text-orange-600 hover:underline cursor-pointer lowercase"
                  >
                    (Bỏ chọn)
                  </button>
                )}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-orange-500 absolute left-3 top-3.5 pointer-events-none" />
                <select
                  value={filters.district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-slate-900 text-xs sm:text-sm font-semibold focus:ring-2 focus:ring-orange-500 focus:outline-hidden transition-all appearance-none cursor-pointer"
                >
                  <option value="all">Tất cả Quận / Huyện</option>
                  {availableDistricts.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name} {d.note ? `• ${d.note}` : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>

            {/* Xã / Phường mới */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1 flex items-center justify-between">
                <span>3. Xã / Phường mới</span>
                {filters.ward !== 'all' && (
                  <button 
                    type="button" 
                    onClick={() => handleWardChange('all')}
                    className="text-[10px] text-orange-600 hover:underline cursor-pointer lowercase"
                  >
                    (Bỏ chọn)
                  </button>
                )}
              </label>
              <div className="relative">
                <Navigation className="w-4 h-4 text-orange-500 absolute left-3 top-3.5 pointer-events-none" />
                <select
                  value={filters.ward}
                  onChange={(e) => handleWardChange(e.target.value)}
                  disabled={availableWards.length === 0 && filters.district === 'all'}
                  className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-slate-900 text-xs sm:text-sm font-semibold focus:ring-2 focus:ring-orange-500 focus:outline-hidden transition-all appearance-none cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                  <option value="all">
                    {filters.district === 'all' ? 'Chọn Quận/Huyện trước để xem Xã/Phường' : 'Tất cả Xã / Phường'}
                  </option>
                  {availableWards.map((w) => (
                    <option key={w.id} value={w.name}>
                      {w.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Row 2: Keyword, Type, Price, Submit CTA */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3">
            {/* Search Input: Street / Keyword / Project */}
            <div className="md:col-span-5 relative">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Tên đường / Tòa nhà / Dự án / Từ khóa
              </label>
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={filters.keyword}
                  onChange={(e) => setFilters(prev => ({ ...prev, keyword: e.target.value }))}
                  placeholder="Nhập tên đường, số nhà, hoặc từ khóa (VD: Mai Chí Thọ, Sổ hồng...)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-slate-900 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-orange-500 focus:outline-hidden transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Property Type Dropdown */}
            <div className="md:col-span-3 relative">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Loại bất động sản
              </label>
              <div className="relative">
                <Home className="w-4 h-4 text-slate-500 absolute left-3 top-3 pointer-events-none" />
                <select
                  value={filters.propertyType}
                  onChange={(e) => setFilters(prev => ({ ...prev, propertyType: e.target.value }))}
                  className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-slate-900 text-xs sm:text-sm font-semibold focus:ring-2 focus:ring-orange-500 focus:outline-hidden transition-all appearance-none cursor-pointer"
                >
                  <option value="all">Tất cả loại hình</option>
                  <option value="apartment">Căn hộ / Chung cư</option>
                  <option value="house">Nhà phố / Liền kề</option>
                  <option value="villa">Biệt thự cao cấp</option>
                  <option value="land">Đất nền thổ cư</option>
                  <option value="commercial">Mặt bằng kinh doanh</option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3 pointer-events-none" />
              </div>
            </div>

            {/* Price Range Dropdown */}
            <div className="md:col-span-2 relative">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                Khoảng giá
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-500 absolute left-2.5 top-3 pointer-events-none" />
                <select
                  value={filters.priceRange}
                  onChange={(e) => setFilters(prev => ({ ...prev, priceRange: e.target.value }))}
                  className="w-full pl-8 pr-7 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-slate-900 text-xs sm:text-sm font-semibold focus:ring-2 focus:ring-orange-500 focus:outline-hidden transition-all appearance-none cursor-pointer"
                >
                  <option value="all">Tất cả giá</option>
                  {filters.purpose === 'rent' ? (
                    <>
                      <option value="under15">Dưới 15 Tr/th</option>
                      <option value="15to30">15 - 30 Tr/th</option>
                      <option value="30to60">30 - 60 Tr/th</option>
                      <option value="over60">Trên 60 Tr/th</option>
                    </>
                  ) : (
                    <>
                      <option value="under3">Dưới 3 Tỷ</option>
                      <option value="3to6">3 - 6 Tỷ</option>
                      <option value="6to12">6 - 12 Tỷ</option>
                      <option value="12to25">12 - 25 Tỷ</option>
                      <option value="over25">Trên 25 Tỷ</option>
                    </>
                  )}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2 top-3 pointer-events-none" />
              </div>
            </div>

            {/* Search Submit CTA Button */}
            <div className="md:col-span-2 flex items-end">
              <button
                type="button"
                onClick={onSearch}
                className="w-full h-11 sm:h-10 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-1.5 shadow-md shadow-orange-600/30 transition-all cursor-pointer transform active:scale-98"
              >
                <Search className="w-4 h-4" />
                <span>Tìm kiếm</span>
              </button>
            </div>
          </div>

          {/* Quick Filters & Advanced Filters Toggle */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 pt-3 mt-1 text-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap -mx-1 px-1 sm:mx-0 sm:px-0">
              <span className="text-slate-600 font-semibold flex items-center gap-1 shrink-0 whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Khu vực:
              </span>
              {quickChips.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleQuickChipSelect(chip)}
                  className="px-3 py-1.5 sm:py-1 rounded-full bg-slate-100 hover:bg-orange-100 hover:text-orange-700 text-slate-700 font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  {chip.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setFilters(prev => ({ ...prev, liquidationOnly: !prev.liquidationOnly, purpose: 'sale' }));
                  onSearch();
                }}
                className={`px-3 py-1.5 sm:py-1 rounded-full font-bold transition-colors cursor-pointer inline-flex items-center gap-1 border shrink-0 whitespace-nowrap ${
                  filters.liquidationOnly
                    ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                    : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
                }`}
              >
                <Tag className="w-3 h-3" />
                <span>Tag: Thanh lý (VIB)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-orange-700 hover:text-orange-800 font-bold flex items-center justify-center sm:justify-end gap-1.5 py-1.5 sm:py-0 cursor-pointer sm:ml-auto whitespace-nowrap"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>{showAdvanced ? 'Thu gọn bộ lọc' : 'Bộ lọc nâng cao (Pháp lý, Hướng, ARV)'}</span>
            </button>
          </div>

          {/* Expanded Advanced Filters */}
          {showAdvanced && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 mt-3 border-t border-slate-200 animate-in fade-in slide-in-from-top-1 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Diện tích</label>
                <select
                  value={filters.areaRange}
                  onChange={(e) => setFilters(prev => ({ ...prev, areaRange: e.target.value }))}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium"
                >
                  <option value="all">Tất cả diện tích</option>
                  <option value="under50">Dưới 50 m²</option>
                  <option value="50to80">50 - 80 m²</option>
                  <option value="80to120">80 - 120 m²</option>
                  <option value="over120">Trên 120 m²</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Số phòng ngủ</label>
                <select
                  value={filters.bedrooms}
                  onChange={(e) => setFilters(prev => ({ ...prev, bedrooms: e.target.value }))}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium"
                >
                  <option value="all">Bất kỳ số PN</option>
                  <option value="1">1 Phòng ngủ</option>
                  <option value="2">2 Phòng ngủ</option>
                  <option value="3">3 Phòng ngủ</option>
                  <option value="4+">4+ Phòng ngủ</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tình trạng pháp lý</label>
                <select
                  value={filters.legal}
                  onChange={(e) => setFilters(prev => ({ ...prev, legal: e.target.value }))}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium"
                >
                  <option value="all">Tất cả pháp lý</option>
                  <option value="verified_certificate">✓ Sổ đã xác minh (Đã đối soát ARV)</option>
                  <option value="pink_book">Sổ đỏ / Sổ hồng riêng</option>
                  <option value="contract">Hợp đồng mua bán CĐT</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hướng nhà / Ban công</label>
                <select
                  value={filters.orientation}
                  onChange={(e) => setFilters(prev => ({ ...prev, orientation: e.target.value }))}
                  className="w-full p-2.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium"
                >
                  <option value="all">Tất cả các hướng</option>
                  <option value="Đông Nam">Đông Nam (Mát mẻ)</option>
                  <option value="Nam">Nam</option>
                  <option value="Đông">Đông</option>
                  <option value="Tây">Tây</option>
                  <option value="Tây Bắc">Tây Bắc</option>
                  <option value="Đông Bắc">Đông Bắc</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* 4 Core Pillars of ARV Platform */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4 mt-6 sm:mt-10 text-left">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 sm:p-4 backdrop-blur-xs flex items-start gap-2.5 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-white leading-snug">100% Địa chỉ thật</div>
              <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5 leading-snug">Số nhà, tên đường công khai minh bạch</div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 sm:p-4 backdrop-blur-xs flex items-start gap-2.5 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-white leading-snug">AI Thẩm định giá</div>
              <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5 leading-snug">So sánh 10,000+ giao dịch theo quý</div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 sm:p-4 backdrop-blur-xs flex items-start gap-2.5 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-white leading-snug">Bộ lọc Anti-Fake</div>
              <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5 leading-snug">Tự động triệt tiêu tin rác, tin câu khách</div>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-3 sm:p-4 backdrop-blur-xs flex items-start gap-2.5 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-white leading-snug">Đăng tin 30 giây</div>
              <div className="text-[11px] sm:text-xs text-slate-400 mt-0.5 leading-snug">Trợ lý AI viết bài chuẩn SEO & chấm điểm</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

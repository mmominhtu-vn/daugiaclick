import React, { useMemo, useState } from 'react';
import {
  MapPin,
  Compass,
  ZoomIn,
  ZoomOut,
  ShieldCheck,
  X,
  ExternalLink,
  School,
  Train,
  Hospital,
  Search,
} from 'lucide-react';
import { Property } from '../types';

interface InteractiveMapProps {
  properties: Property[];
  selectedProperty: Property | null;
  onSelectProperty: (property: Property) => void;
  onOpenDetails: (property: Property) => void;
}

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  properties,
  selectedProperty,
  onSelectProperty,
  onOpenDetails,
}) => {
  const [activeDistrict, setActiveDistrict] = useState<string>('all');
  const [areaKeyword, setAreaKeyword] = useState<string>('');
  const [showAreaSuggestions, setShowAreaSuggestions] = useState<boolean>(false);
  const [activeAmenity, setActiveAmenity] = useState<string>('all');
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const districts = [
    { id: 'all', name: 'Toàn bộ khu vực' },
    { id: 'TP. Thủ Đức', name: 'TP. Thủ Đức' },
    { id: 'Quận 1', name: 'Quận 1' },
    { id: 'Quận 7', name: 'Quận 7' },
    { id: 'Tỉnh Bình Dương', name: 'Bình Dương' },
    { id: 'Cầu Giấy', name: 'Cầu Giấy' },
    { id: 'Nam Từ Liêm', name: 'Nam Từ Liêm' },
  ];

  // Dynamic area suggestions built from all available properties (cities, districts, wards)
  const areaSuggestions = useMemo(() => {
    const counts = new Map<string, { label: string; sub: string; query: string; count: number }>();

    properties.forEach((p) => {
      if (p.city) {
        const key = `city:${p.city}`;
        const prev = counts.get(key);
        counts.set(key, {
          label: p.city,
          sub: 'Tỉnh / Thành phố',
          query: p.city,
          count: (prev?.count || 0) + 1,
        });
      }
      if (p.district) {
        const key = `dist:${p.district}|${p.city}`;
        const prev = counts.get(key);
        counts.set(key, {
          label: p.district,
          sub: p.city || 'Quận / Huyện',
          query: p.district,
          count: (prev?.count || 0) + 1,
        });
      }
      if (p.ward) {
        const key = `ward:${p.ward}|${p.district}`;
        const prev = counts.get(key);
        counts.set(key, {
          label: p.ward,
          sub: `${p.district}${p.city ? `, ${p.city}` : ''}`,
          query: p.ward,
          count: (prev?.count || 0) + 1,
        });
      }
    });

    const allSuggestions = Array.from(counts.values()).sort((a, b) => b.count - a.count);
    const q = normalizeVietnamese(areaKeyword);
    if (!q) return allSuggestions.slice(0, 8);

    return allSuggestions
      .filter(
        (s) =>
          normalizeVietnamese(s.label).includes(q) ||
          normalizeVietnamese(s.sub).includes(q)
      )
      .slice(0, 8);
  }, [properties, areaKeyword]);

  const filtered = useMemo(() => {
    const q = normalizeVietnamese(areaKeyword);

    return properties.filter((p) => {
      if (activeDistrict !== 'all') {
        const target = normalizeVietnamese(activeDistrict);
        const distNorm = normalizeVietnamese(p.district || '');
        const cityNorm = normalizeVietnamese(p.city || '');
        if (!distNorm.includes(target) && !cityNorm.includes(target)) {
          return false;
        }
      }

      if (q) {
        const haystack = normalizeVietnamese(
          `${p.city || ''} ${p.district || ''} ${p.ward || ''} ${p.address || ''} ${p.title || ''}`
        );
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [properties, activeDistrict, areaKeyword]);

  // Display up to 24 evenly distributed pins on the stylized canvas so the map stays clean
  const mapPins = useMemo(() => filtered.slice(0, 24), [filtered]);

  return (
    <div className="bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl relative flex flex-col lg:flex-row h-[650px]">
      {/* Map Control Bar Top Overlay */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        {/* District Filter Chips & Area Keyword Search Input */}
        <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto bg-slate-900/95 backdrop-blur-md p-2 rounded-2xl border border-slate-700/70 shadow-xl max-w-full">
          <div className="flex items-center gap-1 px-2 py-1 text-xs font-bold text-orange-400 shrink-0">
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Khu vực:</span>
          </div>

          {/* Area Keyword Search Input */}
          <div className="relative min-w-[200px] sm:min-w-[240px] flex-1 sm:flex-initial">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={areaKeyword}
              onFocus={() => setShowAreaSuggestions(true)}
              onBlur={() => setTimeout(() => setShowAreaSuggestions(false), 160)}
              onChange={(e) => {
                setAreaKeyword(e.target.value);
                if (activeDistrict !== 'all') setActiveDistrict('all');
                setShowAreaSuggestions(true);
              }}
              placeholder="Nhập khu vực, quận, đường, tỉnh..."
              className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-slate-800/95 border border-slate-600/80 text-xs text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
            />
            {areaKeyword && (
              <button
                type="button"
                onClick={() => setAreaKeyword('')}
                title="Xóa từ khóa khu vực"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-700 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}

            {/* Quick Autocomplete Area Dropdown */}
            {showAreaSuggestions && areaSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-40 max-h-60 overflow-y-auto">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-950/80 border-b border-slate-800">
                  Gợi ý khu vực ({areaSuggestions.length})
                </div>
                {areaSuggestions.map((item) => (
                  <button
                    key={`${item.label}-${item.sub}`}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setAreaKeyword(item.query);
                      setActiveDistrict('all');
                      setShowAreaSuggestions(false);
                    }}
                    className="w-full px-3 py-2 text-left hover:bg-slate-800 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer border-b border-slate-800/60 last:border-b-0"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate flex items-center gap-1.5">
                        <MapPin className="w-3 h-3 text-orange-400 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate pl-4.5">
                        {item.sub}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-orange-300 bg-orange-500/15 px-1.5 py-0.5 rounded-md shrink-0">
                      {item.count} tin
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="hidden sm:block w-[1px] h-5 bg-slate-700/80 mx-0.5" />

          {districts.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setActiveDistrict(d.id);
                setAreaKeyword('');
              }}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeDistrict === d.id && !areaKeyword
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {d.name}
            </button>
          ))}
        </div>

        {/* Amenity Layers Filter */}
        <div className="hidden xl:flex items-center gap-1 pointer-events-auto bg-slate-900/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-700/60 shadow-lg text-xs">
          <button
            type="button"
            onClick={() => setActiveAmenity(activeAmenity === 'metro' ? 'all' : 'metro')}
            className={`px-2.5 py-1 rounded-lg flex items-center gap-1 font-medium transition-colors cursor-pointer ${
              activeAmenity === 'metro' ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Train className="w-3.5 h-3.5" />
            <span>Tuyến Metro</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveAmenity(activeAmenity === 'school' ? 'all' : 'school')}
            className={`px-2.5 py-1 rounded-lg flex items-center gap-1 font-medium transition-colors cursor-pointer ${
              activeAmenity === 'school' ? 'bg-amber-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <School className="w-3.5 h-3.5" />
            <span>Trường Quốc tế</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveAmenity(activeAmenity === 'hospital' ? 'all' : 'hospital')}
            className={`px-2.5 py-1 rounded-lg flex items-center gap-1 font-medium transition-colors cursor-pointer ${
              activeAmenity === 'hospital' ? 'bg-rose-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Hospital className="w-3.5 h-3.5" />
            <span>Bệnh viện</span>
          </button>
        </div>
      </div>

      {/* Main Visual Map Canvas */}
      <div className="relative flex-1 bg-slate-950 overflow-hidden select-none">
        {/* Stylized Modern Dark-mode Vector Map Canvas */}
        <div
          className="absolute inset-0 opacity-80 transition-transform duration-300"
          style={{ transform: `scale(${zoomLevel})` }}
        >
          {/* Simulated Geographic Grid, River and Arterial Roads */}
          <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.8" />
              </pattern>
              <linearGradient id="riverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0284c7" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#0369a1" stopOpacity="0.6" />
              </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />

            {/* Sông Sài Gòn Flow Simulation Curve */}
            <path
              d="M -50,300 C 150,150 250,450 480,280 C 650,150 750,400 1000,220 C 1200,80 1400,320 1600,180"
              fill="none"
              stroke="url(#riverGrad)"
              strokeWidth="52"
              strokeLinecap="round"
            />
            {/* Metro Line 1 Route Simulation */}
            <path
              d="M 60,480 C 220,380 420,310 650,220 C 850,150 1100,120 1400,90"
              fill="none"
              stroke="#3b82f6"
              strokeWidth="4"
              strokeDasharray="6 4"
            />

            {/* Major Arterial Roads */}
            <path d="M 0,200 L 1600,450" stroke="#334155" strokeWidth="6" />
            <path d="M 400,0 L 450,1000" stroke="#334155" strokeWidth="5" />
            <path d="M 850,0 L 780,1000" stroke="#334155" strokeWidth="5" />
          </svg>
        </div>

        {/* Metro Stations & Amenities Points */}
        {activeAmenity === 'metro' && (
          <>
            <div className="absolute top-[28%] left-[45%] z-10 flex items-center gap-1.5 bg-blue-900/90 text-blue-200 border border-blue-400 text-[10px] font-bold px-2 py-0.5 rounded-md shadow-lg pointer-events-none">
              <Train className="w-3 h-3 text-cyan-300" />
              Ga Metro An Phú
            </div>
            <div className="absolute top-[35%] left-[28%] z-10 flex items-center gap-1.5 bg-blue-900/90 text-blue-200 border border-blue-400 text-[10px] font-bold px-2 py-0.5 rounded-md shadow-lg pointer-events-none">
              <Train className="w-3 h-3 text-cyan-300" />
              Ga Thảo Điền
            </div>
          </>
        )}

        {/* Interactive Property Markers */}
        <div className="absolute inset-0 p-8 pointer-events-none">
          {mapPins.map((item, index) => {
            // Evenly spread markers across the map viewport below the top control bar
            const row = Math.floor(index / 6);
            const col = index % 6;
            const top = `${26 + row * 16 + ((col % 2) * 4)}%`;
            const left = `${14 + col * 14 + ((row % 2) * 4)}%`;

            const isSelected = selectedProperty?.id === item.id;

            return (
              <div
                key={item.id}
                style={{ top, left }}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto transition-all duration-300 z-10 hover:z-30"
              >
                <button
                  type="button"
                  onClick={() => onSelectProperty(item)}
                  title={`${item.title} — ${item.address}`}
                  className={`group relative flex items-center gap-1 px-3 py-1.5 rounded-full font-black text-xs shadow-xl transition-all cursor-pointer transform hover:scale-110 active:scale-95 ${
                    isSelected
                      ? 'bg-orange-500 text-white ring-4 ring-orange-400/50 scale-110'
                      : 'bg-slate-900/95 hover:bg-orange-600 text-white border border-slate-700/80 hover:border-orange-500'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-orange-400 group-hover:text-white" />
                  <span>
                    {item.price > 0 ? `${item.price} ${item.priceUnit}` : 'Thương lượng'}
                  </span>
                  {item.verifiedARV && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Selected Property Float Card Preview on Map */}
        {selectedProperty && (
          <div className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-96 z-30 bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-2xl p-4 shadow-2xl text-white animate-in fade-in slide-in-from-bottom-2">
            <button
              type="button"
              onClick={() => onSelectProperty(null as any)}
              className="absolute top-2.5 right-2.5 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex gap-3">
              <img
                src={selectedProperty.images[0]}
                alt={selectedProperty.title}
                className="w-24 h-24 rounded-xl object-cover shrink-0"
              />
              <div className="flex flex-col justify-between overflow-hidden">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      ARV {selectedProperty.arvScore}/100
                    </span>
                    <span className="text-[10px] text-slate-400">• {selectedProperty.type}</span>
                  </div>
                  <h4 className="text-xs font-bold text-white line-clamp-2 leading-snug">
                    {selectedProperty.title}
                  </h4>
                </div>

                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-base font-extrabold text-orange-400">
                    {selectedProperty.price > 0
                      ? `${selectedProperty.price} ${selectedProperty.priceUnit}`
                      : 'Thương lượng'}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    ({selectedProperty.area} m² - {selectedProperty.bedrooms} PN)
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400 truncate max-w-[200px]" title={selectedProperty.address}>
                {selectedProperty.address}
              </span>
              <button
                type="button"
                onClick={() => onOpenDetails(selectedProperty)}
                className="font-bold text-orange-400 hover:text-orange-300 flex items-center gap-1 cursor-pointer"
              >
                <span>Chi tiết</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Map Zoom & Controls Bottom Left */}
        <div className="absolute bottom-4 left-4 z-20 flex items-center gap-1 bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700">
          <button
            type="button"
            onClick={() => setZoomLevel((prev) => Math.min(prev + 0.15, 1.6))}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            title="Phóng to"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel((prev) => Math.max(prev - 0.15, 0.85))}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            title="Thu nhỏ"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <div className="w-[1px] h-4 bg-slate-700 mx-1" />
          <button
            type="button"
            onClick={() => setZoomLevel(1)}
            className="px-2 py-1 text-[11px] font-semibold text-slate-300 hover:text-white cursor-pointer"
          >
            Đặt lại
          </button>
        </div>
      </div>

      {/* Side Listing Column on Map */}
      <div className="w-full lg:w-96 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <span>Bất động sản trên bản đồ</span>
              <span className="px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold">
                {filtered.length}
              </span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5 truncate">
              {areaKeyword.trim()
                ? `Kết quả khu vực: "${areaKeyword.trim()}"`
                : activeDistrict !== 'all'
                ? `Đang lọc khu vực: ${activeDistrict}`
                : 'Vị trí số nhà thật 100% đã được kiểm định'}
            </p>
          </div>
          {(areaKeyword || activeDistrict !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setAreaKeyword('');
                setActiveDistrict('all');
              }}
              className="text-[11px] font-bold text-orange-400 hover:text-orange-300 shrink-0 cursor-pointer"
            >
              Xóa lọc
            </button>
          )}
        </div>

        {/* Scrollable list */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="text-center py-10 px-4 space-y-3">
              <div className="w-10 h-10 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                <Search className="w-5 h-5" />
              </div>
              <div className="text-xs font-bold text-slate-200">
                Không tìm thấy bất động sản nào cho từ khóa "{areaKeyword || activeDistrict}"
              </div>
              <button
                type="button"
                onClick={() => {
                  setAreaKeyword('');
                  setActiveDistrict('all');
                }}
                className="px-3.5 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold cursor-pointer"
              >
                Hiển thị tất cả khu vực
              </button>
            </div>
          ) : (
            filtered.map((item) => {
              const isSelected = selectedProperty?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectProperty(item)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex gap-3 ${
                    isSelected
                      ? 'bg-slate-800 border-orange-500 shadow-md ring-1 ring-orange-500/40'
                      : 'bg-slate-950/70 border-slate-800 hover:bg-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="w-20 h-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 flex flex-col justify-between overflow-hidden">
                    <div>
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs font-black text-orange-400">
                          {item.price > 0 ? `${item.price} ${item.priceUnit}` : 'Thương lượng'}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                          ARV {item.arvScore}
                        </span>
                      </div>
                      <h5 className="text-xs font-bold text-white line-clamp-1">
                        {item.title}
                      </h5>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        {item.address}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                      <span>{item.area} m² • {item.bedrooms} PN</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDetails(item);
                        }}
                        className="text-orange-400 hover:underline font-bold cursor-pointer"
                      >
                        Xem chi tiết
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

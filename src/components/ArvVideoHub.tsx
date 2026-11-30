import React, { useState, useMemo } from 'react';
import { 
  Play, 
  Video, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  MapPin, 
  Search, 
  Flame, 
  Compass, 
  Film, 
  Layers, 
  PlusCircle, 
  Eye, 
  Clock, 
  Heart, 
  Building2,
  ChevronRight,
  Filter
} from 'lucide-react';
import { ArvVideo, VideoCategory } from '../types';
import { getAllCities, getDistrictsOfCity } from '../data/administrativeData';

interface ArvVideoHubProps {
  videos: ArvVideo[];
  onSelectVideo: (video: ArvVideo) => void;
  onOpenUpload: () => void;
  onOpenPropertyDetails: (propertyId: string) => void;
}

export const ArvVideoHub: React.FC<ArvVideoHubProps> = ({
  videos,
  onSelectVideo,
  onOpenUpload,
  onOpenPropertyDetails,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<VideoCategory>('all');
  const [keyword, setKeyword] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [districtFilter, setDistrictFilter] = useState('all');

  const cities = getAllCities();
  const districts = getDistrictsOfCity(cityFilter);

  const categories: { id: VideoCategory; label: string; icon: string }[] = [
    { id: 'all', label: 'Tất cả video', icon: '🌟' },
    { id: 'shorts', label: 'ARV Shorts (Dọc 9:16)', icon: '📱' },
    { id: 'tour', label: 'Tour Nhà Thật 4K', icon: '🏡' },
    { id: 'flycam', label: 'Flycam Tiến Độ Dự Án', icon: '🚁' },
    { id: 'review', label: 'Review Căn Hộ Chuyên Sâu', icon: '🔍' },
    { id: 'legal', label: 'Pháp Lý & Quy Hoạch', icon: '📜' },
  ];

  // Filtering videos
  const filteredVideos = useMemo(() => {
    return videos.filter(v => {
      // Category filter
      if (selectedCategory !== 'all') {
        if (selectedCategory === 'shorts' && v.format !== 'vertical') return false;
        if (selectedCategory !== 'shorts' && v.category !== selectedCategory) return false;
      }

      // Keyword search
      if (keyword.trim()) {
        const kw = keyword.toLowerCase();
        const matchTitle = v.title.toLowerCase().includes(kw);
        const matchDesc = v.description.toLowerCase().includes(kw);
        const matchAddr = v.propertySnippet.address.toLowerCase().includes(kw);
        const matchTags = v.tags.some(t => t.toLowerCase().includes(kw));
        if (!matchTitle && !matchDesc && !matchAddr && !matchTags) return false;
      }

      // City filter
      if (cityFilter !== 'all') {
        const cTarget = cityFilter.toLowerCase();
        const vCity = v.propertySnippet.city.toLowerCase();
        if (!vCity.includes(cTarget) && !cTarget.includes(vCity)) return false;
      }

      // District filter
      if (districtFilter !== 'all') {
        const dTarget = districtFilter.toLowerCase();
        const vDist = v.propertySnippet.district.toLowerCase();
        const vAddr = v.propertySnippet.address.toLowerCase();
        if (!vDist.includes(dTarget) && !dTarget.includes(vDist) && !vAddr.includes(dTarget)) return false;
      }

      return true;
    });
  }, [videos, selectedCategory, keyword, cityFilter, districtFilter]);

  // Separate shorts & long-form
  const shortsVideos = useMemo(() => {
    return filteredVideos.filter(v => v.format === 'vertical');
  }, [filteredVideos]);

  const longVideos = useMemo(() => {
    return filteredVideos.filter(v => v.format === 'horizontal');
  }, [filteredVideos]);

  // Featured spotlight video
  const spotlightVideo = videos.find(v => v.id === 'vid-l01') || videos[0];

  return (
    <div className="space-y-10 animate-in fade-in pb-16">
      {/* Top Hero Banner of ARV Video Hub */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-slate-900 border border-slate-800 text-white shadow-2xl p-6 sm:p-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold border border-orange-500/30">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <span>DAUGIA VIDEO HUB • VIDEO.DAUGIA.CLICK</span>
              <span className="text-white/60">|</span>
              <span className="text-white">CHUẨN XÁC THỰC 100%</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
              Xem Nhà Thật Qua <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500">Thước Phim 4K & Shorts</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-2xl font-normal leading-relaxed">
              Trải nghiệm bất động sản trực quan số 1 Việt Nam. Khảo sát thực tế từng ngóc ngách, soi biển số nhà, ngắm view ban công và bay flycam tiến độ xây dựng trước khi xuống tiền.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onOpenUpload}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-xs sm:text-sm shadow-xl shadow-orange-600/30 flex items-center gap-2 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Đính Kèm & Đăng Video (Max 60s)</span>
              </button>

              <button
                onClick={() => setSelectedCategory('shorts')}
                className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 flex items-center gap-2 transition-all cursor-pointer"
              >
                <Flame className="w-4 h-4 text-orange-400" />
                <span>Lướt ARV Shorts</span>
              </button>
            </div>
          </div>

          {/* Spotlight Video Preview Card */}
          <div className="lg:col-span-5">
            <div 
              onClick={() => onSelectVideo(spotlightVideo)}
              className="group relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-700/80 shadow-2xl cursor-pointer hover:border-orange-500/60 transition-all"
            >
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={spotlightVideo.thumbnail}
                  alt={spotlightVideo.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                
                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-orange-600 text-white flex items-center justify-center shadow-xl group-hover:scale-115 transition-transform">
                    <Play className="w-6 h-6 fill-white ml-0.5" />
                  </div>
                </div>

                <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                  Nổi Bật
                </div>

                <div className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-xs text-white text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-400" />
                  <span>{spotlightVideo.duration}</span>
                </div>
              </div>

              <div className="p-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-orange-400 font-bold">{spotlightVideo.propertySnippet.price}</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    ARV {spotlightVideo.arvScore}/100
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white group-hover:text-orange-400 transition-colors line-clamp-1">
                  {spotlightVideo.title}
                </h4>
                <div className="text-[11px] text-slate-400 truncate flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-orange-500 shrink-0" />
                  <span className="truncate">{spotlightVideo.propertySnippet.address}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs & Filter Toolbar */}
      <div className="space-y-4">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                selectedCategory === cat.id
                  ? 'bg-orange-600 text-white shadow-md shadow-orange-600/30'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Location & Search Toolbar */}
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
          {/* Keyword Search */}
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm video theo tên dự án, đường, người quay..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 font-medium"
            />
          </div>

          {/* City */}
          <div className="sm:col-span-3">
            <select
              value={cityFilter}
              onChange={(e) => {
                setCityFilter(e.target.value);
                setDistrictFilter('all');
              }}
              className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800"
            >
              <option value="all">Toàn quốc (Tất cả Tỉnh/Thành)</option>
              {cities.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>

          {/* District */}
          <div className="sm:col-span-4">
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="w-full p-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800"
            >
              <option value="all">Tất cả Quận / Huyện (kèm quận cũ)</option>
              {districts.map(d => (
                <option key={d.id} value={d.name}>
                  {d.name} {d.note ? `• ${d.note}` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 1: ARV SHORTS / REELS (9:16 VERTICAL CARDS) */}
      {(selectedCategory === 'all' || selectedCategory === 'shorts') && shortsVideos.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-xs">
                <Flame className="w-4 h-4 fill-white" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  ARV Shorts – Xem Nhanh 60 Giây
                </h2>
                <p className="text-xs text-slate-500">
                  Lướt video dọc kiểu Reels/TikTok khám phá từng căn nhà thật
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedCategory('shorts')}
              className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
            >
              <span>Xem tất cả ({shortsVideos.length})</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Grid of Vertical 9:16 Shorts Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {shortsVideos.map((vid) => (
              <div
                key={vid.id}
                onClick={() => onSelectVideo(vid)}
                className="group relative aspect-[9/16] rounded-2xl overflow-hidden bg-slate-900 shadow-md hover:shadow-2xl transition-all cursor-pointer border border-slate-200 hover:border-orange-500"
              >
                <img
                  src={vid.thumbnail}
                  alt={vid.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/30" />

                {/* Top Creator Badge */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-white">
                  <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-xs px-2 py-1 rounded-full border border-white/10 text-[10px] font-bold">
                    <img
                      src={vid.creator.avatar}
                      alt={vid.creator.name}
                      className="w-4 h-4 rounded-full object-cover"
                    />
                    <span className="truncate max-w-[80px]">{vid.creator.name}</span>
                  </div>

                  <span className="bg-emerald-600/90 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">
                    {vid.arvScore}
                  </span>
                </div>

                {/* Center Play Button on hover */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 rounded-full bg-orange-600 text-white flex items-center justify-center shadow-xl transform scale-90 group-hover:scale-100 transition-transform">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </div>
                </div>

                {/* Bottom Card Content */}
                <div className="absolute bottom-3 left-3 right-3 text-white space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black text-amber-300">
                      {vid.propertySnippet.price}
                    </span>
                    <span className="text-[10px] text-slate-300 flex items-center gap-1 font-medium">
                      <Eye className="w-3 h-3" />
                      {(vid.views / 1000).toFixed(1)}k
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-white line-clamp-2 leading-snug group-hover:text-orange-300 transition-colors">
                    {vid.title}
                  </h3>

                  <div className="text-[10px] text-slate-300 truncate flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-orange-400 shrink-0" />
                    <span className="truncate">{vid.propertySnippet.district}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 2: LONG-FORM HOUSE TOUR, FLYCAM & REVIEW (16:9 CARDS) */}
      {(selectedCategory === 'all' || selectedCategory !== 'shorts') && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                <Film className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  House Tour 4K & Flycam Tiến Độ Dự Án
                </h2>
                <p className="text-xs text-slate-500">
                  Phim tư liệu chuyên sâu, bóc tách pháp lý và tiến độ xây dựng thực tế
                </p>
              </div>
            </div>

            <span className="text-xs font-semibold text-slate-500">
              {longVideos.length} video dài
            </span>
          </div>

          {longVideos.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 text-slate-500 text-sm">
              Không tìm thấy video dài nào phù hợp với bộ lọc hiện tại.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {longVideos.map((vid) => (
                <div
                  key={vid.id}
                  onClick={() => onSelectVideo(vid)}
                  className="group bg-white rounded-2xl overflow-hidden border border-slate-200 hover:border-orange-400 shadow-xs hover:shadow-xl transition-all cursor-pointer flex flex-col"
                >
                  {/* Thumbnail 16:9 */}
                  <div className="relative aspect-video overflow-hidden bg-slate-900">
                    <img
                      src={vid.thumbnail}
                      alt={vid.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />

                    {/* Play button overlay */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-orange-600 text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-white ml-0.5" />
                      </div>
                    </div>

                    {/* Category Pill */}
                    <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md border border-white/10 uppercase">
                      {vid.category === 'flycam' ? '🚁 Flycam' : vid.category === 'legal' ? '📜 Pháp lý' : '🏡 House Tour'}
                    </div>

                    {/* Duration badge */}
                    <div className="absolute bottom-3 right-3 bg-black/80 text-white text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-400" />
                      <span>{vid.duration}</span>
                    </div>

                    {/* ARV score badge */}
                    <div className="absolute bottom-3 left-3 bg-emerald-600/90 text-white text-[10px] font-black px-2 py-0.5 rounded-md flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      ARV {vid.arvScore}/100
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-orange-600 font-black text-sm">
                          {vid.propertySnippet.price}
                        </span>
                        <span className="text-slate-500 text-[11px]">
                          {vid.views.toLocaleString()} lượt xem
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-orange-600 transition-colors line-clamp-2 leading-snug">
                        {vid.title}
                      </h3>

                      <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                        {vid.description}
                      </p>
                    </div>

                    {/* Creator & Address footer */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <img
                          src={vid.creator.avatar}
                          alt={vid.creator.name}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                        <span className="font-semibold text-slate-700 truncate max-w-[120px]">
                          {vid.creator.name}
                        </span>
                      </div>

                      <span className="text-[11px] text-slate-400 font-medium">
                        {vid.createdAt}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

import React from 'react';
import { 
  Flame, 
  Play, 
  ChevronRight, 
  ShieldCheck, 
  Eye, 
  Clock, 
  Sparkles, 
  Video as VideoIcon,
  MapPin
} from 'lucide-react';
import { ArvVideo } from '../types';

interface HomeVideoSectionProps {
  videos: ArvVideo[];
  onSelectVideo: (video: ArvVideo) => void;
  onViewAllVideos: () => void;
}

export const HomeVideoSection: React.FC<HomeVideoSectionProps> = ({
  videos,
  onSelectVideo,
  onViewAllVideos,
}) => {
  const shortsList = videos.filter(v => v.format === 'vertical').slice(0, 4);
  const featuredLong = videos.find(v => v.format === 'horizontal') || videos[0];

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-red-600 text-xs font-bold mb-2">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
            <Flame className="w-3.5 h-3.5 fill-red-600" />
            <span>ARV VIDEO & SHORTS (MỚI)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Khám Phá Nhà Thật Qua Video 4K & Shorts 60s
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Xem thực tế ngõ ngách, chất lượng nội thất và tiến độ dự án từ chính chủ và môi giới xác thực
          </p>
        </div>

        <button
          onClick={onViewAllVideos}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer shrink-0"
        >
          <span>Khám phá kho video ARV</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Showcase Grid: 4 Shorts + 1 Big Long-form Video Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: 4 Vertical Shorts (lg:col-span-8) */}
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {shortsList.map((vid) => (
            <div
              key={vid.id}
              onClick={() => onSelectVideo(vid)}
              className="group relative aspect-[9/16] rounded-2xl overflow-hidden bg-slate-950 shadow-sm hover:shadow-xl transition-all cursor-pointer border border-slate-200 hover:border-orange-500 flex flex-col justify-end p-3"
            >
              <img
                src={vid.thumbnail}
                alt={vid.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/20" />

              {/* ARV Score Badge */}
              <div className="absolute top-2.5 left-2.5 z-10 bg-emerald-600/90 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                <ShieldCheck className="w-2.5 h-2.5" />
                {vid.arvScore}
              </div>

              {/* Play icon overlay */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <div className="w-10 h-10 rounded-full bg-orange-600 text-white flex items-center justify-center shadow-lg transform scale-90 group-hover:scale-100 transition-transform">
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                </div>
              </div>

              {/* Bottom text */}
              <div className="relative z-10 text-white space-y-0.5">
                <div className="text-xs font-black text-amber-300">
                  {vid.propertySnippet.price}
                </div>
                <h4 className="text-[11px] font-bold text-white line-clamp-2 leading-tight group-hover:text-orange-300 transition-colors">
                  {vid.title}
                </h4>
                <div className="text-[9px] text-slate-300 truncate">
                  {vid.propertySnippet.district}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Featured Big 16:9 Long Video (lg:col-span-5) */}
        {featuredLong && (
          <div 
            onClick={() => onSelectVideo(featuredLong)}
            className="lg:col-span-5 group relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-md hover:shadow-2xl transition-all cursor-pointer flex flex-col justify-end p-6 text-white"
          >
            <img
              src={featuredLong.thumbnail}
              alt={featuredLong.title}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/30" />

            {/* Badges */}
            <div className="absolute top-5 left-5 z-10 flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                Flycam 4K
              </span>
              <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs text-amber-300 text-[10px] font-bold">
                {featuredLong.duration}
              </span>
            </div>

            {/* Play Button */}
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="w-14 h-14 rounded-full bg-orange-600 text-white flex items-center justify-center shadow-2xl group-hover:scale-115 transition-transform">
                <Play className="w-6 h-6 fill-white ml-0.5" />
              </div>
            </div>

            {/* Bottom Info */}
            <div className="relative z-10 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xl font-black text-amber-400">
                  {featuredLong.propertySnippet.price}
                </span>
                <span className="text-xs text-slate-300">• {featuredLong.propertySnippet.address}</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-orange-300 transition-colors line-clamp-2">
                {featuredLong.title}
              </h3>
              <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                {featuredLong.description}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

import React from 'react';
import { 
  Building2, 
  MapPin, 
  Tag, 
  ArrowRight, 
  Sparkles, 
  FileCheck, 
  CheckCircle2 
} from 'lucide-react';
import { FEATURED_PROJECTS } from '../data/mockData';

interface ProjectsSectionProps {
  onSelectProject?: (projectName: string) => void;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  onSelectProject,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold mb-2">
            <Building2 className="w-3.5 h-3.5" />
            <span>ĐẠI ĐÔ THỊ & DỰ ÁN TRỌNG ĐIỂM 2026</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Dự Án Bất Động Sản Nổi Bật Toàn Quốc
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Được phân phối chính thức qua hệ thống ARV Partner với chính sách chiết khấu trực tiếp từ CĐT.
          </p>
        </div>

        <button 
          onClick={() => alert('Danh mục toàn bộ 120+ dự án đang được cập nhật liên tục trên ARV.')}
          className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
        >
          <span>Xem tất cả 120+ dự án</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {FEATURED_PROJECTS.map((project) => (
          <div
            key={project.id}
            className="group bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-xl hover:border-orange-300 transition-all flex flex-col sm:flex-row"
          >
            <div className="sm:w-2/5 relative overflow-hidden bg-slate-900 aspect-16/10 sm:aspect-auto">
              <img
                src={project.image}
                alt={project.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md text-amber-400 text-[10px] font-black px-2.5 py-1 rounded-lg border border-amber-400/20">
                {project.status}
              </div>
            </div>

            <div className="sm:w-3/5 p-5 flex flex-col justify-between">
              <div>
                <div className="text-[11px] font-bold text-orange-600 uppercase tracking-wider mb-1">
                  {project.developer}
                </div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-orange-600 transition-colors line-clamp-1">
                  {project.name}
                </h3>
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  <span className="truncate">{project.location}</span>
                </div>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-xs text-slate-500">Giá từ:</span>
                  <span className="text-lg font-black text-orange-600">
                    {project.priceFrom}
                  </span>
                </div>

                <div className="text-xs text-slate-600 mt-1 line-clamp-1">
                  Quy mô: <b>{project.scale}</b>
                </div>

                {/* Discount Tag */}
                <div className="mt-3 bg-amber-50 text-amber-900 text-xs font-semibold p-2 rounded-xl border border-amber-200 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                  <span className="truncate">{project.discount}</span>
                </div>
              </div>

              {/* Action */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex gap-1">
                  {project.tags.slice(0, 2).map((t, idx) => (
                    <span key={idx} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                      {t}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => alert(`Đã gửi yêu cầu bảng giá & mặt bằng dự án ${project.name} tới chuyên viên hỗ trợ ARV!`)}
                  className="px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Nhận bảng giá
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

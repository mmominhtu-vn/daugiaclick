import React from 'react';
import { 
  X, 
  Layers, 
  ShieldCheck, 
  Trash2, 
  ExternalLink,
  CheckCircle2,
  Maximize,
  DollarSign
} from 'lucide-react';
import { Property } from '../types';

interface ComparisonDrawerProps {
  compareList: Property[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onSelectProperty: (property: Property) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const ComparisonDrawer: React.FC<ComparisonDrawerProps> = ({
  compareList,
  onRemove,
  onClear,
  onSelectProperty,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-2 sm:p-4 animate-in fade-in">
      <div 
        className="bg-white rounded-3xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900">
              So Sánh Trực Diện Bất Động Sản ({compareList.length}/3)
            </h3>
          </div>

          <div className="flex items-center gap-3">
            {compareList.length > 0 && (
              <button
                onClick={onClear}
                className="text-xs text-rose-600 hover:text-rose-700 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa tất cả</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Comparison Content */}
        <div className="overflow-auto p-4 sm:p-6 flex-1">
          {compareList.length === 0 ? (
            <div className="text-center py-16 text-slate-400 text-sm">
              Chưa có bất động sản nào được chọn để so sánh. Hãy nhấn biểu tượng 
              <Layers className="w-4 h-4 inline-block mx-1 text-blue-500" />
              trên các thẻ bất động sản để so sánh.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {compareList.map((p) => (
                <div key={p.id} className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 flex flex-col relative">
                  <button
                    onClick={() => onRemove(p.id)}
                    className="absolute top-3 right-3 p-1 rounded-full bg-black/60 text-white hover:bg-rose-600 transition-colors cursor-pointer z-10"
                    title="Xóa khỏi so sánh"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  <img
                    src={p.images[0]}
                    alt={p.title}
                    className="w-full h-36 rounded-xl object-cover mb-3"
                  />

                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      ARV {p.arvScore}/100
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {p.type}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 line-clamp-2 mb-2">
                    {p.title}
                  </h4>

                  {/* Table Comparison Metrics */}
                  <div className="space-y-2 text-xs border-t border-slate-200 pt-3 flex-1">
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Mức giá:</span>
                      <span className="font-black text-orange-600 text-sm">
                        {p.price} {p.priceUnit}
                      </span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Đơn giá / m²:</span>
                      <span className="font-bold text-slate-800">
                        ~{p.pricePerM2} tr/m²
                      </span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Diện tích:</span>
                      <span className="font-bold text-slate-800">{p.area} m²</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Kết cấu:</span>
                      <span className="font-bold text-slate-800">{p.bedrooms} PN • {p.bathrooms} WC</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Hướng nhà:</span>
                      <span className="font-bold text-slate-800">{p.orientation}</span>
                    </div>

                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Pháp lý:</span>
                      <span className="font-bold text-emerald-600">{p.legal}</span>
                    </div>

                    <div className="py-1">
                      <span className="text-slate-500 block text-[11px] mb-0.5">Địa chỉ thật:</span>
                      <span className="font-medium text-slate-800 text-[11px] line-clamp-2">
                        {p.address}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onClose();
                      onSelectProperty(p);
                    }}
                    className="w-full mt-3 py-2 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Xem chi tiết tin</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

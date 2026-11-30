import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  PlusCircle, 
  Search, 
  PhoneCall, 
  MessageSquare, 
  Calendar, 
  Clock, 
  UserCheck, 
  TrendingUp, 
  ShieldCheck, 
  Eye, 
  Phone, 
  CheckCircle2, 
  AlertCircle, 
  Flame, 
  Zap, 
  Sparkles, 
  Copy, 
  ExternalLink, 
  FileSpreadsheet, 
  ChevronRight, 
  Filter, 
  MoreVertical, 
  Trash2, 
  Edit3, 
  Power, 
  ArrowUpRight,
  Send,
  X,
  MapPin,
  Tag,
  Check,
  FileCheck2,
  EyeOff,
  Share2
} from 'lucide-react';
import { Property, CustomerLead, LeadStatus, User, DirectChatTarget } from '../types';
import { EditPropertyModal } from './EditPropertyModal';
import { buildPropertyShareUrl, copyShareUrl } from '../utils/shareLink';

interface PropertyManagementViewProps {
  properties: Property[];
  leads: CustomerLead[];
  currentUser: User | null;
  onOpenPostModal: () => void;
  onOpenPropertyDetail: (property: Property) => void;
  onUpdateProperty: (updatedProperty: Property) => void;
  onUpdatePropertyStatus: (propertyId: string, status: 'active' | 'hidden' | 'sold' | 'rented') => void;
  onBoostProperty: (propertyId: string) => void;
  onDeleteProperty: (propertyId: string) => void;
  onUpdateLeadStatus: (leadId: string, status: LeadStatus) => void;
  onAddLeadNote: (leadId: string, note: string) => void;
  onRequireLogin: (reason?: string) => void;
  onStartDirectChat?: (target: DirectChatTarget) => void;
}

export const PropertyManagementView: React.FC<PropertyManagementViewProps> = ({
  properties,
  leads,
  currentUser,
  onOpenPostModal,
  onOpenPropertyDetail,
  onUpdateProperty,
  onUpdatePropertyStatus,
  onBoostProperty,
  onDeleteProperty,
  onUpdateLeadStatus,
  onAddLeadNote,
  onRequireLogin,
  onStartDirectChat,
}) => {
  // Active Main Sub-tab: 'properties' | 'leads'
  const [activeSubTab, setActiveSubTab] = useState<'properties' | 'leads'>('properties');

  // Property Filters
  const [propertyPurposeFilter, setPropertyPurposeFilter] = useState<'all' | 'sale' | 'rent'>('all');
  const [propertyStatusFilter, setPropertyStatusFilter] = useState<'all' | 'active' | 'hidden' | 'sold' | 'rented'>('all');
  const [propertyCertFilter, setPropertyCertFilter] = useState<'all' | 'verified_cert'>('all');
  const [propertySearch, setPropertySearch] = useState<string>('');

  // Leads CRM Filters
  const [selectedPropertyForLeads, setSelectedPropertyForLeads] = useState<string>('all');
  const [leadStatusFilter, setLeadStatusFilter] = useState<'all' | LeadStatus>('all');
  const [leadSearch, setLeadSearch] = useState<string>('');

  // Zalo Quick Script Modal
  const [activeZaloLead, setActiveZaloLead] = useState<CustomerLead | null>(null);
  const [copiedTemplateIndex, setCopiedTemplateIndex] = useState<number | null>(null);

  // New Note Modal
  const [activeNoteLead, setActiveNoteLead] = useState<CustomerLead | null>(null);
  const [newNoteText, setNewNoteText] = useState<string>('');

  // Boost notification state
  const [boostedId, setBoostedId] = useState<string | null>(null);

  // Edit Listing Modal & Save Feedback State
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [savedBannerTitle, setSavedBannerTitle] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  const handleCopyListingLink = async (prop: Property) => {
    const url = buildPropertyShareUrl(prop.id, prop.purpose);
    await copyShareUrl(url);
    setCopiedLinkId(prop.id);
    setTimeout(() => setCopiedLinkId(null), 2000);
  };

  const handleSaveEditedProperty = (updated: Property) => {
    onUpdateProperty(updated);
    setEditingProperty(null);
    setSavedBannerTitle(updated.title);
    setTimeout(() => {
      setSavedBannerTitle(null);
    }, 4500);
  };

  // Filtered Properties
  const filteredProperties = useMemo(() => {
    return properties.filter(p => {
      // Purpose filter
      if (propertyPurposeFilter !== 'all' && p.purpose !== propertyPurposeFilter) return false;
      
      // Status filter
      const pStatus = p.status || 'active';
      if (propertyStatusFilter !== 'all' && pStatus !== propertyStatusFilter) return false;

      // Verified certificate filter
      if (propertyCertFilter === 'verified_cert' && !p.certificateVerification?.verified) return false;

      // Search keyword
      if (propertySearch.trim()) {
        const q = propertySearch.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchAddr = p.address.toLowerCase().includes(q);
        const matchDist = p.district.toLowerCase().includes(q);
        if (!matchTitle && !matchAddr && !matchDist) return false;
      }

      return true;
    });
  }, [properties, propertyPurposeFilter, propertyStatusFilter, propertyCertFilter, propertySearch]);

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      // Property filter
      if (selectedPropertyForLeads !== 'all' && lead.propertyId !== selectedPropertyForLeads) {
        return false;
      }

      // Status filter
      if (leadStatusFilter !== 'all' && lead.status !== leadStatusFilter) {
        return false;
      }

      // Keyword search (Name or Phone or Property Title)
      if (leadSearch.trim()) {
        const q = leadSearch.toLowerCase();
        const matchName = lead.buyerName.toLowerCase().includes(q);
        const matchPhone = lead.buyerPhone.replace(/\s+/g, '').includes(q.replace(/\s+/g, ''));
        const matchTitle = lead.propertyTitle.toLowerCase().includes(q);
        if (!matchName && !matchPhone && !matchTitle) return false;
      }

      return true;
    });
  }, [leads, selectedPropertyForLeads, leadStatusFilter, leadSearch]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const totalProps = properties.length;
    const saleProps = properties.filter(p => p.purpose === 'sale').length;
    const rentProps = properties.filter(p => p.purpose === 'rent').length;
    const totalViews = properties.reduce((acc, p) => acc + (p.viewsCount || 340), 0);
    const totalLeads = leads.length;
    const newLeads = leads.filter(l => l.status === 'new').length;
    const hotLeads = leads.filter(l => l.customerScore === 'hot').length;

    return {
      totalProps,
      saleProps,
      rentProps,
      totalViews,
      totalLeads,
      newLeads,
      hotLeads,
    };
  }, [properties, leads]);

  // Handle boost action
  const handleBoost = (id: string) => {
    onBoostProperty(id);
    setBoostedId(id);
    setTimeout(() => {
      setBoostedId(null);
    }, 4000);
  };

  // Switch to leads tab filtered for a specific property
  const handleViewLeadsForProperty = (propId: string) => {
    setSelectedPropertyForLeads(propId);
    setActiveSubTab('leads');
  };

  // Handle save new note
  const handleSaveNote = () => {
    if (!activeNoteLead || !newNoteText.trim()) return;
    onAddLeadNote(activeNoteLead.id, newNoteText.trim());
    setNewNoteText('');
    setActiveNoteLead(null);
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Mã Lead', 'Họ tên khách hàng', 'Số điện thoại', 'Tài sản quan tâm', 'Giá tài sản', 'Thời gian xem SĐT', 'Trạng thái', 'Điểm tiềm năng'];
    const rows = filteredLeads.map(l => [
      l.id,
      `"${l.buyerName}"`,
      `"${l.buyerPhone}"`,
      `"${l.propertyTitle}"`,
      `"${l.propertyPrice}"`,
      `"${l.revealedAt}"`,
      `"${l.status === 'new' ? 'Mới xem SĐT' : l.status === 'contacted' ? 'Đã gọi' : l.status === 'appointment' ? 'Hẹn xem nhà' : l.status === 'negotiating' ? 'Đang thương lượng' : 'Đã chốt'}"`,
      `"${l.customerScore === 'hot' ? 'Hot Lead' : 'Tiềm năng'}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ARV_Khach_Hang_Xem_SDT_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Zalo Message Templates
  const getZaloTemplates = (lead: CustomerLead) => {
    return [
      {
        title: 'Mẫu 1: Chào hỏi & Mời xem nhà thực tế',
        text: `Chào anh/chị ${lead.buyerName}, tôi là chủ nhà/đại diện căn "${lead.propertyTitle}" trên DAUGIA.CLICK. Thấy anh/chị vừa bấm xem số điện thoại của tôi trên sàn. Căn nhà hiện đang sẵn sàng, anh/chị có tiện để hôm nay hoặc ngày mai ghé qua xem thực tế không ạ?`
      },
      {
        title: 'Mẫu 2: Gửi Sổ hồng & Hồ sơ pháp lý chuẩn ARV',
        text: `Chào anh/chị ${lead.buyerName}, tôi thấy anh/chị vừa quan tâm bất động sản "${lead.propertyTitle}". Tôi gửi anh/chị trọn bộ Sổ hồng, quy hoạch chi tiết và video quay 4K thực tế đã qua xác thực ARV để anh/chị tham khảo trước nhé!`
      },
      {
        title: 'Mẫu 3: Đàm phán giá tốt & Hỗ trợ gói vay ngân hàng',
        text: `Chào anh/chị ${lead.buyerName}, về căn "${lead.propertyTitle}" giá ${lead.propertyPrice} mà anh/chị vừa xem SĐT, nếu anh/chị thiện chí giao dịch sớm trong tuần, tôi sẵn sàng hỗ trợ bớt lộc và kết nối gói vay lãi suất ưu đãi từ ngân hàng đối tác ARV ạ.`
      }
    ];
  };

  const handleCopyTemplate = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedTemplateIndex(index);
    setTimeout(() => {
      setCopiedTemplateIndex(null);
    }, 2500);
  };

  return (
    <div className="space-y-8 animate-in fade-in pb-16">
      {/* Top Banner & Header */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-950 via-slate-900 to-slate-900 border border-slate-800 text-white shadow-2xl p-6 sm:p-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold border border-orange-500/30">
              <Building2 className="w-4 h-4 text-orange-400" />
              <span>HỆ THỐNG QUẢN TRỊ TÀI SẢN & KHÁCH HÀNG ARV CRM</span>
              <span className="text-white/40">•</span>
              <span className="text-emerald-400">THỜI GIAN THỰC</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
              Quản Lý Tài Sản & <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-orange-500">Khách Hàng Quan Tâm</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl font-normal leading-relaxed">
              Theo dõi toàn diện các tài sản đăng bán & cho thuê. Khi khách hàng bấm xem số điện thoại trên bài đăng của bạn, thông tin liên hệ và số điện thoại của họ sẽ được chuyển tiếp ngay vào đây.
            </p>
          </div>

          {/* Top Actions */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => {
                if (!currentUser) {
                  onRequireLogin('để đăng tin bất động sản mới theo chuẩn ARV');
                } else {
                  onOpenPostModal();
                }
              }}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-xs sm:text-sm shadow-xl shadow-orange-600/30 flex items-center gap-2 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Đăng Tài Sản Mới (30s)</span>
            </button>
          </div>
        </div>

        {/* Real-time Metrics Dashboard Bar */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
            <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5 mb-1">
              <Building2 className="w-3.5 h-3.5 text-orange-400" />
              <span>Tổng tài sản quản lý</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-white">
              {metrics.totalProps}
              <span className="text-xs font-normal text-slate-400 ml-1.5">
                ({metrics.saleProps} Bán • {metrics.rentProps} Thuê)
              </span>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
            <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5 mb-1">
              <Eye className="w-3.5 h-3.5 text-blue-400" />
              <span>Lượt xem tin thật</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-white">
              {metrics.totalViews.toLocaleString('vi-VN')}
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3.5 border border-white/10 relative overflow-hidden">
            <div className="text-[11px] font-semibold text-orange-300 flex items-center gap-1.5 mb-1">
              <Phone className="w-3.5 h-3.5 text-orange-400" />
              <span>Khách bấm xem SĐT</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-black text-orange-400">
                {metrics.totalLeads}
              </span>
              {metrics.newLeads > 0 && (
                <span className="text-[10px] bg-red-500/80 text-white font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                  +{metrics.newLeads} mới
                </span>
              )}
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
            <div className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5 mb-1">
              <Flame className="w-3.5 h-3.5 text-red-500" />
              <span>Khách cần gọi ngay</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-400">
              {metrics.hotLeads}
              <span className="text-xs font-normal text-slate-400 ml-1">Hot Lead</span>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3.5 border border-white/10 col-span-2 sm:col-span-4 lg:col-span-1">
            <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Chuẩn ARV</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-400">
              100%
              <span className="text-xs font-normal text-slate-400 ml-1">Tin thật</span>
            </div>
          </div>
        </div>
      </div>

      {/* Save Edit Success Banner */}
      {savedBannerTitle && (
        <div className="bg-emerald-600 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between animate-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
            <div>
              <div className="font-bold text-sm">Đã cập nhật thông tin tin đăng thành công!</div>
              <div className="text-xs opacity-90 truncate max-w-xl">
                "{savedBannerTitle}" đã được đồng bộ thay đổi trên toàn hệ thống ARV.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSavedBannerTitle(null)}
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Boost Success Notification Banner */}
      {boostedId && (
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between animate-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-yellow-200 animate-spin" />
            <div>
              <div className="font-bold text-sm">Đẩy tin TOP thành công với ARV AI!</div>
              <div className="text-xs opacity-90">Tài sản của bạn đã được ưu tiên hiển thị vị trí đầu bảng tìm kiếm và bản đồ số trong 24h.</div>
            </div>
          </div>
          <span className="text-xs bg-white/20 font-bold px-2.5 py-1 rounded-xl">Hoạt động</span>
        </div>
      )}

      {/* Main Mode Switcher: 2 Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveSubTab('properties')}
            className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeSubTab === 'properties'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Danh Sách Tài Sản ({properties.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('leads')}
            className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer relative ${
              activeSubTab === 'leads'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Phone className="w-4 h-4" />
            <span>Khách Hàng Quan Tâm (Leads CRM)</span>
            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
              metrics.newLeads > 0 
                ? 'bg-red-600 text-white animate-pulse' 
                : 'bg-orange-100 text-orange-700'
            }`}>
              {leads.length}
            </span>
          </button>
        </div>

        {activeSubTab === 'leads' && (
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Xuất file Excel / CSV ({filteredLeads.length})</span>
          </button>
        )}
      </div>

      {/* ==================== TAB 1: DANH SÁCH TÀI SẢN ==================== */}
      {activeSubTab === 'properties' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              {/* Search */}
              <div className="sm:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={propertySearch}
                  onChange={(e) => setPropertySearch(e.target.value)}
                  placeholder="Tìm tài sản theo tên dự án, đường, quận/huyện..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                />
              </div>

              {/* Purpose Filter */}
              <div className="sm:col-span-3">
                <select
                  value={propertyPurposeFilter}
                  onChange={(e) => setPropertyPurposeFilter(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 bg-slate-50 focus:bg-white"
                >
                  <option value="all">Mục đích: Tất cả (Bán & Thuê)</option>
                  <option value="sale">Chỉ tài sản Đăng Bán</option>
                  <option value="rent">Chỉ tài sản Cho Thuê</option>
                </select>
              </div>

              {/* Status Filter */}
              <div className="sm:col-span-4">
                <select
                  value={propertyStatusFilter}
                  onChange={(e) => setPropertyStatusFilter(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 bg-slate-50 focus:bg-white"
                >
                  <option value="all">Trạng thái: Tất cả trạng thái</option>
                  <option value="active">Đang hiển thị (Active)</option>
                  <option value="hidden">Tạm ẩn</option>
                  <option value="sold">Đã bán thành công</option>
                  <option value="rented">Đã cho thuê thành công</option>
                </select>
              </div>
            </div>

            {/* Sub Filter Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500 font-medium">Lọc nhanh:</span>
              <button
                type="button"
                onClick={() => { setPropertyPurposeFilter('all'); setPropertyStatusFilter('all'); setPropertyCertFilter('all'); }}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  propertyPurposeFilter === 'all' && propertyStatusFilter === 'all' && propertyCertFilter === 'all'
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Tất cả ({properties.length})
              </button>
              <button
                type="button"
                onClick={() => setPropertyPurposeFilter('sale')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  propertyPurposeFilter === 'sale'
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Đang Bán ({properties.filter(p => p.purpose === 'sale').length})
              </button>
              <button
                type="button"
                onClick={() => setPropertyPurposeFilter('rent')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  propertyPurposeFilter === 'rent'
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Cho Thuê ({properties.filter(p => p.purpose === 'rent').length})
              </button>
              <button
                type="button"
                onClick={() => setPropertyCertFilter(prev => prev === 'verified_cert' ? 'all' : 'verified_cert')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  propertyCertFilter === 'verified_cert'
                    ? 'bg-teal-600 text-white'
                    : 'bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100'
                }`}
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>Sổ đã xác minh ({properties.filter(p => p.certificateVerification?.verified).length})</span>
              </button>
            </div>
          </div>

          {/* Properties List */}
          {filteredProperties.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">Không tìm thấy tài sản nào phù hợp</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Hãy thử thay đổi điều kiện lọc hoặc tạo tài sản đăng bán / cho thuê mới với AI 30s.
              </p>
              <button
                type="button"
                onClick={onOpenPostModal}
                className="mt-4 px-4 py-2 bg-orange-600 text-white font-bold text-xs rounded-xl hover:bg-orange-500 transition-colors cursor-pointer"
              >
                Đăng tài sản mới
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProperties.map((prop) => {
                const propStatus = prop.status || 'active';
                const propLeads = leads.filter(l => l.propertyId === prop.id);
                const hasNewLeads = propLeads.some(l => l.status === 'new');

                return (
                  <div
                    key={prop.id}
                    className={`rounded-2xl border p-4 sm:p-5 shadow-xs hover:shadow-md transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 group ${
                      propStatus === 'hidden'
                        ? 'bg-amber-50/40 border-amber-200 opacity-85'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    {/* Left: Thumbnail & Info */}
                    <div className="flex items-start gap-4 flex-1">
                      <div
                        onClick={() => setEditingProperty(prop)}
                        className="relative w-28 sm:w-36 h-20 sm:h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 cursor-pointer"
                        title="Bấm để sửa ảnh hoặc thông tin tin"
                      >
                        <img
                          src={prop.images[0] || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80'}
                          alt={prop.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className={`absolute top-1.5 left-1.5 text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider text-white ${
                          prop.purpose === 'sale' ? 'bg-orange-600' : 'bg-blue-600'
                        }`}>
                          {prop.purpose === 'sale' ? 'Đang bán' : 'Cho thuê'}
                        </span>
                        <span className="absolute bottom-1.5 right-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/65 text-white">
                          {prop.images.length} ảnh
                        </span>
                      </div>

                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            propStatus === 'active' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : propStatus === 'hidden'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}>
                            {propStatus === 'active' ? '● Đang hiển thị' : propStatus === 'hidden' ? '● Tạm ẩn khỏi sàn' : '● Đã giao dịch'}
                          </span>

                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono font-semibold">
                            Mã: {prop.id.toUpperCase()}
                          </span>

                          <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                            ARV {prop.arvScore || 98}/100
                          </span>

                          {prop.certificateVerification?.verified && (
                            <span className="text-[10px] text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded font-bold inline-flex items-center gap-1">
                              <FileCheck2 className="w-3 h-3 text-teal-600" />
                              <span>Sổ đã xác minh ({prop.certificateVerification.certificateNumber})</span>
                            </span>
                          )}
                        </div>

                        <h3 
                          onClick={() => onOpenPropertyDetail(prop)}
                          className="text-sm sm:text-base font-bold text-slate-900 hover:text-orange-600 cursor-pointer line-clamp-1 leading-snug transition-colors"
                        >
                          {prop.title}
                        </h3>

                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                          <span className="line-clamp-1">{prop.address}</span>
                        </div>

                        <div className="flex items-center gap-4 text-xs font-bold pt-1">
                          <span className="text-orange-600 text-sm sm:text-base font-black">
                            {prop.price} {prop.priceUnit}
                          </span>
                          <span className="text-slate-400 font-normal">|</span>
                          <span className="text-slate-700 font-semibold">{prop.area} m²</span>
                          <span className="text-slate-400 font-normal">|</span>
                          <span className="text-slate-700 font-semibold">{prop.bedrooms} PN</span>
                        </div>
                      </div>
                    </div>

                    {/* Middle: Performance Metrics */}
                    <div className="flex items-center gap-3 sm:gap-6 bg-slate-50 p-3 rounded-xl border border-slate-100 shrink-0 w-full lg:w-auto justify-around">
                      <div className="text-center">
                        <div className="text-[10px] text-slate-500 font-medium flex items-center justify-center gap-1">
                          <Eye className="w-3 h-3 text-slate-400" />
                          <span>Lượt xem</span>
                        </div>
                        <div className="text-sm font-bold text-slate-900 mt-0.5">
                          {(prop.viewsCount || 420).toLocaleString('vi-VN')}
                        </div>
                      </div>

                      <div className="w-px h-8 bg-slate-200" />

                      {/* Phone Reveals Count (Leads) */}
                      <button
                        type="button"
                        onClick={() => handleViewLeadsForProperty(prop.id)}
                        className="text-center group/lead cursor-pointer"
                        title="Bấm để xem danh sách khách đã ấn xem SĐT"
                      >
                        <div className="text-[10px] text-orange-700 font-bold flex items-center justify-center gap-1">
                          <Phone className="w-3 h-3 text-orange-600" />
                          <span>Khách xem SĐT</span>
                        </div>
                        <div className="text-sm font-black text-orange-600 mt-0.5 flex items-center justify-center gap-1">
                          <span>{propLeads.length} khách</span>
                          {hasNewLeads && (
                            <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                          )}
                        </div>
                      </button>
                    </div>

                    {/* Right: Actions Bar */}
                    <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto shrink-0 justify-end">
                      {/* Edit Listing Button ("Sửa tin") */}
                      <button
                        type="button"
                        onClick={() => setEditingProperty(prop)}
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                        title="Sửa ảnh, sửa giá, ẩn tin và thông tin hiển thị"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-orange-400" />
                        <span>Sửa tin</span>
                      </button>

                      {/* Quick Hide / Show Toggle Button */}
                      <button
                        type="button"
                        onClick={() => onUpdatePropertyStatus(prop.id, propStatus === 'hidden' ? 'active' : 'hidden')}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                          propStatus === 'hidden'
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-600'
                            : 'bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-800 border-slate-200 hover:border-amber-300'
                        }`}
                        title={propStatus === 'hidden' ? 'Hiện lại tin trên sàn' : 'Ẩn tin khỏi trang chủ công khai'}
                      >
                        {propStatus === 'hidden' ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Hiện tin</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Ẩn tin</span>
                          </>
                        )}
                      </button>

                      {/* Share / Copy Unique Link */}
                      <button
                        type="button"
                        onClick={() => handleCopyListingLink(prop)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                          copiedLinkId === prop.id
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                        title="Sao chép link chia sẻ riêng của bài đăng này"
                      >
                        {copiedLinkId === prop.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Đã copy link</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5 text-orange-500" />
                            <span>Link tin</span>
                          </>
                        )}
                      </button>

                      {/* View Leads Button */}
                      <button
                        type="button"
                        onClick={() => handleViewLeadsForProperty(prop.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                          hasNewLeads
                            ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-md shadow-orange-500/20'
                            : 'bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200'
                        }`}
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>{propLeads.length} khách</span>
                      </button>

                      {/* Boost TOP */}
                      <button
                        type="button"
                        onClick={() => handleBoost(prop.id)}
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1 transition-colors cursor-pointer"
                        title="Đẩy tin lên vị trí đầu bảng tìm kiếm với AI"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span className="hidden sm:inline">Đẩy TOP</span>
                      </button>

                      {/* Status Toggle Dropdown */}
                      <select
                        value={propStatus}
                        onChange={(e) => onUpdatePropertyStatus(prop.id, e.target.value as any)}
                        className="p-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-slate-800 cursor-pointer"
                      >
                        <option value="active">Hiển thị</option>
                        <option value="hidden">Tạm ẩn</option>
                        <option value={prop.purpose === 'sale' ? 'sold' : 'rented'}>
                          {prop.purpose === 'sale' ? 'Đã bán' : 'Đã cho thuê'}
                        </option>
                      </select>

                      {/* Delete (inline confirm) */}
                      {confirmDeleteId === prop.id ? (
                        <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 rounded-xl px-2 py-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteProperty(prop.id);
                              setConfirmDeleteId(null);
                            }}
                            className="text-[11px] font-bold text-white bg-rose-600 hover:bg-rose-500 px-2 py-1 rounded-lg cursor-pointer"
                          >
                            Xác nhận xóa
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 px-1.5 py-1 cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(prop.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Xóa tin đăng"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: CRM KHÁCH HÀNG QUAN TÂM ==================== */}
      {activeSubTab === 'leads' && (
        <div className="space-y-6">
          {/* Golden Window Advice Card */}
          <div className="bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-orange-500/5 p-4 sm:p-5 rounded-2xl border border-orange-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <span>Khung Giờ Vàng Chăm Sóc Khách Hàng (Tăng 300% Tỷ Lệ Chốt)</span>
                  <span className="text-[10px] bg-red-600 text-white font-bold px-2 py-0.5 rounded-full animate-pulse">
                    Mẹo Độc Quyền ARV
                  </span>
                </h3>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                  Khi khách hàng bấm xem số điện thoại, họ đang có nhu cầu khảo sát thực tế rất cao. Hãy bấm nút <strong>"Gọi ngay"</strong> hoặc gửi <strong>"Kịch bản Zalo"</strong> trong vòng 15 phút đầu tiên để thiết lập lịch hẹn xem nhà!
                </p>
              </div>
            </div>
          </div>

          {/* Leads Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              {/* Search Lead */}
              <div className="sm:col-span-4 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder="Tìm khách theo Tên, Số điện thoại..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                />
              </div>

              {/* Filter by Property */}
              <div className="sm:col-span-5">
                <select
                  value={selectedPropertyForLeads}
                  onChange={(e) => setSelectedPropertyForLeads(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 bg-slate-50 focus:bg-white truncate"
                >
                  <option value="all">Tất cả tài sản ({properties.length} tài sản)</option>
                  {properties.map(p => (
                    <option key={p.id} value={p.id}>
                      [{p.purpose === 'sale' ? 'Bán' : 'Thuê'}] {p.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter by Lead Status */}
              <div className="sm:col-span-3">
                <select
                  value={leadStatusFilter}
                  onChange={(e) => setLeadStatusFilter(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 bg-slate-50 focus:bg-white"
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="new">🔴 Mới quan tâm (Chưa gọi)</option>
                  <option value="contacted">🟡 Đã liên hệ</option>
                  <option value="appointment">🟣 Hẹn xem nhà</option>
                  <option value="negotiating">🔵 Đang thương lượng</option>
                  <option value="closed">🟢 Đã chốt deal</option>
                </select>
              </div>
            </div>

            {/* Quick Status Tabs */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500 font-medium">Trạng thái:</span>
              <button
                type="button"
                onClick={() => setLeadStatusFilter('all')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  leadStatusFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Tất cả ({leads.length})
              </button>
              <button
                type="button"
                onClick={() => setLeadStatusFilter('new')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                  leadStatusFilter === 'new'
                    ? 'bg-red-600 text-white'
                    : 'bg-red-50 text-red-700 hover:bg-red-100'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                <span>Mới xem SĐT ({leads.filter(l => l.status === 'new').length})</span>
              </button>
              <button
                type="button"
                onClick={() => setLeadStatusFilter('contacted')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  leadStatusFilter === 'contacted'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                }`}
              >
                Đã gọi ({leads.filter(l => l.status === 'contacted').length})
              </button>
              <button
                type="button"
                onClick={() => setLeadStatusFilter('appointment')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  leadStatusFilter === 'appointment'
                    ? 'bg-purple-600 text-white'
                    : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                }`}
              >
                Hẹn xem nhà ({leads.filter(l => l.status === 'appointment').length})
              </button>
              <button
                type="button"
                onClick={() => setLeadStatusFilter('closed')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  leadStatusFilter === 'closed'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                Đã chốt cọc ({leads.filter(l => l.status === 'closed').length})
              </button>
            </div>
          </div>

          {/* Leads CRM Cards */}
          {filteredLeads.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <Phone className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">Chưa có khách hàng nào trong mục này</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Khi người dùng bấm xem số điện thoại trên bài đăng của bạn, hệ thống sẽ tự động cập nhật số điện thoại và thông tin liên hệ của họ vào danh sách này.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredLeads.map((lead) => {
                const isNew = lead.status === 'new';

                return (
                  <div
                    key={lead.id}
                    className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-xs transition-all space-y-4 ${
                      isNew ? 'border-red-300 ring-2 ring-red-100' : 'border-slate-200 hover:border-orange-300'
                    }`}
                  >
                    {/* Top Row: Customer Info & Status */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Customer identity */}
                      <div className="flex items-center gap-3">
                        <img
                          src={lead.buyerAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'}
                          alt={lead.buyerName}
                          className="w-12 h-12 rounded-2xl object-cover border-2 border-orange-400"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm sm:text-base font-black text-slate-900">
                              {lead.buyerName}
                            </h4>

                            {isNew && (
                              <span className="text-[10px] font-black bg-red-600 text-white px-2 py-0.5 rounded-full animate-pulse">
                                MỚI XEM SĐT
                              </span>
                            )}

                            {lead.customerScore === 'hot' && (
                              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full flex items-center gap-1 border border-amber-300">
                                <Flame className="w-3 h-3 text-red-500" />
                                <span>Hot Lead</span>
                              </span>
                            )}
                          </div>

                          {/* REVEALED PHONE NUMBER WITH DIRECT ACTIONS */}
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className="text-xs sm:text-sm font-mono font-black text-orange-600 bg-orange-50 px-2.5 py-1 rounded-lg border border-orange-200">
                              {lead.buyerPhone}
                            </span>

                            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Đã xác thực danh tính ARV</span>
                            </span>

                            <span className="text-xs text-slate-400">
                              • {lead.buyerRole || 'Khách tìm mua'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Status Dropdown & Timestamp */}
                      <div className="flex items-center gap-3 self-end sm:self-auto">
                        <div className="text-right">
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 justify-end">
                            <Clock className="w-3 h-3" />
                            <span>{lead.revealedAt}</span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-medium">
                            Nguồn: {lead.source}
                          </span>
                        </div>

                        {/* Interactive Status Changer */}
                        <select
                          value={lead.status}
                          onChange={(e) => onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)}
                          className={`p-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            lead.status === 'new'
                              ? 'bg-red-50 text-red-700 border-red-300'
                              : lead.status === 'contacted'
                              ? 'bg-amber-50 text-amber-800 border-amber-300'
                              : lead.status === 'appointment'
                              ? 'bg-purple-50 text-purple-800 border-purple-300'
                              : lead.status === 'negotiating'
                              ? 'bg-blue-50 text-blue-800 border-blue-300'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                          }`}
                        >
                          <option value="new">🔴 Mới xem SĐT (Chưa gọi)</option>
                          <option value="contacted">🟡 Đã liên hệ trao đổi</option>
                          <option value="appointment">🟣 Đã hẹn xem nhà</option>
                          <option value="negotiating">🔵 Đang đàm phán giá</option>
                          <option value="closed">🟢 Đã cọc thành công</option>
                        </select>
                      </div>
                    </div>

                    {/* Middle Row: Property Interested Details */}
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Tag className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                        <span className="text-slate-500">Tài sản khách quan tâm:</span>
                        <span className="font-bold text-slate-900 truncate max-w-md">
                          {lead.propertyTitle}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 font-semibold">
                        <span className="text-orange-600 font-bold">{lead.propertyPrice}</span>
                        <span className="text-slate-400">|</span>
                        <span className="text-slate-600">{lead.propertyAddress}</span>
                      </div>
                    </div>

                    {/* Notes & Timeline */}
                    {lead.notes && lead.notes.length > 0 && (
                      <div className="space-y-1.5 pl-3 border-l-2 border-orange-300">
                        {lead.notes.map((note, idx) => (
                          <div key={idx} className="text-xs text-slate-600 flex items-start gap-1.5">
                            <span className="text-orange-500 font-bold">•</span>
                            <span>{note}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Bottom Row: Quick 1-Touch Contact Bar */}
                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-slate-500 font-medium">
                        Hành động chăm sóc nhanh:
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* Click to Call Direct */}
                        <a
                          href={`tel:${lead.buyerPhone.replace(/\s+/g, '')}`}
                          onClick={() => {
                            if (lead.status === 'new') {
                              onUpdateLeadStatus(lead.id, 'contacted');
                            }
                          }}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>Gọi {lead.buyerPhone}</span>
                        </a>

                        {/* Direct Named Chat on Website */}
                        {onStartDirectChat && (
                          <button
                            type="button"
                            onClick={() => {
                              const linkedProp = properties.find(p => p.id === lead.propertyId) || null;
                              onStartDirectChat({
                                userId: lead.buyerId,
                                name: lead.buyerName,
                                phone: lead.buyerPhone,
                                avatar: lead.buyerAvatar,
                                role: lead.buyerRole,
                                property: linkedProp,
                              });
                            }}
                            className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Nhắn tin đính danh</span>
                          </button>
                        )}

                        {/* Quick Zalo Script Drawer */}
                        <button
                          type="button"
                          onClick={() => setActiveZaloLead(lead)}
                          className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Mẫu kịch bản Zalo (3)</span>
                        </button>

                        {/* Add Note Button */}
                        <button
                          type="button"
                          onClick={() => setActiveNoteLead(lead)}
                          className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                          <span>Thêm ghi chú</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== MODAL: KỊCH BẢN ZALO 1-CHẠM ==================== */}
      {activeZaloLead && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setActiveZaloLead(null)}
        >
          <div 
            className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-100 space-y-5 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 leading-tight">
                    Mẫu Kịch Bản Zalo Chăm Sóc Khách Hàng
                  </h3>
                  <span className="text-xs text-slate-500">
                    Gửi tới: {activeZaloLead.buyerName} ({activeZaloLead.buyerPhone})
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveZaloLead(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Chọn mẫu tin nhắn đã được cá nhân hóa tự động theo tên khách và thông tin bất động sản. Bấm <strong>"Sao chép tin nhắn"</strong> để gửi qua Zalo/SMS!
            </p>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
              {getZaloTemplates(activeZaloLead).map((tpl, idx) => (
                <div 
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 transition-all space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-blue-900 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      <span>{tpl.title}</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => handleCopyTemplate(tpl.text, idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                        copiedTemplateIndex === idx
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white text-slate-700 hover:bg-blue-50 hover:text-blue-600 border border-slate-200'
                      }`}
                    >
                      {copiedTemplateIndex === idx ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Đã sao chép!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed font-normal bg-white p-3 rounded-xl border border-slate-100">
                    {tpl.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                Gợi ý: Nhắn tin ngay để giữ độ nóng của khách hàng
              </span>
              <button
                type="button"
                onClick={() => setActiveZaloLead(null)}
                className="px-5 py-2.5 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: THÊM GHI CHÚ TIẾN ĐỘ ==================== */}
      {activeNoteLead && (
        <div 
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setActiveNoteLead(null)}
        >
          <div 
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Thêm Ghi Chú Chăm Sóc Khách
              </h3>
              <button
                type="button"
                onClick={() => setActiveNoteLead(null)}
                className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-slate-600">
              Khách hàng: <strong className="text-slate-900">{activeNoteLead.buyerName}</strong> ({activeNoteLead.buyerPhone})
            </div>

            <textarea
              rows={4}
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              placeholder="VD: Khách thiện chí, muốn xem nhà thứ 7 lúc 15h, tài chính có sẵn 5 tỷ cần vay 2 tỷ..."
              className="w-full p-3 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveNoteLead(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveNote}
                disabled={!newNoteText.trim()}
                className="px-5 py-2 text-xs font-bold bg-orange-600 hover:bg-orange-500 text-white rounded-xl shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                Lưu ghi chú
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: SỬA TIN BẤT ĐỘNG SẢN ==================== */}
      {editingProperty && (
        <EditPropertyModal
          property={editingProperty}
          onClose={() => setEditingProperty(null)}
          onSave={handleSaveEditedProperty}
        />
      )}
    </div>
  );
};

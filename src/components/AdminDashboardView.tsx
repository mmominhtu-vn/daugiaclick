import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Users,
  Building2,
  Search,
  Edit3,
  Eye,
  EyeOff,
  Trash2,
  Lock,
  Unlock,
  CheckCircle2,
  X,
  FileCheck2,
  MapPin,
  Phone,
  Mail,
  FileSpreadsheet,
  Ban,
  RotateCcw,
  Crown,
  ExternalLink,
  Share2
} from 'lucide-react';
import { Property, User, CustomerLead, ADMIN_EMAIL, isAdminEmail } from '../types';
import { EditPropertyModal } from './EditPropertyModal';
import { buildPropertyShareUrl, copyShareUrl } from '../utils/shareLink';

interface AdminDashboardViewProps {
  currentUser: User | null;
  properties: Property[];
  users: User[];
  leads: CustomerLead[];
  onRequireAdminLogin: () => void;
  onOpenPropertyDetail: (property: Property) => void;
  onUpdateProperty: (updatedProperty: Property) => void;
  onUpdatePropertyStatus: (propertyId: string, status: 'active' | 'hidden' | 'sold' | 'rented') => void;
  onDeleteProperty: (propertyId: string) => void;
  onUpdateUser: (updatedUser: User) => void;
  onDeleteUser: (userId: string) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  currentUser,
  properties,
  users,
  leads,
  onRequireAdminLogin,
  onOpenPropertyDetail,
  onUpdateProperty,
  onUpdatePropertyStatus,
  onDeleteProperty,
  onUpdateUser,
  onDeleteUser,
}) => {
  const isAuthorizedAdmin = isAdminEmail(currentUser?.email);

  const [activeTab, setActiveTab] = useState<'posts' | 'users'>('posts');

  // Posts filters
  const [postSearch, setPostSearch] = useState('');
  const [postPurposeFilter, setPostPurposeFilter] = useState<'all' | 'sale' | 'rent'>('all');
  const [postStatusFilter, setPostStatusFilter] = useState<'all' | 'active' | 'hidden' | 'sold' | 'rented'>('all');
  const [postCertFilter, setPostCertFilter] = useState<'all' | 'verified_cert'>('all');

  // Users filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('all');
  const [userStatusFilter, setUserStatusFilter] = useState<'all' | 'active' | 'locked'>('all');

  // Editing & feedback state
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [confirmDeletePostId, setConfirmDeletePostId] = useState<string | null>(null);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => {
      setActionToast(null);
    }, 4000);
  };

  // Metrics
  const stats = useMemo(() => {
    const activePosts = properties.filter((p) => (p.status || 'active') === 'active').length;
    const hiddenPosts = properties.filter((p) => p.status === 'hidden').length;
    const closedPosts = properties.filter((p) => p.status === 'sold' || p.status === 'rented').length;
    const verifiedCertPosts = properties.filter((p) => p.certificateVerification?.verified).length;
    const totalViews = properties.reduce((acc, p) => acc + (p.viewsCount || 340), 0);

    const activeUsers = users.filter((u) => (u.status || 'active') === 'active').length;
    const lockedUsers = users.filter((u) => u.status === 'locked').length;

    return {
      totalPosts: properties.length,
      activePosts,
      hiddenPosts,
      closedPosts,
      verifiedCertPosts,
      totalViews,
      totalUsers: users.length,
      activeUsers,
      lockedUsers,
    };
  }, [properties, users]);

  // Filtered Posts
  const filteredPosts = useMemo(() => {
    return properties.filter((p) => {
      if (postPurposeFilter !== 'all' && p.purpose !== postPurposeFilter) return false;
      const pStatus = p.status || 'active';
      if (postStatusFilter !== 'all' && pStatus !== postStatusFilter) return false;
      if (postCertFilter === 'verified_cert' && !p.certificateVerification?.verified) return false;

      if (postSearch.trim()) {
        const q = postSearch.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchId = p.id.toLowerCase().includes(q);
        const matchAddr = p.address.toLowerCase().includes(q);
        const matchSeller = p.seller.name.toLowerCase().includes(q);
        const matchPhone = p.seller.phone.replace(/\s+/g, '').includes(q.replace(/\s+/g, ''));
        if (!matchTitle && !matchId && !matchAddr && !matchSeller && !matchPhone) return false;
      }
      return true;
    });
  }, [properties, postPurposeFilter, postStatusFilter, postCertFilter, postSearch]);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
      const uStatus = u.status || 'active';
      if (userStatusFilter !== 'all' && uStatus !== userStatusFilter) return false;

      if (userSearch.trim()) {
        const q = userSearch.toLowerCase();
        const matchName = u.name.toLowerCase().includes(q);
        const matchEmail = u.email.toLowerCase().includes(q);
        const matchPhone = u.phone.replace(/\s+/g, '').includes(q.replace(/\s+/g, ''));
        if (!matchName && !matchEmail && !matchPhone) return false;
      }
      return true;
    });
  }, [users, userRoleFilter, userStatusFilter, userSearch]);

  const handleSaveProperty = (updated: Property) => {
    onUpdateProperty(updated);
    setEditingProperty(null);
    showToast(`Admin đã cập nhật bài đăng "${updated.title}".`);
  };

  const handleToggleTakeDown = (prop: Property) => {
    const isHidden = prop.status === 'hidden';
    const nextStatus = isHidden ? 'active' : 'hidden';
    onUpdatePropertyStatus(prop.id, nextStatus);
    showToast(
      isHidden
        ? `Đã khôi phục hiển thị bài đăng "${prop.title}".`
        : `Admin đã hạ tin "${prop.title}" khỏi trang công khai.`
    );
  };

  const handleExportPostsCSV = () => {
    const headers = ['Mã tin', 'Tiêu đề', 'Hình thức', 'Giá', 'Diện tích', 'Địa chỉ', 'Người đăng', 'SĐT', 'Trạng thái', 'Sổ đã xác minh'];
    const rows = filteredPosts.map((p) => [
      p.id,
      `"${p.title.replace(/"/g, '""')}"`,
      p.purpose === 'sale' ? 'Bán' : 'Thuê',
      `"${p.price} ${p.priceUnit}"`,
      `${p.area} m2`,
      `"${p.address.replace(/"/g, '""')}"`,
      `"${p.seller.name}"`,
      `"${p.seller.phone}"`,
      p.status === 'hidden' ? 'Đã hạ tin' : p.status === 'sold' ? 'Đã bán' : p.status === 'rented' ? 'Đã thuê' : 'Đang hiển thị',
      p.certificateVerification?.verified ? 'Có' : 'Chưa',
    ]);
    const csv = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = `ARV_Admin_Bai_Dang_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportUsersCSV = () => {
    const headers = ['ID', 'Họ tên', 'Email', 'Số điện thoại', 'Vai trò', 'Ngày tham gia', 'Trạng thái'];
    const rows = filteredUsers.map((u) => [
      u.id,
      `"${u.name}"`,
      `"${u.email}"`,
      `"${u.phone}"`,
      `"${u.role}"`,
      `"${u.joinedDate}"`,
      (u.status || 'active') === 'active' ? 'Hoạt động' : 'Đã khóa',
    ]);
    const csv = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csv);
    link.download = `ARV_Admin_Users_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Security Gate: Only mmo.minhtu@gmail.com
  if (!isAuthorizedAdmin) {
    return (
      <div className="max-w-xl mx-auto my-12 bg-white rounded-3xl border border-slate-200 shadow-xl p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-black text-slate-900">
            Khu Vực Quản Trị Viên (Admin Portal)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Trang quản trị toàn quyền hệ thống chỉ dành riêng cho tài khoản Admin có email:{' '}
            <strong className="text-orange-600 font-mono">{ADMIN_EMAIL}</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={onRequireAdminLogin}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-lg cursor-pointer transition-all"
        >
          <Crown className="w-4 h-4 text-amber-400" />
          <span>Đăng nhập tài khoản Admin ({ADMIN_EMAIL})</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7 animate-in fade-in pb-16">
      {/* Top Admin Control Header */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 border border-slate-800 text-white shadow-2xl p-6 sm:p-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-black border border-amber-400/30">
              <Crown className="w-4 h-4 text-amber-400" />
              <span>SUPER ADMIN PORTAL</span>
              <span className="text-white/40">•</span>
              <span className="font-mono text-emerald-300">{currentUser?.email}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
              Bảng Điều Khiển Quản Trị Toàn Hệ Thống DAUGIA.CLICK
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Giám sát toàn bộ số lượng tài khoản người dùng và danh sách bài đăng đang có trên website. Toàn quyền hạ tin, khôi phục, chỉnh sửa nội dung, ảnh, giá và xóa tin vi phạm.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="px-4 py-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Toàn quyền Admin đã kích hoạt</span>
            </span>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-3.5 mt-6 pt-6 border-t border-white/10">
          <div
            onClick={() => setActiveTab('users')}
            className="bg-white/5 hover:bg-white/10 transition-colors cursor-pointer backdrop-blur-md rounded-2xl p-4 border border-white/10"
          >
            <div className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5 mb-1">
              <Users className="w-4 h-4 text-blue-400" />
              <span>Tổng số User hệ thống</span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">
              {stats.totalUsers}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              <span className="text-emerald-400 font-semibold">{stats.activeUsers} hoạt động</span>
              {stats.lockedUsers > 0 && (
                <span className="text-rose-400 font-semibold ml-2">• {stats.lockedUsers} đã khóa</span>
              )}
            </div>
          </div>

          <div
            onClick={() => { setActiveTab('posts'); setPostStatusFilter('all'); }}
            className="bg-white/5 hover:bg-white/10 transition-colors cursor-pointer backdrop-blur-md rounded-2xl p-4 border border-white/10"
          >
            <div className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5 mb-1">
              <Building2 className="w-4 h-4 text-orange-400" />
              <span>Tổng bài đăng trên web</span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-orange-400">
              {stats.totalPosts}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              <span className="text-emerald-400 font-semibold">{stats.activePosts} đang hiển thị</span>
              <span className="text-amber-300 font-semibold ml-2">• {stats.hiddenPosts} đã hạ tin</span>
            </div>
          </div>

          <div
            onClick={() => { setActiveTab('posts'); setPostCertFilter('verified_cert'); }}
            className="bg-white/5 hover:bg-white/10 transition-colors cursor-pointer backdrop-blur-md rounded-2xl p-4 border border-white/10"
          >
            <div className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5 mb-1">
              <FileCheck2 className="w-4 h-4 text-emerald-400" />
              <span>Bài đăng Sổ đã xác minh</span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400">
              {stats.verifiedCertPosts}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Đã đối soát giấy chứng nhận
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <div className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5 mb-1">
              <Eye className="w-4 h-4 text-amber-400" />
              <span>Tổng tương tác toàn sàn</span>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">
              {stats.totalViews.toLocaleString('vi-VN')}
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Lượt xem & <span className="text-orange-300 font-semibold">{leads.length} lượt xem SĐT</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Toast */}
      {actionToast && (
        <div className="bg-emerald-600 text-white px-5 py-3.5 rounded-2xl shadow-lg flex items-center justify-between animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold">
            <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
            <span>{actionToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionToast(null)}
            className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Switcher Tabs: Bài Đăng Toàn Web vs Quản Lý User */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab('posts')}
            className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'posts'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Quản Lý Bài Đăng Toàn Web ({properties.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'users'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Quản Lý User ({users.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={activeTab === 'posts' ? handleExportPostsCSV : handleExportUsersCSV}
          className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>
            {activeTab === 'posts'
              ? `Xuất DS Bài Đăng (${filteredPosts.length})`
              : `Xuất DS User (${filteredUsers.length})`}
          </span>
        </button>
      </div>

      {/* ==================== TAB 1: QUẢN LÝ BÀI ĐĂNG TOÀN WEB ==================== */}
      {activeTab === 'posts' && (
        <div className="space-y-5">
          {/* Search & Filters */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={postSearch}
                  onChange={(e) => setPostSearch(e.target.value)}
                  placeholder="Tìm theo tiêu đề, mã tin, địa chỉ, tên hoặc SĐT người đăng..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                />
              </div>

              <div className="sm:col-span-3">
                <select
                  value={postPurposeFilter}
                  onChange={(e) => setPostPurposeFilter(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold bg-slate-50"
                >
                  <option value="all">Hình thức: Tất cả (Bán & Thuê)</option>
                  <option value="sale">Tin Đăng Bán</option>
                  <option value="rent">Tin Cho Thuê</option>
                </select>
              </div>

              <div className="sm:col-span-4">
                <select
                  value={postStatusFilter}
                  onChange={(e) => setPostStatusFilter(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold bg-slate-50"
                >
                  <option value="all">Trạng thái: Tất cả ({properties.length})</option>
                  <option value="active">Đang hiển thị ({stats.activePosts})</option>
                  <option value="hidden">Đã hạ tin / Tạm ẩn ({stats.hiddenPosts})</option>
                  <option value="sold">Đã bán ({properties.filter((p) => p.status === 'sold').length})</option>
                  <option value="rented">Đã cho thuê ({properties.filter((p) => p.status === 'rented').length})</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
              <span className="text-slate-500 font-medium">Lọc nhanh Admin:</span>
              <button
                type="button"
                onClick={() => {
                  setPostPurposeFilter('all');
                  setPostStatusFilter('all');
                  setPostCertFilter('all');
                }}
                className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                  postPurposeFilter === 'all' && postStatusFilter === 'all' && postCertFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Tất cả ({properties.length})
              </button>
              <button
                type="button"
                onClick={() => setPostStatusFilter('active')}
                className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                  postStatusFilter === 'active'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                }`}
              >
                Đang hiển thị ({stats.activePosts})
              </button>
              <button
                type="button"
                onClick={() => setPostStatusFilter('hidden')}
                className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                  postStatusFilter === 'hidden'
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                }`}
              >
                Đã hạ tin ({stats.hiddenPosts})
              </button>
              <button
                type="button"
                onClick={() => setPostCertFilter((prev) => (prev === 'verified_cert' ? 'all' : 'verified_cert'))}
                className={`px-3 py-1 rounded-lg font-bold cursor-pointer inline-flex items-center gap-1 ${
                  postCertFilter === 'verified_cert'
                    ? 'bg-teal-600 text-white'
                    : 'bg-teal-50 text-teal-800 hover:bg-teal-100'
                }`}
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                <span>Sổ đã xác minh ({stats.verifiedCertPosts})</span>
              </button>
            </div>
          </div>

          {/* Posts Management List */}
          {filteredPosts.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-2">
              <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
              <div className="text-sm font-bold text-slate-800">Không có bài đăng nào khớp bộ lọc</div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredPosts.map((prop) => {
                const propStatus = prop.status || 'active';
                const isTakenDown = propStatus === 'hidden';

                return (
                  <div
                    key={prop.id}
                    className={`rounded-2xl border p-4 sm:p-5 shadow-xs transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 ${
                      isTakenDown
                        ? 'bg-amber-50/50 border-amber-300'
                        : 'bg-white border-slate-200 hover:border-orange-300'
                    }`}
                  >
                    {/* Left: Thumbnail + Listing Info */}
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <div
                        onClick={() => setEditingProperty(prop)}
                        className="relative w-28 sm:w-32 h-20 sm:h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 cursor-pointer"
                        title="Bấm để sửa tin"
                      >
                        <img
                          src={prop.images[0]}
                          alt={prop.title}
                          className="w-full h-full object-cover"
                        />
                        <span
                          className={`absolute top-1.5 left-1.5 text-[9px] font-black px-1.5 py-0.5 rounded uppercase text-white ${
                            prop.purpose === 'sale' ? 'bg-orange-600' : 'bg-blue-600'
                          }`}
                        >
                          {prop.purpose === 'sale' ? 'Bán' : 'Thuê'}
                        </span>
                      </div>

                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                              propStatus === 'active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : propStatus === 'hidden'
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {propStatus === 'active'
                              ? '● Đang hiển thị'
                              : propStatus === 'hidden'
                              ? '● ADMIN ĐÃ HẠ TIN (Ẩn)'
                              : propStatus === 'sold'
                              ? '● Đã bán'
                              : '● Đã cho thuê'}
                          </span>

                          <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono font-bold">
                            {prop.id.toUpperCase()}
                          </span>

                          <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold">
                            ARV {prop.arvScore}/100
                          </span>

                          {prop.certificateVerification?.verified && (
                            <span className="text-[10px] bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded font-bold inline-flex items-center gap-1">
                              <FileCheck2 className="w-3 h-3" />
                              <span>Sổ đã xác minh ({prop.certificateVerification.certificateNumber})</span>
                            </span>
                          )}
                        </div>

                        <h3
                          onClick={() => onOpenPropertyDetail(prop)}
                          className="text-sm sm:text-base font-bold text-slate-900 hover:text-orange-600 cursor-pointer line-clamp-1"
                        >
                          {prop.title}
                        </h3>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                          <span className="font-black text-orange-600">
                            {prop.price} {prop.priceUnit}
                          </span>
                          <span>•</span>
                          <span>{prop.area} m²</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 truncate max-w-xs">
                            <MapPin className="w-3 h-3 text-orange-500 shrink-0" />
                            {prop.address}
                          </span>
                        </div>

                        {/* Poster info */}
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 pt-0.5">
                          <span className="font-semibold text-slate-700">
                            Người đăng: {prop.seller.name}
                          </span>
                          <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px] font-semibold">
                            {prop.seller.role}
                          </span>
                          <span className="font-mono font-bold text-slate-800 flex items-center gap-1">
                            <Phone className="w-3 h-3 text-orange-500" />
                            {prop.seller.phone}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Admin Full-Control Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end shrink-0">
                      {/* Copy Share Link */}
                      <button
                        type="button"
                        onClick={async () => {
                          const url = buildPropertyShareUrl(prop.id, prop.purpose);
                          await copyShareUrl(url);
                          showToast(`Đã copy link chia sẻ bài đăng "${prop.title}": ${url}`);
                        }}
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 flex items-center gap-1 cursor-pointer transition-colors"
                        title="Sao chép link riêng để chia sẻ bài đăng"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Copy link</span>
                      </button>

                      {/* View Detail */}
                      <button
                        type="button"
                        onClick={() => onOpenPropertyDetail(prop)}
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1 cursor-pointer transition-colors"
                        title="Xem chi tiết bài đăng"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Xem</span>
                      </button>

                      {/* Edit Listing (Full Rights) */}
                      <button
                        type="button"
                        onClick={() => setEditingProperty(prop)}
                        className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                        title="Admin sửa ảnh, giá, thông tin hiển thị"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-orange-400" />
                        <span>Sửa tin</span>
                      </button>

                      {/* Take Down / Restore Listing */}
                      <button
                        type="button"
                        onClick={() => handleToggleTakeDown(prop)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors border ${
                          isTakenDown
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-600'
                            : 'bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border-rose-200 hover:border-rose-600'
                        }`}
                        title={isTakenDown ? 'Khôi phục bài đăng lên sàn' : 'Hạ tin ngay khỏi trang web công khai'}
                      >
                        {isTakenDown ? (
                          <>
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Khôi phục tin</span>
                          </>
                        ) : (
                          <>
                            <Ban className="w-3.5 h-3.5" />
                            <span>Hạ tin</span>
                          </>
                        )}
                      </button>

                      {/* Permanent Delete with inline confirmation */}
                      {confirmDeletePostId === prop.id ? (
                        <div className="flex items-center gap-1 bg-rose-50 border border-rose-300 rounded-xl px-2 py-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteProperty(prop.id);
                              setConfirmDeletePostId(null);
                              showToast(`Admin đã xóa vĩnh viễn bài đăng "${prop.title}".`);
                            }}
                            className="text-[11px] font-bold bg-rose-600 hover:bg-rose-500 text-white px-2.5 py-1 rounded-lg cursor-pointer"
                          >
                            Xác nhận xóa
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePostId(null)}
                            className="text-[11px] font-semibold text-slate-600 px-1.5 py-1 cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeletePostId(prop.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Xóa vĩnh viễn bài đăng"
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

      {/* ==================== TAB 2: QUẢN LÝ SỐ LƯỢNG & DANH SÁCH USER ==================== */}
      {activeTab === 'users' && (
        <div className="space-y-5">
          {/* Search & Filter Users */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Tìm user theo Họ tên, Email hoặc Số điện thoại..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                />
              </div>

              <div className="sm:col-span-4">
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold bg-slate-50"
                >
                  <option value="all">Vai trò: Tất cả ({users.length} user)</option>
                  <option value="Admin">Admin</option>
                  <option value="Cán bộ VIB">Cán bộ VIB (Sửa lịch đấu giá)</option>
                  <option value="Chính chủ">Chính chủ</option>
                  <option value="ARV Partner">ARV Partner</option>
                  <option value="Môi giới xác thực">Môi giới xác thực</option>
                  <option value="Nhà đầu tư">Nhà đầu tư</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <select
                  value={userStatusFilter}
                  onChange={(e) => setUserStatusFilter(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold bg-slate-50"
                >
                  <option value="all">Trạng thái: Tất cả</option>
                  <option value="active">Đang hoạt động ({stats.activeUsers})</option>
                  <option value="locked">Đã khóa ({stats.lockedUsers})</option>
                </select>
              </div>
            </div>
          </div>

          {/* Users Table / Cards */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div className="text-xs sm:text-sm font-black text-slate-900">
                Danh Sách Tài Khoản Người Dùng ({filteredUsers.length} / {users.length} user)
              </div>
              <span className="text-[11px] text-slate-500 font-medium">
                Đồng bộ tự động với user đăng ký mới trên sàn
              </span>
            </div>

            {filteredUsers.length === 0 ? (
              <div className="p-10 text-center text-xs text-slate-500">
                Không tìm thấy tài khoản nào phù hợp.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredUsers.map((user) => {
                  const userIsAdmin = isAdminEmail(user.email);
                  const uStatus = user.status || 'active';
                  const userPostsCount = properties.filter(
                    (p) =>
                      p.userId === user.id ||
                      p.seller.phone.replace(/\s+/g, '') === user.phone.replace(/\s+/g, '')
                  ).length;

                  return (
                    <div
                      key={user.id}
                      className={`p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                        uStatus === 'locked' ? 'bg-rose-50/40' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      {/* User Identity */}
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={
                            user.avatar ||
                            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
                          }
                          alt={user.name}
                          className={`w-11 h-11 rounded-2xl object-cover shrink-0 border-2 ${
                            userIsAdmin ? 'border-amber-400' : 'border-slate-200'
                          }`}
                        />
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-black text-slate-900 truncate">
                              {user.name}
                            </span>
                            {userIsAdmin && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-black">
                                <Crown className="w-3 h-3 text-amber-600" />
                                SUPER ADMIN
                              </span>
                            )}
                            {user.role === 'Cán bộ VIB' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-black">
                                CÁN BỘ VIB • SỬA LỊCH ĐẤU GIÁ
                              </span>
                            )}
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                uStatus === 'active'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-rose-100 text-rose-700'
                              }`}
                            >
                              {uStatus === 'active' ? '● Hoạt động' : '● Đã khóa'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1 font-medium">
                              <Mail className="w-3.5 h-3.5 text-slate-400" />
                              {user.email}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono font-bold text-orange-600">
                              <Phone className="w-3 h-3" />
                              {user.phone}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              Tham gia: {user.joinedDate}
                            </span>
                            <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                              {userPostsCount} bài đăng
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Admin User Controls */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0 justify-end">
                        {userIsAdmin ? (
                          <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                            Tài khoản Quản trị gốc
                          </span>
                        ) : (
                          <>
                            <select
                              value={user.role}
                              onChange={(e) => {
                                const nextRole = e.target.value as User['role'];
                                onUpdateUser({ ...user, role: nextRole });
                                showToast(`Đã cập nhật vai trò của ${user.name} thành "${nextRole}".`);
                              }}
                              className="p-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 cursor-pointer"
                            >
                              <option value="Chính chủ">Chính chủ</option>
                              <option value="Cán bộ VIB">Cán bộ VIB (Sửa lịch đấu giá)</option>
                              <option value="ARV Partner">ARV Partner</option>
                              <option value="Môi giới xác thực">Môi giới xác thực</option>
                              <option value="Nhà đầu tư">Nhà đầu tư</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => {
                                const nextStatus = uStatus === 'active' ? 'locked' : 'active';
                                onUpdateUser({ ...user, status: nextStatus });
                                showToast(
                                  nextStatus === 'locked'
                                    ? `Đã khóa tài khoản ${user.name} (${user.email}).`
                                    : `Đã mở khóa tài khoản ${user.name}.`
                                );
                              }}
                              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer transition-colors ${
                                uStatus === 'active'
                                  ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-600'
                              }`}
                            >
                              {uStatus === 'active' ? (
                                <>
                                  <Lock className="w-3.5 h-3.5" />
                                  <span>Khóa user</span>
                                </>
                              ) : (
                                <>
                                  <Unlock className="w-3.5 h-3.5" />
                                  <span>Mở khóa</span>
                                </>
                              )}
                            </button>

                            {confirmDeleteUserId === user.id ? (
                              <div className="flex items-center gap-1 bg-rose-50 border border-rose-300 rounded-xl px-2 py-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteUser(user.id);
                                    setConfirmDeleteUserId(null);
                                    showToast(`Đã xóa tài khoản user ${user.name}.`);
                                  }}
                                  className="text-[11px] font-bold bg-rose-600 hover:bg-rose-500 text-white px-2.5 py-1 rounded-lg cursor-pointer"
                                >
                                  Xác nhận
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteUserId(null)}
                                  className="text-[11px] font-semibold text-slate-600 px-1.5 py-1 cursor-pointer"
                                >
                                  Hủy
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteUserId(user.id)}
                                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Xóa user này"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Admin Edit Any Property Modal */}
      {editingProperty && (
        <EditPropertyModal
          property={editingProperty}
          onClose={() => setEditingProperty(null)}
          onSave={handleSaveProperty}
        />
      )}
    </div>
  );
};

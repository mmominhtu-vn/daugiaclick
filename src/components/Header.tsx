import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Sparkles, 
  Heart, 
  Layers, 
  PlusCircle, 
  User as UserIcon, 
  Menu, 
  X, 
  ShieldCheck, 
  Calculator, 
  Bot, 
  PhoneCall,
  Search,
  CheckCircle2,
  LogIn,
  LogOut,
  ChevronDown,
  Video,
  Building,
  Gavel,
  MessageSquare,
  Crown,
  Tag,
  Bell
} from 'lucide-react';
import { User, isAdminEmail } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  favoritesCount: number;
  compareCount: number;
  leadsCount?: number;
  unreadChatCount?: number;
  unreadAuctionRemindersCount?: number;
  currentUser: User | null;
  onOpenAuthModal: (reason?: string) => void;
  onLogout: () => void;
  onOpenPostModal: () => void;
  onOpenCompare: () => void;
  onOpenFavorites: () => void;
  onOpenAiTools: (tool?: string) => void;
  onOpenLoanCalc: () => void;
  onOpenArvInfo: () => void;
  onOpenChat?: () => void;
  onOpenAuctionReminders?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  favoritesCount,
  compareCount,
  leadsCount = 0,
  unreadChatCount = 0,
  unreadAuctionRemindersCount = 0,
  currentUser,
  onOpenAuthModal,
  onLogout,
  onOpenPostModal,
  onOpenCompare,
  onOpenFavorites,
  onOpenAiTools,
  onOpenLoanCalc,
  onOpenArvInfo,
  onOpenChat,
  onOpenAuctionReminders,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAiDropdown, setShowAiDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const isAdmin = isAdminEmail(currentUser?.email);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 transition-all shadow-xs">
      {/* Top Banner: ARV Standard Guarantee */}
      <div className="bg-slate-900 text-slate-200 text-xs py-1.5 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              Cam kết DAUGIA.CLICK: Nhà Đất Tốt - Giá Tốt - Chính Sách Vay Tốt
            </span>
            <span className="text-slate-400">|</span>
            <span className="text-slate-300">
              Công nghệ AI quét & kiểm duyệt dữ liệu bất động sản 24/7
            </span>
          </div>
          <div className="flex items-center gap-5 text-slate-300 text-xs">
            <button 
              onClick={onOpenArvInfo} 
              className="hover:text-amber-400 transition-colors flex items-center gap-1"
            >
              <span>Tiêu chuẩn ARV là gì?</span>
            </button>
            <span className="text-slate-500">•</span>
            <a href="tel:1900888999" className="hover:text-white transition-colors flex items-center gap-1 font-medium text-amber-400">
              <PhoneCall className="w-3 h-3" />
              <span>Hotline 24/7: 1900 888 999</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Logo DAUGIA.CLICK */}
          <div className="flex items-center gap-5 xl:gap-7">
            <button 
              onClick={() => { setActiveTab('home'); }} 
              className="flex items-center gap-2 group text-left cursor-pointer focus:outline-hidden shrink-0"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 via-orange-500 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform shrink-0">
                <Building2 className="w-6 h-6 stroke-[2.2]" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5 leading-none">
                  <span className="text-lg xl:text-xl font-black tracking-tight text-slate-900 font-sans whitespace-nowrap">
                    DAUGIA<span className="text-orange-600">.CLICK</span>
                  </span>
                  <span className="hidden xl:inline-block text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-sm bg-orange-100 text-orange-700 whitespace-nowrap">
                    AI PropTech
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 font-medium tracking-tight mt-0.5 whitespace-nowrap">
                  Nhà Đất Tốt - Giá Tốt - Chính Sách Vay Tốt
                </span>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-1">
              <button
                onClick={() => setActiveTab('sale')}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'sale' 
                    ? 'text-orange-600 bg-orange-50' 
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Mua bán
              </button>

              <button
                onClick={() => setActiveTab('rent')}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'rent' 
                    ? 'text-orange-600 bg-orange-50' 
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Cho thuê
              </button>

              <button
                onClick={() => setActiveTab('projects')}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === 'projects' 
                    ? 'text-orange-600 bg-orange-50' 
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                Dự án mới
              </button>

              <button
                onClick={() => setActiveTab('map')}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'map' 
                    ? 'text-orange-600 bg-orange-50' 
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <MapPin className="w-4 h-4 text-orange-500" />
                <span>Bản đồ số</span>
              </button>

              <button
                onClick={() => setActiveTab('liquidation')}
                className={`px-3.5 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'liquidation'
                    ? 'text-rose-700 bg-rose-50 border border-rose-200'
                    : 'text-rose-700 hover:bg-rose-50'
                }`}
              >
                <Tag className="w-4 h-4 text-rose-600" />
                <span>Thanh lý</span>
              </button>

              {/* ARV Video (video.moso.vn equivalent) */}
              <button
                onClick={() => setActiveTab('videos')}
                className={`px-3.5 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-1.5 cursor-pointer relative ${
                  activeTab === 'videos' 
                    ? 'text-orange-600 bg-orange-50 shadow-2xs' 
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Video className="w-4 h-4 text-red-500" />
                <span>ARV Video</span>
                <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded-full bg-red-600 text-white animate-pulse">
                  HOT
                </span>
              </button>

              {/* AI Suite Dropdown */}
              <div 
                className="relative"
                onMouseEnter={() => setShowAiDropdown(true)}
                onMouseLeave={() => setShowAiDropdown(false)}
              >
                <button
                  onClick={() => onOpenAiTools()}
                  className="px-3.5 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                  <span>Công cụ AI</span>
                  <span className="text-[10px] px-1.5 py-0.2 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-full font-bold">
                    3.0
                  </span>
                </button>

                {showAiDropdown && (
                  <div className="absolute left-0 mt-1 w-72 rounded-xl bg-white shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                    <button
                      onClick={() => { setShowAiDropdown(false); onOpenAiTools('post30s'); }}
                      className="w-full text-left p-2.5 rounded-lg hover:bg-orange-50 transition-colors flex items-start gap-3 group"
                    >
                      <div className="p-2 bg-orange-100 text-orange-600 rounded-lg group-hover:bg-orange-600 group-hover:text-white transition-colors">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          AI Đăng tin 30 giây
                          <span className="text-[10px] bg-red-100 text-red-600 px-1 rounded font-semibold">Hot</span>
                        </div>
                        <div className="text-xs text-slate-500">Tự tạo tin chuẩn SEO & đo điểm ARV</div>
                      </div>
                    </button>

                    <button
                      onClick={() => { setShowAiDropdown(false); onOpenAiTools('valuation'); }}
                      className="w-full text-left p-2.5 rounded-lg hover:bg-blue-50 transition-colors flex items-start gap-3 group"
                    >
                      <div className="p-2 bg-blue-100 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">AI Định giá nhà đất</div>
                        <div className="text-xs text-slate-500">Thẩm định giá thị trường 2026 chính xác</div>
                      </div>
                    </button>

                    <button
                      onClick={() => { setShowAiDropdown(false); onOpenAiTools('antiFake'); }}
                      className="w-full text-left p-2.5 rounded-lg hover:bg-emerald-50 transition-colors flex items-start gap-3 group"
                    >
                      <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">AI Quét tin ảo</div>
                        <div className="text-xs text-slate-500">Phát hiện tin trùng, sai lệch giá & địa chỉ</div>
                      </div>
                    </button>

                    {/* Đấu Giá Bất Động Sản AI */}
                    <button
                      onClick={() => { setShowAiDropdown(false); setActiveTab('auction'); }}
                      className="w-full text-left p-2.5 rounded-lg hover:bg-amber-50 transition-colors flex items-start gap-3 group border-t border-slate-100"
                    >
                      <div className="p-2 bg-amber-100 text-amber-600 rounded-lg group-hover:bg-amber-600 group-hover:text-white transition-colors">
                        <Gavel className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          Đấu giá Bất động sản AI
                          <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.2 rounded font-black animate-pulse">Hot</span>
                        </div>
                        <div className="text-xs text-slate-500">Ký quỹ 10%, bước giá 5tr, trần 20% trúng ngay</div>
                      </div>
                    </button>
                    {/* Vay mua nhà (Tính lãi suất AI) */}
                    <button
                      onClick={() => { setShowAiDropdown(false); onOpenAiTools('loan'); }}
                      className="w-full text-left p-2.5 rounded-lg hover:bg-indigo-50 transition-colors flex items-start gap-3 group border-t border-slate-100"
                    >
                      <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        <Calculator className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">Vay mua nhà</div>
                        <div className="text-xs text-slate-500">Tính lãi suất ngân hàng & lịch trả góp</div>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2.5">
            {/* Admin Portal Button (Chỉ hiển thị cho Admin mmo.minhtu@gmail.com) */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                title="Trang Quản Trị Admin (mmo.minhtu@gmail.com)"
                className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                  activeTab === 'admin'
                    ? 'bg-slate-900 text-amber-400 border-slate-900 shadow-md'
                    : 'bg-amber-50 text-slate-900 border-amber-300 hover:bg-amber-100'
                }`}
              >
                <Crown className="w-4 h-4 text-amber-500" />
                <span>Quản trị Admin</span>
              </button>
            )}

            {/* Favorites & Messages: Chỉ hiển thị khi đã đăng nhập tài khoản */}
            {currentUser && (
              <>
                {/* Favorites Button */}
                <button
                  onClick={onOpenFavorites}
                  title="Tin đã lưu (Yêu thích)"
                  className="relative p-2.5 rounded-xl text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer flex items-center"
                >
                  <Heart className="w-5 h-5" />
                  {favoritesCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center shadow-xs">
                      {favoritesCount}
                    </span>
                  )}
                </button>

                {/* Live Chat Inbox Button */}
                <button
                  onClick={onOpenChat}
                  title="Tin nhắn & Hộp thư tương tác trực tiếp"
                  className="relative p-2.5 rounded-xl text-slate-600 hover:text-orange-600 hover:bg-orange-50 transition-colors cursor-pointer flex items-center"
                >
                  <MessageSquare className="w-5 h-5" />
                  {unreadChatCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center shadow-xs animate-pulse">
                      {unreadChatCount}
                    </span>
                  )}
                </button>

                {/* Auction Schedule Reminders Bell Button */}
                {onOpenAuctionReminders && (
                  <button
                    type="button"
                    onClick={onOpenAuctionReminders}
                    title="Nhắc lịch đấu giá tài sản thanh lý"
                    className="relative p-2.5 rounded-xl text-slate-600 hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer flex items-center"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadAuctionRemindersCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black flex items-center justify-center shadow-xs animate-bounce">
                        {unreadAuctionRemindersCount}
                      </span>
                    )}
                  </button>
                )}
              </>
            )}

            {/* Post Listing 30s Button (Gated by Auth) */}
            <button
              onClick={() => {
                if (!currentUser) {
                  onOpenAuthModal('để đăng tin bất động sản theo chuẩn ARV');
                } else {
                  onOpenPostModal();
                }
              }}
              className="relative group overflow-hidden bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white px-3.5 sm:px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-orange-500/20 hover:shadow-lg hover:shadow-orange-500/30 transition-all flex items-center gap-1.5 sm:gap-2 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <Sparkles className="w-4 h-4" />
              <span className="whitespace-nowrap">Đăng tin 30s</span>
              <span className="hidden sm:inline-block text-[11px] font-semibold bg-white/25 px-1.5 py-0.5 rounded-md">
                AI
              </span>
            </button>

            {/* User Account / Login Button */}
            {currentUser ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-xl border border-slate-200 hover:border-orange-300 hover:bg-slate-50 transition-all cursor-pointer"
                >
                  <img
                    src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-lg object-cover border border-orange-200"
                  />
                  <div className="hidden md:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-800 leading-tight line-clamp-1 max-w-[100px]">
                      {currentUser.name}
                    </span>
                    <span className="text-[10px] text-orange-600 font-semibold leading-none">
                      {currentUser.role}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                </button>

                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white shadow-2xl border border-slate-100 p-3 z-50 animate-in fade-in slide-in-from-top-1">
                    <div className="pb-3 border-b border-slate-100">
                      <div className="text-xs font-black text-slate-900">{currentUser.name}</div>
                      <div className="text-[11px] text-orange-600 font-bold mt-0.5 flex items-center gap-1">
                        <span>SĐT: {currentUser.phone}</span>
                        <span className="text-[9px] bg-emerald-100 text-emerald-700 px-1 py-0.2 rounded font-bold">Đã xác thực</span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">{currentUser.email}</div>
                    </div>

                    <div className="py-2 space-y-1">
                      {isAdmin && (
                        <button
                          onClick={() => { setShowUserDropdown(false); setActiveTab('admin'); }}
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-black bg-slate-900 text-amber-300 hover:bg-slate-800 flex items-center justify-between transition-colors cursor-pointer mb-1"
                        >
                          <div className="flex items-center gap-2">
                            <Crown className="w-3.5 h-3.5 text-amber-400" />
                            <span>Trang Quản Trị Admin</span>
                          </div>
                          <span className="text-[9px] bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded font-black">
                            ADMIN
                          </span>
                        </button>
                      )}

                      {/* Quản lý tài sản & Khách hàng quan tâm CRM */}
                      <button
                        onClick={() => { setShowUserDropdown(false); setActiveTab('manage_properties'); }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-orange-50 hover:text-orange-700 flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <Building className="w-3.5 h-3.5 text-orange-500" />
                          <span>Quản lý tài sản & Khách (CRM)</span>
                        </div>
                        {leadsCount > 0 && (
                          <span className="text-[10px] font-bold bg-red-600 text-white px-1.5 py-0.5 rounded-full">
                            {leadsCount}
                          </span>
                        )}
                      </button>

                      {/* So sánh bất động sản (Đã chuyển xuống dưới Quản lý tài sản & Khách CRM) */}
                      <button
                        onClick={() => { setShowUserDropdown(false); onOpenCompare(); }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-blue-50 hover:text-blue-700 flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <Layers className="w-3.5 h-3.5 text-blue-500" />
                          <span>So sánh bất động sản</span>
                        </div>
                        {compareCount > 0 && (
                          <span className="text-[10px] font-bold bg-blue-600 text-white px-1.5 py-0.5 rounded-full">
                            {compareCount}
                          </span>
                        )}
                      </button>

                      <button
                        onClick={() => { setShowUserDropdown(false); if (onOpenChat) onOpenChat(); }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-orange-50 hover:text-orange-700 flex items-center justify-between transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <MessageSquare className="w-3.5 h-3.5 text-orange-500" />
                          <span>Tin nhắn (Hộp thư trực tiếp)</span>
                        </div>
                        {unreadChatCount > 0 && (
                          <span className="text-[10px] font-bold bg-red-600 text-white px-1.5 py-0.5 rounded-full">
                            {unreadChatCount}
                          </span>
                        )}
                      </button>

                      <button
                        onClick={() => { setShowUserDropdown(false); onOpenPostModal(); }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-orange-50 hover:text-orange-700 flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                        <span>Đăng tin bán / cho thuê mới</span>
                      </button>
                      <button
                        onClick={() => { setShowUserDropdown(false); onOpenFavorites(); }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:bg-slate-100 flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 text-rose-500" />
                        <span>Tin bất động sản đã lưu ({favoritesCount})</span>
                      </button>
                    </div>

                    <div className="pt-2 border-t border-slate-100">
                      <button
                        onClick={() => { setShowUserDropdown(false); onLogout(); }}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuthModal()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
              >
                <UserIcon className="w-4 h-4 text-orange-500" />
                <span className="hidden sm:inline">Đăng nhập</span>
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 cursor-pointer ml-1"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-2 shadow-xl animate-in slide-in-from-top-2">
          {currentUser ? (
            <div className="p-3 bg-orange-50/70 border border-orange-200 rounded-xl mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-9 h-9 rounded-full object-cover border border-orange-300"
                />
                <div>
                  <div className="text-xs font-bold text-slate-900">{currentUser.name}</div>
                  <div className="text-[11px] text-orange-600 font-semibold">{currentUser.phone}</div>
                </div>
              </div>
              <button
                onClick={() => { setMobileMenuOpen(false); onLogout(); }}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 shadow-2xs"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <button
              onClick={() => { setMobileMenuOpen(false); onOpenAuthModal(); }}
              className="w-full py-2.5 mb-2 bg-gradient-to-r from-orange-600 to-amber-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>Đăng nhập / Đăng ký (Lưu SĐT)</span>
            </button>
          )}

          <button
            onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold ${
              activeTab === 'home' ? 'bg-orange-50 text-orange-600' : 'text-slate-800'
            }`}
          >
            Trang chủ ARV
          </button>
          <button
            onClick={() => { setActiveTab('sale'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold ${
              activeTab === 'sale' ? 'bg-orange-50 text-orange-600' : 'text-slate-800'
            }`}
          >
            Mua bán nhà đất
          </button>
          <button
            onClick={() => { setActiveTab('rent'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold ${
              activeTab === 'rent' ? 'bg-orange-50 text-orange-600' : 'text-slate-800'
            }`}
          >
            Cho thuê nhà đất
          </button>
          <button
            onClick={() => { setActiveTab('projects'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold ${
              activeTab === 'projects' ? 'bg-orange-50 text-orange-600' : 'text-slate-800'
            }`}
          >
            Dự án mới 2026
          </button>
          <button
            onClick={() => { setActiveTab('map'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 ${
              activeTab === 'map' ? 'bg-orange-50 text-orange-600' : 'text-slate-800'
            }`}
          >
            <MapPin className="w-4 h-4 text-orange-500" />
            Bản đồ số tương tác
          </button>
          <button
            onClick={() => { setActiveTab('liquidation'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold flex items-center justify-between ${
              activeTab === 'liquidation' ? 'bg-rose-50 text-rose-700' : 'text-rose-700'
            }`}
          >
            <span className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-rose-600" />
              Bất động sản Thanh lý VIB (Tag: Thanh lý)
            </span>
            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-600 text-white">
              VIB
            </span>
          </button>
          <button
            onClick={() => { setActiveTab('videos'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold flex items-center justify-between ${
              activeTab === 'videos' ? 'bg-orange-50 text-orange-600' : 'text-slate-800'
            }`}
          >
            <span className="flex items-center gap-2">
              <Video className="w-4 h-4 text-red-500" />
              ARV Video & Shorts (Xem Nhà Thật 4K)
            </span>
            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-red-600 text-white">
              HOT
            </span>
          </button>
          {currentUser && (
            <>
              {isAdmin && (
                <button
                  onClick={() => { setActiveTab('admin'); setMobileMenuOpen(false); }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-black flex items-center justify-between ${
                    activeTab === 'admin'
                      ? 'bg-slate-900 text-amber-300'
                      : 'bg-amber-50 text-slate-900 border border-amber-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Crown className="w-4 h-4 text-amber-500" />
                    Trang Quản Trị Admin (User & Bài đăng)
                  </span>
                  <span className="text-[10px] bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full font-black">
                    ADMIN
                  </span>
                </button>
              )}
              <button
                onClick={() => { setActiveTab('manage_properties'); setMobileMenuOpen(false); }}
                className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold flex items-center justify-between ${
                  activeTab === 'manage_properties' ? 'bg-orange-50 text-orange-600' : 'text-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-orange-600" />
                  Quản lý tài sản & Khách quan tâm
                </span>
                {leadsCount > 0 && (
                  <span className="text-xs bg-red-600 text-white font-bold px-2 py-0.5 rounded-full">
                    {leadsCount} khách
                  </span>
                )}
              </button>
              <button
                onClick={() => { onOpenFavorites(); setMobileMenuOpen(false); }}
                className="w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold text-slate-800 flex items-center justify-between hover:bg-slate-50 transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-rose-500" />
                  Tin đã lưu (Yêu thích)
                </span>
                {favoritesCount > 0 && (
                  <span className="text-xs bg-rose-500 text-white font-bold px-2 py-0.5 rounded-full">
                    {favoritesCount} tin
                  </span>
                )}
              </button>
              <button
                onClick={() => { if (onOpenChat) onOpenChat(); setMobileMenuOpen(false); }}
                className="w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold text-slate-800 flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-600" />
                  Tin nhắn (Hộp thư tương tác)
                </span>
                {unreadChatCount > 0 && (
                  <span className="text-xs bg-red-600 text-white font-bold px-2 py-0.5 rounded-full">
                    {unreadChatCount} mới
                  </span>
                )}
              </button>
            </>
          )}
          <button
            onClick={() => { onOpenCompare(); setMobileMenuOpen(false); }}
            className="w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold text-slate-800 flex items-center justify-between hover:bg-slate-50 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              So sánh bất động sản
            </span>
            {compareCount > 0 && (
              <span className="text-xs bg-blue-600 text-white font-bold px-2 py-0.5 rounded-full">
                {compareCount} BĐS
              </span>
            )}
          </button>
          <button
            onClick={() => { setActiveTab('auction'); setMobileMenuOpen(false); }}
            className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold flex items-center justify-between ${
              activeTab === 'auction' ? 'bg-orange-50 text-orange-600' : 'text-slate-800'
            }`}
          >
            <span className="flex items-center gap-2">
              <Gavel className="w-4 h-4 text-amber-600" />
              Đấu giá Bất động sản AI (Ký quỹ 10%)
            </span>
            <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-red-600 text-white">
              HOT
            </span>
          </button>
          <button
            onClick={() => { onOpenAiTools(); setMobileMenuOpen(false); }}
            className="w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold text-orange-600 bg-orange-50/60 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            Bộ công cụ ARV AI (Định giá, Soi tin ảo & Vay mua nhà)
          </button>
          <button
            onClick={() => { onOpenAiTools('loan'); setMobileMenuOpen(false); }}
            className="w-full text-left pl-8 pr-3.5 py-2 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2"
          >
            <Calculator className="w-3.5 h-3.5 text-indigo-500" />
            ↳ Vay mua nhà (Tính lãi suất)
          </button>
          <button
            onClick={() => { onOpenArvInfo(); setMobileMenuOpen(false); }}
            className="w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-bold text-slate-800 flex items-center gap-2"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Tiêu chuẩn ARV (Nhà Đất Tốt - Giá Tốt - Chính Sách Vay Tốt)
          </button>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Hotline hỗ trợ: 1900 888 999</span>
            <span className="font-semibold text-orange-600">contact@daugia.click</span>
          </div>
        </div>
      )}
    </header>
  );
};

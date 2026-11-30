import React, { useState } from 'react';
import { 
  X, 
  User as UserIcon, 
  Phone, 
  Mail, 
  Lock, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  Sparkles,
  Building2,
  LogIn,
  Crown,
  Landmark
} from 'lucide-react';
import { User, ADMIN_EMAIL, isAdminEmail } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
  actionReason?: string; // e.g. "để thực hiện đăng tin bất động sản"
  platformUsers?: User[];
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  actionReason,
  platformUsers = [],
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  
  // Register fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Chính chủ' | 'ARV Partner' | 'Môi giới xác thực' | 'Nhà đầu tư'>('Chính chủ');
  
  // Login fields
  const [loginIdentifier, setLoginIdentifier] = useState(''); // phone or email
  const [loginPassword, setLoginPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const validatePhone = (phoneNumber: string) => {
    const cleaned = phoneNumber.replace(/\s+/g, '');
    return /^(0|84)(3|5|7|8|9)[0-9]{8}$/.test(cleaned);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim()) {
      setErrorMsg('Vui lòng nhập họ và tên của bạn.');
      return;
    }

    if (!phone.trim()) {
      setErrorMsg('Số điện thoại là bắt buộc để lưu trữ hồ sơ xác thực chuẩn ARV.');
      return;
    }

    if (!validatePhone(phone)) {
      setErrorMsg('Số điện thoại không đúng định dạng Việt Nam (VD: 0912345678).');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Mật khẩu tối thiểu phải từ 6 ký tự.');
      return;
    }

    // Save to registered users list in localStorage
    const existingUsersRaw = localStorage.getItem('arv_registered_users');
    const registeredUsers: any[] = existingUsersRaw ? JSON.parse(existingUsersRaw) : [];

    const phoneExists = registeredUsers.some(u => u.phone.replace(/\s+/g, '') === phone.replace(/\s+/g, ''));
    if (phoneExists) {
      setErrorMsg('Số điện thoại này đã được đăng ký trên ARV. Vui lòng chuyển sang Đăng nhập.');
      return;
    }

    const normalizedEmail = email.trim() || `${phone.replace(/\s+/g, '')}@daugia.click`;
    const isRegisteringAdmin = isAdminEmail(normalizedEmail);

    const newUser: User = {
      id: isRegisteringAdmin ? 'admin-001' : `user-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      email: normalizedEmail,
      role: isRegisteringAdmin ? 'Admin' : role,
      isAdmin: isRegisteringAdmin,
      status: 'active',
      avatar: `https://images.unsplash.com/photo-${role === 'Chính chủ' ? '1534528741775-53994a69daeb' : '1507003211169-0a1dd7228f2d'}?auto=format&fit=crop&w=200&q=80`,
      joinedDate: 'Tháng 11/2026',
    };

    registeredUsers.push({ ...newUser, password });
    localStorage.setItem('arv_registered_users', JSON.stringify(registeredUsers));
    localStorage.setItem('arv_current_user', JSON.stringify(newUser));

    setSuccessMsg('Đăng ký tài khoản thành công! Dữ liệu người dùng và số điện thoại đã được lưu an toàn.');
    setTimeout(() => {
      onLoginSuccess(newUser);
      onClose();
    }, 1000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedIdentifier = loginIdentifier.trim();
    if (!trimmedIdentifier) {
      setErrorMsg('Vui lòng nhập số điện thoại hoặc email đã đăng ký.');
      return;
    }

    if (!loginPassword) {
      setErrorMsg('Vui lòng nhập mật khẩu.');
      return;
    }

    const existingUsersRaw = localStorage.getItem('arv_registered_users');
    const registeredUsers: any[] = existingUsersRaw ? JSON.parse(existingUsersRaw) : [];

    const foundRegistered = registeredUsers.find(
      u => (u.phone.replace(/\s+/g, '') === trimmedIdentifier.replace(/\s+/g, '') || u.email.toLowerCase() === trimmedIdentifier.toLowerCase()) &&
           u.password === loginPassword
    );

    if (foundRegistered) {
      const matchedPlatform = platformUsers.find(
        u => u.id === foundRegistered.id || u.email.toLowerCase() === foundRegistered.email.toLowerCase()
      );
      if (matchedPlatform?.status === 'locked' || foundRegistered.status === 'locked') {
        setErrorMsg('Tài khoản này đã bị Quản trị viên tạm khóa.');
        return;
      }
      const { password: _, ...userData } = foundRegistered;
      const finalUser: User = {
        ...userData,
        ...(matchedPlatform || {}),
        isAdmin: isAdminEmail(userData.email),
        role: isAdminEmail(userData.email) ? 'Admin' : (matchedPlatform?.role || userData.role),
      };
      localStorage.setItem('arv_current_user', JSON.stringify(finalUser));
      setSuccessMsg(`Chào mừng trở lại, ${finalUser.name}!`);
      setTimeout(() => {
        onLoginSuccess(finalUser);
        onClose();
      }, 700);
      return;
    }

    // Allow Admin email login directly (or platform user login if not overridden in registeredUsers)
    if (isAdminEmail(trimmedIdentifier)) {
      if (loginPassword.length < 6) {
        setErrorMsg('Mật khẩu Admin tối thiểu 6 ký tự.');
        return;
      }
      const existingAdmin = platformUsers.find(u => isAdminEmail(u.email));
      const adminUser: User = existingAdmin
        ? { ...existingAdmin, role: 'Admin', isAdmin: true, status: 'active' }
        : {
            id: 'admin-001',
            name: 'Minh Tú (Admin ARV)',
            phone: '0909 000 999',
            email: ADMIN_EMAIL,
            role: 'Admin',
            isAdmin: true,
            status: 'active',
            avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
            joinedDate: '01/2026',
          };
      localStorage.setItem('arv_current_user', JSON.stringify(adminUser));
      setSuccessMsg(`Đăng nhập Quản trị viên (${ADMIN_EMAIL}) thành công!`);
      setTimeout(() => {
        onLoginSuccess(adminUser);
        onClose();
      }, 700);
      return;
    }

    // Check seeded platformUsers (for two-way named messaging / CRM testing)
    const matchedPlatformUser = platformUsers.find(
      u =>
        u.phone.replace(/\s+/g, '') === trimmedIdentifier.replace(/\s+/g, '') ||
        u.email.toLowerCase() === trimmedIdentifier.toLowerCase()
    );
    if (matchedPlatformUser) {
      if (matchedPlatformUser.status === 'locked') {
        setErrorMsg('Tài khoản này đã bị Quản trị viên tạm khóa.');
        return;
      }
      if (loginPassword.length < 6) {
        setErrorMsg('Mật khẩu tối thiểu 6 ký tự.');
        return;
      }
      localStorage.setItem('arv_current_user', JSON.stringify(matchedPlatformUser));
      setSuccessMsg(`Đăng nhập thành công với tài khoản ${matchedPlatformUser.name}!`);
      setTimeout(() => {
        onLoginSuccess(matchedPlatformUser);
        onClose();
      }, 700);
      return;
    }

    setErrorMsg('Số điện thoại, email hoặc mật khẩu không chính xác. Nếu chưa có tài khoản, vui lòng chọn "Đăng ký".');
  };

  const handleQuickDemoLogin = (demoRole: 'Chính chủ' | 'ARV Partner' | 'Cán bộ VIB' | 'Admin') => {
    if (demoRole === 'Admin') {
      const existingAdmin = platformUsers.find(u => isAdminEmail(u.email));
      const adminUser: User = existingAdmin
        ? { ...existingAdmin, role: 'Admin', isAdmin: true, status: 'active' }
        : {
            id: 'admin-001',
            name: 'Minh Tú (Admin ARV)',
            phone: '0909 000 999',
            email: ADMIN_EMAIL,
            role: 'Admin',
            isAdmin: true,
            status: 'active',
            avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
            joinedDate: '01/2026',
          };
      localStorage.setItem('arv_current_user', JSON.stringify(adminUser));
      onLoginSuccess(adminUser);
      onClose();
      return;
    }

    if (demoRole === 'Cán bộ VIB') {
      const existingVibOfficer = platformUsers.find(u => u.role === 'Cán bộ VIB');
      const vibUser: User = existingVibOfficer
        ? { ...existingVibOfficer, role: 'Cán bộ VIB', status: 'active' }
        : {
            id: 'vib-officer-001',
            name: 'Phạm Quốc Khánh (Cán bộ VIB)',
            phone: '0902 220 088',
            email: 'canbo.vib@vib.com.vn',
            role: 'Cán bộ VIB',
            status: 'active',
            avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
            joinedDate: '15/02/2026',
          };
      localStorage.setItem('arv_current_user', JSON.stringify(vibUser));
      onLoginSuccess(vibUser);
      onClose();
      return;
    }

    const demoUser: User = {
      id: `demo-${Date.now().toString().slice(-4)}`,
      name: demoRole === 'Chính chủ' ? 'Nguyễn Văn Minh' : 'Lê Hoàng Long',
      phone: demoRole === 'Chính chủ' ? '0908 334 556' : '0912 888 999',
      email: demoRole === 'Chính chủ' ? 'minh.nguyen@gmail.com' : 'partner.long@daugia.click',
      role: demoRole,
      status: 'active',
      avatar: demoRole === 'Chính chủ' 
        ? 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
        : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      joinedDate: 'Tháng 11/2026',
    };

    localStorage.setItem('arv_current_user', JSON.stringify(demoUser));
    onLoginSuccess(demoUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div 
        className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-xs">
              <Building2 className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-sm font-black text-slate-900 leading-tight block">
                DAUGIA<span className="text-orange-600">.CLICK</span> ID
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                Xác thực danh tính & số điện thoại thật
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Reason Banner (if triggered by gated feature) */}
        {actionReason && (
          <div className="bg-orange-50 border-b border-orange-100 px-6 py-3 flex items-start gap-2.5 text-xs text-orange-950">
            <AlertCircle className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">Yêu cầu đăng nhập</span>
              Bạn cần đăng nhập tài khoản ARV (kèm số điện thoại thật) {actionReason}.
            </div>
          </div>
        )}

        {/* Tab switchers */}
        <div className="flex border-b border-slate-100 text-xs font-bold bg-slate-50/50">
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`flex-1 py-3 text-center transition-all cursor-pointer border-b-2 ${
              mode === 'login'
                ? 'border-orange-600 text-orange-600 bg-white shadow-xs'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`flex-1 py-3 text-center transition-all cursor-pointer border-b-2 ${
              mode === 'register'
                ? 'border-orange-600 text-orange-600 bg-white shadow-xs'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Đăng ký tài khoản mới
          </button>
        </div>

        {/* Body Form */}
        <div className="p-6 sm:p-7 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-start gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'login' ? (
            /* LOGIN FORM */
            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Số điện thoại hoặc Email *
                </label>
                <div className="relative flex items-center">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    required
                    placeholder="VD: 0912345678 hoặc email@daugia.click"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-slate-700">Mật khẩu *</label>
                  <span className="text-[11px] text-orange-600 hover:underline cursor-pointer">
                    Quên mật khẩu?
                  </span>
                </div>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="password"
                    required
                    placeholder="Nhập mật khẩu của bạn"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-xs rounded-xl shadow-md shadow-orange-500/25 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <LogIn className="w-4 h-4" />
                <span>Đăng nhập ngay</span>
              </button>
            </form>
          ) : (
            /* REGISTER FORM */
            <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Họ và tên của bạn *
                </label>
                <div className="relative flex items-center">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    required
                    placeholder="VD: Nguyễn Thành Trung"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {/* Mandatory Phone Number as requested */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700 flex items-center gap-1">
                    <span>Số điện thoại xác thực *</span>
                    <span className="text-[10px] text-orange-600 font-extrabold bg-orange-50 px-1.5 py-0.2 rounded border border-orange-200">
                      Bắt buộc
                    </span>
                  </label>
                </div>
                <div className="relative flex items-center">
                  <Phone className="w-4 h-4 text-orange-500 absolute left-3 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    placeholder="VD: 0908 123 456 (Dùng để xác thực tin đăng)"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-orange-200 bg-orange-50/20 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 font-semibold"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Số điện thoại được lưu thành dữ liệu user và bảo mật 100% để hiển thị liên hệ cho người mua nhà thật.
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Email (Không bắt buộc)
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="email"
                    placeholder="VD: trung.nguyen@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Mật khẩu đăng nhập *
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="password"
                    required
                    placeholder="Tối thiểu 6 ký tự"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Vai trò của bạn</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Chính chủ', 'ARV Partner', 'Nhà đầu tư'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`py-2 px-2 rounded-xl border font-bold text-center cursor-pointer transition-all text-[11px] ${
                        role === r
                          ? 'border-orange-500 bg-orange-50 text-orange-700 ring-1 ring-orange-500/20'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-xs rounded-xl shadow-md shadow-orange-500/25 transition-all cursor-pointer flex items-center justify-center gap-1.5 mt-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Hoàn tất đăng ký & Lưu số điện thoại</span>
              </button>
            </form>
          )}

          {/* Quick Demo Login Option */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider text-center">
              Hoặc trải nghiệm nhanh tài khoản mẫu
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemoLogin('Chính chủ')}
                className="p-2 rounded-xl border border-slate-200 hover:border-orange-300 hover:bg-orange-50/50 text-[11px] font-semibold text-slate-700 text-left transition-colors cursor-pointer"
              >
                <div className="font-bold text-slate-900">👤 Tài khoản Chính Chủ</div>
                <div className="text-[10px] text-slate-400">SĐT: 0908 334 556</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemoLogin('ARV Partner')}
                className="p-2 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 text-[11px] font-semibold text-slate-700 text-left transition-colors cursor-pointer"
              >
                <div className="font-bold text-blue-900">⭐ ARV Partner Pro</div>
                <div className="text-[10px] text-slate-400">SĐT: 0912 888 999</div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('Cán bộ VIB')}
              className="w-full p-2.5 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-950 text-[11px] font-semibold text-left transition-colors cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-rose-600 shrink-0" />
                <div>
                  <div className="font-bold text-rose-800">Đăng nhập Cấp Level: Cán bộ VIB</div>
                  <div className="text-[10px] text-rose-600">canbo.vib@vib.com.vn (Chỉnh sửa lịch & địa điểm đấu giá)</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-rose-600" />
            </button>

            <button
              type="button"
              onClick={() => handleQuickDemoLogin('Admin')}
              className="w-full p-2.5 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold text-left transition-colors cursor-pointer flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="font-bold text-amber-300">Đăng nhập Admin Hệ Thống</div>
                  <div className="text-[10px] text-slate-300">{ADMIN_EMAIL} (Toàn quyền quản lý & cấp level)</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

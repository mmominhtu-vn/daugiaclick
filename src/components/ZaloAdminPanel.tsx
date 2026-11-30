import React, { useCallback, useEffect, useState } from 'react';
import {
  X,
  Lock,
  ShieldCheck,
  RefreshCw,
  Send,
  Users,
  History,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Trash2,
  Server,
} from 'lucide-react';
import { formatAuctionDateVN } from '../utils/auctionReminder';

interface ZaloEnvStatus {
  znsConfigured: boolean;
  hasAccessToken: boolean;
  hasAutoRefresh: boolean;
  hasConfirmTemplate: boolean;
  hasReminderTemplate: boolean;
  oaId: string;
  znsMode: 'production' | 'development';
}

interface AdminZaloSub {
  id: string;
  customerName: string;
  phoneRaw: string;
  phone84: string;
  userEmail?: string;
  propertyId: string;
  propertyCode: string;
  propertyTitle: string;
  auctionDate?: string;
  auctionTime?: string;
  dossierPurchaseDeadline?: string;
  dossierPurchaseDeadlineTime?: string;
  auctionLocation?: string;
  active: boolean;
  createdAt: string;
  sentConfirmAt?: string;
  sentDossierForDate?: string;
  sent3DaysForDate?: string;
  sent2DaysForDate?: string;
  lastScheduleSyncAt?: string;
}

interface AdminDeliveryLog {
  id: string;
  subscriptionId: string;
  propertyId: string;
  propertyTitle: string;
  customerName: string;
  phoneMasked: string;
  milestone: string;
  status: 'sent' | 'queued_no_config' | 'failed';
  zaloMsgId?: string;
  zaloErrorCode?: number;
  detail: string;
  createdAt: string;
}

interface ZaloAdminPanelProps {
  isOpen: boolean;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onClose: () => void;
}

const MILESTONE_LABELS: Record<string, string> = {
  confirm: 'Xác nhận đăng ký',
  dossier_deadline: 'Hạn mua hồ sơ',
  three_days_left: 'Trước 3 ngày',
  two_days_left: 'Trước 2 ngày',
  schedule_update: 'Cập nhật lịch mới',
};

export const ZaloAdminPanel: React.FC<ZaloAdminPanelProps> = ({
  isOpen,
  adminToken,
  onSetAdminToken,
  onClose,
}) => {
  const [adminConfigured, setAdminConfigured] = useState<boolean>(true);
  const [adminUsesEnvPasscode, setAdminUsesEnvPasscode] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [envStatus, setEnvStatus] = useState<ZaloEnvStatus | null>(null);
  const [subscriptions, setSubscriptions] = useState<AdminZaloSub[]>([]);
  const [deliveryLogs, setDeliveryLogs] = useState<AdminDeliveryLog[]>([]);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [activeTab, setActiveTab] = useState<'subscribers' | 'logs' | 'setup'>('subscribers');
  const [actionBanner, setActionBanner] = useState<{ tone: 'emerald' | 'amber' | 'rose'; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [runningCron, setRunningCron] = useState(false);

  const fetchStatus = useCallback(async () => {
    try {
      const resp = await fetch('/api/zalo-reminders/status');
      if (!resp.ok) return;
      const data = await resp.json();
      setAdminConfigured(Boolean(data.adminConfigured));
      setAdminUsesEnvPasscode(Boolean(data.adminUsesEnvPasscode));
      setEnvStatus({
        znsConfigured: Boolean(data.znsConfigured),
        hasAccessToken: Boolean(data.hasAccessToken),
        hasAutoRefresh: Boolean(data.hasAutoRefresh),
        hasConfirmTemplate: Boolean(data.hasConfirmTemplate),
        hasReminderTemplate: Boolean(data.hasReminderTemplate),
        oaId: data.oaId || '',
        znsMode: data.znsMode === 'development' ? 'development' : 'production',
      });
    } catch {
      // ignore
    }
  }, []);

  const fetchOverview = useCallback(
    async (token: string) => {
      setLoadingOverview(true);
      setAuthError(null);
      try {
        const resp = await fetch('/api/zalo-reminders/admin/overview', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (resp.status === 401) {
          onSetAdminToken(null);
          setAuthError('Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại.');
          return;
        }
        const data = await resp.json();
        if (resp.ok) {
          setEnvStatus(data.envStatus);
          setSubscriptions(data.subscriptions || []);
          setDeliveryLogs(data.deliveryLogs || []);
        }
      } catch {
        setAuthError('Không thể tải dữ liệu nhắc lịch Zalo từ máy chủ.');
      } finally {
        setLoadingOverview(false);
      }
    },
    [onSetAdminToken]
  );

  useEffect(() => {
    if (!isOpen) return;
    setActionBanner(null);
    void fetchStatus();
    if (adminToken) {
      void fetchOverview(adminToken);
    }
  }, [isOpen, adminToken, fetchStatus, fetchOverview]);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!adminConfigured && passwordInput !== confirmPasswordInput) {
      setAuthError('Mật khẩu xác nhận không khớp.');
      return;
    }
    if (passwordInput.trim().length < 6) {
      setAuthError('Mật khẩu quản trị phải có tối thiểu 8 ký tự khi thiết lập mới.');
      return;
    }

    setAuthLoading(true);
    try {
      const endpoint = adminConfigured
        ? '/api/zalo-reminders/admin/login'
        : '/api/zalo-reminders/admin/claim';
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput.trim() }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setAuthError(data.error || 'Xác thực thất bại.');
        return;
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      setAdminConfigured(true);
      onSetAdminToken(data.token);
      await fetchOverview(data.token);
    } catch {
      setAuthError('Không thể kết nối máy chủ xác thực.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRunCronNow = async () => {
    if (!adminToken) return;
    setRunningCron(true);
    setActionBanner(null);
    try {
      const resp = await fetch('/api/zalo-reminders/run-cron', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await resp.json();
      if (!resp.ok) {
        setActionBanner({ tone: 'rose', text: data.error || 'Không thể chạy tác vụ quét lịch.' });
        return;
      }
      setActionBanner({
        tone: data.failed > 0 ? 'amber' : 'emerald',
        text: `Đã quét ${data.checked} đăng ký đang bật: kích hoạt ${data.triggered} mốc nhắc (Thành công: ${data.sent}, Chờ cấu hình OA: ${data.queued}, Lỗi: ${data.failed}).`,
      });
      await fetchOverview(adminToken);
    } catch {
      setActionBanner({ tone: 'rose', text: 'Lỗi kết nối khi chạy tác vụ nhắc lịch.' });
    } finally {
      setRunningCron(false);
    }
  };

  const handleManualSend = async (subscriptionId: string) => {
    if (!adminToken) return;
    setBusyId(subscriptionId);
    setActionBanner(null);
    try {
      const resp = await fetch('/api/zalo-reminders/admin/send-now', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ subscriptionId, milestone: 'three_days_left' }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setActionBanner({ tone: 'rose', text: data.error || 'Không thể gửi tin ZNS.' });
        return;
      }
      setActionBanner({
        tone: data.result?.status === 'sent' ? 'emerald' : data.result?.status === 'queued_no_config' ? 'amber' : 'rose',
        text: data.result?.detail || 'Đã xử lý yêu cầu gửi ZNS.',
      });
      await fetchOverview(adminToken);
    } catch {
      setActionBanner({ tone: 'rose', text: 'Lỗi mạng khi gửi tin ZNS.' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeactivate = async (subscriptionId: string) => {
    if (!adminToken) return;
    setBusyId(subscriptionId);
    try {
      const resp = await fetch('/api/zalo-reminders/admin/deactivate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ subscriptionId }),
      });
      if (resp.ok) {
        await fetchOverview(adminToken);
      }
    } finally {
      setBusyId(null);
    }
  };

  const activeSubs = subscriptions.filter((s) => s.active);

  return (
    <div
      className="fixed inset-0 z-[75] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#0068FF] flex items-center justify-center font-black text-sm shrink-0">
              ZNS
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black">
                Quản Trị Nhắc Lịch Đấu Giá Zalo OA / ZNS
              </h3>
              <p className="text-[11px] text-slate-300 truncate">
                Theo dõi khách đăng ký, chạy lịch nhắc tự động & kiểm tra nhật ký gửi Zalo ZNS
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {!adminToken ? (
            <form
              onSubmit={handleAuthSubmit}
              className="max-w-md mx-auto my-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900">
                    {adminConfigured
                      ? 'Xác thực Quản trị viên Zalo ZNS'
                      : 'Thiết lập mật khẩu Quản trị lần đầu'}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {adminConfigured
                      ? adminUsesEnvPasscode
                        ? 'Nhập mã ZALO_ADMIN_PASSCODE đã cấu hình trên máy chủ.'
                        : 'Nhập mật khẩu quản trị bạn đã thiết lập cho khu vực Zalo ZNS.'
                      : 'Chưa có ZALO_ADMIN_PASSCODE trên máy chủ. Hãy tạo mật khẩu bảo vệ danh sách SĐT khách hàng.'}
                  </p>
                </div>
              </div>

              {authError && (
                <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {adminConfigured ? 'Mật khẩu quản trị' : 'Tạo mật khẩu quản trị (tối thiểu 8 ký tự)'}
                </label>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0068FF]"
                />
              </div>

              {!adminConfigured && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nhập lại mật khẩu
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-hidden focus:ring-2 focus:ring-[#0068FF]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-[#0068FF] hover:bg-blue-700 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {authLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>{adminConfigured ? 'Mở bảng quản trị Zalo ZNS' : 'Lưu mật khẩu & Mở bảng quản trị'}</span>
              </button>
            </form>
          ) : (
            <>
              {/* Connection Status Bar */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-[11px] font-black ${
                        envStatus?.znsConfigured
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {envStatus?.znsConfigured
                        ? `Zalo ZNS đã sẵn sàng (${envStatus.znsMode === 'development' ? 'Chế độ Test OA' : 'Production'})`
                        : 'Chưa gắn biến môi trường Zalo OA trên server'}
                    </span>
                    <span className="text-xs font-bold text-slate-700">
                      {activeSubs.length} khách đang bật nhắc lịch
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Máy chủ tự động quét lịch nhắc mỗi 15 phút (múi giờ Việt Nam) cho 3 mốc: Hạn mua hồ sơ, Trước 3 ngày, Trước 2 ngày.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={runningCron}
                    onClick={handleRunCronNow}
                    className="px-3.5 py-2 rounded-xl bg-[#0068FF] hover:bg-blue-700 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {runningCron ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>Quét & Gửi đến hạn ngay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => adminToken && fetchOverview(adminToken)}
                    className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
                    title="Tải lại"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingOverview ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {actionBanner && (
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold border flex items-start gap-2 ${
                    actionBanner.tone === 'emerald'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : actionBanner.tone === 'amber'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{actionBanner.text}</span>
                </div>
              )}

              {/* Tabs */}
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('subscribers')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'subscribers'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Khách đăng ký ({activeSubs.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('logs')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'logs'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Nhật ký gửi ZNS ({deliveryLogs.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('setup')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer ${
                    activeTab === 'setup'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Server className="w-3.5 h-3.5" />
                  <span>Cấu hình biến môi trường OA</span>
                </button>
              </div>

              {/* Tab 1: Subscribers */}
              {activeTab === 'subscribers' && (
                <div className="space-y-2.5">
                  {activeSubs.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500">
                      Chưa có khách hàng nào đăng ký nhắc lịch đấu giá qua Zalo.
                    </div>
                  ) : (
                    activeSubs.map((sub) => (
                      <div
                        key={sub.id}
                        className="p-3.5 rounded-2xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-black text-slate-900">{sub.customerName}</span>
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-[#0068FF] font-bold text-[11px]">
                              {sub.phoneRaw}
                            </span>
                            <span className="text-[10px] text-slate-400">({sub.propertyCode})</span>
                          </div>
                          <div className="text-xs font-semibold text-slate-700 line-clamp-1">
                            {sub.propertyTitle}
                          </div>
                          <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-3 gap-y-0.5">
                            <span>
                              Đấu giá:{' '}
                              <strong className="text-slate-800">
                                {sub.auctionDate
                                  ? `${sub.auctionTime || '09:00'} ${formatAuctionDateVN(sub.auctionDate)}`
                                  : 'Đang chờ lịch'}
                              </strong>
                            </span>
                            {sub.dossierPurchaseDeadline && (
                              <span>
                                Hạn HS:{' '}
                                <strong className="text-indigo-700">
                                  {sub.dossierPurchaseDeadlineTime || '17:00'}{' '}
                                  {formatAuctionDateVN(sub.dossierPurchaseDeadline)}
                                </strong>
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-1 text-[10px]">
                            <span
                              className={`px-2 py-0.5 rounded font-bold ${
                                sub.sentConfirmAt
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {sub.sentConfirmAt ? '✓ Đã xác nhận' : 'Chưa xác nhận'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded font-bold ${
                                sub.sentDossierForDate
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {sub.sentDossierForDate ? '✓ Đã nhắc hạn HS' : 'Chờ hạn HS'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded font-bold ${
                                sub.sent3DaysForDate
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {sub.sent3DaysForDate ? '✓ Đã nhắc 3 ngày' : 'Chờ mốc 3 ngày'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded font-bold ${
                                sub.sent2DaysForDate
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {sub.sent2DaysForDate ? '✓ Đã nhắc 2 ngày' : 'Chờ mốc 2 ngày'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busyId === sub.id}
                            onClick={() => handleManualSend(sub.id)}
                            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0068FF] text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Gửi nhắc ngay</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === sub.id}
                            onClick={() => handleDeactivate(sub.id)}
                            className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer disabled:opacity-50"
                            title="Ngừng nhắc khách này"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 2: Delivery Logs */}
              {activeTab === 'logs' && (
                <div className="space-y-2">
                  {deliveryLogs.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-500">
                      Chưa có nhật ký gửi tin Zalo ZNS nào.
                    </div>
                  ) : (
                    deliveryLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded font-black text-[10px] ${
                                log.status === 'sent'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : log.status === 'queued_no_config'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {log.status === 'sent'
                                ? 'Đã gửi ZNS'
                                : log.status === 'queued_no_config'
                                ? 'Chờ cấu hình OA'
                                : 'Thất bại'}
                            </span>
                            <span className="font-bold text-slate-900">
                              {MILESTONE_LABELS[log.milestone] || log.milestone}
                            </span>
                            <span className="text-slate-600">
                              • {log.customerName} ({log.phoneMasked})
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400">
                            {new Date(log.createdAt).toLocaleString('vi-VN')}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-600">{log.detail}</div>
                        {log.zaloMsgId && (
                          <div className="text-[10px] font-mono text-slate-400">
                            msg_id: {log.zaloMsgId}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 3: Server Environment Checklist (Read-only, no API key inputs) */}
              {activeTab === 'setup' && (
                <div className="space-y-3 text-xs text-slate-700">
                  <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 space-y-2">
                    <div className="font-black text-blue-950">
                      Trạng thái biến môi trường Zalo OA trên máy chủ (Secrets / .env)
                    </div>
                    <p className="text-[11px] text-blue-900">
                      Để bảo mật tuyệt đối, khóa bí mật Zalo OA chỉ được cấu hình trong mục <strong>Environment Variables / Secrets</strong> của máy chủ (không nhập trên trình duyệt).
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                      <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 border border-blue-100">
                        <code className="font-bold text-slate-800">ZALO_OA_ACCESS_TOKEN</code>
                        <span className={envStatus?.hasAccessToken ? 'text-emerald-600 font-black' : 'text-amber-600 font-bold'}>
                          {envStatus?.hasAccessToken ? '✓ Đã cấu hình' : 'Chưa đặt'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 border border-blue-100">
                        <code className="font-bold text-slate-800">AUTO REFRESH (APP + REFRESH)</code>
                        <span className={envStatus?.hasAutoRefresh ? 'text-emerald-600 font-black' : 'text-slate-500 font-bold'}>
                          {envStatus?.hasAutoRefresh ? '✓ Đã bật' : 'Tùy chọn'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 border border-blue-100">
                        <code className="font-bold text-slate-800">ZALO_ZNS_TEMPLATE_ID_CONFIRM</code>
                        <span className={envStatus?.hasConfirmTemplate ? 'text-emerald-600 font-black' : 'text-amber-600 font-bold'}>
                          {envStatus?.hasConfirmTemplate ? '✓ Đã cấu hình' : 'Chưa đặt'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between bg-white rounded-xl px-3 py-2 border border-blue-100">
                        <code className="font-bold text-slate-800">ZALO_ZNS_TEMPLATE_ID_REMINDER</code>
                        <span className={envStatus?.hasReminderTemplate ? 'text-emerald-600 font-black' : 'text-amber-600 font-bold'}>
                          {envStatus?.hasReminderTemplate ? '✓ Đã cấu hình' : 'Chưa đặt'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-slate-200 p-4 space-y-2">
                    <div className="font-black text-slate-900">
                      Tham số chuẩn trong mẫu ZNS (Zalo Cloud Account)
                    </div>
                    <p className="text-[11px] text-slate-600">
                      Khi tạo mẫu tin ZNS trên trang quản trị Zalo Cloud (zalo.cloud), khai báo đúng các biến sau để hệ thống tự điền thông tin tài sản:
                    </p>
                    <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                      {[
                        'customer_name',
                        'property_code',
                        'property_name',
                        'auction_date',
                        'dossier_deadline',
                        'auction_location',
                        'reminder_stage',
                      ].map((param) => (
                        <span
                          key={param}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-800 font-semibold"
                        >
                          &lt;{param}&gt;
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

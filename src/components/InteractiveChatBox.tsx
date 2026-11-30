import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MessageSquare,
  X,
  Send,
  PhoneCall,
  ShieldCheck,
  Building2,
  Search,
  ChevronLeft,
  Settings,
  UserPlus,
  Lock,
  CheckCircle2,
  MapPin,
  Calendar,
  Sparkles,
  UserCheck,
  ArrowRight,
} from 'lucide-react';
import {
  Property,
  User,
  CustomerLead,
  ChatMessage,
  ChatThread,
  MessageSettings,
  DirectChatTarget,
  normalizePhone,
  normalizeEmail,
  getUserIdentityKey,
  isUserMatchParticipant,
  isThreadVisibleToUser,
  isThreadUnreadForUser,
} from '../types';

export type { ChatMessage, ChatThread };

interface InteractiveChatBoxProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onRequireLogin: (reason?: string) => void;
  threads: ChatThread[];
  setThreads: React.Dispatch<React.SetStateAction<ChatThread[]>>;
  messageSettings: MessageSettings;
  setMessageSettings: React.Dispatch<React.SetStateAction<MessageSettings>>;
  platformUsers: User[];
  leads?: CustomerLead[];
  initialProperty?: Property | null;
  initialTarget?: DirectChatTarget | null;
}

interface CounterpartInfo {
  id?: string;
  name: string;
  phone: string;
  email?: string;
  avatar: string;
  role: string;
  relationLabel: string;
}

export const InteractiveChatBox: React.FC<InteractiveChatBoxProps> = ({
  isOpen,
  onClose,
  currentUser,
  onRequireLogin,
  threads,
  setThreads,
  messageSettings,
  setMessageSettings,
  platformUsers,
  leads = [],
  initialProperty,
  initialTarget,
}) => {
  const [activeThreadId, setActiveThreadId] = useState<string>('');
  const [inputText, setInputText] = useState<string>('');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [showSettingsPanel, setShowSettingsPanel] = useState<boolean>(false);
  const [showComposePicker, setShowComposePicker] = useState<boolean>(false);
  const [recipientSearch, setRecipientSearch] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Chỉ lọc những cuộc hội thoại mà user đang đăng nhập là Người gửi hoặc Người nhận đính danh
  const visibleThreads = useMemo(() => {
    if (!currentUser) return [];
    return threads.filter((t) => isThreadVisibleToUser(t, currentUser));
  }, [threads, currentUser]);

  // Xác định đối phương (người trò chuyện cùng currentUser) trong từng thread
  const getCounterpart = (thread: ChatThread): CounterpartInfo => {
    const isSender = isUserMatchParticipant(currentUser, {
      id: thread.senderId,
      email: thread.senderEmail,
      phone: thread.senderPhone,
    });

    if (isSender) {
      return {
        id: thread.recipientId,
        name: thread.recipientName || thread.customerName,
        phone: thread.recipientPhone || thread.customerPhone,
        email: thread.recipientEmail,
        avatar: thread.recipientAvatar || thread.customerAvatar,
        role: thread.recipientRole || thread.customerRole,
        relationLabel: 'Người nhận đính danh',
      };
    }

    return {
      id: thread.senderId,
      name: thread.senderName || thread.customerName,
      phone: thread.senderPhone || thread.customerPhone,
      email: thread.senderEmail,
      avatar: thread.senderAvatar || thread.customerAvatar,
      role: thread.senderRole || thread.customerRole,
      relationLabel: 'Khách hàng nhắn đính danh',
    };
  };

  // Đánh dấu cuộc hội thoại đã đọc cho currentUser
  const markThreadAsRead = (threadId: string) => {
    if (!currentUser || !threadId) return;
    const myKey = getUserIdentityKey(currentUser);
    const myEmailKey = currentUser.email ? `email:${normalizeEmail(currentUser.email)}` : '';
    const myPhoneKey = currentUser.phone ? `phone:${normalizePhone(currentUser.phone)}` : '';
    const myIdKey = `id:${currentUser.id}`;

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        const currentUnread = Array.isArray(t.unreadByKeys) ? t.unreadByKeys : [];
        const nextUnread = currentUnread.filter(
          (k) => k !== myKey && k !== myEmailKey && k !== myPhoneKey && k !== myIdKey
        );
        if (nextUnread.length === currentUnread.length && t.unreadCount === nextUnread.length) {
          return t;
        }
        return {
          ...t,
          unreadByKeys: nextUnread,
          unreadCount: nextUnread.length,
        };
      })
    );
  };

  // Auto select first visible thread when opened or when currentUser changes
  useEffect(() => {
    if (!currentUser) {
      setActiveThreadId('');
      return;
    }
    const stillVisible = visibleThreads.some((t) => t.id === activeThreadId);
    if (!stillVisible) {
      setActiveThreadId(visibleThreads[0]?.id || '');
    }
  }, [currentUser, visibleThreads, activeThreadId]);

  // Mark active thread as read when opened
  useEffect(() => {
    if (isOpen && activeThreadId && currentUser) {
      markThreadAsRead(activeThreadId);
    }
  }, [isOpen, activeThreadId, currentUser?.id]);

  // Helper: Resolve full User details from platformUsers if available
  const resolvePlatformUser = (target: {
    userId?: string;
    name: string;
    phone: string;
    email?: string;
    avatar?: string;
    role?: string;
  }) => {
    const matched = platformUsers.find(
      (u) =>
        (target.userId && u.id === target.userId) ||
        (target.email && normalizeEmail(u.email) === normalizeEmail(target.email)) ||
        (target.phone && normalizePhone(u.phone) === normalizePhone(target.phone))
    );
    if (matched) {
      return {
        id: matched.id,
        name: matched.name,
        phone: matched.phone,
        email: matched.email,
        avatar:
          matched.avatar ||
          target.avatar ||
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        role: matched.role,
      };
    }
    return {
      id: target.userId,
      name: target.name,
      phone: target.phone,
      email: target.email,
      avatar:
        target.avatar ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      role: target.role || 'Khách hàng ARV',
    };
  };

  // Open or create a directed named thread between currentUser and a target recipient
  const openOrCreateNamedThread = (target: DirectChatTarget) => {
    if (!currentUser) {
      onRequireLogin('để nhắn tin đính danh với khách hàng và chủ nhà trên ARV');
      return;
    }

    const resolvedRecipient = resolvePlatformUser(target);
    const prop = target.property || null;

    // Kiểm tra đã có hội thoại giữa 2 người (và cùng property nếu có) chưa
    const existing = threads.find((t) => {
      const hasMe = isThreadVisibleToUser(t, currentUser);
      if (!hasMe) return false;
      const counterpart = getCounterpart(t);
      const samePerson =
        (resolvedRecipient.id && counterpart.id === resolvedRecipient.id) ||
        (resolvedRecipient.email &&
          counterpart.email &&
          normalizeEmail(counterpart.email) === normalizeEmail(resolvedRecipient.email)) ||
        (resolvedRecipient.phone &&
          counterpart.phone &&
          normalizePhone(counterpart.phone) === normalizePhone(resolvedRecipient.phone));

      if (!samePerson) return false;
      if (prop) {
        return t.propertyId === prop.id;
      }
      return true;
    });

    if (existing) {
      setActiveThreadId(existing.id);
      markThreadAsRead(existing.id);
      setShowComposePicker(false);
      setShowSettingsPanel(false);
      return;
    }

    const nowTime = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const newThread: ChatThread = {
      id: `thread-named-${Date.now().toString().slice(-6)}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderPhone: currentUser.phone,
      senderEmail: currentUser.email,
      senderAvatar:
        currentUser.avatar ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      senderRole: currentUser.role,
      recipientId: resolvedRecipient.id,
      recipientName: resolvedRecipient.name,
      recipientPhone: resolvedRecipient.phone,
      recipientEmail: resolvedRecipient.email,
      recipientAvatar: resolvedRecipient.avatar,
      recipientRole: resolvedRecipient.role,
      customerName: resolvedRecipient.name,
      customerPhone: resolvedRecipient.phone,
      customerAvatar: resolvedRecipient.avatar,
      customerRole: resolvedRecipient.role,
      propertyId: prop?.id,
      propertyTitle: prop?.title,
      propertyPrice: prop ? `${prop.price} ${prop.priceUnit}` : undefined,
      propertyImage: prop?.images[0],
      unreadByKeys: [],
      unreadCount: 0,
      lastMessage: prop
        ? `Bắt đầu nhắn tin đính danh tới ${resolvedRecipient.name} về "${prop.title}"`
        : `Bắt đầu nhắn tin đính danh tới ${resolvedRecipient.name}`,
      lastTime: nowTime,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'system',
          text: `Phòng chat đính danh 1-1: Chỉ ${currentUser.name} (${currentUser.email || currentUser.phone}) và ${resolvedRecipient.name} (${resolvedRecipient.email || resolvedRecipient.phone}) mới xem được cuộc trò chuyện này.`,
          timestamp: nowTime,
          propertySnippet: prop
            ? {
                title: prop.title,
                price: `${prop.price} ${prop.priceUnit}`,
                image: prop.images[0],
              }
            : undefined,
        },
      ],
    };

    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setShowComposePicker(false);
    setShowSettingsPanel(false);
  };

  // Handle opening with initialProperty or initialTarget
  useEffect(() => {
    if (!isOpen || !currentUser) return;
    if (initialTarget) {
      openOrCreateNamedThread(initialTarget);
    } else if (initialProperty) {
      openOrCreateNamedThread({
        name: initialProperty.seller.name,
        phone: initialProperty.seller.phone,
        avatar: initialProperty.seller.avatar,
        role: initialProperty.seller.role,
        property: initialProperty,
      });
    }
  }, [isOpen, initialProperty, initialTarget, currentUser?.id]);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, activeThreadId, visibleThreads]);

  const activeThread = useMemo(() => {
    return visibleThreads.find((t) => t.id === activeThreadId) || visibleThreads[0] || null;
  }, [visibleThreads, activeThreadId]);

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || !activeThread) return;

    if (!currentUser) {
      onRequireLogin('để nhắn tin đính danh với khách hàng và chủ nhà trên ARV');
      return;
    }

    if (messageSettings.requireVerifiedPhone && !normalizePhone(currentUser.phone)) {
      onRequireLogin('bằng tài khoản đã xác thực số điện thoại để gửi tin nhắn đính danh');
      return;
    }

    const counterpart = getCounterpart(activeThread);
    const nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: isUserMatchParticipant(currentUser, {
        id: activeThread.senderId,
        email: activeThread.senderEmail,
        phone: activeThread.senderPhone,
      })
        ? 'user'
        : 'customer',
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderEmail: currentUser.email,
      senderPhone: currentUser.phone,
      recipientId: counterpart.id,
      recipientName: counterpart.name,
      recipientEmail: counterpart.email,
      recipientPhone: counterpart.phone,
      text,
      timestamp: nowStr,
    };

    const recipientUnreadKey = counterpart.email
      ? `email:${normalizeEmail(counterpart.email)}`
      : counterpart.phone
      ? `phone:${normalizePhone(counterpart.phone)}`
      : counterpart.id
      ? `id:${counterpart.id}`
      : '';

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== activeThread.id) return t;
        const nextUnreadKeys = recipientUnreadKey ? [recipientUnreadKey] : [];
        return {
          ...t,
          lastMessage: text,
          lastTime: nowStr,
          unreadByKeys: nextUnreadKeys,
          unreadCount: nextUnreadKeys.length,
          messages: [...t.messages, newMsg],
        };
      })
    );

    setInputText('');
  };

  // Danh sách khách hàng / user có thể chọn để nhắn tin đính danh mới
  const availableNamedContacts = useMemo(() => {
    const map = new Map<string, DirectChatTarget>();

    platformUsers.forEach((u) => {
      if (isUserMatchParticipant(currentUser, u)) return;
      const key = normalizeEmail(u.email) || normalizePhone(u.phone) || u.id;
      if (!key) return;
      map.set(key, {
        userId: u.id,
        name: u.name,
        phone: u.phone,
        email: u.email,
        avatar: u.avatar,
        role: u.role,
      });
    });

    leads.forEach((l) => {
      if (
        isUserMatchParticipant(currentUser, {
          id: l.buyerId,
          phone: l.buyerPhone,
        })
      ) {
        return;
      }
      const matchedUser = platformUsers.find(
        (u) => u.id === l.buyerId || normalizePhone(u.phone) === normalizePhone(l.buyerPhone)
      );
      const key =
        (matchedUser && normalizeEmail(matchedUser.email)) ||
        normalizePhone(l.buyerPhone) ||
        l.buyerId;
      if (!key || map.has(key)) return;
      map.set(key, {
        userId: l.buyerId,
        name: l.buyerName,
        phone: l.buyerPhone,
        email: matchedUser?.email,
        avatar: l.buyerAvatar,
        role: `${l.buyerRole} • Khách quan tâm`,
      });
    });

    const list = Array.from(map.values());
    if (!recipientSearch.trim()) return list;
    const kw = recipientSearch.toLowerCase();
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(kw) ||
        c.phone.toLowerCase().includes(kw) ||
        (c.email && c.email.toLowerCase().includes(kw))
    );
  }, [platformUsers, leads, currentUser, recipientSearch]);

  if (!isOpen) return null;

  const filteredThreads = visibleThreads.filter((t) => {
    if (!searchKeyword.trim()) return true;
    const kw = searchKeyword.toLowerCase();
    const counterpart = getCounterpart(t);
    return (
      counterpart.name.toLowerCase().includes(kw) ||
      counterpart.phone.toLowerCase().includes(kw) ||
      (counterpart.email && counterpart.email.toLowerCase().includes(kw)) ||
      t.lastMessage.toLowerCase().includes(kw) ||
      (t.propertyTitle && t.propertyTitle.toLowerCase().includes(kw))
    );
  });

  const activeCounterpart = activeThread ? getCounterpart(activeThread) : null;

  return (
    <div className="fixed inset-0 sm:inset-auto sm:bottom-6 sm:right-6 z-50 flex items-end sm:items-center justify-end">
      {/* Background backdrop on mobile */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-2xs sm:hidden"
        onClick={onClose}
      />

      {/* Main Chat Box Container */}
      <div className="relative w-full sm:w-[760px] h-[88vh] sm:h-[600px] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col sm:flex-row animate-in slide-in-from-bottom-6 duration-200">
        {/* Left Side: Threads List (Scoped strictly to currentUser) */}
        <div
          className={`w-full sm:w-80 bg-slate-50 border-r border-slate-200 flex flex-col h-full ${
            activeThread && !showComposePicker && !showSettingsPanel ? 'hidden sm:flex' : ''
          }`}
        >
          {/* Header */}
          <div className="p-3.5 border-b border-slate-200 bg-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-black text-slate-900 leading-tight truncate">
                  Tin Nhắn Đính Danh
                </h3>
                <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1 truncate">
                  <Lock className="w-2.5 h-2.5 shrink-0" />
                  <span className="truncate">
                    {currentUser ? `${currentUser.name}` : 'Chưa đăng nhập'}
                  </span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowComposePicker(!showComposePicker);
                  setShowSettingsPanel(false);
                }}
                title="Nhắn tin đính danh tới khách hàng / user mới"
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  showComposePicker
                    ? 'bg-orange-600 text-white'
                    : 'bg-orange-50 text-orange-600 hover:bg-orange-100'
                }`}
              >
                <UserPlus className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSettingsPanel(!showSettingsPanel);
                  setShowComposePicker(false);
                }}
                title="Cài đặt tin nhắn đính danh"
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  showSettingsPanel
                    ? 'bg-slate-900 text-amber-400'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Settings className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onClose}
                className="sm:hidden p-1.5 text-slate-400 hover:text-slate-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Privacy Guarantee Strip */}
          <div className="px-3 py-2 bg-emerald-50 border-b border-emerald-100 text-[10px] text-emerald-900 font-semibold flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>
              Chỉ hiển thị tin nhắn gửi/nhận đính danh của{' '}
              <strong className="font-black">{currentUser?.email || currentUser?.phone || 'bạn'}</strong>.
            </span>
          </div>

          {/* Search Thread */}
          <div className="p-3 border-b border-slate-200/60 bg-white/60">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Tìm khách hàng đính danh..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 focus:outline-hidden focus:ring-1 focus:ring-orange-500 font-medium"
              />
            </div>
          </div>

          {/* Threads List Items */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filteredThreads.length === 0 ? (
              <div className="p-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-200/70 text-slate-500 flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-slate-800">
                    Chưa có tin nhắn đính danh nào
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    Hộp thư riêng tư của <strong>{currentUser?.name}</strong> hiện trống. Tin nhắn của các khách hàng khác không gửi cho bạn đã được ẩn hoàn toàn.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowComposePicker(true);
                    setShowSettingsPanel(false);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Nhắn tin đính danh mới</span>
                </button>
              </div>
            ) : (
              filteredThreads.map((thread) => {
                const counterpart = getCounterpart(thread);
                const isActive = activeThread?.id === thread.id && !showComposePicker && !showSettingsPanel;
                const unread = isThreadUnreadForUser(thread, currentUser);

                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => {
                      setActiveThreadId(thread.id);
                      setShowComposePicker(false);
                      setShowSettingsPanel(false);
                      markThreadAsRead(thread.id);
                    }}
                    className={`w-full p-3.5 text-left transition-colors flex items-start gap-3 cursor-pointer ${
                      isActive ? 'bg-orange-50/80 border-l-4 border-orange-600' : 'hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={counterpart.avatar}
                        alt={counterpart.name}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                      />
                      <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <h4 className="text-xs font-bold text-slate-900 truncate">
                          {counterpart.name}
                        </h4>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {thread.lastTime}
                        </span>
                      </div>

                      <div className="text-[10px] text-slate-500 font-semibold truncate mb-0.5">
                        {counterpart.relationLabel} • {counterpart.phone}
                      </div>

                      {thread.propertyTitle && (
                        <div className="text-[10px] text-orange-600 font-semibold truncate mb-0.5 flex items-center gap-1">
                          <Building2 className="w-3 h-3 shrink-0" />
                          <span className="truncate">{thread.propertyTitle}</span>
                        </div>
                      )}

                      <p
                        className={`text-[11px] truncate ${
                          unread ? 'text-slate-900 font-bold' : 'text-slate-500 font-normal'
                        }`}
                      >
                        {thread.lastMessage}
                      </p>
                    </div>

                    {unread && (
                      <span className="w-2.5 h-2.5 rounded-full bg-red-600 shrink-0 mt-1 animate-pulse" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Settings Panel / Compose Named Recipient / Active Chat Window */}
        <div
          className={`flex-1 flex flex-col h-full bg-white ${
            !activeThread && !showComposePicker && !showSettingsPanel ? 'hidden sm:flex' : ''
          }`}
        >
          {showSettingsPanel ? (
            /* CÀI ĐẶT TIN NHẮN ĐÍNH DANH */
            <div className="flex-1 flex flex-col h-full">
              <div className="px-4 py-3.5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Settings className="w-4 h-4 text-amber-400" />
                  <div>
                    <h4 className="text-xs sm:text-sm font-black">Cài Đặt Tin Nhắn Đính Danh</h4>
                    <div className="text-[10px] text-slate-300">
                      Bảo mật hộp thư theo đúng tài khoản khách hàng
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSettingsPanel(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/50">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="text-xs font-black text-emerald-950">
                        Chỉ hiển thị tin nhắn cho user khách hàng nhắn tin đính danh
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-black shrink-0">
                      BẮT BUỘC BẬT
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-900 leading-relaxed">
                    Hệ thống tự động đối soát <strong>User ID / Email / Số điện thoại</strong> của người gửi và người nhận đính danh. Tài khoản đang đăng nhập ({currentUser?.name} — {currentUser?.email || currentUser?.phone}) chỉ xem được các cuộc hội thoại có tên mình.
                  </p>
                </div>

                {/* Toggle: Hiển thị thẻ định danh */}
                <label className="p-4 rounded-2xl bg-white border border-slate-200 flex items-start justify-between gap-3 cursor-pointer hover:border-orange-300 transition-colors">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Hiển thị thẻ định danh Người gửi ↔ Người nhận trong tin nhắn
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Gắn tên và SĐT rõ ràng trên từng bong bóng chat để tránh nhầm lẫn khách hàng.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={messageSettings.showIdentityBadges}
                    onChange={(e) =>
                      setMessageSettings((prev) => ({
                        ...prev,
                        showIdentityBadges: e.target.checked,
                      }))
                    }
                    className="mt-1 w-4 h-4 accent-orange-600 cursor-pointer"
                  />
                </label>

                {/* Toggle: Xác thực SĐT */}
                <label className="p-4 rounded-2xl bg-white border border-slate-200 flex items-start justify-between gap-3 cursor-pointer hover:border-orange-300 transition-colors">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Yêu cầu tài khoản có Số điện thoại xác thực khi gửi tin
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Chặn tin nhắn ẩn danh hoặc tài khoản thiếu thông tin liên hệ thật.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={messageSettings.requireVerifiedPhone}
                    onChange={(e) =>
                      setMessageSettings((prev) => ({
                        ...prev,
                        requireVerifiedPhone: e.target.checked,
                      }))
                    }
                    className="mt-1 w-4 h-4 accent-orange-600 cursor-pointer"
                  />
                </label>

                {/* Toggle: Thông báo tin nhắn đính danh */}
                <label className="p-4 rounded-2xl bg-white border border-slate-200 flex items-start justify-between gap-3 cursor-pointer hover:border-orange-300 transition-colors">
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Hiển thị thông báo tin nhắn đính danh chưa đọc trên Header
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Chỉ đếm số tin nhắn mới gửi đích danh tới tài khoản của bạn.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={messageSettings.notifyNamedMessages}
                    onChange={(e) =>
                      setMessageSettings((prev) => ({
                        ...prev,
                        notifyNamedMessages: e.target.checked,
                      }))
                    }
                    className="mt-1 w-4 h-4 accent-orange-600 cursor-pointer"
                  />
                </label>
              </div>

              <div className="p-3.5 border-t border-slate-200 bg-white flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowSettingsPanel(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Lưu & Quay lại hộp thư</span>
                </button>
              </div>
            </div>
          ) : showComposePicker ? (
            /* CHỌN KHÁCH HÀNG / USER ĐỂ NHẮN TIN ĐÍNH DANH */
            <div className="flex-1 flex flex-col h-full">
              <div className="px-4 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-orange-600" />
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-slate-900">
                      Nhắn Tin Đính Danh Mới
                    </h4>
                    <div className="text-[10px] text-slate-500">
                      Chọn chính xác user hoặc khách hàng nhận tin nhắn
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowComposePicker(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-200/60 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3 border-b border-slate-100">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={recipientSearch}
                    onChange={(e) => setRecipientSearch(e.target.value)}
                    placeholder="Tìm người nhận theo tên, email hoặc số điện thoại..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2">
                {availableNamedContacts.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    Không tìm thấy khách hàng hoặc user phù hợp.
                  </div>
                ) : (
                  availableNamedContacts.map((contact, idx) => (
                    <button
                      key={`${contact.userId || contact.phone}-${idx}`}
                      type="button"
                      onClick={() => openOrCreateNamedThread(contact)}
                      className="w-full p-3 rounded-xl hover:bg-orange-50 transition-colors flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={
                            contact.avatar ||
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
                          }
                          alt={contact.name}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {contact.name}
                          </div>
                          <div className="text-[11px] text-orange-600 font-semibold truncate">
                            {contact.phone} {contact.email ? `• ${contact.email}` : ''}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {contact.role || 'Thành viên ARV'}
                          </div>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-orange-100 text-orange-700 text-[10px] font-bold shrink-0 flex items-center gap-1">
                        <span>Nhắn tin</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          ) : activeThread && activeCounterpart ? (
            /* ACTIVE NAMED CHAT WINDOW */
            <>
              <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveThreadId('')}
                    className="sm:hidden p-1 text-slate-600 hover:text-slate-900 mr-1"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <div className="relative shrink-0">
                    <img
                      src={activeCounterpart.avatar}
                      alt={activeCounterpart.name}
                      className="w-9 h-9 rounded-xl object-cover border border-orange-300"
                    />
                    <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="text-xs sm:text-sm font-black text-slate-900 truncate">
                        {activeCounterpart.name}
                      </h4>
                      <span className="text-[10px] font-bold text-orange-600 bg-orange-100 px-1.5 py-0.2 rounded">
                        {activeCounterpart.phone}
                      </span>
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded inline-flex items-center gap-0.5">
                        <Lock className="w-2.5 h-2.5" />
                        <span>Đính danh</span>
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {activeCounterpart.relationLabel}
                      {activeCounterpart.email ? ` • ${activeCounterpart.email}` : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={`tel:${activeCounterpart.phone.replace(/\s+/g, '')}`}
                    className="p-2 rounded-xl text-emerald-600 hover:bg-emerald-50 transition-colors"
                    title={`Gọi ${activeCounterpart.phone}`}
                  >
                    <PhoneCall className="w-4 h-4" />
                  </a>

                  <button
                    type="button"
                    onClick={onClose}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-200/50 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Linked Property Banner in Chat */}
              {activeThread.propertyTitle && (
                <div className="px-4 py-2 bg-orange-50/60 border-b border-orange-100 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 truncate">
                    {activeThread.propertyImage && (
                      <img
                        src={activeThread.propertyImage}
                        alt={activeThread.propertyTitle}
                        className="w-7 h-7 rounded-lg object-cover shrink-0"
                      />
                    )}
                    <div className="truncate">
                      <span className="text-slate-500 text-[10px]">Tài sản trao đổi đính danh:</span>
                      <div className="font-bold text-slate-900 truncate text-[11px]">
                        {activeThread.propertyTitle}
                      </div>
                    </div>
                  </div>
                  <span className="font-black text-orange-600 shrink-0 text-xs">
                    {activeThread.propertyPrice}
                  </span>
                </div>
              )}

              {/* Messages Stream */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/40">
                {activeThread.messages.map((msg) => {
                  if (msg.sender === 'system') {
                    return (
                      <div key={msg.id} className="text-center my-2">
                        <span className="inline-block text-[10px] text-slate-600 bg-slate-200/70 px-3 py-1 rounded-full">
                          {msg.text}
                        </span>
                      </div>
                    );
                  }

                  // Xác định tin nhắn này do chính currentUser gửi hay do đối tác đính danh gửi
                  const sentByCurrentUser =
                    msg.senderId || msg.senderEmail || msg.senderPhone
                      ? isUserMatchParticipant(currentUser, {
                          id: msg.senderId,
                          email: msg.senderEmail,
                          phone: msg.senderPhone,
                        })
                      : msg.sender === 'user';

                  const identityLabel = sentByCurrentUser
                    ? `Bạn (${currentUser?.name}) → ${activeCounterpart.name}`
                    : `${msg.senderName || activeCounterpart.name} → Bạn`;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${sentByCurrentUser ? 'items-end' : 'items-start'}`}
                    >
                      {messageSettings.showIdentityBadges && (
                        <span className="text-[10px] font-semibold text-slate-500 mb-0.5 px-1">
                          {identityLabel}
                        </span>
                      )}

                      <div
                        className={`max-w-[82%] sm:max-w-[75%] p-3 rounded-2xl text-xs sm:text-[13px] leading-relaxed shadow-xs ${
                          sentByCurrentUser
                            ? 'bg-orange-600 text-white rounded-br-xs'
                            : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                        }`}
                      >
                        {msg.propertySnippet && (
                          <div className="mb-2 p-2 bg-black/10 rounded-xl flex items-center gap-2">
                            <img
                              src={msg.propertySnippet.image}
                              alt={msg.propertySnippet.title}
                              className="w-9 h-9 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-bold truncate text-[11px]">
                                {msg.propertySnippet.title}
                              </div>
                              <div className="text-[10px] font-black text-amber-300">
                                {msg.propertySnippet.price}
                              </div>
                            </div>
                          </div>
                        )}
                        <p>{msg.text}</p>
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 px-1">
                        {msg.timestamp}
                      </span>
                    </div>
                  );
                })}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Reply Presets */}
              <div className="px-3 py-2 border-t border-slate-100 bg-white flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                <button
                  type="button"
                  onClick={() =>
                    handleSendMessage('Dạ em gửi vị trí GPS chính xác của căn nhà ạ, đường vào rất rộng.')
                  }
                  className="text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-orange-50 hover:text-orange-600 px-2.5 py-1 rounded-lg shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <MapPin className="w-3 h-3 text-orange-500" />
                  <span>Gửi vị trí GPS</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSendMessage(
                      'Sổ hồng riêng chính chủ đã qua thẩm định ARV 100%, sẵn sàng công chứng ngay.'
                    )
                  }
                  className="text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-orange-50 hover:text-orange-600 px-2.5 py-1 rounded-lg shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <ShieldCheck className="w-3 h-3 text-emerald-500" />
                  <span>Gửi sổ hồng ARV</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSendMessage('Chiều nay 17h30 hẹn xem nhà thực tế nhé, mình đợi ở sảnh đón.')
                  }
                  className="text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-orange-50 hover:text-orange-600 px-2.5 py-1 rounded-lg shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Calendar className="w-3 h-3 text-blue-500" />
                  <span>Hẹn xem nhà 17h30</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSendMessage('Khách thiện chí chốt sớm có thể thương lượng gia lộc thêm ạ.')
                  }
                  className="text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-orange-50 hover:text-orange-600 px-2.5 py-1 rounded-lg shrink-0 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>Trao đổi giá</span>
                </button>
              </div>

              {/* Input Form Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="p-3 border-t border-slate-200 bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={`Nhắn tin đính danh tới ${activeCounterpart.name}...`}
                  className="flex-1 p-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 font-medium"
                />

                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="px-4 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold shadow-md shadow-orange-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Gửi</span>
                </button>
              </form>
            </>
          ) : (
            /* Empty Right Window */
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="flex items-center justify-between w-full absolute top-0 left-0 px-4 py-3 border-b border-slate-100 bg-white sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center border border-orange-100">
                <UserCheck className="w-8 h-8" />
              </div>
              <div className="max-w-sm space-y-1.5">
                <h4 className="text-sm font-black text-slate-900">
                  Hộp Thư Riêng Tư Đính Danh 1-1
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Chỉ hiển thị các cuộc trò chuyện mà <strong>{currentUser?.name}</strong> là người gửi hoặc người nhận đính danh. Chọn một người ở bên trái hoặc bắt đầu nhắn tin đính danh mới.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowComposePicker(true)}
                className="px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-orange-500/20"
              >
                <UserPlus className="w-4 h-4" />
                <span>Chọn khách hàng nhắn tin đính danh</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

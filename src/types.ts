export type PropertyType = 'apartment' | 'house' | 'villa' | 'land' | 'commercial';
export type ListingPurpose = 'sale' | 'rent';

export interface CertificateVerification {
  verified: boolean;
  certificateType: 'Sổ hồng riêng' | 'Sổ đỏ' | 'Giấy chứng nhận QSDĐ & QSHNƠ' | 'HĐMB CĐT đã xác thực';
  certificateNumber: string;
  bookEntryNumber?: string;
  landPlotNumber?: string;
  issueDate?: string;
  issuingAuthority?: string;
  ownerName?: string;
  landAddress?: string;
  landAreaText?: string;
  landPurpose?: string;
  usageDuration?: string;
  usageForm?: string;
  assetAttached?: string;
  mortgageStatus?: string;
  ownerMatch: boolean;
  verifiedAt: string;
  documentPreviewName?: string;
  documentPreviewUrl?: string;
}

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  purpose: ListingPurpose;
  price: number; // Tỷ VNĐ for sale, Triệu VNĐ/tháng for rent
  priceUnit: string;
  pricePerM2?: number; // Triệu/m2
  area: number; // m2
  bedrooms: number;
  bathrooms: number;
  orientation: string;
  address: string;
  ward?: string;
  district: string;
  city: string;
  images: string[];
  verifiedARV: boolean;
  arvScore: number; // 0 - 100
  verifiedDate: string;
  aiValuation: {
    marketPrice: number;
    priceStatus: 'good_deal' | 'fair_market' | 'premium';
    deviationPercent: number; // negative means cheaper than average
    estimatedRentalYield?: number; // %/năm
  };
  legal: string;
  certificateVerification?: CertificateVerification;
  floor?: number;
  totalFloors?: number;
  furniture: 'full' | 'basic' | 'none';
  furnitureText: string;
  description: string;
  features: string[];
  seller: {
    name: string;
    role: 'Chính chủ' | 'ARV Partner' | 'Môi giới xác thực' | 'Nhà đầu tư' | 'Cán bộ VIB';
    phone: string;
    avatar: string;
    verified: boolean;
    rating: number;
    reviewCount: number;
  };
  coordinates: {
    lat: number;
    lng: number;
  };
  isFeatured?: boolean;
  isHot?: boolean;
  createdAt: string;
  status?: 'active' | 'hidden' | 'sold' | 'rented';
  viewsCount?: number;
  leadsCount?: number;
  userId?: string;
  tags?: string[];
  sourceBank?: string;
  sourceUrl?: string;
  vibPage?: number;
  vibCode?: string;
  auctionSchedule?: AuctionScheduleInfo;
}

export interface AuctionScheduleInfo {
  status: 'scheduled' | 'pending';
  auctionDate?: string; // YYYY-MM-DD
  auctionTime?: string; // e.g. '09:00'
  dossierPurchaseDeadline?: string; // YYYY-MM-DD - Hạn cuối mua hồ sơ
  dossierPurchaseDeadlineTime?: string; // e.g. '17:00'
  auctionLocation?: string;
  depositDeadline?: string;
  startingPriceText?: string;
  scheduleVersion: number;
  updatedAt: string;
  updatedBy?: string;
}

export interface LiquidationListingUpdatePayload {
  propertyId: string;
  title?: string;
  price?: number;
  address?: string;
  description?: string;
  status: 'scheduled' | 'pending';
  auctionDate: string;
  auctionTime: string;
  dossierPurchaseDeadline?: string;
  dossierPurchaseDeadlineTime?: string;
  auctionLocation: string;
  depositDeadline?: string;
  syncNotifyCustomers?: boolean;
}

export type AuctionReminderType =
  | 'new_schedule'
  | 'dossier_deadline'
  | 'three_days_left'
  | 'two_days_left';

export interface AuctionWatchSubscription {
  id: string;
  userId: string;
  userEmail: string;
  propertyId: string;
  propertyTitle: string;
  followedAt: string;
  lastKnownScheduleVersion: number;
  lastKnownAuctionDate?: string;
  lastKnownDossierDeadline?: string;
  remindedNewScheduleVersion: number;
  reminded3DaysForDate?: string;
  reminded2DaysForDate?: string;
  remindedDossierDeadlineForDate?: string;
}

export interface AuctionReminderNotification {
  id: string;
  userId: string;
  userEmail: string;
  propertyId: string;
  propertyTitle: string;
  type: AuctionReminderType;
  title: string;
  message: string;
  auctionDate: string;
  auctionTime?: string;
  dossierPurchaseDeadline?: string;
  dossierPurchaseDeadlineTime?: string;
  auctionLocation?: string;
  createdAt: string;
  read: boolean;
}

export type LeadStatus = 'new' | 'contacted' | 'appointment' | 'negotiating' | 'closed' | 'declined';
export type LeadScore = 'hot' | 'warm' | 'regular';

export interface CustomerLead {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyPrice: string;
  propertyAddress: string;
  propertyType?: PropertyType;
  propertyPurpose?: ListingPurpose;
  buyerId?: string;
  buyerName: string;
  buyerPhone: string;
  buyerRole?: string;
  buyerAvatar?: string;
  revealedAt: string;
  timestamp: number;
  status: LeadStatus;
  customerScore: LeadScore;
  notes: string[];
  source: 'Xem số điện thoại' | 'Đặt lịch xem nhà' | 'Yêu cầu tư vấn';
  lastFollowUp?: string;
}

export interface Project {
  id: string;
  name: string;
  developer: string;
  location: string;
  district: string;
  city: string;
  priceFrom: string;
  scale: string;
  status: 'Đang mở bán' | 'Sắp bàn giao' | 'Mới công bố';
  image: string;
  discount: string;
  tags: string[];
}

export interface FilterState {
  purpose: 'sale' | 'rent' | 'project';
  keyword: string;
  propertyType: string;
  city: string;
  district: string;
  ward: string;
  priceRange: string;
  areaRange: string;
  bedrooms: string;
  orientation: string;
  legal: string;
  verifiedOnly: boolean;
  verifiedCertificateOnly?: boolean;
  liquidationOnly?: boolean;
}

export interface LoanCalcInput {
  propertyPrice: number; // Triệu VNĐ
  loanRatio: number; // % (e.g. 70%)
  loanTenureYears: number; // e.g. 20 years
  interestRate: number; // %/year e.g. 6.8%
  bank: string;
}

export const ADMIN_EMAIL = 'mmo.minhtu@gmail.com';

export const isAdminEmail = (email?: string | null): boolean =>
  Boolean(email && email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase());

export const isVibOfficer = (user?: User | null): boolean =>
  Boolean(user && user.role === 'Cán bộ VIB');

export interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'Chính chủ' | 'ARV Partner' | 'Môi giới xác thực' | 'Nhà đầu tư' | 'Cán bộ VIB' | 'Admin';
  avatar?: string;
  joinedDate: string;
  status?: 'active' | 'locked';
  isAdmin?: boolean;
}

export type VideoCategory = 'all' | 'shorts' | 'tour' | 'review' | 'flycam' | 'legal';

export interface VideoComment {
  id: string;
  userName: string;
  userAvatar: string;
  comment: string;
  createdAt: string;
  likes: number;
}

export interface ArvVideo {
  id: string;
  title: string;
  description: string;
  category: 'shorts' | 'tour' | 'review' | 'flycam' | 'legal';
  format: 'vertical' | 'horizontal'; // vertical = 9:16 Shorts/Reels, horizontal = 16:9
  videoUrl: string;
  thumbnail: string;
  duration: string;
  views: number;
  likes: number;
  shares: number;
  commentsCount: number;
  comments?: VideoComment[];
  createdAt: string;
  isVerifiedReal: boolean;
  arvScore: number;
  linkedPropertyId?: string;
  propertySnippet: {
    title: string;
    price: string;
    priceNum: number;
    area: number;
    address: string;
    city: string;
    district: string;
    ward?: string;
    type: PropertyType;
    purpose: ListingPurpose;
    bedrooms?: number;
    bathrooms?: number;
    legal: string;
  };
  creator: {
    name: string;
    role: 'Chính chủ' | 'ARV Partner' | 'Môi giới xác thực' | 'Chuyên gia Review' | 'Nhà đầu tư' | 'Cán bộ VIB';
    avatar: string;
    phone: string;
    isVerified: boolean;
  };
  tags: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'customer' | 'system';
  senderId?: string;
  senderName?: string;
  senderEmail?: string;
  senderPhone?: string;
  recipientId?: string;
  recipientName?: string;
  recipientEmail?: string;
  recipientPhone?: string;
  text: string;
  timestamp: string;
  propertySnippet?: {
    title: string;
    price: string;
    image: string;
  };
}

export interface ChatThread {
  id: string;
  // Người gửi / khách hàng khởi tạo đính danh
  senderId?: string;
  senderName: string;
  senderPhone: string;
  senderEmail?: string;
  senderAvatar: string;
  senderRole: string;
  // Người nhận đính danh
  recipientId?: string;
  recipientName: string;
  recipientPhone: string;
  recipientEmail?: string;
  recipientAvatar: string;
  recipientRole: string;
  // Legacy display fields
  customerName: string;
  customerPhone: string;
  customerAvatar: string;
  customerRole: string;
  propertyId?: string;
  propertyTitle?: string;
  propertyPrice?: string;
  propertyImage?: string;
  unreadByKeys?: string[];
  unreadCount: number;
  lastMessage: string;
  lastTime: string;
  messages: ChatMessage[];
}

export interface MessageSettings {
  strictNamedOnly: boolean; // Chỉ hiển thị tin nhắn cho user/khách hàng nhắn tin đính danh
  showIdentityBadges: boolean; // Hiển thị thẻ đính danh người gửi/nhận trong từng tin nhắn
  requireVerifiedPhone: boolean; // Chỉ cho phép nhắn tin với tài khoản đã có SĐT xác thực
  notifyNamedMessages: boolean; // Thông báo tin nhắn đính danh mới
}

export interface DirectChatTarget {
  userId?: string;
  name: string;
  phone: string;
  email?: string;
  avatar?: string;
  role?: string;
  property?: Property | null;
}

export const normalizePhone = (phone?: string | null): string =>
  (phone || '').replace(/\s+/g, '').trim();

export const normalizeEmail = (email?: string | null): string =>
  (email || '').trim().toLowerCase();

export const getUserIdentityKey = (user: Pick<User, 'id' | 'email' | 'phone'> | null): string => {
  if (!user) return '';
  if (user.email && user.email.trim()) return `email:${normalizeEmail(user.email)}`;
  if (user.phone && user.phone.trim()) return `phone:${normalizePhone(user.phone)}`;
  return `id:${user.id}`;
};

export const isUserMatchParticipant = (
  user: Pick<User, 'id' | 'email' | 'phone'> | null,
  participant: { id?: string; email?: string; phone?: string }
): boolean => {
  if (!user) return false;
  if (user.id && participant.id && user.id === participant.id) return true;
  const uEmail = normalizeEmail(user.email);
  const pEmail = normalizeEmail(participant.email);
  if (uEmail && pEmail && uEmail === pEmail) return true;
  const uPhone = normalizePhone(user.phone);
  const pPhone = normalizePhone(participant.phone);
  if (uPhone && pPhone && uPhone === pPhone) return true;
  return false;
};

export const isThreadVisibleToUser = (thread: ChatThread, user: User | null): boolean => {
  if (!user) return false;
  const matchesSender = isUserMatchParticipant(user, {
    id: thread.senderId,
    email: thread.senderEmail,
    phone: thread.senderPhone,
  });
  const matchesRecipient = isUserMatchParticipant(user, {
    id: thread.recipientId,
    email: thread.recipientEmail,
    phone: thread.recipientPhone,
  });
  return matchesSender || matchesRecipient;
};

export const isThreadUnreadForUser = (thread: ChatThread, user: User | null): boolean => {
  if (!user || !isThreadVisibleToUser(thread, user)) return false;
  if (Array.isArray(thread.unreadByKeys)) {
    const key = getUserIdentityKey(user);
    const uEmail = normalizeEmail(user.email);
    const uPhone = normalizePhone(user.phone);
    return thread.unreadByKeys.some(
      k => k === key || k === `email:${uEmail}` || k === `phone:${uPhone}` || k === `id:${user.id}`
    );
  }
  return thread.unreadCount > 0;
};



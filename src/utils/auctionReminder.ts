import {
  AuctionReminderNotification,
  AuctionScheduleInfo,
  AuctionWatchSubscription,
  Property,
  User,
  getUserIdentityKey,
  normalizeEmail,
} from '../types';

/**
 * Returns YYYY-MM-DD in local timezone offset by `daysFromNow`.
 */
export function addDaysIso(daysFromNow: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + daysFromNow);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Shifts an ISO date ('YYYY-MM-DD') by `deltaDays` (negative to subtract days).
 */
export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return addDaysIso(Math.max(0, deltaDays));
  }
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + deltaDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns calendar days remaining until `targetDate` ('YYYY-MM-DD').
 * Returns null if date is missing or invalid.
 */
export function getDaysUntilAuction(auctionDate?: string): number | null {
  if (!auctionDate) return null;
  const parts = auctionDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const target = new Date(parts[0], parts[1] - 1, parts[2]);
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatAuctionDateVN(isoDate?: string): string {
  if (!isoDate) return 'Đang cập nhật lịch mới';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function isLiquidationProperty(property: Property): boolean {
  return Boolean(property.tags?.some((t) => t.toLowerCase() === 'thanh lý'));
}

export function isSubscriptionOwnedByUser(
  sub: Pick<AuctionWatchSubscription, 'userId' | 'userEmail'>,
  user: User | null
): boolean {
  if (!user) return false;
  if (sub.userId && user.id && sub.userId === user.id) return true;
  const uEmail = normalizeEmail(user.email);
  const sEmail = normalizeEmail(sub.userEmail);
  if (uEmail && sEmail && uEmail === sEmail) return true;
  return false;
}

export function isNotificationOwnedByUser(
  notif: Pick<AuctionReminderNotification, 'userId' | 'userEmail'>,
  user: User | null
): boolean {
  if (!user) return false;
  if (notif.userId && user.id && notif.userId === user.id) return true;
  const uEmail = normalizeEmail(user.email);
  const nEmail = normalizeEmail(notif.userEmail);
  if (uEmail && nEmail && uEmail === nEmail) return true;
  return false;
}

/**
 * Default auction schedule generator for liquidation properties so each VIB asset
 * has realistic upcoming auction dates & dossier purchase deadlines.
 */
export function getDefaultAuctionScheduleForProperty(property: Property): AuctionScheduleInfo | undefined {
  if (!isLiquidationProperty(property)) return undefined;
  if (property.auctionSchedule) return property.auctionSchedule;

  const schedulePresets: Record<
    string,
    { status: 'scheduled' | 'pending'; daysOffset?: number; time?: string; location: string }
  > = {
    'vib-001': {
      status: 'scheduled',
      daysOffset: 3,
      time: '09:00',
      location: 'Trung tâm Dịch vụ Đấu giá Tài sản TP.HCM (19/5 Hoàng Việt, Q. Tân Bình)',
    },
    'vib-002': {
      status: 'scheduled',
      daysOffset: 2,
      time: '14:00',
      location: 'Công ty Đấu giá Hợp danh Minh Pháp • TP. Hồ Chí Minh',
    },
    'vib-003': {
      status: 'pending',
      location: 'Ngân hàng VIB Cộng Hòa • Đang chờ công bố lịch phiên đấu giá mới',
    },
    'vib-004': {
      status: 'scheduled',
      daysOffset: 5,
      time: '09:30',
      location: 'Trung tâm Dịch vụ Đấu giá Tài sản TP. Hà Nội',
    },
    'vib-005': {
      status: 'scheduled',
      daysOffset: 7,
      time: '10:00',
      location: 'Công ty Đấu giá Hợp danh Đông Nam • TP. Thủ Đức',
    },
    'vib-006': {
      status: 'scheduled',
      daysOffset: 3,
      time: '14:30',
      location: 'Trung tâm Dịch vụ Đấu giá Tài sản TP. Cần Thơ',
    },
    'vib-007': {
      status: 'scheduled',
      daysOffset: 2,
      time: '09:00',
      location: 'Trung tâm Dịch vụ Đấu giá Tài sản tỉnh Bình Dương',
    },
    'vib-008': {
      status: 'pending',
      location: 'Ngân hàng VIB Đồng Nai • Đang chờ niêm yết lịch đấu giá đợt tới',
    },
    'vib-009': {
      status: 'scheduled',
      daysOffset: 6,
      time: '09:00',
      location: 'Trung tâm Dịch vụ Đấu giá Tài sản TP. Đà Nẵng',
    },
    'vib-010': {
      status: 'scheduled',
      daysOffset: 9,
      time: '14:00',
      location: 'Trung tâm Dịch vụ Đấu giá Tài sản tỉnh Long An',
    },
    'vib-011': {
      status: 'pending',
      location: 'Ngân hàng VIB Hải Phòng • Đang chờ công bố lịch mới',
    },
    'vib-012': {
      status: 'scheduled',
      daysOffset: 4,
      time: '09:30',
      location: 'Công ty Đấu giá Hợp danh Vạn Thành An • TP.HCM',
    },
    'vib-013': {
      status: 'scheduled',
      daysOffset: 11,
      time: '10:00',
      location: 'Trung tâm Dịch vụ Đấu giá Tài sản tỉnh Bà Rịa - Vũng Tàu',
    },
    'vib-014': {
      status: 'scheduled',
      daysOffset: 8,
      time: '14:30',
      location: 'Trung tâm Dịch vụ Đấu giá Tài sản TP.HCM (19/5 Hoàng Việt, Q. Tân Bình)',
    },
    'vib-hcm-015': {
      status: 'scheduled',
      daysOffset: 3,
      time: '09:00',
      location: 'Công ty Đấu giá Hợp danh Vạn Thành An • TP. Hồ Chí Minh',
    },
    'vib-hcm-016': {
      status: 'scheduled',
      daysOffset: 4,
      time: '09:30',
      location: 'Trung tâm Dịch vụ Đấu giá Tài sản TP.HCM (19/5 Hoàng Việt, Q. Tân Bình)',
    },
    'vib-hcm-017': {
      status: 'scheduled',
      daysOffset: 4,
      time: '10:30',
      location: 'Trung tâm Dịch vụ Đấu giá Tài sản TP.HCM (19/5 Hoàng Việt, Q. Tân Bình)',
    },
    'vib-hcm-018': {
      status: 'scheduled',
      daysOffset: 2,
      time: '14:00',
      location: 'Công ty Đấu giá Hợp danh Lam Sơn Sài Gòn • TP. Hồ Chí Minh',
    },
    'vib-hcm-019': {
      status: 'scheduled',
      daysOffset: 6,
      time: '09:00',
      location: 'Công ty Đấu giá Hợp danh Minh Pháp • TP. Hồ Chí Minh',
    },
    'vib-hcm-020': {
      status: 'scheduled',
      daysOffset: 5,
      time: '14:00',
      location: 'Trung tâm Dịch vụ Đấu giá Tài sản TP.HCM (19/5 Hoàng Việt, Q. Tân Bình)',
    },
    'vib-hcm-021': {
      status: 'scheduled',
      daysOffset: 7,
      time: '09:30',
      location: 'Công ty Đấu giá Hợp danh Đông Nam • TP. Hồ Chí Minh',
    },
    'vib-hcm-022': {
      status: 'pending',
      location: 'Ngân hàng VIB TP.HCM • Đang chờ niêm yết lịch đấu giá phiên tiếp theo',
    },
    'vib-hcm-023': {
      status: 'pending',
      location: 'Ngân hàng VIB TP.HCM • Đang chờ công bố lịch đấu giá mới',
    },
    'vib-hcm-024': {
      status: 'scheduled',
      daysOffset: 3,
      time: '14:30',
      location: 'Công ty Đấu giá Hợp danh Vạn Thành An • Quận 1, TP. Hồ Chí Minh',
    },
    'vib-hcm-025': {
      status: 'scheduled',
      daysOffset: 9,
      time: '09:00',
      location: 'Công ty Đấu giá Hợp danh Lam Sơn Sài Gòn • TP. Hồ Chí Minh',
    },
    'vib-hcm-026': {
      status: 'scheduled',
      daysOffset: 10,
      time: '14:00',
      location: 'Trung tâm Dịch vụ Đấu giá Tài sản TP.HCM (19/5 Hoàng Việt, Q. Tân Bình)',
    },
    'vib-hcm-027': {
      status: 'scheduled',
      daysOffset: 5,
      time: '09:30',
      location: 'Công ty Đấu giá Hợp danh Minh Pháp • TP. Hồ Chí Minh',
    },
    'vib-hcm-028': {
      status: 'scheduled',
      daysOffset: 6,
      time: '10:00',
      location: 'Công ty Đấu giá Hợp danh Đông Nam • TP. Thủ Đức, TP. Hồ Chí Minh',
    },
  };

  const startingPriceText =
    property.price > 0 ? `${property.price} ${property.priceUnit}` : 'Thương lượng';

  const preset = schedulePresets[property.id];
  if (preset) {
    if (preset.status === 'pending') {
      return {
        status: 'pending',
        auctionLocation: preset.location,
        startingPriceText,
        scheduleVersion: 0,
        updatedAt: 'Đang chờ công bố lịch mới',
      };
    }
    const daysOffset = preset.daysOffset ?? 5;
    const auctionDate = addDaysIso(daysOffset);
    const dossierDate = addDaysIso(Math.max(0, daysOffset - 2));
    const depositDate = addDaysIso(Math.max(0, daysOffset - 1));
    return {
      status: 'scheduled',
      auctionDate,
      auctionTime: preset.time || '09:00',
      dossierPurchaseDeadline: dossierDate,
      dossierPurchaseDeadlineTime: '17:00',
      auctionLocation: preset.location,
      depositDeadline: `Trước 17:00 ngày ${formatAuctionDateVN(depositDate)}`,
      startingPriceText,
      scheduleVersion: 1,
      updatedAt: 'Đã niêm yết lịch đấu giá',
    };
  }

  // Deterministic realistic auction schedule & dossier purchase deadline for live VIB provincial assets
  if (
    property.id.startsWith('vib-hcm-') ||
    property.id.startsWith('vib-bd-') ||
    property.id.startsWith('vib-brvt-') ||
    property.id.startsWith('vib-dn-') ||
    property.id.startsWith('vib-ld-') ||
    property.id.startsWith('vib-tn-') ||
    property.id.startsWith('vib-bp-') ||
    property.id.startsWith('vib-kh-')
  ) {
    let hash = 0;
    for (let i = 0; i < property.id.length; i += 1) {
      hash = (hash * 31 + property.id.charCodeAt(i)) % 100000;
    }

    const isBinhDuong = property.id.startsWith('vib-bd-');
    const isBrvt = property.id.startsWith('vib-brvt-');
    const isDongNai = property.id.startsWith('vib-dn-');
    const isLamDong = property.id.startsWith('vib-ld-');
    const isTayNinh = property.id.startsWith('vib-tn-');
    const isBinhPhuoc = property.id.startsWith('vib-bp-');
    const isKhanhHoa = property.id.startsWith('vib-kh-');
    const auctionHouses = isLamDong
      ? [
          'Trung tâm Dịch vụ Đấu giá Tài sản tỉnh Lâm Đồng (TP. Đà Lạt)',
          'Công ty Đấu giá Hợp danh Lâm Đồng • TP. Đà Lạt',
          'Công ty Đấu giá Hợp danh Bảo Lộc • TP. Bảo Lộc, Lâm Đồng',
          'Công ty Đấu giá Hợp danh Đông Nam • Chi nhánh Lâm Đồng',
          'Công ty Đấu giá Hợp danh Vạn Thành An • Phiên Lâm Đồng',
        ]
      : isTayNinh
      ? [
          'Trung tâm Dịch vụ Đấu giá Tài sản tỉnh Tây Ninh (TP. Tây Ninh)',
          'Công ty Đấu giá Hợp danh Tây Ninh • TP. Tây Ninh',
          'Công ty Đấu giá Hợp danh Đông Nam • Chi nhánh Tây Ninh',
          'Công ty Đấu giá Hợp danh Vạn Thành An • Phiên Tây Ninh',
          'Công ty Đấu giá Hợp danh Miền Nam • Tây Ninh',
        ]
      : isBinhPhuoc
      ? [
          'Trung tâm Dịch vụ Đấu giá Tài sản tỉnh Bình Phước (TP. Đồng Xoài)',
          'Công ty Đấu giá Hợp danh Bình Phước • TP. Đồng Xoài',
          'Công ty Đấu giá Hợp danh Đông Nam • Chi nhánh Bình Phước',
          'Công ty Đấu giá Hợp danh Vạn Thành An • Phiên Bình Phước',
          'Công ty Đấu giá Hợp danh Miền Nam • Bình Phước',
        ]
      : isKhanhHoa
      ? [
          'Trung tâm Dịch vụ Đấu giá Tài sản tỉnh Khánh Hòa (TP. Nha Trang)',
          'Công ty Đấu giá Hợp danh Thiên Long • TP. Nha Trang, Khánh Hòa',
          'Công ty Đấu giá Hợp danh Khánh Hòa • TP. Nha Trang',
          'Công ty Đấu giá Hợp danh Đông Nam • Chi nhánh Khánh Hòa',
          'Công ty Đấu giá Hợp danh Vạn Thành An • Phiên Khánh Hòa',
        ]
      : isDongNai
      ? [
          'Trung tâm Dịch vụ Đấu giá Tài sản tỉnh Đồng Nai (TP. Biên Hòa)',
          'Công ty Đấu giá Hợp danh Đồng Nai • TP. Biên Hòa',
          'Công ty Đấu giá Hợp danh Đông Nam • Chi nhánh Đồng Nai',
          'Công ty Đấu giá Hợp danh Vạn Thành An • Phiên Đồng Nai',
          'Công ty Đấu giá Hợp danh Miền Nam • TP. Biên Hòa, Đồng Nai',
        ]
      : isBrvt
      ? [
          'Trung tâm Dịch vụ Đấu giá Tài sản tỉnh Bà Rịa - Vũng Tàu (TP. Bà Rịa)',
          'Công ty Đấu giá Hợp danh Thái Bình Hưng • TP. Bà Rịa, BR-VT',
          'Công ty Đấu giá Hợp danh Vạn Thành An • Phiên Bà Rịa - Vũng Tàu',
          'Công ty Đấu giá Hợp danh Miền Nam • TP. Vũng Tàu',
          'Công ty Đấu giá Hợp danh Đông Nam • Chi nhánh BR-VT',
        ]
      : isBinhDuong
      ? [
          'Trung tâm Dịch vụ Đấu giá Tài sản tỉnh Bình Dương (TP. Thủ Dầu Một)',
          'Công ty Đấu giá Hợp danh Công Lập • TP. Thủ Dầu Một, Bình Dương',
          'Công ty Đấu giá Hợp danh Miền Nam • Bình Dương',
          'Công ty Đấu giá Hợp danh Đông Nam • Chi nhánh Bình Dương',
          'Công ty Đấu giá Hợp danh Vạn Thành An • Phiên Bình Dương',
        ]
      : [
          'Trung tâm Dịch vụ Đấu giá Tài sản TP.HCM (19/5 Hoàng Việt, Q. Tân Bình)',
          'Công ty Đấu giá Hợp danh Vạn Thành An • TP. Hồ Chí Minh',
          'Công ty Đấu giá Hợp danh Minh Pháp • TP. Hồ Chí Minh',
          'Công ty Đấu giá Hợp danh Đông Nam • TP. Thủ Đức, TP. Hồ Chí Minh',
          'Công ty Đấu giá Hợp danh Lam Sơn Sài Gòn • TP. Hồ Chí Minh',
        ];
    const auctionTimes = ['09:00', '09:30', '10:00', '14:00', '14:30'];
    const location = auctionHouses[hash % auctionHouses.length];

    // ~15% đang chờ công bố lịch đấu giá đợt mới
    if (hash % 7 === 0) {
      return {
        status: 'pending',
        auctionLocation: `Ngân hàng VIB ${
          isBrvt ? 'Bà Rịa - Vũng Tàu' : isBinhDuong ? 'Bình Dương' : 'TP.HCM'
        } • Đang chờ công bố lịch đấu giá đợt mới`,
        startingPriceText,
        scheduleVersion: 0,
        updatedAt: 'Đang chờ công bố lịch mới',
      };
    }

    const offsets = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
    const daysOffset = offsets[hash % offsets.length];
    const auctionDate = addDaysIso(daysOffset);
    const dossierDate = addDaysIso(Math.max(0, daysOffset - 2));
    const depositDate = addDaysIso(Math.max(0, daysOffset - 1));
    return {
      status: 'scheduled',
      auctionDate,
      auctionTime: auctionTimes[hash % auctionTimes.length],
      dossierPurchaseDeadline: dossierDate,
      dossierPurchaseDeadlineTime: '17:00',
      auctionLocation: location,
      depositDeadline: `Trước 17:00 ngày ${formatAuctionDateVN(depositDate)}`,
      startingPriceText,
      scheduleVersion: 1,
      updatedAt: 'Đã niêm yết lịch đấu giá',
    };
  }

  return {
    status: 'pending',
    auctionLocation: `Trung tâm Thanh lý Tài sản ${property.sourceBank || 'Ngân hàng VIB'}`,
    startingPriceText,
    scheduleVersion: 0,
    updatedAt: 'Đang chờ công bố lịch mới',
  };
}

function buildDossierDeadlinePhrase(schedule: AuctionScheduleInfo): string {
  if (!schedule.dossierPurchaseDeadline) return '';
  const time = schedule.dossierPurchaseDeadlineTime || '17:00';
  return `Hạn cuối mua hồ sơ: ${time} ngày ${formatAuctionDateVN(schedule.dossierPurchaseDeadline)}. `;
}

/**
 * Evaluates all followed liquidation properties for the current user and generates
 * exact reminder notifications:
 * 1) Khi có lịch đấu giá mới / cập nhật hạn mua hồ sơ (1 lần cho mỗi scheduleVersion mới)
 * 2) Nhắc hạn cuối mua hồ sơ (1 lần khi còn 0–2 ngày hết hạn mua hồ sơ)
 * 3) 1 lần khi cách 3 ngày đấu giá (daysLeft === 3)
 * 4) 1 lần khi còn 2 ngày đấu giá (daysLeft === 2)
 */
export function evaluateAuctionReminders(
  subscriptions: AuctionWatchSubscription[],
  properties: Property[],
  currentUser: User | null
): {
  updatedSubscriptions: AuctionWatchSubscription[];
  newNotifications: AuctionReminderNotification[];
  hasChanges: boolean;
} {
  if (!currentUser) {
    return { updatedSubscriptions: subscriptions, newNotifications: [], hasChanges: false };
  }

  const propertyMap = new Map(properties.map((p) => [p.id, p]));
  const newNotifications: AuctionReminderNotification[] = [];
  let hasChanges = false;
  const nowStr = new Date().toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const userKey = getUserIdentityKey(currentUser);

  const updatedSubscriptions = subscriptions.map((sub) => {
    if (!isSubscriptionOwnedByUser(sub, currentUser)) return sub;
    const prop = propertyMap.get(sub.propertyId);
    if (!prop) return sub;
    const schedule = prop.auctionSchedule || getDefaultAuctionScheduleForProperty(prop);
    if (!schedule || schedule.status !== 'scheduled' || !schedule.auctionDate) {
      return sub;
    }

    let nextSub = { ...sub, propertyTitle: prop.title };
    let subChanged = false;
    const dateVN = formatAuctionDateVN(schedule.auctionDate);
    const timeLabel = schedule.auctionTime || '09:00';
    const locationLabel = schedule.auctionLocation || 'Theo thông báo của ngân hàng VIB';
    const dossierPhrase = buildDossierDeadlinePhrase(schedule);

    // 1. Nhắc lịch đấu giá & hạn mua hồ sơ khi có lịch mới (1 lần cho mỗi scheduleVersion mới)
    if (schedule.scheduleVersion > sub.remindedNewScheduleVersion) {
      newNotifications.push({
        id: `auc-notif-new-${prop.id}-v${schedule.scheduleVersion}-${userKey}-${Date.now()}`,
        userId: currentUser.id,
        userEmail: currentUser.email,
        propertyId: prop.id,
        propertyTitle: prop.title,
        type: 'new_schedule',
        title: 'Cập nhật lịch đấu giá & hạn mua hồ sơ mới',
        message: `Tài sản thanh lý "${prop.title}" có lịch đấu giá mới vào lúc ${timeLabel} ngày ${dateVN} tại ${locationLabel}. ${dossierPhrase}Hệ thống tự động nhắc hạn mua hồ sơ, cách 3 ngày và còn 2 ngày trước phiên đấu giá.`,
        auctionDate: schedule.auctionDate,
        auctionTime: timeLabel,
        dossierPurchaseDeadline: schedule.dossierPurchaseDeadline,
        dossierPurchaseDeadlineTime: schedule.dossierPurchaseDeadlineTime,
        auctionLocation: locationLabel,
        createdAt: nowStr,
        read: false,
      });
      nextSub.remindedNewScheduleVersion = schedule.scheduleVersion;
      nextSub.lastKnownScheduleVersion = schedule.scheduleVersion;
      nextSub.lastKnownAuctionDate = schedule.auctionDate;
      nextSub.lastKnownDossierDeadline = schedule.dossierPurchaseDeadline;
      subChanged = true;
    }

    // 2. Nhắc 1 lần khi sắp đến hạn cuối mua hồ sơ (0 đến 2 ngày trước hạn mua hồ sơ)
    if (schedule.dossierPurchaseDeadline) {
      const daysToDossier = getDaysUntilAuction(schedule.dossierPurchaseDeadline);
      if (
        daysToDossier !== null &&
        daysToDossier >= 0 &&
        daysToDossier <= 2 &&
        nextSub.remindedDossierDeadlineForDate !== schedule.dossierPurchaseDeadline
      ) {
        const dossierDateVN = formatAuctionDateVN(schedule.dossierPurchaseDeadline);
        const dossierTime = schedule.dossierPurchaseDeadlineTime || '17:00';
        const urgencyText =
          daysToDossier === 0
            ? 'Hôm nay là hạn cuối mua hồ sơ'
            : daysToDossier === 1
            ? 'Còn 1 ngày đến hạn cuối mua hồ sơ'
            : 'Còn 2 ngày đến hạn cuối mua hồ sơ';

        newNotifications.push({
          id: `auc-notif-dossier-${prop.id}-${schedule.dossierPurchaseDeadline}-${userKey}-${Date.now() + 3}`,
          userId: currentUser.id,
          userEmail: currentUser.email,
          propertyId: prop.id,
          propertyTitle: prop.title,
          type: 'dossier_deadline',
          title: `Nhắc hạn cuối mua hồ sơ (${urgencyText})`,
          message: `${urgencyText} cho tài sản "${prop.title}" (chốt lúc ${dossierTime} ngày ${dossierDateVN}). Ngày đấu giá: ${timeLabel} ngày ${dateVN} tại ${locationLabel}.`,
          auctionDate: schedule.auctionDate,
          auctionTime: timeLabel,
          dossierPurchaseDeadline: schedule.dossierPurchaseDeadline,
          dossierPurchaseDeadlineTime: dossierTime,
          auctionLocation: locationLabel,
          createdAt: nowStr,
          read: false,
        });
        nextSub.remindedDossierDeadlineForDate = schedule.dossierPurchaseDeadline;
        nextSub.lastKnownDossierDeadline = schedule.dossierPurchaseDeadline;
        subChanged = true;
      }
    }

    const daysLeft = getDaysUntilAuction(schedule.auctionDate);

    // 3. Lịch nhắc 1 lần khi cách 3 ngày đấu giá
    if (daysLeft === 3 && nextSub.reminded3DaysForDate !== schedule.auctionDate) {
      newNotifications.push({
        id: `auc-notif-3d-${prop.id}-${schedule.auctionDate}-${userKey}-${Date.now() + 1}`,
        userId: currentUser.id,
        userEmail: currentUser.email,
        propertyId: prop.id,
        propertyTitle: prop.title,
        type: 'three_days_left',
        title: 'Nhắc lịch đấu giá (Cách 3 ngày • Lần 1/2)',
        message: `Còn đúng 3 ngày nữa đến phiên đấu giá tài sản "${prop.title}" (${timeLabel} ngày ${dateVN}). ${dossierPhrase}${schedule.depositDeadline ? `Hạn nộp tiền đặt trước: ${schedule.depositDeadline}. ` : ''}Địa điểm: ${locationLabel}.`,
        auctionDate: schedule.auctionDate,
        auctionTime: timeLabel,
        dossierPurchaseDeadline: schedule.dossierPurchaseDeadline,
        dossierPurchaseDeadlineTime: schedule.dossierPurchaseDeadlineTime,
        auctionLocation: locationLabel,
        createdAt: nowStr,
        read: false,
      });
      nextSub.reminded3DaysForDate = schedule.auctionDate;
      subChanged = true;
    }

    // 4. Lịch nhắc 1 lần khi còn 2 ngày đấu giá
    if (daysLeft === 2 && nextSub.reminded2DaysForDate !== schedule.auctionDate) {
      newNotifications.push({
        id: `auc-notif-2d-${prop.id}-${schedule.auctionDate}-${userKey}-${Date.now() + 2}`,
        userId: currentUser.id,
        userEmail: currentUser.email,
        propertyId: prop.id,
        propertyTitle: prop.title,
        type: 'two_days_left',
        title: 'Nhắc lịch đấu giá khẩn (Còn 2 ngày • Lần 2/2)',
        message: `Chỉ còn 2 ngày nữa đến phiên đấu giá tài sản "${prop.title}" (${timeLabel} ngày ${dateVN}). ${dossierPhrase}Vui lòng hoàn tất hồ sơ đăng ký & ký quỹ đúng hạn. Địa điểm: ${locationLabel}.`,
        auctionDate: schedule.auctionDate,
        auctionTime: timeLabel,
        dossierPurchaseDeadline: schedule.dossierPurchaseDeadline,
        dossierPurchaseDeadlineTime: schedule.dossierPurchaseDeadlineTime,
        auctionLocation: locationLabel,
        createdAt: nowStr,
        read: false,
      });
      nextSub.reminded2DaysForDate = schedule.auctionDate;
      subChanged = true;
    }

    if (subChanged) {
      hasChanges = true;
      return nextSub;
    }
    return sub;
  });

  return { updatedSubscriptions, newNotifications, hasChanges };
}

/**
 * Immediately synchronizes an updated auction schedule & dossier purchase deadline
 * to ALL customers currently watching this liquidation property across all accounts.
 */
export function syncAuctionUpdateToFollowers(
  property: Property,
  schedule: AuctionScheduleInfo,
  subscriptions: AuctionWatchSubscription[],
  updatedByName?: string
): {
  updatedSubscriptions: AuctionWatchSubscription[];
  syncedNotifications: AuctionReminderNotification[];
  notifiedCustomerCount: number;
} {
  if (schedule.status !== 'scheduled' || !schedule.auctionDate) {
    return {
      updatedSubscriptions: subscriptions,
      syncedNotifications: [],
      notifiedCustomerCount: 0,
    };
  }

  const nowStr = new Date().toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const dateVN = formatAuctionDateVN(schedule.auctionDate);
  const timeLabel = schedule.auctionTime || '09:00';
  const locationLabel = schedule.auctionLocation || 'Theo thông báo của ngân hàng VIB';
  const dossierPhrase = buildDossierDeadlinePhrase(schedule);
  const daysLeft = getDaysUntilAuction(schedule.auctionDate);
  const daysToDossier = schedule.dossierPurchaseDeadline
    ? getDaysUntilAuction(schedule.dossierPurchaseDeadline)
    : null;

  const syncedNotifications: AuctionReminderNotification[] = [];
  let notifiedCustomerCount = 0;

  const updatedSubscriptions = subscriptions.map((sub, idx) => {
    if (sub.propertyId !== property.id) return sub;

    notifiedCustomerCount += 1;
    const nextSub: AuctionWatchSubscription = {
      ...sub,
      propertyTitle: property.title,
      lastKnownScheduleVersion: schedule.scheduleVersion,
      lastKnownAuctionDate: schedule.auctionDate,
      lastKnownDossierDeadline: schedule.dossierPurchaseDeadline,
      remindedNewScheduleVersion: schedule.scheduleVersion,
    };

    const ts = Date.now() + idx * 10;

    // 1. Immediate sync notification for updated auction date & dossier purchase deadline
    syncedNotifications.push({
      id: `auc-sync-new-${property.id}-v${schedule.scheduleVersion}-${sub.userId}-${ts}`,
      userId: sub.userId,
      userEmail: sub.userEmail,
      propertyId: property.id,
      propertyTitle: property.title,
      type: 'new_schedule',
      title: 'Đồng bộ lịch đấu giá & hạn mua hồ sơ mới',
      message: `${updatedByName ? `${updatedByName} (Cán bộ VIB)` : 'Cán bộ VIB'} vừa cập nhật tin thanh lý "${property.title}": Đấu giá lúc ${timeLabel} ngày ${dateVN} tại ${locationLabel}. ${dossierPhrase}${schedule.depositDeadline ? `Hạn ký quỹ: ${schedule.depositDeadline}.` : ''}`.trim(),
      auctionDate: schedule.auctionDate!,
      auctionTime: timeLabel,
      dossierPurchaseDeadline: schedule.dossierPurchaseDeadline,
      dossierPurchaseDeadlineTime: schedule.dossierPurchaseDeadlineTime,
      auctionLocation: locationLabel,
      createdAt: nowStr,
      read: false,
    });

    // 2. If dossier purchase deadline is within 0-2 days, also push immediate dossier deadline reminder
    if (
      schedule.dossierPurchaseDeadline &&
      daysToDossier !== null &&
      daysToDossier >= 0 &&
      daysToDossier <= 2 &&
      nextSub.remindedDossierDeadlineForDate !== schedule.dossierPurchaseDeadline
    ) {
      const dossierDateVN = formatAuctionDateVN(schedule.dossierPurchaseDeadline);
      const dossierTime = schedule.dossierPurchaseDeadlineTime || '17:00';
      const urgencyText =
        daysToDossier === 0
          ? 'Hôm nay là hạn cuối mua hồ sơ'
          : daysToDossier === 1
          ? 'Còn 1 ngày đến hạn cuối mua hồ sơ'
          : 'Còn 2 ngày đến hạn cuối mua hồ sơ';

      syncedNotifications.push({
        id: `auc-sync-dossier-${property.id}-${schedule.dossierPurchaseDeadline}-${sub.userId}-${ts + 1}`,
        userId: sub.userId,
        userEmail: sub.userEmail,
        propertyId: property.id,
        propertyTitle: property.title,
        type: 'dossier_deadline',
        title: `Nhắc hạn cuối mua hồ sơ (${urgencyText})`,
        message: `${urgencyText} cho tài sản "${property.title}" (chốt lúc ${dossierTime} ngày ${dossierDateVN}). Ngày đấu giá: ${timeLabel} ngày ${dateVN} tại ${locationLabel}.`,
        auctionDate: schedule.auctionDate!,
        auctionTime: timeLabel,
        dossierPurchaseDeadline: schedule.dossierPurchaseDeadline,
        dossierPurchaseDeadlineTime: dossierTime,
        auctionLocation: locationLabel,
        createdAt: nowStr,
        read: false,
      });
      nextSub.remindedDossierDeadlineForDate = schedule.dossierPurchaseDeadline;
    }

    // 3. If auction date falls exactly on 3-day or 2-day milestone, push milestone reminder too
    if (daysLeft === 3 && nextSub.reminded3DaysForDate !== schedule.auctionDate) {
      syncedNotifications.push({
        id: `auc-sync-3d-${property.id}-${schedule.auctionDate}-${sub.userId}-${ts + 2}`,
        userId: sub.userId,
        userEmail: sub.userEmail,
        propertyId: property.id,
        propertyTitle: property.title,
        type: 'three_days_left',
        title: 'Nhắc lịch đấu giá (Cách 3 ngày • Lần 1/2)',
        message: `Còn đúng 3 ngày nữa đến phiên đấu giá tài sản "${property.title}" (${timeLabel} ngày ${dateVN}). ${dossierPhrase}Địa điểm: ${locationLabel}.`,
        auctionDate: schedule.auctionDate!,
        auctionTime: timeLabel,
        dossierPurchaseDeadline: schedule.dossierPurchaseDeadline,
        dossierPurchaseDeadlineTime: schedule.dossierPurchaseDeadlineTime,
        auctionLocation: locationLabel,
        createdAt: nowStr,
        read: false,
      });
      nextSub.reminded3DaysForDate = schedule.auctionDate;
    }

    if (daysLeft === 2 && nextSub.reminded2DaysForDate !== schedule.auctionDate) {
      syncedNotifications.push({
        id: `auc-sync-2d-${property.id}-${schedule.auctionDate}-${sub.userId}-${ts + 3}`,
        userId: sub.userId,
        userEmail: sub.userEmail,
        propertyId: property.id,
        propertyTitle: property.title,
        type: 'two_days_left',
        title: 'Nhắc lịch đấu giá khẩn (Còn 2 ngày • Lần 2/2)',
        message: `Chỉ còn 2 ngày nữa đến phiên đấu giá tài sản "${property.title}" (${timeLabel} ngày ${dateVN}). ${dossierPhrase}Địa điểm: ${locationLabel}.`,
        auctionDate: schedule.auctionDate!,
        auctionTime: timeLabel,
        dossierPurchaseDeadline: schedule.dossierPurchaseDeadline,
        dossierPurchaseDeadlineTime: schedule.dossierPurchaseDeadlineTime,
        auctionLocation: locationLabel,
        createdAt: nowStr,
        read: false,
      });
      nextSub.reminded2DaysForDate = schedule.auctionDate;
    }

    return nextSub;
  });

  return {
    updatedSubscriptions,
    syncedNotifications,
    notifiedCustomerCount,
  };
}

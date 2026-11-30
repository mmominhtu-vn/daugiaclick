import type { ZaloReminderMilestone } from './zaloReminderStore.ts';

const ZALO_ZNS_ENDPOINT = 'https://business.openapi.zalo.me/message/template';
const ZALO_OAUTH_TOKEN_ENDPOINT = 'https://oauth.zaloapp.com/v4/oa/access_token';

// Keep refreshed access/refresh tokens in server memory only (never write secrets to disk)
let runtimeAccessToken = '';
let runtimeRefreshToken = '';

export interface ZaloZnsSendPayload {
  phone84: string;
  customerName: string;
  propertyCode: string;
  propertyTitle: string;
  auctionDate?: string;
  auctionTime?: string;
  dossierPurchaseDeadline?: string;
  dossierPurchaseDeadlineTime?: string;
  auctionLocation?: string;
  startingPriceText?: string;
  milestone: ZaloReminderMilestone;
  trackingId: string;
}

export interface ZaloZnsSendResult {
  status: 'sent' | 'queued_no_config' | 'failed';
  msgId?: string;
  errorCode?: number;
  detail: string;
}

export function normalizeVnPhoneTo84(input: string): string | null {
  const cleaned = input.replace(/[\s\-().+]/g, '');
  if (/^0(3|5|7|8|9)[0-9]{8}$/.test(cleaned)) {
    return `84${cleaned.slice(1)}`;
  }
  if (/^84(3|5|7|8|9)[0-9]{8}$/.test(cleaned)) {
    return cleaned;
  }
  return null;
}

export function formatIsoDateVN(isoDate?: string): string {
  if (!isoDate) return 'Đang cập nhật';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getZaloEnvStatus() {
  const accessToken = (runtimeAccessToken || process.env.ZALO_OA_ACCESS_TOKEN || '').trim();
  const refreshToken = (runtimeRefreshToken || process.env.ZALO_OA_REFRESH_TOKEN || '').trim();
  const appId = (process.env.ZALO_APP_ID || '').trim();
  const appSecret = (process.env.ZALO_APP_SECRET || '').trim();
  const confirmTpl = (process.env.ZALO_ZNS_TEMPLATE_ID_CONFIRM || '').trim();
  const reminderTpl = (process.env.ZALO_ZNS_TEMPLATE_ID_REMINDER || '').trim();
  const oaId = (process.env.ZALO_OA_ID || '').trim();
  const mode = (process.env.ZALO_ZNS_MODE || 'production').trim().toLowerCase() === 'development'
    ? 'development'
    : 'production';

  const hasAuth = Boolean(accessToken || (refreshToken && appId && appSecret));
  const hasTemplate = Boolean(confirmTpl || reminderTpl);

  return {
    znsConfigured: hasAuth && hasTemplate,
    hasAccessToken: Boolean(accessToken),
    hasAutoRefresh: Boolean(refreshToken && appId && appSecret),
    hasConfirmTemplate: Boolean(confirmTpl),
    hasReminderTemplate: Boolean(reminderTpl),
    oaId: /^\d{5,30}$/.test(oaId) ? oaId : '',
    znsMode: mode,
  };
}

function getTemplateIdForMilestone(milestone: ZaloReminderMilestone): string {
  const confirmTpl = (process.env.ZALO_ZNS_TEMPLATE_ID_CONFIRM || '').trim();
  const reminderTpl = (process.env.ZALO_ZNS_TEMPLATE_ID_REMINDER || '').trim();
  if (milestone === 'confirm') {
    return confirmTpl || reminderTpl;
  }
  return reminderTpl || confirmTpl;
}

function getMilestoneLabel(milestone: ZaloReminderMilestone): string {
  switch (milestone) {
    case 'confirm':
      return 'Xác nhận đăng ký';
    case 'dossier_deadline':
      return 'Nhắc hạn mua hồ sơ';
    case 'three_days_left':
      return 'Còn 3 ngày đấu giá';
    case 'two_days_left':
      return 'Khẩn: Còn 2 ngày';
    case 'schedule_update':
      return 'Cập nhật lịch mới';
  }
}

function truncateText(text: string, maxLen: number): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, Math.max(1, maxLen - 1)).trim()}…`;
}

async function refreshZaloOaAccessToken(): Promise<string | null> {
  const refreshToken = (runtimeRefreshToken || process.env.ZALO_OA_REFRESH_TOKEN || '').trim();
  const appId = (process.env.ZALO_APP_ID || '').trim();
  const appSecret = (process.env.ZALO_APP_SECRET || '').trim();

  if (!refreshToken || !appId || !appSecret) {
    return null;
  }

  try {
    const body = new URLSearchParams({
      refresh_token: refreshToken,
      app_id: appId,
      grant_type: 'refresh_token',
    });

    const resp = await fetch(ZALO_OAUTH_TOKEN_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        secret_key: appSecret,
      },
      body: body.toString(),
    });

    const data = (await resp.json()) as {
      access_token?: string;
      refresh_token?: string;
      error?: number;
      error_description?: string;
    };

    if (data.access_token) {
      runtimeAccessToken = data.access_token;
      if (data.refresh_token) {
        runtimeRefreshToken = data.refresh_token;
      }
      return runtimeAccessToken;
    }
    return null;
  } catch {
    return null;
  }
}

async function postZaloZns(
  accessToken: string,
  payload: ZaloZnsSendPayload,
  templateId: string
): Promise<{ error?: number; message?: string; data?: { msg_id?: string } }> {
  const mode = (process.env.ZALO_ZNS_MODE || 'production').trim().toLowerCase();
  const auctionDateText = payload.auctionDate
    ? `${payload.auctionTime || '09:00'} ${formatIsoDateVN(payload.auctionDate)}`
    : 'Đang chờ công bố';
  const dossierText = payload.dossierPurchaseDeadline
    ? `${payload.dossierPurchaseDeadlineTime || '17:00'} ${formatIsoDateVN(payload.dossierPurchaseDeadline)}`
    : 'Theo thông báo';

  const requestBody: Record<string, unknown> = {
    phone: payload.phone84,
    template_id: templateId,
    template_data: {
      customer_name: truncateText(payload.customerName, 30),
      property_code: truncateText(payload.propertyCode, 25),
      property_name: truncateText(payload.propertyTitle, 50),
      auction_date: truncateText(auctionDateText, 30),
      dossier_deadline: truncateText(dossierText, 30),
      auction_location: truncateText(payload.auctionLocation || 'Theo thông báo VIB', 60),
      reminder_stage: truncateText(getMilestoneLabel(payload.milestone), 30),
    },
    tracking_id: payload.trackingId.slice(0, 48),
  };

  if (mode === 'development') {
    requestBody.mode = 'development';
  }

  const resp = await fetch(ZALO_ZNS_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      access_token: accessToken,
    },
    body: JSON.stringify(requestBody),
  });

  const json = (await resp.json()) as {
    error?: number;
    message?: string;
    data?: { msg_id?: string };
  };
  return json;
}

export async function sendZaloZnsMessage(payload: ZaloZnsSendPayload): Promise<ZaloZnsSendResult> {
  const templateId = getTemplateIdForMilestone(payload.milestone);
  let accessToken = (runtimeAccessToken || process.env.ZALO_OA_ACCESS_TOKEN || '').trim();

  if (!accessToken) {
    const refreshed = await refreshZaloOaAccessToken();
    if (refreshed) {
      accessToken = refreshed;
    }
  }

  if (!accessToken || !templateId) {
    return {
      status: 'queued_no_config',
      detail:
        'Đã lưu lịch nhắc trên hệ thống. Tin ZNS sẽ tự động gửi khi cấu hình biến môi trường Zalo OA (ZALO_OA_ACCESS_TOKEN & Template ID) trên server.',
    };
  }

  try {
    let result = await postZaloZns(accessToken, payload, templateId);

    // Token expired (-216 or -124): try automatic OAuth refresh once
    if (result.error === -216 || result.error === -124) {
      const refreshed = await refreshZaloOaAccessToken();
      if (refreshed) {
        result = await postZaloZns(refreshed, payload, templateId);
      }
    }

    if (result.error === 0) {
      return {
        status: 'sent',
        msgId: result.data?.msg_id,
        errorCode: 0,
        detail: `Đã gửi ZNS thành công (${getMilestoneLabel(payload.milestone)})`,
      };
    }

    return {
      status: 'failed',
      errorCode: result.error,
      detail: result.message
        ? `Zalo ZNS trả về lỗi (${result.error}): ${result.message}`
        : `Không thể gửi ZNS (mã lỗi ${result.error ?? 'unknown'})`,
    };
  } catch (err) {
    return {
      status: 'failed',
      detail: `Lỗi kết nối tới Zalo OpenAPI: ${err instanceof Error ? err.message : 'Network error'}`,
    };
  }
}

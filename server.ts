import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import {
  hashManageToken,
  loadClaimedAdminAuth,
  loadReminderDb,
  maskPhoneNumber,
  saveClaimedAdminAuth,
  saveReminderDb,
  verifyScryptPassword,
} from './server/zaloReminderStore.ts';
import type {
  ZaloAuctionSubscription,
  ZaloDeliveryLog,
  ZaloReminderMilestone,
} from './server/zaloReminderStore.ts';
import {
  getZaloEnvStatus,
  normalizeVnPhoneTo84,
  sendZaloZnsMessage,
} from './server/zaloZnsClient.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral HMAC key for Bearer admin session tokens (process.env optional override)
const SESSION_SECRET =
  (process.env.ZALO_SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

// Simple in-memory rate limiter for public registration endpoint
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX = 15;

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isValidIsoDate(val?: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim());
}

function isValidTime(val?: unknown): val is string {
  return typeof val === 'string' && /^\d{2}:\d{2}$/.test(val.trim());
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLen);
}

function getDaysUntilDateVN(isoDate?: string): number | null {
  if (!isValidIsoDate(isoDate)) return null;
  // Use Asia/Ho_Chi_Minh calendar date so Vietnam auction days align accurately
  const nowVnStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  const [ty, tm, td] = isoDate.split('-').map(Number);
  const [ny, nm, nd] = nowVnStr.split('-').map(Number);
  const targetUtc = Date.UTC(ty, tm - 1, td);
  const todayUtc = Date.UTC(ny, nm - 1, nd);
  return Math.round((targetUtc - todayUtc) / (1000 * 60 * 60 * 24));
}

function createAdminBearerToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp: expiresAt })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyAdminBearerToken(authHeader?: string): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function hasEnvAdminPasscode(): boolean {
  return Boolean((process.env.ZALO_ADMIN_PASSCODE || '').trim());
}

function isAdminSetupComplete(): boolean {
  return hasEnvAdminPasscode() || Boolean(loadClaimedAdminAuth());
}

function verifyAdminPasscode(inputPasscode: string): boolean {
  const envPass = (process.env.ZALO_ADMIN_PASSCODE || '').trim();
  if (envPass) {
    const a = Buffer.from(inputPasscode);
    const b = Buffer.from(envPass);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const claimed = loadClaimedAdminAuth();
  if (!claimed) return false;
  return verifyScryptPassword(inputPasscode, claimed);
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  if (verifyAdminBearerToken(req.headers.authorization)) {
    next();
    return;
  }
  res.status(401).json({ error: 'Yêu cầu xác thực quản trị viên (Admin / Cán bộ VIB).' });
}

function appendDeliveryLog(
  logs: ZaloDeliveryLog[],
  sub: ZaloAuctionSubscription,
  milestone: ZaloReminderMilestone,
  result: { status: 'sent' | 'queued_no_config' | 'failed'; msgId?: string; errorCode?: number; detail: string }
): ZaloDeliveryLog {
  const log: ZaloDeliveryLog = {
    id: `zlog-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    subscriptionId: sub.id,
    propertyId: sub.propertyId,
    propertyTitle: sub.propertyTitle,
    customerName: sub.customerName,
    phoneMasked: maskPhoneNumber(sub.phoneRaw),
    milestone,
    status: result.status,
    zaloMsgId: result.msgId,
    zaloErrorCode: result.errorCode,
    detail: result.detail,
    createdAt: new Date().toISOString(),
  };
  logs.unshift(log);
  return log;
}

/**
 * Evaluates all active Zalo subscriptions and dispatches due ZNS reminders:
 * - Dossier purchase deadline (0..2 days before deadline, once per deadline date)
 * - 3 days before auction (once per auction date)
 * - 2 days before auction (once per auction date)
 */
async function processDueZaloReminders(): Promise<{
  checked: number;
  triggered: number;
  sent: number;
  queued: number;
  failed: number;
}> {
  const db = loadReminderDb();
  let checked = 0;
  let triggered = 0;
  let sent = 0;
  let queued = 0;
  let failed = 0;
  let mutated = false;

  for (const sub of db.subscriptions) {
    if (!sub.active) continue;
    checked += 1;

    const tasks: Array<{ milestone: ZaloReminderMilestone; mark: () => void }> = [];

    if (sub.dossierPurchaseDeadline) {
      const daysToDossier = getDaysUntilDateVN(sub.dossierPurchaseDeadline);
      if (
        daysToDossier !== null &&
        daysToDossier >= 0 &&
        daysToDossier <= 2 &&
        sub.sentDossierForDate !== sub.dossierPurchaseDeadline
      ) {
        const deadlineDate = sub.dossierPurchaseDeadline;
        tasks.push({
          milestone: 'dossier_deadline',
          mark: () => {
            sub.sentDossierForDate = deadlineDate;
          },
        });
      }
    }

    if (sub.auctionDate) {
      const daysLeft = getDaysUntilDateVN(sub.auctionDate);
      if (daysLeft === 3 && sub.sent3DaysForDate !== sub.auctionDate) {
        const targetDate = sub.auctionDate;
        tasks.push({
          milestone: 'three_days_left',
          mark: () => {
            sub.sent3DaysForDate = targetDate;
          },
        });
      }
      if (daysLeft === 2 && sub.sent2DaysForDate !== sub.auctionDate) {
        const targetDate = sub.auctionDate;
        tasks.push({
          milestone: 'two_days_left',
          mark: () => {
            sub.sent2DaysForDate = targetDate;
          },
        });
      }
    }

    for (const task of tasks) {
      triggered += 1;
      const result = await sendZaloZnsMessage({
        phone84: sub.phone84,
        customerName: sub.customerName,
        propertyCode: sub.propertyCode,
        propertyTitle: sub.propertyTitle,
        auctionDate: sub.auctionDate,
        auctionTime: sub.auctionTime,
        dossierPurchaseDeadline: sub.dossierPurchaseDeadline,
        dossierPurchaseDeadlineTime: sub.dossierPurchaseDeadlineTime,
        auctionLocation: sub.auctionLocation,
        startingPriceText: sub.startingPriceText,
        milestone: task.milestone,
        trackingId: `${sub.id}-${task.milestone}`,
      });

      appendDeliveryLog(db.deliveryLogs, sub, task.milestone, result);
      if (result.status === 'sent') {
        sent += 1;
        task.mark();
        sub.updatedAt = new Date().toISOString();
        mutated = true;
      } else if (result.status === 'queued_no_config') {
        queued += 1;
        task.mark();
        sub.updatedAt = new Date().toISOString();
        mutated = true;
      } else {
        failed += 1;
        mutated = true;
      }
    }
  }

  if (mutated) {
    saveReminderDb(db);
  }

  return { checked, triggered, sent, queued, failed };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Public non-secret health & Zalo readiness status
  app.get('/api/zalo-reminders/status', (_req: Request, res: Response) => {
    const envStatus = getZaloEnvStatus();
    const db = loadReminderDb();
    const activeCount = db.subscriptions.filter((s) => s.active).length;

    res.json({
      znsConfigured: envStatus.znsConfigured,
      hasAccessToken: envStatus.hasAccessToken,
      hasAutoRefresh: envStatus.hasAutoRefresh,
      hasConfirmTemplate: envStatus.hasConfirmTemplate,
      hasReminderTemplate: envStatus.hasReminderTemplate,
      oaId: envStatus.oaId,
      znsMode: envStatus.znsMode,
      activeSubscriptionsCount: activeCount,
      adminConfigured: isAdminSetupComplete(),
      adminUsesEnvPasscode: hasEnvAdminPasscode(),
    });
  });

  // Public customer registration for Zalo ZNS auction reminder
  app.post('/api/zalo-reminders/register', async (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`reg:${ip}`)) {
      res.status(429).json({
        error: 'Bạn đã gửi quá nhiều yêu cầu trong thời gian ngắn. Vui lòng thử lại sau ít phút.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const customerName = cleanText(body.customerName, 60);
    const phoneRaw = cleanText(body.phone, 24);
    const phone84 = normalizeVnPhoneTo84(phoneRaw);
    const propertyId = cleanText(body.propertyId, 64);
    const propertyCode = cleanText(body.propertyCode, 32) || propertyId.toUpperCase();
    const propertyTitle = cleanText(body.propertyTitle, 180);
    const userEmail = cleanText(body.userEmail, 120);
    const auctionDate = isValidIsoDate(body.auctionDate) ? body.auctionDate.trim() : undefined;
    const auctionTime = isValidTime(body.auctionTime) ? body.auctionTime.trim() : '09:00';
    const dossierPurchaseDeadline = isValidIsoDate(body.dossierPurchaseDeadline)
      ? body.dossierPurchaseDeadline.trim()
      : undefined;
    const dossierPurchaseDeadlineTime = isValidTime(body.dossierPurchaseDeadlineTime)
      ? body.dossierPurchaseDeadlineTime.trim()
      : '17:00';
    const auctionLocation = cleanText(body.auctionLocation, 180);
    const startingPriceText = cleanText(body.startingPriceText, 40);

    if (!customerName || customerName.length < 2) {
      res.status(400).json({ error: 'Vui lòng nhập họ và tên hợp lệ.' });
      return;
    }
    if (!phone84) {
      res.status(400).json({ error: 'Số điện thoại Zalo không đúng định dạng Việt Nam (VD: 0912345678).' });
      return;
    }
    if (!propertyId || !propertyTitle) {
      res.status(400).json({ error: 'Thiếu thông tin tài sản đấu giá.' });
      return;
    }

    const db = loadReminderDb();
    const nowIso = new Date().toISOString();

    const existing = db.subscriptions.find(
      (s) => s.active && s.propertyId === propertyId && s.phone84 === phone84
    );

    const manageToken = crypto.randomBytes(24).toString('hex');
    let sub: ZaloAuctionSubscription;
    let isUpdate = false;

    if (existing) {
      isUpdate = true;
      existing.customerName = customerName;
      existing.phoneRaw = phoneRaw;
      existing.userEmail = userEmail || existing.userEmail;
      existing.propertyTitle = propertyTitle;
      existing.propertyCode = propertyCode;
      existing.auctionDate = auctionDate || existing.auctionDate;
      existing.auctionTime = auctionTime || existing.auctionTime;
      existing.dossierPurchaseDeadline = dossierPurchaseDeadline || existing.dossierPurchaseDeadline;
      existing.dossierPurchaseDeadlineTime =
        dossierPurchaseDeadlineTime || existing.dossierPurchaseDeadlineTime;
      existing.auctionLocation = auctionLocation || existing.auctionLocation;
      existing.startingPriceText = startingPriceText || existing.startingPriceText;
      existing.manageTokenHash = hashManageToken(manageToken);
      existing.updatedAt = nowIso;
      sub = existing;
    } else {
      sub = {
        id: `zsub-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        manageTokenHash: hashManageToken(manageToken),
        customerName,
        phoneRaw,
        phone84,
        userEmail: userEmail || undefined,
        propertyId,
        propertyCode,
        propertyTitle,
        auctionDate,
        auctionTime,
        dossierPurchaseDeadline,
        dossierPurchaseDeadlineTime,
        auctionLocation: auctionLocation || undefined,
        startingPriceText: startingPriceText || undefined,
        active: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      db.subscriptions.unshift(sub);
    }

    // Send immediate ZNS confirmation message if not already sent for this subscription
    let znsResult: { status: 'sent' | 'queued_no_config' | 'failed'; msgId?: string; errorCode?: number; detail: string };
    if (!sub.sentConfirmAt) {
      znsResult = await sendZaloZnsMessage({
        phone84: sub.phone84,
        customerName: sub.customerName,
        propertyCode: sub.propertyCode,
        propertyTitle: sub.propertyTitle,
        auctionDate: sub.auctionDate,
        auctionTime: sub.auctionTime,
        dossierPurchaseDeadline: sub.dossierPurchaseDeadline,
        dossierPurchaseDeadlineTime: sub.dossierPurchaseDeadlineTime,
        auctionLocation: sub.auctionLocation,
        startingPriceText: sub.startingPriceText,
        milestone: 'confirm',
        trackingId: `${sub.id}-confirm`,
      });
      if (znsResult.status === 'sent' || znsResult.status === 'queued_no_config') {
        sub.sentConfirmAt = nowIso;
      }
      appendDeliveryLog(db.deliveryLogs, sub, 'confirm', znsResult);
    } else {
      znsResult = {
        status: 'sent',
        detail: 'Thông tin đăng ký nhắc lịch Zalo của bạn đã được cập nhật.',
      };
    }

    saveReminderDb(db);

    res.status(isUpdate ? 200 : 201).json({
      success: true,
      isUpdate,
      subscription: {
        id: sub.id,
        propertyId: sub.propertyId,
        propertyTitle: sub.propertyTitle,
        customerName: sub.customerName,
        phoneMasked: maskPhoneNumber(sub.phoneRaw),
        auctionDate: sub.auctionDate,
        auctionTime: sub.auctionTime,
        dossierPurchaseDeadline: sub.dossierPurchaseDeadline,
        dossierPurchaseDeadlineTime: sub.dossierPurchaseDeadlineTime,
        createdAt: sub.createdAt,
      },
      manageToken,
      znsDispatch: {
        status: znsResult.status,
        msgId: znsResult.msgId,
        detail: znsResult.detail,
      },
    });
  });

  // Customer self-unsubscribe using ownership manageToken
  app.post('/api/zalo-reminders/unsubscribe', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const subscriptionId = cleanText(body.subscriptionId, 80);
    const manageToken = cleanText(body.manageToken, 128);

    if (!subscriptionId || !manageToken) {
      res.status(400).json({ error: 'Thiếu mã xác thực hủy đăng ký.' });
      return;
    }

    const db = loadReminderDb();
    const target = db.subscriptions.find((s) => s.id === subscriptionId && s.active);
    if (!target) {
      res.status(404).json({ error: 'Không tìm thấy đăng ký nhắc lịch Zalo đang hoạt động.' });
      return;
    }

    const providedHash = Buffer.from(hashManageToken(manageToken), 'hex');
    const storedHash = Buffer.from(target.manageTokenHash, 'hex');
    if (providedHash.length !== storedHash.length || !crypto.timingSafeEqual(providedHash, storedHash)) {
      res.status(403).json({ error: 'Mã xác thực không hợp lệ.' });
      return;
    }

    target.active = false;
    target.updatedAt = new Date().toISOString();
    saveReminderDb(db);

    res.json({ success: true, message: 'Đã hủy nhận tin nhắn nhắc lịch Zalo cho tài sản này.' });
  });

  // One-time first-run admin password claim (only when ZALO_ADMIN_PASSCODE is unset and unclaimed)
  app.post('/api/zalo-reminders/admin/claim', (req: Request, res: Response) => {
    if (isAdminSetupComplete()) {
      res.status(403).json({
        error: 'Mật khẩu quản trị đã được thiết lập. Vui lòng sử dụng mục Đăng nhập quản trị.',
      });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password.trim() : '';
    if (password.length < 8 || password.length > 100) {
      res.status(400).json({ error: 'Mật khẩu quản trị phải có từ 8 đến 100 ký tự.' });
      return;
    }

    saveClaimedAdminAuth(password);
    const session = createAdminBearerToken();
    res.status(201).json({
      success: true,
      token: session.token,
      expiresAt: session.expiresAt,
      message: 'Đã thiết lập mật khẩu quản trị Zalo ZNS thành công.',
    });
  });

  // Admin passcode login -> returns Bearer token for in-memory client storage
  app.post('/api/zalo-reminders/admin/login', (req: Request, res: Response) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`admin-login:${ip}`)) {
      res.status(429).json({ error: 'Quá nhiều lần thử đăng nhập. Vui lòng thử lại sau ít phút.' });
      return;
    }

    if (!isAdminSetupComplete()) {
      res.status(409).json({ error: 'Chưa thiết lập mật khẩu quản trị lần đầu.' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password.trim() : '';
    if (!password || !verifyAdminPasscode(password)) {
      res.status(401).json({ error: 'Mật khẩu quản trị không chính xác.' });
      return;
    }

    const session = createAdminBearerToken();
    res.json({
      success: true,
      token: session.token,
      expiresAt: session.expiresAt,
    });
  });

  // Protected Admin overview: all subscriptions & delivery logs
  app.get('/api/zalo-reminders/admin/overview', requireAdminAuth, (_req: Request, res: Response) => {
    const db = loadReminderDb();
    const envStatus = getZaloEnvStatus();

    const subscriptions = db.subscriptions.map((s) => ({
      id: s.id,
      customerName: s.customerName,
      phoneRaw: s.phoneRaw,
      phone84: s.phone84,
      userEmail: s.userEmail,
      propertyId: s.propertyId,
      propertyCode: s.propertyCode,
      propertyTitle: s.propertyTitle,
      auctionDate: s.auctionDate,
      auctionTime: s.auctionTime,
      dossierPurchaseDeadline: s.dossierPurchaseDeadline,
      dossierPurchaseDeadlineTime: s.dossierPurchaseDeadlineTime,
      auctionLocation: s.auctionLocation,
      active: s.active,
      createdAt: s.createdAt,
      updatedAt: s.updatedAt,
      sentConfirmAt: s.sentConfirmAt,
      sentDossierForDate: s.sentDossierForDate,
      sent3DaysForDate: s.sent3DaysForDate,
      sent2DaysForDate: s.sent2DaysForDate,
      lastScheduleSyncAt: s.lastScheduleSyncAt,
    }));

    res.json({
      envStatus,
      subscriptions,
      deliveryLogs: db.deliveryLogs.slice(0, 100),
    });
  });

  // Protected Admin delete/deactivate subscription
  app.post('/api/zalo-reminders/admin/deactivate', requireAdminAuth, (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const subscriptionId = cleanText(body.subscriptionId, 80);
    if (!subscriptionId) {
      res.status(400).json({ error: 'Thiếu ID đăng ký.' });
      return;
    }
    const db = loadReminderDb();
    const target = db.subscriptions.find((s) => s.id === subscriptionId);
    if (!target) {
      res.status(404).json({ error: 'Không tìm thấy đăng ký.' });
      return;
    }
    target.active = false;
    target.updatedAt = new Date().toISOString();
    saveReminderDb(db);
    res.json({ success: true });
  });

  // Protected Admin / Cán bộ VIB schedule broadcast to all Zalo subscribers of a property
  app.post('/api/zalo-reminders/admin/sync-schedule', requireAdminAuth, async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const propertyId = cleanText(body.propertyId, 64);
    const propertyTitle = cleanText(body.propertyTitle, 180);
    const auctionDate = isValidIsoDate(body.auctionDate) ? body.auctionDate.trim() : undefined;
    const auctionTime = isValidTime(body.auctionTime) ? body.auctionTime.trim() : '09:00';
    const dossierPurchaseDeadline = isValidIsoDate(body.dossierPurchaseDeadline)
      ? body.dossierPurchaseDeadline.trim()
      : undefined;
    const dossierPurchaseDeadlineTime = isValidTime(body.dossierPurchaseDeadlineTime)
      ? body.dossierPurchaseDeadlineTime.trim()
      : '17:00';
    const auctionLocation = cleanText(body.auctionLocation, 180);

    if (!propertyId || !auctionDate) {
      res.status(400).json({ error: 'Thiếu mã tài sản hoặc ngày đấu giá hợp lệ (YYYY-MM-DD).' });
      return;
    }

    const db = loadReminderDb();
    const targets = db.subscriptions.filter((s) => s.active && s.propertyId === propertyId);
    let sent = 0;
    let queued = 0;
    let failed = 0;
    const nowIso = new Date().toISOString();

    for (const sub of targets) {
      if (propertyTitle) sub.propertyTitle = propertyTitle;
      sub.auctionDate = auctionDate;
      sub.auctionTime = auctionTime;
      sub.dossierPurchaseDeadline = dossierPurchaseDeadline;
      sub.dossierPurchaseDeadlineTime = dossierPurchaseDeadlineTime;
      if (auctionLocation) sub.auctionLocation = auctionLocation;
      sub.lastScheduleSyncAt = nowIso;
      sub.updatedAt = nowIso;

      const result = await sendZaloZnsMessage({
        phone84: sub.phone84,
        customerName: sub.customerName,
        propertyCode: sub.propertyCode,
        propertyTitle: sub.propertyTitle,
        auctionDate: sub.auctionDate,
        auctionTime: sub.auctionTime,
        dossierPurchaseDeadline: sub.dossierPurchaseDeadline,
        dossierPurchaseDeadlineTime: sub.dossierPurchaseDeadlineTime,
        auctionLocation: sub.auctionLocation,
        startingPriceText: sub.startingPriceText,
        milestone: 'schedule_update',
        trackingId: `${sub.id}-sync-${Date.now()}`,
      });

      appendDeliveryLog(db.deliveryLogs, sub, 'schedule_update', result);
      if (result.status === 'sent') sent += 1;
      else if (result.status === 'queued_no_config') queued += 1;
      else failed += 1;
    }

    if (targets.length > 0) {
      saveReminderDb(db);
    }

    res.json({
      success: true,
      matchedSubscribers: targets.length,
      sent,
      queued,
      failed,
    });
  });

  // Protected manual ZNS send for a single subscription (Admin testing/manual nudge)
  app.post('/api/zalo-reminders/admin/send-now', requireAdminAuth, async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const subscriptionId = cleanText(body.subscriptionId, 80);
    const allowedMilestones: ZaloReminderMilestone[] = [
      'confirm',
      'dossier_deadline',
      'three_days_left',
      'two_days_left',
      'schedule_update',
    ];
    const milestone = allowedMilestones.includes(body.milestone as ZaloReminderMilestone)
      ? (body.milestone as ZaloReminderMilestone)
      : 'three_days_left';

    const db = loadReminderDb();
    const sub = db.subscriptions.find((s) => s.id === subscriptionId && s.active);
    if (!sub) {
      res.status(404).json({ error: 'Không tìm thấy khách hàng đăng ký đang hoạt động.' });
      return;
    }

    const result = await sendZaloZnsMessage({
      phone84: sub.phone84,
      customerName: sub.customerName,
      propertyCode: sub.propertyCode,
      propertyTitle: sub.propertyTitle,
      auctionDate: sub.auctionDate,
      auctionTime: sub.auctionTime,
      dossierPurchaseDeadline: sub.dossierPurchaseDeadline,
      dossierPurchaseDeadlineTime: sub.dossierPurchaseDeadlineTime,
      auctionLocation: sub.auctionLocation,
      startingPriceText: sub.startingPriceText,
      milestone,
      trackingId: `${sub.id}-manual-${Date.now()}`,
    });

    appendDeliveryLog(db.deliveryLogs, sub, milestone, result);
    sub.updatedAt = new Date().toISOString();
    saveReminderDb(db);

    res.json({ success: true, result });
  });

  // Cron trigger: authorized by Admin Bearer token OR X-Cron-Secret matching ZALO_CRON_SECRET
  app.post('/api/zalo-reminders/run-cron', async (req: Request, res: Response) => {
    const cronSecret = (process.env.ZALO_CRON_SECRET || '').trim();
    const providedCronHeader =
      typeof req.headers['x-cron-secret'] === 'string' ? req.headers['x-cron-secret'].trim() : '';

    let authorized = verifyAdminBearerToken(req.headers.authorization);
    if (!authorized && cronSecret && providedCronHeader) {
      const a = Buffer.from(cronSecret);
      const b = Buffer.from(providedCronHeader);
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        authorized = true;
      }
    }

    if (!authorized) {
      res.status(401).json({ error: 'Không có quyền chạy tác vụ quét lịch nhắc Zalo.' });
      return;
    }

    const summary = await processDueZaloReminders();
    res.json({ success: true, ...summary });
  });

  // Background scheduler: check every 15 minutes for due Zalo ZNS auction reminders
  const schedulerInterval = setInterval(() => {
    void processDueZaloReminders().catch((err) => {
      console.error('[Zalo ZNS Scheduler] Error:', err instanceof Error ? err.message : err);
    });
  }, 15 * 60 * 1000);
  schedulerInterval.unref();

  // Mount Vite middleware in development or serve static dist/ in production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexPath = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[daugia.click] Server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();

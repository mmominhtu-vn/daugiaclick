import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type ZaloReminderMilestone =
  | 'confirm'
  | 'dossier_deadline'
  | 'three_days_left'
  | 'two_days_left'
  | 'schedule_update';

export interface ZaloAuctionSubscription {
  id: string;
  manageTokenHash: string;
  customerName: string;
  phoneRaw: string;
  phone84: string;
  userEmail?: string;
  propertyId: string;
  propertyCode: string;
  propertyTitle: string;
  auctionDate?: string; // YYYY-MM-DD
  auctionTime?: string; // HH:mm
  dossierPurchaseDeadline?: string; // YYYY-MM-DD
  dossierPurchaseDeadlineTime?: string; // HH:mm
  auctionLocation?: string;
  startingPriceText?: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  sentConfirmAt?: string;
  sentDossierForDate?: string;
  sent3DaysForDate?: string;
  sent2DaysForDate?: string;
  lastScheduleSyncAt?: string;
}

export interface ZaloDeliveryLog {
  id: string;
  subscriptionId: string;
  propertyId: string;
  propertyTitle: string;
  customerName: string;
  phoneMasked: string;
  milestone: ZaloReminderMilestone;
  status: 'sent' | 'queued_no_config' | 'failed';
  zaloMsgId?: string;
  zaloErrorCode?: number;
  detail: string;
  createdAt: string;
}

export interface ZaloReminderDatabase {
  subscriptions: ZaloAuctionSubscription[];
  deliveryLogs: ZaloDeliveryLog[];
}

export interface AdminAuthRecord {
  salt: string;
  hash: string;
  claimedAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.resolve(DATA_DIR, 'zalo-reminders.json');
const ADMIN_AUTH_FILE = path.resolve(DATA_DIR, 'zalo-admin-auth.json');

function assertInsideDataDir(targetPath: string): void {
  const normalized = path.resolve(targetPath);
  if (!normalized.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path outside data directory');
  }
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
}

function atomicWriteJson(targetFile: string, data: unknown): void {
  assertInsideDataDir(targetFile);
  ensureDataDir();
  const tempFile = path.resolve(
    DATA_DIR,
    `.tmp-${path.basename(targetFile)}-${process.pid}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`
  );
  assertInsideDataDir(tempFile);
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempFile, targetFile);
}

export function loadReminderDb(): ZaloReminderDatabase {
  assertInsideDataDir(DB_FILE);
  try {
    if (!fs.existsSync(DB_FILE)) {
      return { subscriptions: [], deliveryLogs: [] };
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ZaloReminderDatabase>;
    return {
      subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
      deliveryLogs: Array.isArray(parsed.deliveryLogs) ? parsed.deliveryLogs : [],
    };
  } catch {
    return { subscriptions: [], deliveryLogs: [] };
  }
}

export function saveReminderDb(db: ZaloReminderDatabase): void {
  // Keep latest 500 logs to prevent unbounded growth
  const trimmed: ZaloReminderDatabase = {
    subscriptions: db.subscriptions,
    deliveryLogs: db.deliveryLogs.slice(0, 500),
  };
  atomicWriteJson(DB_FILE, trimmed);
}

export function hashManageToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return '***';
  return `${digits.slice(0, 4)}***${digits.slice(-3)}`;
}

export function loadClaimedAdminAuth(): AdminAuthRecord | null {
  assertInsideDataDir(ADMIN_AUTH_FILE);
  try {
    if (!fs.existsSync(ADMIN_AUTH_FILE)) return null;
    const raw = fs.readFileSync(ADMIN_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AdminAuthRecord>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string') {
      return {
        salt: parsed.salt,
        hash: parsed.hash,
        claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function hashAdminPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyScryptPassword(password: string, record: AdminAuthRecord): boolean {
  const derived = crypto.scryptSync(password, record.salt, 64);
  const stored = Buffer.from(record.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

export function saveClaimedAdminAuth(password: string): AdminAuthRecord {
  const { salt, hash } = hashAdminPassword(password);
  const record: AdminAuthRecord = {
    salt,
    hash,
    claimedAt: new Date().toISOString(),
  };
  atomicWriteJson(ADMIN_AUTH_FILE, record);
  return record;
}

export const TAB_TO_SECTION_SLUG: Record<string, string> = {
  home: 'trang-chu',
  sale: 'mua-ban',
  rent: 'cho-thue',
  projects: 'du-an-moi',
  map: 'ban-do-so',
  videos: 'arv-video',
  auction: 'dau-gia',
  manage_properties: 'quan-ly-tai-san',
  admin: 'quan-tri-admin',
  verified_certificates: 'so-da-xac-minh',
  ai_tools: 'cong-cu-ai',
  loan_calc: 'vay-mua-nha',
  liquidation: 'thanh-ly',
};

export const SECTION_SLUG_TO_TAB: Record<string, string> = Object.entries(
  TAB_TO_SECTION_SLUG
).reduce<Record<string, string>>((acc, [tab, slug]) => {
  acc[slug] = tab;
  return acc;
}, {});

export function getAppBaseUrl(): string {
  if (typeof window === 'undefined') return '';
  return `${window.location.origin}${window.location.pathname}`;
}

export function buildSectionUrl(
  sectionKey: string,
  extraParams?: Record<string, string | undefined>
): string {
  const base = getAppBaseUrl();
  const params = new URLSearchParams();
  const slug = TAB_TO_SECTION_SLUG[sectionKey] || sectionKey;
  if (slug && slug !== 'trang-chu') {
    params.set('muc', slug);
  }
  if (extraParams) {
    Object.entries(extraParams).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export function buildPropertyShareUrl(propertyId: string, purpose?: string): string {
  const base = getAppBaseUrl();
  const params = new URLSearchParams();
  if (purpose === 'sale') params.set('muc', 'mua-ban');
  else if (purpose === 'rent') params.set('muc', 'cho-thue');
  params.set('tin', propertyId);
  return `${base}?${params.toString()}`;
}

export function buildVideoShareUrl(videoId: string): string {
  const base = getAppBaseUrl();
  const params = new URLSearchParams();
  params.set('muc', 'arv-video');
  params.set('video', videoId);
  return `${base}?${params.toString()}`;
}

export async function copyShareUrl(url: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = url;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function syncBrowserUrl(url: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.location.href !== url) {
      window.history.replaceState(null, '', url);
    }
  } catch {
    // Ignore history restrictions in sandboxed environments
  }
}

export function pushBrowserUrl(url: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.location.href !== url) {
      window.history.pushState({ url }, '', url);
    }
  } catch {
    // Ignore history restrictions in sandboxed environments
  }
}

